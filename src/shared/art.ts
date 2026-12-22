// Shared by the game and the art functions: what we ask the image model for.
// Prompts are assembled here from fixed pieces plus short player text that is checked first.
import { BANNED } from './song';

export type ArtKind = 'portrait' | 'cover' | 'sleeve' | 'tabloid';
export type ArtStyle = 'anime' | 'magazine';
export const ART_STYLES: Record<ArtStyle, string> = {
  anime: 'hand-painted 1990s Japanese anime cel style, like a late-90s psychological thriller film, soft grain, muted pastel light',
  magazine: 'late-1990s British teen pop magazine photograph, on-camera flash, glossy, slightly over-saturated',
};
export interface ArtRequest { kind: ArtKind; style: ArtStyle; who: string[]; title?: string; act?: string; mood?: string; scene?: string }

const clean = (s = '', max = 60) => s.replace(/[<>{}\[\]\\"]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
export function validateArt(a: Partial<ArtRequest>): string | null {
  if (!a.kind || !['portrait', 'cover', 'sleeve', 'tabloid'].includes(a.kind)) return 'Unknown kind of picture.';
  if (!a.style || !(a.style in ART_STYLES)) return 'Unknown style.';
  if (!Array.isArray(a.who) || a.who.length < 1 || a.who.length > 6) return 'One to six people.';
  for (const t of [a.title, a.act, a.mood, a.scene, ...a.who]) if (t && BANNED.test(t)) return 'No real artists or songs.';
  return null;
}
export function buildArtPrompt(a: ArtRequest): string {
  const people = a.who.map(w => clean(w, 260)).join('; ');
  const base = `Original fictional characters only; do not depict or resemble any real person, celebrity or musician. No logos except any named here. Style: ${ART_STYLES[a.style]}.`;
  const refs = 'Each person is described below and shown, in the same order, as an attached pixel-art figure. The descriptions and figures are the character designs: keep each person\'s sex, skin tone, hair colour and style, clothes and accessories exactly as given, drawn naturally rather than as pixels. The dark outlines on the figures are only outlines: do not turn them into braces, straps or extra clothing, and never draw anything in a pixelated way.';
  switch (a.kind) {
    case 'portrait': return `${base} ${refs} A head-and-shoulders publicity portrait of one member of a manufactured UK pop group: ${people}. Plain studio backdrop, a lively expression that fits their personality. Square image, no text.`;
    case 'cover': return `${base} ${refs} The cover of a CD single by the pop group "${clean(a.act, 30)}", called "${clean(a.title, 40)}". The group: ${people}. Mood: ${clean(a.mood, 30) || 'upbeat'}. Put the group name and the title on the cover in bold pop lettering. Square image.`;
    case 'sleeve': return `${base} ${refs} The front cover of an album by the pop group "${clean(a.act, 30)}", called "${clean(a.title, 40)}". The group posed together: ${people}. Put the group name and album title on the cover. Square image.`;
    case 'tabloid': return `${base} ${refs} A grainy long-lens paparazzi photo for a tabloid front page: ${clean(a.scene, 120) || 'a pop star leaving a house at night'}. The person: ${people}. No text in the image. Landscape image.`;
  }
}
export async function artJobId(prompt: string, refs: string[], model: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${model}|${prompt}|${refs.join('|')}`));
  return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
