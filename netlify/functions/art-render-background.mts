import { getStore } from '@netlify/blobs';
import { artJobId } from '../../src/shared/art';

// Gemini image models via generateContent. Tries the configured model, then known fallbacks if a model id is not found.
function findImage(x: unknown): { data: string; mime: string } | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>, d = (o.inlineData ?? o.inline_data) as { data?: string; mimeType?: string; mime_type?: string } | undefined;
  if (d?.data) return { data: d.data, mime: d.mimeType ?? d.mime_type ?? 'image/png' };
  for (const v of Object.values(o)) { const r = Array.isArray(v) ? v.map(findImage).find(Boolean) : findImage(v); if (r) return r; }
  return null;
}
export default async (req: Request) => {
  const { id, prompt, refs, model } = await req.json() as { id: string; prompt: string; refs: string[]; model: string };
  const jobs = getStore({ name: 'art-jobs', consistency: 'strong' });
  const job = await jobs.get(id, { type: 'json' }) as { status: string } | null;
  if (!job || job.status !== 'queued' || (await artJobId(prompt, refs, model)) !== id) { console.error('art render skipped', id, job?.status); return; }
  await jobs.setJSON(id, { ...job, status: 'rendering' });
  const body = { contents: [{ parts: [{ text: prompt }, ...refs.map(data => ({ inlineData: { mimeType: 'image/png', data } }))] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } };
  const models = [...new Set([model, 'gemini-3.1-flash-lite-image', 'gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'])];
  let detail = '';
  for (const m of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': Netlify.env.get('GEMINI_API_KEY')! }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 404 || (r.status === 400 && /not found|not supported/i.test(JSON.stringify(j)))) { detail += `${m}: ${r.status}; `; continue; }
      if (!r.ok) {
        const msg = JSON.stringify(j).slice(0, 300), blocked = /safety|block|policy|prohibited/i.test(msg);
        await jobs.setJSON(id, { ...job, status: 'failed', reason: blocked ? 'The art department refused that one.' : 'The art department had a technical problem.', detail: `${m} ${r.status} ${msg}` }); return;
      }
      const img = findImage(j);
      if (!img) { await jobs.setJSON(id, { ...job, status: 'failed', reason: 'No picture came back.', detail: `${m} ${JSON.stringify(j).slice(0, 300)}` }); return; }
      const bytes = Uint8Array.from(atob(img.data), c => c.charCodeAt(0));
      await getStore({ name: 'art-images', consistency: 'strong' }).set(id, bytes.buffer as ArrayBuffer, { metadata: { mime: img.mime } });
      await jobs.setJSON(id, { ...job, status: 'done', mime: img.mime, model: m }); return;
    } catch (e) { detail += `${m}: ${String(e).slice(0, 100)}; `; }
  }
  await jobs.setJSON(id, { ...job, status: 'failed', reason: 'The art department had a technical problem.', detail });
};
