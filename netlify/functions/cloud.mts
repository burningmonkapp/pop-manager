import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';
import { CODE_RE, normCode, newCode } from '../../src/shared/cloud-code';

// Cloud saves keyed by a short play code (e.g. samba-robot-4821).
// POST /api/cloud            -> { code }            make a new code
// GET  /api/cloud?code=…     -> { at, data } | 404  load
// PUT  /api/cloud?code=…     body { at, data }      save (last write wins)
const MAX = 4_000_000;

export default async (req: Request, ctx: Context) => {
  const saves = getStore({ name: 'cloud-saves', consistency: 'strong' });
  const limits = getStore({ name: 'cloud-limits', consistency: 'strong' });
  const ip = ctx.ip || 'unknown';
  const hour = new Date().toISOString().slice(0, 13);

  async function bump(kind: string, max: number) {
    const k = `${kind}:${hour}:${ip}`;
    const n = ((await limits.get(k, { type: 'json' })) as number | null) ?? 0;
    if (n >= max) return false;
    await limits.setJSON(k, n + 1);
    return true;
  }

  if (req.method === 'POST') {
    if (!(await bump('new', 20))) return Response.json({ error: 'Too many new codes from here this hour' }, { status: 429 });
    for (let i = 0; i < 8; i++) {
      const code = newCode();
      if (!(await saves.getMetadata(code))) { await saves.setJSON(code, { at: 0, data: {} }); return Response.json({ code }); }
    }
    return Response.json({ error: 'Try again' }, { status: 503 });
  }

  const code = normCode(new URL(req.url).searchParams.get('code') ?? '');
  if (!CODE_RE.test(code)) return Response.json({ error: 'That is not a play code' }, { status: 400 });

  if (req.method === 'GET') {
    const s = await saves.get(code, { type: 'json' });
    if (!s) {
      // wrong guesses are limited so codes can't be guessed by brute force
      if (!(await bump('miss', 30))) return Response.json({ error: 'Too many wrong codes, try later' }, { status: 429 });
      return Response.json({ error: 'No save with that code' }, { status: 404 });
    }
    return Response.json(s, { headers: { 'cache-control': 'no-store' } });
  }

  if (req.method === 'PUT') {
    if (!(await saves.getMetadata(code))) return Response.json({ error: 'No save with that code' }, { status: 404 });
    const text = await req.text();
    if (text.length > MAX) return Response.json({ error: 'Save too large' }, { status: 413 });
    let body: { at?: unknown; data?: unknown };
    try { body = JSON.parse(text); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
    if (typeof body.at !== 'number' || !body.data || typeof body.data !== 'object') return Response.json({ error: 'bad save' }, { status: 400 });
    const old = (await saves.get(code, { type: 'json' })) as { at: number } | null;
    if (old && old.at > body.at) return Response.json({ stale: true, at: old.at }, { status: 409 });
    await saves.setJSON(code, { at: body.at, data: body.data });
    return Response.json({ ok: true, at: body.at });
  }

  return new Response('Method not allowed', { status: 405 });
};

export const config: Config = { path: '/api/cloud' };
