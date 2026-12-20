// Hand-drawn-looking isometric set dressing, Bullfrog and Maxis style: patterned floors, papered and brick walls
// with windows and skirting, chunky outlined furniture. Pure Pixi Graphics, drawn once.
import type { Graphics } from 'pixi.js';

export const TW = 64, TH = 32;
export const iso = (x: number, y: number) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
export const shade = (c: number, f: number) => (Math.min(255, Math.round(((c >> 16) & 255) * f)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * f)) << 8) | Math.min(255, Math.round((c & 255) * f));
const INK = 0x1b1430;
const hash = (x: number, y: number, s = 0) => { let h = (Math.imul(Math.floor(x * 7.13) + 1013, 73856093) ^ Math.imul(Math.floor(y * 5.71) + 7, 19349663) ^ Math.imul(s + 1, 83492791)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return (h >>> 0) / 4294967296; };
const P = (x: number, y: number, z = 0) => { const q = iso(x, y); return [q.x, q.y - z]; };

/** A flat quad on the floor plane. */
export function quad(g: Graphics, x: number, y: number, w: number, h: number, fill: number, alpha = 1) { g.poly([...P(x, y), ...P(x + w, y), ...P(x + w, y + h), ...P(x, y + h)]).fill({ color: fill, alpha }); }

export type FloorKind = 'carpet' | 'wood' | 'checker' | 'lino' | 'grass' | 'tarmac' | 'paving' | 'concrete' | 'parquet' | 'stage';
/** Patterned floor, one tile at a time, deterministic. */
export function floor(g: Graphics, x0: number, y0: number, w: number, h: number, kind: FloorKind, base: number, alt?: number, seed = 0) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const r = (k: number) => hash(x, y, seed * 31 + k);
    switch (kind) {
      case 'carpet': quad(g, x, y, 1, 1, base); for (let i = 0; i < 7; i++) quad(g, x + r(i) * 0.9, y + r(i + 9) * 0.9, 0.08, 0.08, r(i + 20) > 0.5 ? shade(base, 1.12) : shade(base, 0.86)); break;
      case 'wood': { quad(g, x, y, 1, 1, shade(base, 0.96 + r(1) * 0.08)); for (let k = 1; k < 4; k++) quad(g, x, y + k / 4 - 0.015, 1, 0.03, shade(base, 0.72)); quad(g, x + r(2) * 0.8, y, 0.03, 0.25, shade(base, 0.72)); quad(g, x + r(3) * 0.8, y + 0.5, 0.03, 0.25, shade(base, 0.72)); break; }
      case 'parquet': for (let k = 0; k < 4; k++) { const sx = x + (k % 2) * 0.5, sy = y + Math.floor(k / 2) * 0.5, c = (k + x + y) % 2 ? base : shade(base, 0.85); quad(g, sx, sy, 0.5, 0.5, c); if ((k + x + y) % 2) { quad(g, sx, sy + 0.24, 0.5, 0.02, shade(base, 0.7)); } else quad(g, sx + 0.24, sy, 0.02, 0.5, shade(base, 0.7)); } break;
      case 'checker': for (let k = 0; k < 4; k++) quad(g, x + (k % 2) * 0.5, y + Math.floor(k / 2) * 0.5, 0.5, 0.5, (k === 0 || k === 3) ? base : (alt ?? shade(base, 0.7))); break;
      case 'lino': quad(g, x, y, 1, 1, base); quad(g, x, y, 1, 0.03, shade(base, 0.85)); quad(g, x, y, 0.03, 1, shade(base, 0.85)); if (r(4) > 0.7) quad(g, x + r(5) * 0.7, y + r(6) * 0.7, 0.2, 0.06, shade(base, 1.08)); break;
      case 'grass': quad(g, x, y, 1, 1, (x + y) % 2 ? base : shade(base, 0.94));
        for (let i = 0; i < 4; i++) { const tx = x + r(i) * 0.9 + 0.05, ty = y + r(i + 7) * 0.9 + 0.05, q = iso(tx, ty); g.poly([q.x - 2, q.y, q.x, q.y - 5, q.x + 2, q.y]).fill(shade(base, 1.25)); }
        if (r(30) > 0.93) { const q = iso(x + 0.5, y + 0.5); g.circle(q.x, q.y - 1, 2).fill(r(31) > 0.5 ? 0xfff3b0 : 0xffffff); g.circle(q.x, q.y - 1, 0.8).fill(0xffd23f); }
        break;
      case 'tarmac': quad(g, x, y, 1, 1, base); for (let i = 0; i < 6; i++) quad(g, x + r(i) * 0.92, y + r(i + 9) * 0.92, 0.06, 0.06, r(i + 3) > 0.5 ? shade(base, 1.25) : shade(base, 0.75)); break;
      case 'paving': quad(g, x, y, 1, 1, shade(base, 0.97 + r(1) * 0.06)); quad(g, x, y, 1, 0.04, shade(base, 0.72)); quad(g, x, y, 0.04, 1, shade(base, 0.72)); if (r(2) > 0.85) quad(g, x + 0.3, y + 0.4, 0.4, 0.03, shade(base, 0.8)); break;
      case 'concrete': quad(g, x, y, 1, 1, shade(base, 0.97 + r(1) * 0.05)); for (let i = 0; i < 3; i++) quad(g, x + r(i) * 0.9, y + r(i + 4) * 0.9, 0.05, 0.05, shade(base, 0.8)); if ((x + y) % 4 === 0) quad(g, x, y, 1, 0.02, shade(base, 0.8)); break;
      case 'stage': quad(g, x, y, 1, 1, base); for (let k = 1; k < 3; k++) quad(g, x + k / 3 - 0.01, y, 0.02, 1, shade(base, 0.7)); break;
    }
  }
}

