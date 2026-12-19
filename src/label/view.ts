// One isometric map: the label building at the top, Elm Terrace (the road) across the middle,
// and each act's house below it, cut away Theme Hospital style. People are blocky pixel sprites.
import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { drawPerson, lookFromId, type Face, type Pose } from '../shared/sprites';
import { ROOMS, type RoomType } from './content';
import { canPlaceRoom, mood, type Label, type Member } from './sim';

const TW = 64, TH = 32, WALL = 34;
export const MAP_W = 34, MAP_H = 26;
const HOUSE_X = (i: number) => 1 + i * 11, HOUSE_Y = 16, HOUSE_W = 9, HOUSE_D = 10;
const iso = (x: number, y: number) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
const shade = (c: number, f: number) => (Math.min(255, Math.round(((c >> 16) & 255) * f)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * f)) << 8) | Math.min(255, Math.round((c & 255) * f));
const label = (t: string, size = 11, fill = 0xffffff) => { const x = new Text({ text: t, style: { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: size, fill, stroke: { color: 0x1b1430, width: 3 } } }); x.anchor.set(0.5); return x; };

function tile(g: Graphics, x: number, y: number, fill: number, w = 1, h = 1) {
  const a = iso(x, y), b = iso(x + w, y), c = iso(x + w, y + h), d = iso(x, y + h);
  g.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]).fill(fill);
}
function grid(g: Graphics, x0: number, y0: number, w: number, h: number, a: number, b: number) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) tile(g, x, y, (x + y) % 2 ? a : b); }
function wallX(g: Graphics, x: number, y0: number, y1: number, col: number, h = WALL) { const a = iso(x, y0), b = iso(x, y1); g.poly([a.x, a.y, b.x, b.y, b.x, b.y - h, a.x, a.y - h]).fill(shade(col, 0.75)); }
function wallY(g: Graphics, y: number, x0: number, x1: number, col: number, h = WALL) { const a = iso(x0, y), b = iso(x1, y); g.poly([a.x, a.y, b.x, b.y, b.x, b.y - h, a.x, a.y - h]).fill(shade(col, 0.95)); }
function block(g: Graphics, x: number, y: number, w: number, d: number, h: number, col: number) {
  const p = (px: number, py: number, pz = 0) => { const q = iso(px, py); return [q.x, q.y - pz]; };
  g.poly([...p(x, y + d), ...p(x + w, y + d), ...p(x + w, y + d, h), ...p(x, y + d, h)]).fill(shade(col, 0.7));
  g.poly([...p(x + w, y), ...p(x + w, y + d), ...p(x + w, y + d, h), ...p(x + w, y, h)]).fill(shade(col, 0.85));
  g.poly([...p(x, y, h), ...p(x + w, y, h), ...p(x + w, y + d, h), ...p(x, y + d, h)]).fill(col);
}

/** Where a sim spot is on the map, for member `i` of an act living in house `house`. */
export function spotXY(g: Label, where: string, house: number, i: number): { x: number; y: number; region: string } | null {
  const hx = HOUSE_X(house), hy = HOUSE_Y, j = i % 6;
  const [zone, part] = where.split(':');
  if (zone === 'home') {
    const at = (x: number, y: number) => ({ x: hx + x, y: hy + y, region: `h${house}` });
    switch (part) {
      case 'bed': return at(0.9 + (j % 3) * 1.5, 5.4 + Math.floor(j / 3) * 1.7);
      case 'kitchen': return at(6.6 + (j % 2) * 1.0, 2.0 + Math.floor(j / 2) * 0.7);
      case 'sofa': return at(1.0 + (j % 3) * 1.0, 2.7 + Math.floor(j / 3) * 0.6);
      case 'phone': return at(5.5, 1.2 + j * 0.15);
      case 'bathroom': return at(7.0 + (j % 2) * 0.7, 5.6 + Math.floor(j / 2) * 0.4);
      case 'garden': return at(2 + j * 1.1, 9.0);
      default: return at(5.5, 0.6);
    }
  }
  if (zone === 'label') {
    const at = (x: number, y: number) => ({ x, y, region: 'label' });
    if (part === 'gate') return at(13.6 + (j % 3) * 0.6, 10.4 + Math.floor(j / 3) * 0.5);
    if (part === 'office') return at(11.6 + (j % 2) * 0.6, 10.6);
    if (part === 'corridor') return at(6 + j * 0.9, 7.6);
    const room = g.rooms.find(r => r.type === part as RoomType);
    if (room) return at(room.x + 0.6 + (j % 3) * ((room.w - 1.2) / 2), room.y + 0.6 + Math.floor(j / 3) * Math.max(0.6, room.h - 1.4));
    return at(6 + j * 0.9, 7.6);
  }
  return null; // away
}
const doorOf = (region: string) => region === 'label' ? { x: 14.5, y: 12.2 } : { x: HOUSE_X(Number(region.slice(1))) + 5.5, y: HOUSE_Y - 0.3 };

