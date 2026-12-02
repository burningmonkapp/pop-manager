import { getStore } from '@netlify/blobs';
import { jobId } from '../../src/shared/song';

// Lyria via the Gemini Interactions API. Finds the first audio block in the response.
function findAudio(x: unknown): { data: string; mime?: string } | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (o.type === 'audio' && typeof o.data === 'string') return { data: o.data, mime: (o.mime_type ?? o.mimeType) as string | undefined };
  for (const v of Object.values(o)) { const r = Array.isArray(v) ? v.map(findAudio).find(Boolean) : findAudio(v); if (r) return r; }
  return null;
}

export default async (req: Request) => {
  const { id, prompt, model } = await req.json() as { id: string; prompt: string; model: string };
  const jobs = getStore({ name: 'song-jobs', consistency: 'strong' });
  const job = await jobs.get(id, { type: 'json' }) as { status: string } | null;
  // only render jobs that song-start queued, and only for the prompt that produced the id
  if (!job || job.status !== 'queued' || (await jobId(prompt, model)) !== id) { console.error('render skipped', id, job?.status); return; }
  await jobs.setJSON(id, { ...job, status: 'rendering' });
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': Netlify.env.get('GEMINI_API_KEY')! },
      body: JSON.stringify({ model, input: prompt }),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e0 = (Array.isArray(body) ? body[0] : body) as { error?: { message?: string } }; const msg = String(e0?.error?.message ?? r.status);
      const blocked = /safety|block|policy|copyright|artist/i.test(msg);
      await jobs.setJSON(id, { ...job, status: 'failed', reason: blocked ? 'The studio refused that one. Try describing it differently.' : 'The studio had a technical problem.', detail: `${r.status} ${JSON.stringify(body)}`.slice(0, 400) });
      console.error('lyria error', r.status, msg); return;
    }
    const audio = findAudio(body);
    if (!audio) { await jobs.setJSON(id, { ...job, status: 'failed', reason: 'No audio came back.' }); return; }
    const bytes = Uint8Array.from(atob(audio.data), c => c.charCodeAt(0));
    await getStore({ name: 'song-audio', consistency: 'strong' }).set(id, bytes.buffer as ArrayBuffer, { metadata: { mime: audio.mime ?? 'audio/mpeg' } });
    await jobs.setJSON(id, { ...job, status: 'done', mime: audio.mime ?? 'audio/mpeg' });
  } catch (e) {
    console.error(e); await jobs.setJSON(id, { ...job, status: 'failed', reason: 'The studio had a technical problem.', detail: String(e).slice(0, 300) });
  }
};
