// One isometric map: the label building at the top, Elm Terrace (the road) across the middle,
// and each act's house below it, cut away Theme Hospital style. People are blocky pixel sprites.
import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { drawPerson, lookFromId, type Face, type Pose } from '../shared/sprites';
import { floor, quad, box, wallAlongX, wallAlongY, desk, filing, plant, fence, fenceY, minibus, lampPost, tree, hedge, rug, tv, sofa, lamp, counter, fridge, table, sink, mirror, bath, toilet, radiator, bench, bed, phone, foam, mixingDesk, speaker, mic, barre, salonChair, bin, shade as shadeC, type FloorKind } from '../shared/iso-art';
import { ROOMS, type RoomType } from './content';
import { canPlaceRoom, mood, looksNow, type Label, type Member } from './sim';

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

/** Where a sim spot is on the map, for member `i` of an act living in house `house`. */
export function spotXY(g: Label, where: string, house: number, i: number): { x: number; y: number; region: string } | null {
  const hx = HOUSE_X(house), hy = HOUSE_Y, j = i % 6;
  const [zone, part] = where.split(':');
  if (zone === 'home') {
    const at = (x: number, y: number) => ({ x: hx + x, y: hy + y, region: `h${house}` });
    switch (part) {
      case 'bed': return at(0.9 + (j % 3) * 1.5, 5.45 + Math.floor(j / 3) * 1.7);
      case 'kitchen': return at(6.65 + (j % 2) * 1.5, 2.2 + Math.floor(j / 2) * 0.55);
      case 'sofa': return at(1.1 + (j % 3) * 0.9, 2.95 + Math.floor(j / 3) * 0.9);
      case 'phone': return at(5.5, 1.2 + j * 0.15);
      case 'bathroom': return at(7.55 + (j % 2) * 0.45, 4.75 + Math.floor(j / 2) * 0.45);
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
    // two-finger pinch on phones and tablets
    const touches = new Map<number, { x: number; y: number }>(); let pinch0 = 0;
    const cv = this.app.canvas; cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touches.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); this.drag = null; this.carry = null; } });
    cv.addEventListener('pointermove', e => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); if (touches.size === 2 && pinch0) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch0); pinch0 = d; this.drag = null; this.hitSprite = true; } });
    const end = (e: PointerEvent) => { touches.delete(e.pointerId); if (touches.size < 2) pinch0 = 0; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    this.app.canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
    this.focus('start');
  }
  zoomAt(sx: number, sy: number, f: number) {
    const s = Math.max(0.35, Math.min(3.5, this.world.scale.x * f)), k = s / this.world.scale.x;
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
    floor(g, -3, -3, MAP_W + 6, MAP_H + 6, 'grass', 0x4c9a45, undefined, 1);
    // the label: a converted warehouse
    floor(g, 0, 0, 16, 12, 'concrete', 0x9c98ab, undefined, 2);
    floor(g, 13, 9, 3, 3, 'paving', 0xc9c3d8, undefined, 3); floor(g, 11, 10, 2, 2, 'lino', 0xe9d8a6, undefined, 4);
    wallAlongX(g, 0, 0, 16, 0xa0705a, { h: 50, kind: 'brick', windows: [2, 5, 9.5, 12.5] });
    wallAlongY(g, 0, 0, 12, 0xa0705a, { h: 50, kind: 'brick', windows: [3, 8] });
    const sign = iso(7, 0); g.roundRect(sign.x - 76, sign.y - 74, 152, 26, 5).fill(0xff5fa2).stroke({ width: 2, color: 0x1b1430 });
    desk(g, 11.2, 10.3); filing(g, 12.3, 10.1); plant(g, 10.4, 11.4);
    fence(g, 0, 12.9, 12); fenceY(g, 16, 9, 12);
    // the street
    floor(g, -3, 12, MAP_W + 6, 1, 'paving', 0xbdb8c8, undefined, 5); floor(g, -3, 13, MAP_W + 6, 2, 'tarmac', 0x45454f, undefined, 6); floor(g, -3, 15, MAP_W + 6, 1, 'paving', 0xbdb8c8, undefined, 7);
    for (let x = -2; x < MAP_W + 2; x += 2) quad(g, x + 0.2, 13.96, 0.9, 0.08, 0xf1f1f1);
    const bus = iso(MAP_W - 1, 15.4); g.rect(bus.x - 2, bus.y - 40, 4, 40).fill(0x2b2d42); g.roundRect(bus.x - 14, bus.y - 52, 28, 14, 3).fill(0xffd23f).stroke({ width: 1, color: 0x1b1430 });
    minibus(g, 18.5, 13.05);
    for (const x of [3, 11.5, 22.5, 31]) lampPost(g, x, 12.15);
    for (const x of [10.5, 21.5, 32.5]) tree(g, x, 15.6);
    tree(g, -1.5, 5); tree(g, 17.5, 3); tree(g, 19, 8); tree(g, 24, 4); tree(g, 28, 9); tree(g, 31, 2); hedge(g, 17, 10.6, 14, 0.5);
    // the houses on Elm Terrace
    const papers = [0xe8d5b0, 0xe8b4c8, 0xb8e0c8];
    for (let i = 0; i < 3; i++) {
      const x0 = HOUSE_X(i), y0 = HOUSE_Y, wp = papers[i];
      floor(g, x0, y0, 5, 4, 'carpet', 0x7a9e7e, undefined, 10 + i); floor(g, x0 + 5, y0, 1, 4, 'wood', 0x9c6b3e, undefined, 20 + i);
      floor(g, x0 + 6, y0, 3, 4, 'checker', 0xf1f1f1, 0x333344, 30 + i); floor(g, x0, y0 + 4, 5, 4, 'carpet', 0x7d6b9e, undefined, 40 + i);
      floor(g, x0 + 5, y0 + 4, 4, 4, 'checker', 0xffffff, 0x9fc9dd, 50 + i); floor(g, x0, y0 + 8, 9, 2, 'grass', 0x5aa64f, undefined, 60 + i);
      wallAlongX(g, y0, x0, x0 + 9, wp, { h: 44, kind: 'paper', windows: [1.4, 7.2], doors: [5.15], posters: [{ at: 3.3, colour: 0xe63946 }] });
      wallAlongY(g, x0, y0, y0 + 8, wp, { h: 44, kind: 'paper', windows: [5.5] });
      box(g, x0 + 5, y0 + 4, 4, 0.08, 18, shadeC(wp, 0.9)); box(g, x0, y0 + 4, 4.2, 0.08, 18, shadeC(wp, 0.9)); box(g, x0 + 5, y0 + 4, 0.08, 4, 18, shadeC(wp, 0.9)); box(g, x0 + 4.95, y0, 0.08, 3, 18, shadeC(wp, 0.9));
      fenceY(g, x0 + 9, y0 + 8, y0 + 10, 0x8b5e3c); fence(g, x0, x0 + 9, y0 + 10, 0x8b5e3c);
      rug(g, x0 + 0.8, y0 + 1.4, 2.6, 1.0, 0xc0392b); tv(g, x0 + 1.3, y0 + 0.2, true); sofa(g, x0 + 0.6, y0 + 2.45, 2.8, 0xd65a5a); plant(g, x0 + 4.2, y0 + 0.3); lamp(g, x0 + 3.8, y0 + 2.6);
      counter(g, x0 + 6.1, y0 + 0.15, 1.9, false); fridge(g, x0 + 8.25, y0 + 0.15); table(g, x0 + 6.95, y0 + 2.0, 0.9, 0.7, 0x8b5e3c, 0);
      sink(g, x0 + 5.3, y0 + 4.15); mirror(g, x0 + 7.4, y0 + 4.1, 'x'); bath(g, x0 + 5.2, y0 + 5.9); toilet(g, x0 + 8.3, y0 + 6.9); radiator(g, x0 + 0.3, y0 + 4.12);
      bench(g, x0 + 3, y0 + 9.1); plant(g, x0 + 0.4, y0 + 9.3, true); plant(g, x0 + 8.2, y0 + 8.3, true);
    }
    // text
    const put = (t: string, x: number, y: number, size = 11, col = 0xffffff) => { const l = label(t, size, col); const p = iso(x, y); l.position.set(p.x, p.y); this.labels.addChild(l); return l; };
    const sl = label('THE LABEL', 14, 0x1b1430); sl.style.stroke = { color: 0xff5fa2, width: 0 }; const sp = iso(7, 0); sl.position.set(sp.x, sp.y - 61); this.labels.addChild(sl);
    put('FRONT GATE · FANS', 14.5, 10.5, 9, 0x1b1430); put('OFFICE', 12, 11.2, 9, 0x1b1430); put('ELM TERRACE', 17, 14, 12, 0xffd23f); put('BUS STOP', MAP_W - 1, 15.8, 9, 0xffd23f);
  }

  private drawRooms(g: Label) {
    const sig = g.rooms.map(r => `${r.id}${r.x}${r.y}`).join();
    if (sig === this.roomSig) return; this.roomSig = sig; const G = this.roomsG; G.clear();
    for (const l of this.labels.children.filter(c => c.label === 'room')) l.destroy();
    for (const r of g.rooms) {
      const d = ROOMS[r.type], wc = shadeC(d.colour, 0.9);
      const fk: Record<RoomType, [FloorKind, number, number?]> = { vocal: ['carpet', 0x34345a], dance: ['parquet', 0xc49a6c], styling: ['checker', 0xf7c8dc, 0xffffff], pr: ['carpet', 0x3f7d5c], canteen: ['checker', 0xf1e3b8, 0xd96c3c] };
      floor(G, r.x, r.y, r.w, r.h, fk[r.type][0], fk[r.type][1], fk[r.type][2], r.x * 13 + r.y);
      wallAlongX(G, r.y, r.x, r.x + r.w, wc, { h: 26, kind: r.type === 'vocal' ? 'panel' : r.type === 'canteen' ? 'tile' : 'paper' }); wallAlongY(G, r.x, r.y, r.y + r.h, wc, { h: 26, kind: r.type === 'vocal' ? 'panel' : 'paper' });
      if (r.type === 'vocal') { foam(G, r.x + 0.2, r.x + r.w - 0.2, r.y + 0.02); mixingDesk(G, r.x + 0.3, r.y + 0.3); speaker(G, r.x + r.w - 0.5, r.y + 0.2); mic(G, r.x + r.w * 0.55, r.y + r.h * 0.6); mic(G, r.x + r.w * 0.3, r.y + r.h * 0.75); }
      if (r.type === 'dance') { for (let a = r.x + 0.2; a < r.x + r.w - 0.6; a += 0.7) mirror(G, a, r.y + 0.03, 'x', 14); barre(G, r.x + 0.2, r.x + r.w - 0.2, r.y); speaker(G, r.x + 0.1, r.y + r.h - 0.5); speaker(G, r.x + r.w - 0.45, r.y + r.h - 0.5); }
      if (r.type === 'styling') { salonChair(G, r.x + 0.4, r.y + 0.5); salonChair(G, r.x + 1.6, r.y + 0.5); mirror(G, r.x + 0.4, r.y + 0.03, 'x', 14); mirror(G, r.x + 1.6, r.y + 0.03, 'x', 14); plant(G, r.x + r.w - 0.4, r.y + 0.2); }
      if (r.type === 'pr') { desk(G, r.x + 0.3, r.y + 0.3); desk(G, r.x + 1.6, r.y + 0.3); filing(G, r.x + r.w - 0.5, r.y + r.h - 0.5); plant(G, r.x + 0.1, r.y + r.h - 0.4); }
      if (r.type === 'canteen') { counter(G, r.x + 0.2, r.y + 0.1, r.w - 0.4, true); table(G, r.x + 0.6, r.y + 1.0, 0.8, 0.6, 0xf1f1f1, 2); bin(G, r.x + r.w - 0.35, r.y + r.h - 0.35); }
      const l = label(d.name.toUpperCase(), 10); l.label = 'room'; const p = iso(r.x + r.w / 2, r.y + r.h); l.position.set(p.x, p.y - 4); this.labels.addChild(l);
    }
  }
  private drawHouses(g: Label) {
    const acts = Object.values(g.acts);
    const sig = acts.map(a => `${a.house}${a.name}${a.houseItems.join('')}${a.memberIds.length}${a.colour}`).join('|');
    if (sig === this.houseSig) return; this.houseSig = sig; const G = this.houseG; G.clear();
    for (const l of this.labels.children.filter(c => c.label === 'house')) l.destroy();
    for (let i = 0; i < 3; i++) {
      const a = acts.find(x => x.house === i), x0 = HOUSE_X(i), y0 = HOUSE_Y;
      const t = label(a ? `${14 + i * 2} ELM TERRACE · ${a.name.toUpperCase()}` : `${14 + i * 2} · TO LET: SIGN AN ACT`, 10, a ? a.colour : 0xff9f1c); t.label = 'house';
      const p = iso(x0 + 4.5, y0 - 0.9); t.position.set(p.x, p.y - 40); this.labels.addChild(t);
      if (!a) { quad(G, x0, y0, 9, 10, 0x2a2340, 0.85); for (let k = 0; k < 4; k++) box(G, x0 + 1 + k * 2, y0 + 3 + (k % 2) * 3, 1.2, 1.2, 12, 0x8b6b4a); const q = iso(x0 + 5.5, y0 + 0.4); G.rect(q.x - 2, q.y - 46, 4, 40).fill(0x6b4f3a); G.rect(q.x - 26, q.y - 60, 52, 20).fill(0xff9f1c).stroke({ width: 1, color: 0x1b1430 }); continue; }
      const n = Math.max(4, a.memberIds.length), fancy = a.houseItems.includes('beds');
      for (let j = 0; j < n; j++) bed(G, x0 + 0.45 + (j % 3) * 1.5, y0 + 4.75 + Math.floor(j / 3) * 1.7, a.colour, fancy);
      if (a.houseItems.includes('console')) box(G, x0 + 2.0, y0 + 0.75, 0.4, 0.25, 3, 0x111111);
      phone(G, x0 + 5.3, y0 + 0.85, a.houseItems.includes('landline'));
      if (a.houseItems.includes('kitchen')) counter(G, x0 + 6.1, y0 + 0.15, 1.9, true);
      if (a.houseItems.includes('lock')) { const q = iso(x0 + 5.2, y0 + 4.6); G.rect(q.x - 3, q.y - 18, 6, 6).fill(0xffd23f); }
      // the band's poster on their own living room wall
      const pp = [...[x0 + 3.3, y0], ...[x0 + 3.8, y0]]; void pp;
    }
  }

  private tex(id: string, look: Member['look'], pose: Pose, face: Face, placard?: number) {
    const key = `${id}|${pose}|${face}|${placard ?? ''}|${JSON.stringify(look)}`; let t = this.textures.get(key);
    if (!t) { t = Texture.from(drawPerson(look, pose, face, placard)); t.source.scaleMode = 'nearest'; this.textures.set(key, t); }
    return t;
  }
  private sprite(id: string, onTap?: () => void) {
    let c = this.sprites.get(id);
    if (!c) {
      c = new Container(); const shadow = new Graphics().ellipse(0, 0, 8, 3.5).fill({ color: 0, alpha: 0.3 }); const s = new Sprite(); s.label = 'body'; s.anchor.set(0.5, 1); s.scale.set(1.55);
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
      body.texture = this.tex(id, looksNow(g, m), pose, face); body.rotation = asleep ? -Math.PI / 2 : 0; body.y = asleep ? -4 : 0;
      const carried = this.carry?.moved && this.carry.id === id;
      if (carried) { body.texture = this.tex(id, looksNow(g, m), Math.floor(now / 120) % 2 ? 'cheer' : 'stand', 'sad'); body.rotation = Math.sin(now / 90) * 0.25; body.y = 0; const q = iso(this.carry!.x, this.carry!.y); c.position.set(q.x, q.y - 26); c.zIndex = 1e6; this.overhead(c, m, a.colour, false); return; }
      const p = iso(w.x, w.y), bob = !moving && /Rehears/.test(m.doing) ? Math.abs(Math.sin(now / 140 + w.x * 3)) * 8 : 0;
      c.position.set(p.x, p.y - bob); c.zIndex = p.y;
      this.overhead(c, m, a.colour, asleep);
      // Perfect Blue: the double walks the living room at night once the public self has split off
      if (m.split > 50 && (h >= 23 || h < 4) && asleep) {
        const did = `${id}-double`; seen.add(did); const dc = this.sprite(did); const db = dc.getChildByLabel('body') as Sprite;
        db.texture = this.tex(id, looksNow(g, m), Math.floor(now / 300) % 2 ? 'walk1' : 'walk2', 'happy');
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
    if (this.bubble) { const c = this.sprites.get(this.bubble.id); if (!c || now > this.bubble.until) { this.bubble.t.destroy({ children: true }); this.bubble = null; } else { const gp = c.getGlobalPosition(); this.bubble.t.position.set(gp.x, gp.y - 42 * this.world.scale.x); } }
  }
  private overhead(c: Container, m: Member, colour: number, asleep: boolean) {
    let tag = c.getChildByLabel('tag') as Text | null, icon = c.getChildByLabel('icon') as Text | null;
    const name = m.name.split(' ')[0];
    if (!tag) { tag = label(name, 8, colour); tag.label = 'tag'; tag.position.set(0, 8); c.addChild(tag); }
    tag.style.fontSize = this.selected === m.id ? 11 : 8; tag.visible = this.selected === m.id || this.world.scale.x > 0.9; tag.text = this.selected === m.id ? `▶ ${name}` : name;
    const ic = asleep ? 'z' : m.stress > 75 ? '!!' : m.want ? '?' : m.moodlets.some(x => x.v >= 15) ? '♥' : '';
    if (!icon) { icon = label('', 12, 0xffd23f); icon.label = 'icon'; icon.position.set(0, -44); c.addChild(icon); }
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
  /** Zoom by a factor around the middle of the screen (the + and − buttons). */
  zoomCentre(f: number) { this.zoomAt(this.app.screen.width / 2, this.app.screen.height / 2, f); }
  /** Fly the camera to someone and zoom in close. */
  focusOn(id: string, scale = 2.2) {
    const w = this.walkers.get(id); if (!w || !w.visible) return false;
    const c = iso(w.x, w.y); this.world.scale.set(scale); this.world.x = this.app.screen.width / 2 - c.x * scale; this.world.y = this.app.screen.height / 2 - (c.y - 20) * scale; return true;
  }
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