interface Walker { x: number; y: number; path: { x: number; y: number }[]; region: string; tx: number; ty: number; dest: string; visible: boolean }
interface Fan { id: string; x: number; y: number; tx: number; ty: number; colour: number; wait: number }

export class LabelView {
  app = new Application();
  world = new Container();
  private staticG = new Graphics();
  private roomsG = new Graphics();
  private houseG = new Graphics();
  private ghost = new Graphics();
  private night = new Graphics();
  private dyn = new Container();
  private labels = new Container();
  private fx = new Container();
  private textures = new Map<string, Texture>();
  private sprites = new Map<string, Container>();
  private walkers = new Map<string, Walker>();
  private fans: Fan[] = [];
  private roomSig = ''; private houseSig = '';
  private bubble: { t: Container; until: number; id: string } | null = null;
  buildType: RoomType | null = null;
  selected: string | null = null;
  onPick: (kind: 'member' | 'room' | 'house', id: string) => void = () => {};
  onBuild: (t: RoomType, x: number, y: number) => void = () => {};
  onDrop: (id: string, spot: string | null, house: number | null) => void = () => {};
  onShout: (id: string) => void = () => {};
  private carry: { id: string; sx: number; sy: number; moved: boolean; x: number; y: number } | null = null;
  private g!: Label;
  private hitSprite = false; private carryDone = false;
  private drag: { x: number; y: number; wx: number; wy: number; moved: boolean } | null = null;

