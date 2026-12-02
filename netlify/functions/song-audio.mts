import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';
export default async (req: Request) => {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^[0-9a-f]{24}$/.test(id)) return new Response('bad id', { status: 400 });
  const r = await getStore({ name: 'song-audio', consistency: 'strong' }).getWithMetadata(id, { type: 'arrayBuffer' });
  if (!r) return new Response('not found', { status: 404 });
  return new Response(r.data, { headers: { 'content-type': String(r.metadata.mime ?? 'audio/mpeg'), 'cache-control': 'public, max-age=31536000, immutable' } });
};
export const config: Config = { path: '/api/song/audio' };