export type WallKind = 'plain' | 'paper' | 'brick' | 'panel' | 'tile';
interface WallOpts { h?: number; kind?: WallKind; alt?: number; windows?: number[]; doors?: number[]; posters?: { at: number; colour: number }[] }
/** A back wall along the x axis (at y = const), seen from the front: wallpaper, skirting, cap, windows. */
export function wallAlongX(g: Graphics, y: number, x0: number, x1: number, col: number, o: WallOpts = {}) { wall(g, 'x', y, x0, x1, col, o); }
/** A back wall along the y axis (at x = const). */
export function wallAlongY(g: Graphics, x: number, y0: number, y1: number, col: number, o: WallOpts = {}) { wall(g, 'y', x, y0, y1, col, o); }
function wall(g: Graphics, axis: 'x' | 'y', fixed: number, a0: number, a1: number, col: number, o: WallOpts) {
  const H = o.h ?? 40, f = axis === 'x' ? 0.95 : 0.78, c = shade(col, f);
  const pt = (a: number, z: number) => axis === 'x' ? P(a, fixed, z) : P(fixed, a, z);
  const face = (b0: number, b1: number, z0: number, z1: number, colr: number, alpha = 1) => g.poly([...pt(b0, z0), ...pt(b1, z0), ...pt(b1, z1), ...pt(b0, z1)]).fill({ color: colr, alpha });
  face(a0, a1, 0, H, c);
  const kind = o.kind ?? 'plain';
  if (kind === 'paper') for (let a = a0; a < a1; a += 0.25) face(a, a + 0.08, 4, H - 3, shade(c, 1.07));
  if (kind === 'panel') { face(a0, a1, 0, H * 0.45, shade(c, 0.85)); for (let a = a0; a < a1; a += 0.5) face(a, a + 0.03, 0, H * 0.45, shade(c, 0.7)); }
  if (kind === 'tile') for (let z = 4; z < H; z += 6) face(a0, a1, z, z + 0.8, shade(c, 0.85));
  if (kind === 'brick') for (let row = 0, z = 0; z < H; row++, z += 5) { face(a0, a1, z, z + 0.7, shade(c, 0.78)); for (let a = a0 + (row % 2) * 0.25; a < a1; a += 0.5) face(a, a + 0.035, z, z + 5, shade(c, 0.78)); }
  face(a0, a1, 0, 3, shade(col, 0.55)); face(a0, a1, H - 2, H, shade(col, 1.2));
  // window, door and poster positions are offsets along the wall from its start
  for (const w0 of o.windows ?? []) { const w = a0 + w0; face(w, w + 0.8, H * 0.35, H * 0.85, 0x2b2d42); face(w + 0.05, w + 0.75, H * 0.38, H * 0.82, 0x9fd8ff); face(w + 0.05, w + 0.4, H * 0.38, H * 0.82, 0xc8ecff, 0.6); face(w + 0.38, w + 0.42, H * 0.38, H * 0.82, 0x2b2d42); face(w - 0.04, w + 0.84, H * 0.33, H * 0.36, 0xf1f1f1); }
  for (const d0 of o.doors ?? []) { const d = a0 + d0; face(d, d + 0.7, 0, H * 0.8, 0x5a3a1e); face(d + 0.05, d + 0.65, 0, H * 0.76, 0x8b5e3c); face(d + 0.52, d + 0.58, H * 0.35, H * 0.4, 0xffd23f); }
  for (const p0 of o.posters ?? []) { const p = { ...p0, at: a0 + p0.at }; face(p.at, p.at + 0.5, H * 0.35, H * 0.85, 0xffffff); face(p.at + 0.04, p.at + 0.46, H * 0.4, H * 0.8, p.colour); face(p.at + 0.1, p.at + 0.4, H * 0.62, H * 0.75, 0xffffff, 0.8); }
  g.poly([...pt(a0, 0), ...pt(a1, 0), ...pt(a1, H), ...pt(a0, H)]).stroke({ width: 1, color: INK, alpha: 0.35 });
}