  async init(el: HTMLElement) {
    await this.app.init({ resizeTo: el, background: '#17112b', antialias: false });
    el.appendChild(this.app.canvas);
    this.dyn.sortableChildren = true;
    this.world.addChild(this.staticG, this.roomsG, this.houseG, this.ghost, this.labels, this.dyn, this.night);
    this.app.stage.addChild(this.world, this.fx);
    this.drawStatic();
    const st = this.app.stage; st.eventMode = 'static'; st.hitArea = this.app.screen;
    st.on('pointerdown', e => { this.drag = { x: e.global.x, y: e.global.y, wx: this.world.x, wy: this.world.y, moved: false }; });
    st.on('pointermove', e => {
      if (this.carry) {
        const c = this.carry; if (Math.abs(e.global.x - c.sx) + Math.abs(e.global.y - c.sy) > 8) c.moved = true;
        if (c.moved) { const p = this.toGrid(e.global.x, e.global.y); c.x = p.x; c.y = p.y; this.drag = null; return; }
      }
      if (this.drag) { const dx = e.global.x - this.drag.x, dy = e.global.y - this.drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) this.drag.moved = true; if (this.drag.moved) { this.world.x = this.drag.wx + dx; this.world.y = this.drag.wy + dy; } }
      this.hover(e.global.x, e.global.y);
    });
    st.on('pointerup', e => {
      if (this.carry) { const c = this.carry; this.carry = null; if (c.moved) { this.carryDone = true; this.drag = null; this.hitSprite = false; const hit = this.spotAt(c.x, c.y), w = this.walkers.get(c.id);
        if (w && hit) { w.x = c.x; w.y = c.y; w.path = []; w.region = hit.region; w.dest = ''; } this.onDrop(c.id, hit?.spot ?? null, hit?.house ?? null); return; } }
      const d = this.drag; this.drag = null; if (d && !d.moved && !this.hitSprite) this.tap(e.global.x, e.global.y); this.hitSprite = false; });
    st.on('pointerupoutside', () => { this.drag = null; });
    this.app.canvas.addEventListener('contextmenu', e => e.preventDefault());
    this.app.canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
    this.focus('start');
  }
  zoomAt(sx: number, sy: number, f: number) {
    const s = Math.max(0.35, Math.min(2.2, this.world.scale.x * f)), k = s / this.world.scale.x;
    this.world.x = sx - (sx - this.world.x) * k; this.world.y = sy - (sy - this.world.y) * k; this.world.scale.set(s);
  }
  /** Centre the camera on the label, a house, or the whole street. */
  focus(what: 'all' | 'label' | 'start' | number) {
    const W = this.app.screen.width, H = this.app.screen.height;
    let cx: number, cy: number, s: number;
    if (what === 'all') { const c = iso(MAP_W / 2, MAP_H / 2); cx = c.x; cy = c.y; s = Math.min(W / ((MAP_W + MAP_H) * TW / 2 + 40), H / ((MAP_W + MAP_H) * TH / 2 + 120)); }
    else if (what === 'start') { const c = iso(9, 12); cx = c.x; cy = c.y; s = Math.min(W / 1500, H / 900); }
    else if (what === 'label') { const c = iso(8, 6); cx = c.x; cy = c.y - 20; s = Math.min(W / 1150, H / 640); }
    else { const c = iso(HOUSE_X(what) + 4.5, HOUSE_Y + 5); cx = c.x; cy = c.y - 20; s = Math.min(W / 760, H / 460); }
    s = Math.max(0.35, Math.min(2.2, s)); this.world.scale.set(s); this.world.x = W / 2 - cx * s; this.world.y = H / 2 - cy * s;
  }
  private toGrid(sx: number, sy: number) {
    const p = this.world.toLocal({ x: sx, y: sy });
    return { x: (p.x / (TW / 2) + p.y / (TH / 2)) / 2, y: (p.y / (TH / 2) - p.x / (TW / 2)) / 2 };
  }

  private drawStatic() {
    const g = this.staticG;
    // grass everywhere
    grid(g, -2, -2, MAP_W + 4, MAP_H + 4, 0x3f7a3a, 0x3a7236);
    // label lot: warehouse floor, back walls, gate and office
    grid(g, 0, 0, 16, 12, 0x4b4566, 0x45405f);
    tile(g, 13, 9, 0xb9aee0, 3, 3); tile(g, 11, 10, 0xffd23f, 2, 2);
    wallY(g, 0, 0, 16, 0x8a7fb5, WALL * 1.4); wallX(g, 0, 0, 12, 0x8a7fb5, WALL * 1.4);
    const sign = iso(7, 0); g.roundRect(sign.x - 70, sign.y - 44, 140, 24, 4).fill(0xff5fa2);
    // road and pavements
    for (let x = -2; x < MAP_W + 2; x++) { tile(g, x, 12.5, 0x9a9aa6, 1, 0.9); tile(g, x, 13.4, 0x3d3d46, 1, 1.4); tile(g, x, 14.8, 0x9a9aa6, 1, 0.9); }
    for (let x = 0; x < MAP_W; x += 2) tile(g, x + 0.2, 14.0, 0xf1f1f1, 0.8, 0.12);
    const bus = iso(MAP_W - 1, 14); g.rect(bus.x - 2, bus.y - 34, 4, 34).fill(0xffd23f); g.roundRect(bus.x - 14, bus.y - 46, 28, 14, 3).fill(0xffd23f);
    // houses: floors, rooms, back walls
    for (let i = 0; i < 3; i++) {
      const x0 = HOUSE_X(i), y0 = HOUSE_Y;
      grid(g, x0, y0, 5, 4, 0x8a6a4a, 0x80623f); // living
      grid(g, x0 + 5, y0, 1, 4, 0x7a5a3a, 0x7a5a3a); // hall
      grid(g, x0 + 6, y0, 3, 4, 0xe6dcc8, 0xd6ccb6); // kitchen
      grid(g, x0, y0 + 4, 5, 4, 0x6d5a8c, 0x655383); // bedroom
      grid(g, x0 + 5, y0 + 4, 4, 4, 0xbfd7df, 0xb3cbd3); // bathroom
      grid(g, x0, y0 + 8, 9, 2, 0x4c9a45, 0x468f40); // garden
      wallY(g, y0, x0, x0 + 9, 0xd8b4a0); wallX(g, x0, y0, y0 + 8, 0xd8b4a0);
      block(g, x0 + 5, y0 + 4, 4, 0.08, 16, 0xc8a490); block(g, x0, y0 + 4, 4.2, 0.08, 16, 0xc8a490); block(g, x0 + 5, y0 + 4, 0.08, 4, 16, 0xc8a490);
      block(g, x0 + 4.95, y0, 0.08, 3, 16, 0xc8a490);
      // fixed furniture: TV, sofa, table, mirror, bench
      block(g, x0 + 0.8, y0 + 0.5, 2.4, 0.3, 18, 0x222222); block(g, x0 + 0.6, y0 + 2.9, 2.8, 0.7, 10, 0xd65a5a);
      block(g, x0 + 6.6, y0 + 1.8, 1.6, 1.0, 10, 0x8b5e3c); block(g, x0 + 8.2, y0 + 0.2, 0.6, 0.6, 30, 0xf1f1f1);
      block(g, x0 + 8.4, y0 + 4.3, 0.4, 0.12, 30, 0xdff3ff); block(g, x0 + 5.3, y0 + 6.6, 0.9, 1.2, 8, 0xffffff);
      block(g, x0 + 3, y0 + 9.2, 3, 0.4, 6, 0x8b5e3c);
      const d = iso(x0 + 5.5, y0); g.rect(d.x - 7, d.y - 28, 14, 26).fill(0x6b3f1f);
    }
    // text
    const put = (t: string, x: number, y: number, size = 11, col = 0xffffff) => { const l = label(t, size, col); const p = iso(x, y); l.position.set(p.x, p.y); this.labels.addChild(l); return l; };
    const sl = label('THE LABEL', 13, 0x1b1430); sl.style.stroke = { color: 0xff5fa2, width: 0 }; const sp = iso(7, 0); sl.position.set(sp.x, sp.y - 32); this.labels.addChild(sl);
    put('FRONT GATE · FANS', 14.5, 10.5, 9, 0x1b1430); put('OFFICE', 12, 11, 9, 0x1b1430); put('ELM TERRACE', 17, 14, 12, 0xffd23f); put('BUS STOP', MAP_W - 1, 15, 9, 0xffd23f);
  }

  private drawRooms(g: Label) {
    const sig = g.rooms.map(r => `${r.id}${r.x}${r.y}`).join();
    if (sig === this.roomSig) return; this.roomSig = sig; const G = this.roomsG; G.clear();
    for (const l of this.labels.children.filter(c => c.label === 'room')) l.destroy();
    for (const r of g.rooms) {
      const d = ROOMS[r.type]; tile(G, r.x, r.y, shade(d.colour, 0.55), r.w, r.h);
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if ((x + y) % 2) tile(G, x, y, shade(d.colour, 0.6));
      block(G, r.x, r.y, r.w, 0.12, 20, d.colour); block(G, r.x, r.y, 0.12, r.h, 20, d.colour);
      if (r.type === 'vocal') block(G, r.x + r.w - 0.8, r.y + 0.3, 0.2, 0.2, 26, 0x222222);
      if (r.type === 'dance') block(G, r.x + 0.2, r.y + 0.15, r.w - 0.4, 0.06, 28, 0xdff3ff);
      if (r.type === 'canteen') block(G, r.x + 0.5, r.y + 0.6, r.w - 1, 0.7, 10, 0x8b5e3c);
      if (r.type === 'pr') { block(G, r.x + 0.4, r.y + 0.4, 0.9, 0.5, 12, 0x5a4630); block(G, r.x + 1.7, r.y + 0.4, 0.9, 0.5, 12, 0x5a4630); }
      if (r.type === 'styling') block(G, r.x + 0.3, r.y + 0.2, 0.5, 0.1, 26, 0xdff3ff);
      const l = label(d.name.toUpperCase(), 10); l.label = 'room'; const p = iso(r.x + r.w / 2, r.y + r.h / 2); l.position.set(p.x, p.y); this.labels.addChild(l);
    }
  }
  private drawHouses(g: Label) {
    const acts = Object.values(g.acts);
    const sig = acts.map(a => `${a.house}${a.name}${a.houseItems.join('')}${a.memberIds.length}`).join('|');
    if (sig === this.houseSig) return; this.houseSig = sig; const G = this.houseG; G.clear();
    for (const l of this.labels.children.filter(c => c.label === 'house')) l.destroy();
    for (let i = 0; i < 3; i++) {
      const a = acts.find(x => x.house === i), x0 = HOUSE_X(i), y0 = HOUSE_Y;
      const t = label(a ? `${14 + i * 2} ELM TERRACE · ${a.name.toUpperCase()}` : `${14 + i * 2} · TO LET: SIGN AN ACT`, 10, a ? a.colour : 0xff9f1c); t.label = 'house';
      const p = iso(x0 + 4.5, y0 - 0.9); t.position.set(p.x, p.y - 30); this.labels.addChild(t);
      if (!a) { tile(G, x0, y0, 0x2a2340, 9, 10); for (let k = 0; k < 4; k++) block(G, x0 + 1 + k * 2, y0 + 3 + (k % 2) * 3, 1.2, 1.2, 12, 0x8b6b4a); const q = iso(x0 + 5.5, y0 + 0.4); G.rect(q.x - 2, q.y - 46, 4, 40).fill(0x6b4f3a); G.rect(q.x - 26, q.y - 60, 52, 20).fill(0xff9f1c); continue; }
      const n = Math.max(4, a.memberIds.length), beds = a.houseItems.includes('beds');
      for (let j = 0; j < n; j++) block(G, x0 + 0.45 + (j % 3) * 1.5, y0 + 4.9 + Math.floor(j / 3) * 1.7, 1.0, 0.75, beds ? 10 : 4, beds ? 0x9d8df1 : 0xcfc8b8);
      if (a.houseItems.includes('console')) block(G, x0 + 1.6, y0 + 0.9, 0.6, 0.3, 6, 0x111111);
      if (a.houseItems.includes('landline')) block(G, x0 + 5.3, y0 + 0.9, 0.35, 0.25, 12, 0xff9f1c);
      if (a.houseItems.includes('kitchen')) block(G, x0 + 6.1, y0 + 0.2, 1.9, 0.5, 14, 0x52d6ff);
      if (a.houseItems.includes('lock')) { const q = iso(x0 + 5.2, y0 + 4.6); G.rect(q.x - 3, q.y - 18, 6, 6).fill(0xffd23f); }
    }
  }

  private tex(id: string, look: Member['look'], pose: Pose, face: Face, placard?: number) {
    const key = `${id}|${pose}|${face}|${placard ?? ''}`; let t = this.textures.get(key);
    if (!t) { t = Texture.from(drawPerson(look, pose, face, placard)); t.source.scaleMode = 'nearest'; this.textures.set(key, t); }
    return t;
  }
  private sprite(id: string, onTap?: () => void) {
    let c = this.sprites.get(id);
    if (!c) {
      c = new Container(); const shadow = new Graphics().ellipse(0, 0, 10, 4).fill({ color: 0, alpha: 0.3 }); const s = new Sprite(); s.label = 'body'; s.anchor.set(0.5, 1); s.scale.set(2.2);
      c.addChild(shadow, s);
      if (onTap) {
        c.eventMode = 'static'; c.cursor = 'grab';
        c.on('pointerdown', e => { this.hitSprite = true; if (e.button === 0 && this.walkers.has(id)) this.carry = { id, sx: e.global.x, sy: e.global.y, moved: false, x: 0, y: 0 }; });
        c.on('pointertap', e => { e.stopPropagation(); if (!this.carryDone) onTap(); this.carryDone = false; });
        c.on('rightclick', e => { e.stopPropagation(); this.onShout(id); this.shake(4); });
      }
      this.sprites.set(id, c); this.dyn.addChild(c);
    }
    return c;
  }

  render(g: Label, now: number, dtReal: number, hoursPerSec: number) {
    this.g = g; this.drawRooms(g); this.drawHouses(g);
    const seen = new Set<string>(), h = g.hour % 24;
    // night
    const dark = h >= 21 || h < 6 ? 0.42 : h >= 19 || h < 8 ? 0.2 : 0;
    this.night.clear(); if (dark) { const a = iso(-4, -4), b = iso(MAP_W + 4, -4), c = iso(MAP_W + 4, MAP_H + 4), d = iso(-4, MAP_H + 4); this.night.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]).fill({ color: 0x0a0630, alpha: dark }); }
    // members walk to where the sim says they are
    const speedTiles = Math.max(2.5, 2.5 * hoursPerSec * 1.2);
    for (const a of Object.values(g.acts)) a.memberIds.forEach((id, i) => {
      const m = g.members[id]; if (!m) return;
      const target = spotXY(g, m.where, a.house, i); let w = this.walkers.get(id);
      const home = spotXY(g, 'home:door', a.house, i)!;
      if (!w) { const s = target ?? home; w = { x: s.x, y: s.y, path: [], region: s.region, tx: s.x, ty: s.y, dest: m.where, visible: !!target }; this.walkers.set(id, w); }
      if (w.dest !== m.where || (target && (Math.abs(target.x - w.tx) > 0.01 || Math.abs(target.y - w.ty) > 0.01))) {
        w.dest = m.where; w.path = [];
        const toRegion = target?.region ?? 'away';
        if (toRegion !== w.region) {
          if (w.region !== 'away') { const d = doorOf(w.region); w.path.push(d, { x: d.x, y: 14.1 }); } else { w.x = MAP_W - 1; w.y = 14.1; w.visible = true; }
          if (toRegion === 'away') w.path.push({ x: MAP_W - 1, y: 14.1 });
          else { const d = doorOf(toRegion); w.path.push({ x: d.x, y: 14.1 }, d); }
        }
        if (target) w.path.push({ x: target.x, y: target.y });
        w.region = toRegion; w.tx = target?.x ?? MAP_W - 1; w.ty = target?.y ?? 14.1;
      }
      let moving = false, step = speedTiles * dtReal;
      const remaining = w.path.reduce((t, p, k) => t + Math.hypot(p.x - (k ? w!.path[k - 1].x : w!.x), p.y - (k ? w!.path[k - 1].y : w!.y)), 0);
      if (remaining > 14) step *= remaining / 14;
      while (w.path.length && step > 0) {
        const p = w.path[0], dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy);
        if (d <= step) { w.x = p.x; w.y = p.y; w.path.shift(); step -= d; } else { w.x += dx / d * step; w.y += dy / d * step; step = 0; }
        moving = true;
      }
      if (!w.path.length && w.region === 'away') w.visible = false; else if (moving) w.visible = true;
      if (!w.visible) return;
      seen.add(id);
      const asleep = /Asleep|Napping|Off sick|Resting/.test(m.doing) && !moving;
      const md = mood(m), face: Face = asleep ? 'asleep' : m.stress > 75 ? 'angry' : md > 66 ? 'happy' : md < 35 ? 'sad' : 'ok';
      const sitting = !moving && /telly|console|Eating|Cooking|Hanging|Lunch|Locked|stairs|cereal/i.test(m.doing);
      const cheering = !moving && /Signing for fans|Sent out to the fans/.test(m.doing);
      const pose: Pose = moving ? (Math.floor(now / 160) % 2 ? 'walk1' : 'walk2') : cheering ? (Math.floor(now / 400) % 2 ? 'cheer' : 'stand') : sitting ? 'sit' : 'stand';
      const c = this.sprite(id, () => this.onPick('member', id)); const body = c.getChildByLabel('body') as Sprite;
      body.texture = this.tex(id, m.look, pose, face); body.rotation = asleep ? -Math.PI / 2 : 0; body.y = asleep ? -4 : 0;
      const carried = this.carry?.moved && this.carry.id === id;
      if (carried) { body.texture = this.tex(id, m.look, Math.floor(now / 120) % 2 ? 'cheer' : 'stand', 'sad'); body.rotation = Math.sin(now / 90) * 0.25; body.y = 0; const q = iso(this.carry!.x, this.carry!.y); c.position.set(q.x, q.y - 34); c.zIndex = 1e6; this.overhead(c, m, a.colour, false); return; }
      const p = iso(w.x, w.y), bob = !moving && /Rehears/.test(m.doing) ? Math.abs(Math.sin(now / 140 + w.x * 3)) * 8 : 0;
      c.position.set(p.x, p.y - bob); c.zIndex = p.y;
      this.overhead(c, m, a.colour, asleep);
      // Perfect Blue: the double walks the living room at night once the public self has split off
      if (m.split > 50 && (h >= 23 || h < 4) && asleep) {
        const did = `${id}-double`; seen.add(did); const dc = this.sprite(did); const db = dc.getChildByLabel('body') as Sprite;
        db.texture = this.tex(id, m.look, Math.floor(now / 300) % 2 ? 'walk1' : 'walk2', 'happy');
        const q = iso(HOUSE_X(a.house) + 2.5 + Math.sin(now / 2600 + i) * 2, HOUSE_Y + 2 + Math.cos(now / 3100) * 0.8); dc.position.set(q.x, q.y); dc.zIndex = q.y; dc.alpha = 0.2 + 0.2 * Math.abs(Math.sin(now / 180));
      }
      // the superfan outside the house
      if (m.split > 45 && (h >= 22 || h < 5)) {
        const sid = `${id}-superfan`; seen.add(sid); const sc = this.sprite(sid); const sb = sc.getChildByLabel('body') as Sprite;
        sb.texture = this.tex(sid, lookFromId(sid), 'stand', 'ok', a.colour); const q = iso(HOUSE_X(a.house) + 5.5 + (i - 2) * 0.4, 15.3); sc.position.set(q.x, q.y); sc.zIndex = q.y;
      }
    });
    // the crowd at the gate
    const fame = Object.values(g.acts).reduce((t, a) => t + a.fame, 0), want = Math.min(36, Math.round(fame / 4) + (h >= 9 && h < 21 ? 2 : 0) - (h >= 23 || h < 7 ? 99 : 0));
    const acts = Object.values(g.acts);
    while (this.fans.length < Math.max(0, want)) { const id = `fan${Math.random().toString(36).slice(2, 8)}`, a = acts[Math.floor(Math.random() * acts.length)]; this.fans.push({ id, x: MAP_W - 1, y: 14.1, tx: 12 + Math.random() * 4.5, ty: 12.7 + Math.random() * 0.9, colour: a?.colour ?? 0xffffff, wait: 0 }); }
    if (this.fans.length > Math.max(0, want)) { const f = this.fans[this.fans.length - 1]; f.tx = MAP_W + 2; f.ty = 14.1; if (Math.hypot(f.x - f.tx, f.y - f.ty) < 0.5) this.fans.pop(); }
    const atGate = Object.values(g.members).some(m => m.where === 'label:gate');
    for (const f of this.fans) {
      const d = Math.hypot(f.tx - f.x, f.ty - f.y), sp = 1.6 * dtReal * Math.max(1, hoursPerSec);
      if (d > sp) { f.x += (f.tx - f.x) / d * sp; f.y += (f.ty - f.y) / d * sp; } else if ((f.wait -= dtReal) < 0) { f.tx = 12 + Math.random() * 4.5; f.ty = 12.7 + Math.random() * 0.9; f.wait = 2 + Math.random() * 6; }
      seen.add(f.id); const c = this.sprite(f.id); const b = c.getChildByLabel('body') as Sprite; c.scale.set(0.8);
      b.texture = this.tex(f.id, lookFromId(f.id), d > sp ? (Math.floor(now / 180) % 2 ? 'walk1' : 'walk2') : atGate && Math.floor(now / 300 + f.x * 3) % 2 ? 'cheer' : 'stand', atGate ? 'happy' : 'ok', f.colour);
      const p = iso(f.x, f.y); c.position.set(p.x, p.y - (atGate ? Math.abs(Math.sin(now / 120 + f.x * 5)) * 6 : 0)); c.zIndex = p.y;
    }
    for (const [id, c] of this.sprites) if (!seen.has(id)) { c.destroy({ children: true }); this.sprites.delete(id); }
    if (this.bubble) { const c = this.sprites.get(this.bubble.id); if (!c || now > this.bubble.until) { this.bubble.t.destroy({ children: true }); this.bubble = null; } else { const gp = c.getGlobalPosition(); this.bubble.t.position.set(gp.x, gp.y - 56 * this.world.scale.x); } }
  }
  private overhead(c: Container, m: Member, colour: number, asleep: boolean) {
    let tag = c.getChildByLabel('tag') as Text | null, icon = c.getChildByLabel('icon') as Text | null;
    const name = m.name.split(' ')[0];
    if (!tag) { tag = label(name, 9, colour); tag.label = 'tag'; tag.position.set(0, 9); c.addChild(tag); }
    tag.style.fontSize = this.selected === m.id ? 12 : 9; tag.text = this.selected === m.id ? `▶ ${name}` : name;
    const ic = asleep ? 'z' : m.stress > 75 ? '!!' : m.want ? '?' : m.moodlets.some(x => x.v >= 15) ? '♥' : '';
    if (!icon) { icon = label('', 13, 0xffd23f); icon.label = 'icon'; icon.position.set(0, -58); c.addChild(icon); }
    icon.text = ic; icon.style.fill = ic === '!!' ? 0xff4d6d : ic === '♥' ? 0xff5fa2 : ic === 'z' ? 0x52d6ff : 0xffd23f;
  }
  say(id: string, text: string) {
    this.bubble?.t.destroy({ children: true });
    const t = new Container(); const tx = new Text({ text, style: { fontFamily: 'Arial, sans-serif', fontSize: 12, fill: 0x1b1430, wordWrap: true, wordWrapWidth: 190 } }); tx.anchor.set(0.5, 1);
    const bg = new Graphics().roundRect(-tx.width / 2 - 8, -tx.height - 8, tx.width + 16, tx.height + 12, 6).fill(0xffffff).stroke({ width: 2, color: 0x1b1430 });
    t.addChild(bg, tx); this.fx.addChild(t); this.bubble = { t, until: performance.now() + 4200, id };
  }
  private hover(sx: number, sy: number) {
    this.ghost.clear(); if (!this.buildType || !this.g) return;
    const p = this.toGrid(sx, sy), x = Math.floor(p.x), y = Math.floor(p.y), d = ROOMS[this.buildType];
    tile(this.ghost, x, y, canPlaceRoom(this.g, this.buildType, x, y) ? 0x5bff9b : 0xff4d6d, d.w, d.h); this.ghost.alpha = 0.55;
  }
  private tap(sx: number, sy: number) {
    const p = this.toGrid(sx, sy);
    if (this.buildType) { this.onBuild(this.buildType, Math.floor(p.x), Math.floor(p.y)); return; }
    const room = this.g?.rooms.find(r => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
    if (room) { this.onPick('room', room.id); return; }
    for (let i = 0; i < 3; i++) if (p.x >= HOUSE_X(i) && p.x < HOUSE_X(i) + HOUSE_W && p.y >= HOUSE_Y && p.y < HOUSE_Y + HOUSE_D) { this.onPick('house', String(i)); return; }
  }
  walkerPos(id: string) { return this.walkers.get(id); }
  /** Which sim spot is under a map point, for dropping people with the hand. */
  spotAt(x: number, y: number): SpotHit | null {
    if (x >= 12 && x < 16.5 && y >= 9 && y < 13.5) return { spot: 'label:gate', house: null, region: 'label' };
    const room = this.g?.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
    if (room) return { spot: `label:${room.type}`, house: null, region: 'label' };
    for (let i = 0; i < 3; i++) {
      const rx = x - HOUSE_X(i), ry = y - HOUSE_Y; if (rx < 0 || rx >= HOUSE_W || ry < 0 || ry >= HOUSE_D) continue;
      const spot = ry >= 8 ? 'home:garden' : ry >= 4 ? (rx < 5 ? 'home:bed' : 'home:bathroom') : rx < 5 ? 'home:sofa' : rx < 6 ? 'home:phone' : 'home:kitchen';
      return { spot, house: i, region: `h${i}` };
    }
    return null;
  }
  shake(px = 6) { const el = this.app.canvas.parentElement!; el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${px}px,${-px / 2}px)` }, { transform: `translate(${-px}px,${px / 2}px)` }, { transform: 'translate(0,0)' }], { duration: 260 }); }
}

export interface SpotHit { spot: string; house: number | null; region: string }
