// Blocky, characterful pixel people in the spirit of Theme Park: 14x22 pixels, drawn on a canvas,
// scaled up with nearest-neighbour filtering by the view. No image files.
import type { Look } from './look';
import { randomLook } from './look';

export type Pose = 'stand' | 'walk1' | 'walk2' | 'cheer' | 'sit';
export type Face = 'happy' | 'ok' | 'sad' | 'angry' | 'asleep';
export const SPRITE_W = 14, SPRITE_H = 22;
const INK = '#1b1430';
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const shade = (c: number, f: number) => hex((Math.min(255, Math.round(((c >> 16) & 255) * f)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * f)) << 8) | Math.min(255, Math.round((c & 255) * f)));

/** Draw one character. `placard` holds up a sign in that colour (fans). */
export function drawPerson(look: Look, pose: Pose, face: Face, placard?: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = SPRITE_W; c.height = SPRITE_H;
  const x = c.getContext('2d')!;
  const px = (col: string, X: number, Y: number, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  const box = (col: string, X: number, Y: number, w: number, h: number) => { px(INK, X - 1, Y - 1, w + 2, h + 2); px(col, X, Y, w, h); };
  const skin = hex(look.skin), skinD = shade(look.skin, 0.8), hair = hex(look.hair), hairL = shade(look.hair, 1.35), top = hex(look.top), topD = shade(look.top, 0.75), bottom = hex(look.bottom), shoes = hex(look.shoes);
  const sit = pose === 'sit';
  // legs and shoes
  const legY = sit ? 17 : 15, legH = sit ? 2 : 4;
  const lOff = pose === 'walk1' ? -1 : pose === 'walk2' ? 1 : 0;
  box(bottom, 4, legY, 2, legH + (lOff < 0 ? -1 : 0)); box(bottom, 8, legY, 2, legH + (lOff > 0 ? -1 : 0));
  box(shoes, 3 + (lOff < 0 ? 0 : 0), legY + legH + (lOff < 0 ? -1 : 0), 3, 1); box(shoes, 8, legY + legH + (lOff > 0 ? -1 : 0), 3, 1);
  // torso
  box(top, 3, 9, 8, 6); px(topD, 3, 13, 8, 2);
  if (look.extra === 'chain') { px('#ffd23f', 5, 10, 4, 1); px('#ffd23f', 6, 11, 2, 1); }
  // arms
  if (pose === 'cheer') { box(top, 1, 5, 2, 5); box(top, 11, 5, 2, 5); px(skin, 1, 4, 2, 1); px(skin, 11, 4, 2, 1); }
  else { const sw = pose === 'walk1' ? 1 : pose === 'walk2' ? -1 : 0; box(top, 1, 9 + sw, 2, 5); box(top, 11, 9 - sw, 2, 5); px(skin, 1, 14 + sw, 2, 1); px(skin, 11, 14 - sw, 2, 1); }
  // placard (fans)
  if (placard !== undefined) { px(INK, 0, 0, 1, 10); box(hex(placard), -1, -1, 6, 4); px('#ffffff', 0, 0, 4, 1); px('#ffffff', 1, 1, 2, 1); }
  // neck and head
  px(skinD, 6, 8, 2, 1);
  box(skin, 4, 2, 6, 6);
  // face
  const eyeY = 4;
  if (face === 'asleep') { px(INK, 5, eyeY + 1, 1, 1); px(INK, 8, eyeY + 1, 1, 1); }
  else { px(INK, 5, eyeY, 1, 2); px(INK, 8, eyeY, 1, 2); px('#ffffff', 5, eyeY, 1, 1); px('#ffffff', 8, eyeY, 1, 1); }
  if (face === 'angry') { px(INK, 4, eyeY - 1, 2, 1); px(INK, 8, eyeY - 1, 2, 1); px('#e63946', 4, 6, 1, 1); px('#e63946', 9, 6, 1, 1); }
  if (face === 'happy') { px(INK, 5, 6, 1, 1); px(INK, 8, 6, 1, 1); px(INK, 6, 7, 2, 1); px('#ff8fa3', 4, 6, 1, 1); px('#ff8fa3', 9, 6, 1, 1); }
  else if (face === 'sad') { px(INK, 6, 6, 2, 1); px(INK, 5, 7, 1, 1); px(INK, 8, 7, 1, 1); px('#52d6ff', 5, eyeY + 2, 1, 1); }
  else if (face === 'angry') { px(INK, 5, 7, 4, 1); }
  else if (face === 'ok') px(INK, 6, 7, 2, 1);
  if (look.extra === 'glasses') { px(INK, 4, eyeY, 2, 1); px(INK, 8, eyeY, 2, 1); px(INK, 6, eyeY, 2, 1); }
  if (look.extra === 'earring') px('#ffd23f', 3, 6, 1, 1);
  // hair
  switch (look.style) {
    case 'spikes': for (let i = 0; i < 6; i++) px(i % 2 ? hairL : hair, 4 + i, i % 2 ? 0 : 1, 1, i % 2 ? 3 : 2); px(hair, 4, 2, 6, 1); px('#fff3b0', 5, 0, 1, 1); px('#fff3b0', 7, 0, 1, 1); px('#fff3b0', 9, 0, 1, 1); break;
    case 'curtains': px(INK, 3, 0, 8, 1); px(hair, 3, 1, 8, 2); px(hair, 3, 3, 2, 3); px(hair, 9, 3, 2, 3); px(skin, 6, 2, 2, 1); break;
    case 'bob': px(INK, 3, 0, 8, 1); px(hair, 3, 1, 8, 2); px(hair, 3, 3, 1, 5); px(hair, 10, 3, 1, 5); px(hairL, 4, 1, 3, 1); break;
    case 'bun': px(INK, 5, -1, 4, 1); px(hair, 5, 0, 4, 1); px(hair, 4, 1, 6, 2); px(hairL, 6, 0, 2, 1); break;
    case 'buzz': px(hair, 4, 1, 6, 2); break;
    case 'long': px(INK, 3, 0, 8, 1); px(hair, 3, 1, 8, 2); px(hair, 2, 3, 2, 8); px(hair, 10, 3, 2, 8); px(hairL, 4, 1, 2, 1); break;
    case 'quiff': px(INK, 4, -1, 6, 1); px(hair, 4, 0, 6, 1); px(hair, 6, -1, 4, 1); px(hair, 4, 1, 6, 2); px(hairL, 7, 0, 2, 1); break;
    case 'afro': px(INK, 2, -1, 10, 1); px(hair, 2, 0, 10, 3); px(hair, 2, 3, 2, 3); px(hair, 10, 3, 2, 3); px(hairL, 4, 0, 3, 1); break;
    case 'pigtails': px(hair, 4, 1, 6, 2); px(INK, 1, 2, 3, 4); px(hair, 1, 3, 2, 2); px(INK, 10, 2, 3, 4); px(hair, 11, 3, 2, 2); break;
    case 'cap': px(INK, 3, 0, 8, 1); px(top === '#ffffff' ? '#e63946' : topD, 3, 1, 8, 2); px(INK, 9, 3, 4, 1); px(hair, 4, 3, 1, 2); px(hair, 9, 3, 1, 1); break;
  }
  if (look.extra === 'headphones') { px(INK, 3, 0, 8, 1); px('#333333', 2, 3, 2, 3); px('#333333', 10, 3, 2, 3); }
  // outfits: pattern over the plain clothes
  const o = look.outfit ?? 'plain', legTop = sit ? 17 : 15;
  if (o === 'tracksuit') { px('#ffffff', 3, 9, 1, 6); px('#ffffff', 10, 9, 1, 6); px('#ffffff', 4, legTop, 1, 3); px('#ffffff', 9, legTop, 1, 3); px('#ffffff', 6, 9, 2, 1); }
  if (o === 'sequins') { for (const [sx, sy] of [[4, 10], [6, 11], [8, 10], [5, 13], [9, 12], [7, 14], [4, 16], [9, 17]]) px((sx + sy) % 2 ? '#ffffff' : '#ff8fc8', sx, sy, 1, 1); }
  if (o === 'leather') { px('#9aa0a6', 7, 9, 1, 6); for (const sx of [4, 9]) px('#c0c0c0', sx, 10, 1, 1); px('#111111', 3, legTop + (sit ? 2 : 4) - 1, 3, 2); px('#111111', 8, legTop + (sit ? 2 : 4) - 1, 3, 2); }
  if (o === 'hoodie') { px(topD, 3, 8, 8, 2); px('#ffffff', 6, 11, 1, 2); px('#ffffff', 8, 11, 1, 2); px(topD, 4, 13, 6, 1); }
  if (o === 'carnival') { for (let i = 0; i < 5; i++) px(['#ff5fa2', '#ffd23f', '#52d6ff', '#5bff9b', '#e63946'][i], 3 + i * 2, -1 + (i % 2), 1, 3); px('#ffd23f', 4, 1, 6, 1); px('#ffd23f', 3, 14, 8, 1); for (let i = 0; i < 4; i++) px('#ffffff', 4 + i * 2, 12, 1, 1); }
  if (o === 'denim') { px('#a8c8e8', 6, 9, 1, 6); px('#a8c8e8', 3, 12, 8, 1); }
  return c;
}

/** A deterministic look for characters that don't store one (the church hall level, crowds). */
export function lookFromId(id: string): Look {
  let h = 2166136261; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  let s = h >>> 0; const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return randomLook(r);
}