/** A chunky box with outline and a lit top edge. */
export function box(g: Graphics, x: number, y: number, w: number, d: number, h: number, col: number, z = 0) {
  const front = [...P(x, y + d, z), ...P(x + w, y + d, z), ...P(x + w, y + d, z + h), ...P(x, y + d, z + h)];
  const side = [...P(x + w, y, z), ...P(x + w, y + d, z), ...P(x + w, y + d, z + h), ...P(x + w, y, z + h)];
  const top = [...P(x, y, z + h), ...P(x + w, y, z + h), ...P(x + w, y + d, z + h), ...P(x, y + d, z + h)];
  g.poly(front).fill(shade(col, 0.72)).stroke({ width: 1, color: INK, alpha: 0.45 });
  g.poly(side).fill(shade(col, 0.86)).stroke({ width: 1, color: INK, alpha: 0.45 });
  g.poly(top).fill(col).stroke({ width: 1, color: INK, alpha: 0.45 });
  g.poly([...P(x, y + d, z + h), ...P(x + w, y + d, z + h)]).stroke({ width: 1, color: 0xffffff, alpha: 0.35 });
}
export function shadow(g: Graphics, x: number, y: number, w: number, d: number) { quad(g, x + 0.05, y + 0.08, w, d, 0x000000, 0.18); }

