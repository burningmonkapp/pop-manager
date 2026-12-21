import type { Config } from '@netlify/functions';
// Reports the shape of GEMINI_API_KEY, never the key: is it set, how long, does it look like an AI Studio key, any stray spaces or quotes.
export default async () => {
  const k = Netlify.env.get('GEMINI_API_KEY') ?? '';
  return Response.json({ set: !!k, length: k.length, startsLikeAiStudioKey: k.startsWith('AIza'), startsWithAQ: k.startsWith('AQ.'), hasSpacesOrQuotes: /[\s"']/.test(k), hasNewline: /\n/.test(k) });
};
export const config: Config = { path: '/api/key-check' };
