import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';
import { artJobId, buildArtPrompt, validateArt, type ArtRequest } from '../../src/shared/art';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });
export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!Netlify.env.get('GEMINI_API_KEY')) return json({ status: 'unavailable', reason: 'The art studio is not connected yet.' });
  let body: { art?: Partial<ArtRequest>; refs?: string[]; player?: string };
  try { body = await req.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const err = validateArt(body.art ?? {}); if (err) return json({ error: err }, 400);
  const refs = (body.refs ?? []).slice(0, 6).filter(r => typeof r === 'string' && /^[A-Za-z0-9+/=]+$/.test(r) && r.length < 120000);
  const player = String(body.player ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 32) || 'anon';
  const model = Netlify.env.get('ART_MODEL') || 'gemini-3.1-flash-lite-image';
  const prompt = buildArtPrompt(body.art as ArtRequest);
  const id = await artJobId(prompt, refs, model);
  const jobs = getStore({ name: 'art-jobs', consistency: 'strong' });
  const existing = await jobs.get(id, { type: 'json' }) as { status: string } | null;
  if (existing && existing.status !== 'failed') return json({ id, ...existing });
  const day = new Date().toISOString().slice(0, 10), rate = getStore({ name: 'art-rate', consistency: 'strong' });
  const perPlayer = Number(Netlify.env.get('ART_DAILY_PER_PLAYER') || 15), perSite = Number(Netlify.env.get('ART_DAILY_SITE') || 150);
  const pk = `${day}/p/${player}`, sk = `${day}/site`, pn = Number(await rate.get(pk) ?? 0), sn = Number(await rate.get(sk) ?? 0);
  if (pn >= perPlayer) return json({ status: 'limited', reason: 'The art department has gone home for the day. Try tomorrow.' }, 429);
  if (sn >= perSite) return json({ status: 'limited', reason: 'The art department is fully booked today.' }, 429);
  await rate.set(pk, String(pn + 1)); await rate.set(sk, String(sn + 1));
  await jobs.setJSON(id, { status: 'queued', model, created: Date.now() });
  await fetch(new URL('/.netlify/functions/art-render-background', req.url), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, prompt, refs, model }) });
  return json({ id, status: 'queued' }, 202);
};
export const config: Config = { path: '/api/art/start' };