// ----- furniture -----
export function bed(g: Graphics, x: number, y: number, col: number, fancy: boolean) {
  shadow(g, x, y, 0.9, 1.3);
  if (fancy) { box(g, x, y, 0.9, 1.3, 6, 0x6b4f3a); box(g, x, y, 0.9, 0.12, 16, 0x6b4f3a); }
  box(g, x + 0.04, y + 0.04, 0.82, 1.22, fancy ? 5 : 4, 0xf1f1f1, fancy ? 6 : 0);
  box(g, x + 0.12, y + 0.1, 0.66, 0.25, 3, 0xffffff, fancy ? 11 : 4);
  box(g, x + 0.04, y + 0.45, 0.82, 0.81, 2, col, fancy ? 11 : 4);
  quad(g, x + 0.04, y + 0.7, 0.82, 0.05, shade(col, 1.25));
}
export function sofa(g: Graphics, x: number, y: number, w: number, col: number) {
  shadow(g, x, y, w, 0.8); box(g, x, y, w, 0.8, 7, col); box(g, x, y, w, 0.2, 18, shade(col, 0.9)); box(g, x, y, 0.15, 0.8, 12, shade(col, 0.95)); box(g, x + w - 0.15, y, 0.15, 0.8, 12, shade(col, 0.95));
  for (let i = 0; i < Math.floor(w / 0.6); i++) box(g, x + 0.18 + i * 0.6, y + 0.22, 0.55, 0.5, 2, shade(col, 1.1), 7);
}
export function tv(g: Graphics, x: number, y: number, on: boolean, consoleUnder = false) {
  box(g, x, y, 1.0, 0.4, 10, 0x6b4f3a); box(g, x + 0.15, y + 0.05, 0.7, 0.3, 16, 0x222222, 10);
  const a = P(x + 0.2, y + 0.35, 13), b = P(x + 0.8, y + 0.35, 13), c = P(x + 0.8, y + 0.35, 24), d = P(x + 0.2, y + 0.35, 24);
  g.poly([...a, ...b, ...c, ...d]).fill(on ? 0x52d6ff : 0x334455);
  if (consoleUnder) box(g, x + 0.55, y + 0.45, 0.3, 0.2, 2, 0x111111);
}
export function fridge(g: Graphics, x: number, y: number) { shadow(g, x, y, 0.6, 0.6); box(g, x, y, 0.6, 0.6, 34, 0xf1f1f1); const a = P(x + 0.5, y + 0.6, 14), b = P(x + 0.5, y + 0.6, 26); g.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ width: 2, color: 0x999999 }); }
export function counter(g: Graphics, x: number, y: number, w: number, smart: boolean) {
  box(g, x, y, w, 0.55, 14, smart ? 0x52d6ff : 0xd8cbb0); box(g, x, y, w, 0.55, 1, smart ? 0x333333 : 0x8b7d6b, 14);
  for (let i = 0; i < 2; i++) { const q = iso(x + 0.3 + i * 0.35, y + 0.28); g.ellipse(q.x, q.y - 15.5, 5, 2.5).stroke({ width: 1.5, color: 0x111111 }); }
  box(g, x + w - 0.45, y + 0.1, 0.35, 0.35, 1, 0xbfd7df, 14.5);
}
export function table(g: Graphics, x: number, y: number, w: number, d: number, col = 0x8b5e3c, chairs = 0) {
  shadow(g, x, y, w, d);
  for (let i = 0; i < chairs; i++) { const cx = x + (i % 2 ? w + 0.05 : -0.35), cy = y + 0.1 + Math.floor(i / 2) * 0.45; box(g, cx, cy, 0.3, 0.3, 6, 0xc0392b); box(g, cx + (i % 2 ? 0.22 : 0), cy, 0.08, 0.3, 14, 0xc0392b); }
  for (const [dx, dy] of [[0.05, 0.05], [w - 0.12, 0.05], [0.05, d - 0.12], [w - 0.12, d - 0.12]]) box(g, x + dx, y + dy, 0.07, 0.07, 9, shade(col, 0.7));
  box(g, x, y, w, d, 2, col, 9);
}
export function bath(g: Graphics, x: number, y: number) { box(g, x, y, 0.7, 1.4, 10, 0xffffff); quad(g, x + 0.08, y + 0.1, 0.54, 1.2, 0x9fd8ff); }
export function toilet(g: Graphics, x: number, y: number) { box(g, x, y, 0.4, 0.2, 18, 0xffffff); box(g, x + 0.04, y + 0.18, 0.32, 0.32, 8, 0xffffff); }
export function sink(g: Graphics, x: number, y: number) { box(g, x, y, 0.5, 0.35, 14, 0xffffff); quad(g, x + 0.1, y + 0.07, 0.3, 0.2, 0x9fd8ff); }
export function mirror(g: Graphics, x: number, y: number, along: 'x' | 'y', h = 30) {
  const pts = along === 'x' ? [...P(x, y, 10), ...P(x + 0.6, y, 10), ...P(x + 0.6, y, 10 + h), ...P(x, y, 10 + h)] : [...P(x, y, 10), ...P(x, y + 0.6, 10), ...P(x, y + 0.6, 10 + h), ...P(x, y, 10 + h)];
  g.poly(pts).fill(0xdff3ff).stroke({ width: 2, color: 0xb89b5e });
  const sh = along === 'x' ? [...P(x + 0.1, y, 14), ...P(x + 0.2, y, 14), ...P(x + 0.35, y, 6 + h), ...P(x + 0.25, y, 6 + h)] : [...P(x, y + 0.1, 14), ...P(x, y + 0.2, 14), ...P(x, y + 0.35, 6 + h), ...P(x, y + 0.25, 6 + h)];
  g.poly(sh).fill({ color: 0xffffff, alpha: 0.6 });
}
export function plant(g: Graphics, x: number, y: number, big = false) {
  box(g, x, y, 0.3, 0.3, 7, 0xb5651d);
  const q = iso(x + 0.15, y + 0.15), s = big ? 1.4 : 1;
  for (const [dx, dy, r, c] of [[0, -16, 7, 0x2e7d32], [-5, -12, 6, 0x388e3c], [5, -13, 6, 0x43a047], [0, -22, 5, 0x66bb6a]] as const) g.circle(q.x + dx * s, q.y + dy * s - (big ? 6 : 0), r * s).fill(c).stroke({ width: 1, color: INK, alpha: 0.3 });
}
export function lamp(g: Graphics, x: number, y: number, on = true) { box(g, x, y, 0.15, 0.15, 22, 0x444444); const q = iso(x + 0.075, y + 0.075); g.poly([q.x - 7, q.y - 22, q.x + 7, q.y - 22, q.x + 4, q.y - 32, q.x - 4, q.y - 32]).fill(on ? 0xfff3b0 : 0xd8cbb0).stroke({ width: 1, color: INK, alpha: 0.4 }); }
export function rug(g: Graphics, x: number, y: number, w: number, d: number, col: number) { quad(g, x, y, w, d, col); quad(g, x + 0.1, y + 0.1, w - 0.2, d - 0.2, shade(col, 1.15)); quad(g, x + 0.25, y + 0.25, w - 0.5, d - 0.5, col); }
export function radiator(g: Graphics, x: number, y: number) { box(g, x, y, 0.7, 0.1, 12, 0xeeeeee, 3); }
export function bin(g: Graphics, x: number, y: number) { box(g, x, y, 0.25, 0.25, 9, 0x555555); }
export function phone(g: Graphics, x: number, y: number, modern: boolean) { box(g, x, y, 0.35, 0.25, 12, 0x6b4f3a); box(g, x + 0.08, y + 0.05, 0.2, 0.14, 3, modern ? 0xff9f1c : 0x222222, 12); }
export function mic(g: Graphics, x: number, y: number) { const a = iso(x, y); g.moveTo(a.x, a.y).lineTo(a.x, a.y - 26).stroke({ width: 2, color: 0x333333 }); g.circle(a.x, a.y - 29, 3.5).fill(0x777777).stroke({ width: 1, color: INK }); g.ellipse(a.x, a.y, 6, 3).fill(0x333333); }
export function desk(g: Graphics, x: number, y: number, crt = true) {
  table(g, x, y, 0.9, 0.55, 0x9c7a54);
  if (crt) { box(g, x + 0.2, y + 0.08, 0.4, 0.35, 12, 0xd8d2c0, 11); const a = P(x + 0.27, y + 0.43, 14), b = P(x + 0.53, y + 0.43, 14), c = P(x + 0.53, y + 0.43, 21), d = P(x + 0.27, y + 0.43, 21); g.poly([...a, ...b, ...c, ...d]).fill(0x2a9d8f); }
}
export function mixingDesk(g: Graphics, x: number, y: number) { box(g, x, y, 1.2, 0.5, 10, 0x333333); for (let i = 0; i < 8; i++) quad(g, x + 0.08 + i * 0.14, y + 0.1, 0.05, 0.3, [0xff4d6d, 0xffd23f, 0x5bff9b][i % 3]); }
export function speaker(g: Graphics, x: number, y: number) { box(g, x, y, 0.35, 0.35, 22, 0x222222); const q = iso(x + 0.17, y + 0.35); g.circle(q.x, q.y - 14, 4).fill(0x555555); g.circle(q.x, q.y - 6, 2.5).fill(0x555555); }
export function foam(g: Graphics, x0: number, x1: number, y: number) { for (let a = x0; a < x1; a += 0.3) { const p = [...P(a, y, 12), ...P(a + 0.25, y, 12), ...P(a + 0.25, y, 30), ...P(a, y, 30)]; g.poly(p).fill((Math.round(a * 10) % 2) ? 0x3b3b52 : 0x4a4a66); } }
export function barre(g: Graphics, x0: number, x1: number, y: number) { const a = P(x0, y + 0.1, 16), b = P(x1, y + 0.1, 16); g.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ width: 3, color: 0xc49a6c }); }
export function salonChair(g: Graphics, x: number, y: number) { box(g, x, y, 0.5, 0.5, 9, 0x111111); box(g, x, y, 0.5, 0.12, 22, 0x111111); const q = iso(x + 0.25, y + 0.25); g.ellipse(q.x, q.y, 9, 4).fill(0x999999); }
export function filing(g: Graphics, x: number, y: number) { box(g, x, y, 0.4, 0.4, 24, 0x8d99ae); for (let k = 0; k < 3; k++) quad(g, x + 0.12, y + 0.4, 0.16, 0.02, 0x2b2d42); }
export function hedge(g: Graphics, x: number, y: number, w: number, d: number) { box(g, x, y, w, d, 12, 0x2e7d32); for (let i = 0; i < w * 4; i++) { const q = iso(x + 0.1 + i / 4, y + d / 2); g.circle(q.x, q.y - 13, 3).fill(0x388e3c); } }
export function tree(g: Graphics, x: number, y: number) {
  const q = iso(x, y); g.ellipse(q.x, q.y, 16, 7).fill({ color: 0, alpha: 0.2 }); g.rect(q.x - 3, q.y - 30, 6, 30).fill(0x6b4f3a).stroke({ width: 1, color: INK, alpha: 0.4 });
  for (const [dx, dy, r, c] of [[0, -44, 18, 0x2e7d32], [-12, -36, 13, 0x388e3c], [12, -36, 13, 0x43a047], [0, -56, 12, 0x66bb6a]] as const) g.circle(q.x + dx, q.y + dy, r).fill(c).stroke({ width: 1, color: INK, alpha: 0.3 });
}
export function lampPost(g: Graphics, x: number, y: number) { const q = iso(x, y); g.rect(q.x - 1.5, q.y - 54, 3, 54).fill(0x2b2d42); g.rect(q.x - 1.5, q.y - 54, 14, 3).fill(0x2b2d42); g.ellipse(q.x + 12, q.y - 50, 5, 3).fill(0xfff3b0); }
export function fence(g: Graphics, x0: number, x1: number, y: number, col = 0x2b2d42) { for (let a = x0; a <= x1; a += 0.25) { const p = P(a, y, 0), t = P(a, y, 14); g.moveTo(p[0], p[1]).lineTo(t[0], t[1]).stroke({ width: 1.5, color: col }); } const a = P(x0, y, 12), b = P(x1, y, 12); g.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ width: 2, color: col }); }
export function fenceY(g: Graphics, x: number, y0: number, y1: number, col = 0x2b2d42) { for (let a = y0; a <= y1; a += 0.25) { const p = P(x, a, 0), t = P(x, a, 14); g.moveTo(p[0], p[1]).lineTo(t[0], t[1]).stroke({ width: 1.5, color: col }); } const a = P(x, y0, 12), b = P(x, y1, 12); g.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ width: 2, color: col }); }
export function minibus(g: Graphics, x: number, y: number, col = 0xffd23f) {
  shadow(g, x, y, 2.2, 0.9); box(g, x, y, 2.2, 0.9, 22, col, 4);
  for (let i = 0; i < 4; i++) { const a = P(x + 0.2 + i * 0.5, y + 0.9, 14), b = P(x + 0.55 + i * 0.5, y + 0.9, 14), c = P(x + 0.55 + i * 0.5, y + 0.9, 22), d = P(x + 0.2 + i * 0.5, y + 0.9, 22); g.poly([...a, ...b, ...c, ...d]).fill(0x9fd8ff); }
  for (const dx of [0.4, 1.8]) { const q = iso(x + dx, y + 0.9); g.circle(q.x, q.y - 3, 4).fill(0x111111); }
}
export function bench(g: Graphics, x: number, y: number, w = 1.2) { box(g, x, y, w, 0.3, 2, 0x8b5e3c, 6); box(g, x, y, w, 0.06, 10, 0x8b5e3c, 8); box(g, x + 0.05, y, 0.06, 0.3, 6, 0x333333); box(g, x + w - 0.11, y, 0.06, 0.3, 6, 0x333333); }
export function stagePlatform(g: Graphics, x: number, y: number, w: number, d: number) { box(g, x, y, w, d, 6, 0x8b5e3c); }
