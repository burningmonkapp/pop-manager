import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';
import { buildPrompt, jobId, validateStyle, type SongStyle } from '../../src/shared/song';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!Netlify.env.get('GEMINI_API_KEY')) return json({ status: 'unavailable', reason: 'Demo studio not connected yet.' });
  let body: { style?: Partial<SongStyle>; player?: string };
  try { body = await req.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const err = validateStyle(body.style ?? {}); if (err) return json({ error: err }, 400);
  const player = String(body.player ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 32) || 'anon';
  const model = Netlify.env.get('LYRIA_MODEL') || 'lyria-3.5';
  const prompt = buildPrompt(body.style as SongStyle);
  const id = await jobId(prompt, model);
  const jobs = getStore({ name: 'song-jobs', consistency: 'strong' });
  const existing = await jobs.get(id, { type: 'json' }) as { status: string } | null;
  if (existing && existing.status !== 'failed') return json({ id, ...existing });
  // daily limits, per player and for the whole site
  const day = new Date().toISOString().slice(0, 10), rate = getStore({ name: 'song-rate', consistency: 'strong' });
  const perPlayer = Number(Netlify.env.get('SONG_DAILY_PER_PLAYER') || 8), perSite = Number(Netlify.env.get('SONG_DAILY_SITE') || 40);
  const pk = `${day}/p/${player}`, sk = `${day}/site`;
  const pn = Number(await rate.get(pk) ?? 0), sn = Number(await rate.get(sk) ?? 0);
  if (pn >= perPlayer) return json({ status: 'limited', reason: 'The studio is booked up for you today. Try tomorrow.' }, 429);
  if (sn >= perSite) return json({ status: 'limited', reason: 'The studio is fully booked today. Try tomorrow.' }, 429);
  await rate.set(pk, String(pn + 1)); await rate.set(sk, String(sn + 1));
  await jobs.setJSON(id, { status: 'queued', model, created: Date.now() });
  await fetch(new URL('/.netlify/functions/song-render-background', req.url), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, prompt, model }) });
  return json({ id, status: 'queued' }, 202);
};
export const config: Config = { path: '/api/song/start' };
