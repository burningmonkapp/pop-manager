// Two isometric places: the church hall (work) and the band's terrace house (life).
// Placeholder art: tinted tiles, low walls, prop blocks with icons, simple figures.
import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { drawPerson, lookFromId, type Face, type Pose } from '../shared/sprites';
import type { Look } from '../shared/look';
import { HALL, HOUSE, OBJ, canBuild, type Game, type Member, type ObjType } from '../sim/world';

const TW = 64, TH = 32, WALL = 30;
export type Place = 'hall' | 'house';
const iso = (x: number, y: number) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
const shade = (c: number, f: number) => (Math.min(255, ((c >> 16) & 255) * f) << 16) | (Math.min(255, ((c >> 8) & 255) * f) << 8) | Math.min(255, (c & 255) * f);
const label = (t: string, size = 11, fill = 0xffffff) => { const x = new Text({ text: t, style: { fontFamily: 'Arial Black, Arial', fontSize: size, fill, stroke: { color: 0x1b1430, width: 3 } } }); x.anchor.set(0.5); return x; };

function tile(g: Graphics, x: number, y: number, fill: number, line = 0x00000022) {
  const a = iso(x, y), b = iso(x + 1, y), c = iso(x + 1, y + 1), d = iso(x, y + 1);
  g.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]).fill(fill).stroke({ width: 1, color: line & 0xffffff, alpha: 0.25 });
}
function backWalls(g: Graphics, x0: number, y0: number, x1: number, y1: number, col: number, h = WALL) {
  const a = iso(x0, y0), b = iso(x1, y0), d = iso(x0, y1);
  g.poly([a.x, a.y, b.x, b.y, b.x, b.y - h, a.x, a.y - h]).fill(shade(col, 0.95));
  g.poly([a.x, a.y, d.x, d.y, d.x, d.y - h, a.x, a.y - h]).fill(shade(col, 0.75));
}
function block(g: Graphics, x: number, y: number, w: number, d: number, h: number, col: number) {
  const p = (px: number, py: number, pz = 0) => { const q = iso(px, py); return [q.x, q.y - pz]; };
  g.poly([...p(x, y + d), ...p(x + w, y + d), ...p(x + w, y + d, h), ...p(x, y + d, h)]).fill(shade(col, 0.7));
  g.poly([...p(x + w, y), ...p(x + w, y + d), ...p(x + w, y + d, h), ...p(x + w, y, h)]).fill(shade(col, 0.85));
  g.poly([...p(x, y, h), ...p(x + w, y, h), ...p(x + w, y + d, h), ...p(x, y + d, h)]).fill(col);
}

export class Scenes {
  app = new Application();
  place: Place = 'hall';
  roots: Record<Place, Container> = { hall: new Container(), house: new Container() };
  private dyn: Record<Place, Container> = { hall: new Container(), house: new Container() };
  private ghost = new Graphics();
  private objLayer = new Container();
  private litterG = new Graphics();
  private figures = new Map<string, Container>();
  private fx = new Container();
  private bubble: { t: Text; until: number } | null = null;
  buildType: ObjType | null = null;
  onBuild: (t: ObjType, x: number, y: number) => void = () => {};
  onPick: (kind: 'member' | 'fan' | 'obj', id: string) => void = () => {};
  private game!: Game;
  private objSig = '';

  async init(el: HTMLElement) {
    await this.app.init({ resizeTo: el, background: '#17112b', antialias: true });
    el.appendChild(this.app.canvas);
    for (const p of ['hall', 'house'] as Place[]) { this.dyn[p].sortableChildren = true; this.app.stage.addChild(this.roots[p]); }
    this.drawHall(); this.drawHouse();
    this.roots.hall.addChild(this.ghost, this.litterG, this.objLayer, this.dyn.hall); this.roots.house.addChild(this.dyn.house);
    this.app.stage.addChild(this.fx);
    this.app.stage.eventMode = 'static'; this.app.stage.hitArea = this.app.screen;
    this.app.stage.on('pointermove', e => this.hover(e.global.x, e.global.y));
    this.app.stage.on('pointertap', e => this.tap(e.global.x, e.global.y));
    this.app.renderer.on('resize', () => this.fit()); this.fit(); this.show('hall');
  }
  show(p: Place) { this.place = p; this.roots.hall.visible = p === 'hall'; this.roots.house.visible = p === 'house'; this.ghost.clear(); this.fit(); }

  private fit() {
    const [w, h] = this.place === 'hall' ? [HALL.w, HALL.h] : [HOUSE.w, HOUSE.h];
    const ww = (w + h) * TW / 2, wh = (w + h) * TH / 2 + WALL + 40;
    const s = Math.min(this.app.screen.width / (ww + 30), this.app.screen.height / (wh + 30));
    const r = this.roots[this.place]; r.scale.set(s);
    r.x = (this.app.screen.width - ww * s) / 2 + h * TW / 2 * s; r.y = (this.app.screen.height - wh * s) / 2 + (WALL + 30) * s;
  }
  private toGrid(sx: number, sy: number) {
    const p = this.roots[this.place].toLocal({ x: sx, y: sy });
    return { x: Math.floor((p.x / (TW / 2) + p.y / (TH / 2)) / 2), y: Math.floor((p.y / (TH / 2) - p.x / (TW / 2)) / 2) };
  }

  private drawHall() {
    const g = new Graphics(), H = HALL, b = H.building, r = H.rehearsal, c = H.carpark;
    for (let y = 0; y < H.h; y++) for (let x = 0; x < H.w; x++) {
      const inB = x < b.x1 && y < b.y1, inR = x < r.x1 && y < r.y1, inC = x >= c.x0 && y >= c.y0;
      tile(g, x, y, inR ? ((x + y) % 2 ? 0x8a5a3c : 0x7d5236) : inB ? ((x + y) % 2 ? 0x6b6f86 : 0x62667c) : inC ? 0x4a4a52 : ((x + y) % 2 ? 0x3f7a3a : 0x3a7236));
    }
    for (let x = c.x0; x < c.x1; x++) { const a = iso(x + 0.5, c.y0 + 2.5); g.rect(a.x - 1, a.y - 6, 2, 12).fill(0xdddddd); }
    backWalls(g, b.x0, b.y0, b.x1, b.y1, 0xb9a27a, WALL * 1.4);
    block(g, r.x1 - 0.1, r.y0, 0.1, r.y1 - 0.6, 18, 0xa9926a); block(g, r.x0, r.y1 - 0.1, r.x1 - 0.6, 0.1, 18, 0xa9926a);
    // the church window and the rehearsal mirror
    const wnd = iso(3.5, 0); g.roundRect(wnd.x - 12, wnd.y - 38, 24, 28, 10).fill(0x7ac7ff).stroke({ width: 3, color: 0x5a4630 });
    const mir = iso(0, 2); g.rect(mir.x - 4, mir.y - 34, 8, 26).fill(0xcfe8ff);
    // bus stop and coach bay
    const bs = iso(H.busStop.x, H.busStop.y); g.rect(bs.x - 2, bs.y - 30, 4, 30).fill(0xffd23f);
    const cb = iso(H.coach.x, H.coach.y); g.roundRect(cb.x - 34, cb.y - 26, 68, 22, 6).fill(0xff9f1c).stroke({ width: 2, color: 0x1b1430 });
    this.roots.hall.addChild(g);
    const t1 = label('REHEARSAL ROOM', 10); const p1 = iso(2, 2.4); t1.position.set(p1.x, p1.y); this.roots.hall.addChild(t1);
    const t2 = label('ST MARY’S CHURCH HALL', 11, 0xffe6a7); const p2 = iso(5.6, 4.6); t2.position.set(p2.x, p2.y); this.roots.hall.addChild(t2);
    const t3 = label('MINIBUS', 9, 0xffd23f); t3.position.set(bs.x, bs.y + 10); this.roots.hall.addChild(t3);
    const t4 = label('COACH BAY · FANS', 9, 0xffbf69); t4.position.set(cb.x, cb.y + 12); this.roots.hall.addChild(t4);
  }

  private drawHouse() {
    const g = new Graphics(), H = HOUSE;
    for (let y = 0; y < H.h; y++) for (let x = 0; x < H.w; x++) {
      const bed = x < 5 && y < 4, bath = x >= 5 && x < 7 && y < 3, kit = x >= 7 && y < 4;
      tile(g, x, y, bed ? 0x6d5a8c : bath ? 0xbfd7df : kit ? ((x + y) % 2 ? 0xe6dcc8 : 0xd6ccb6) : 0x8a6a4a);
    }
    backWalls(g, 0, 0, H.w, H.h, 0xd8b4a0, WALL * 1.3);
    block(g, 5, 0, 0.08, 3, 22, 0xc8a490); block(g, 7, 0, 0.08, 4, 22, 0xc8a490); block(g, 0, 4, 4.3, 0.08, 22, 0xc8a490); block(g, 5, 3, 0.08, 1, 22, 0xc8a490);
    H.beds.forEach(b => block(g, b.x - 0.45, b.y - 0.35, 0.9, 0.7, 10, 0x9d8df1));
    block(g, H.fridge.x - 0.3, H.fridge.y - 0.3, 0.6, 0.6, 34, 0xf1f1f1); block(g, H.table.x - 0.5, H.table.y - 0.4, 1, 0.8, 12, 0x8b5e3c);
    block(g, H.sofa.x - 1, H.sofa.y - 0.35, 2, 0.7, 12, 0xd65a5a); block(g, H.tv.x - 0.5, H.tv.y - 0.15, 1, 0.3, 20, 0x222222);
    block(g, H.radio.x - 0.25, H.radio.y - 0.2, 0.5, 0.4, 10, 0xff9f1c);
    const m = iso(H.mirror.x, 0); g.rect(m.x - 9, m.y - 40, 18, 26).fill(0xdff3ff).stroke({ width: 2, color: 0x8a8a8a });
    this.roots.house.addChild(g);
    const lab = (t: string, x: number, y: number) => { const l = label(t, 9, 0xffffff); const p = iso(x, y); l.position.set(p.x, p.y); l.alpha = 0.8; this.roots.house.addChild(l); };
    lab('BEDROOM', 2.4, 3.4); lab('BATH', 6, 2.4); lab('KITCHEN', 8.5, 3.4); lab('LIVING ROOM', 5, 6.8);
    const r = label('📻', 14); const rp = iso(H.radio.x, H.radio.y); r.position.set(rp.x, rp.y - 22); this.roots.house.addChild(r);
  }

  private drawObjects(g: Game) {
    const sig = g.objects.map(o => `${o.id}${o.x}${o.y}`).join();
    if (sig === this.objSig) return; this.objSig = sig;
    this.objLayer.removeChildren().forEach(c => c.destroy({ children: true }));
    for (const o of [...g.objects].sort((a, b) => a.x + a.y - b.x - b.y)) {
      const c = new Container(); const gr = new Graphics(); const d = OBJ[o.type];
      tile(gr, o.x, o.y, shade(d.colour, 0.45));
      block(gr, o.x + 0.15, o.y + 0.15, 0.7, 0.7, o.type === 'loo' ? 34 : o.type === 'bin' ? 10 : 16, d.colour);
      c.addChild(gr);
      const ic = label(d.icon, 16); const p = iso(o.x + 0.5, o.y + 0.5); ic.position.set(p.x, p.y - (o.type === 'loo' ? 44 : 28)); c.addChild(ic);
      c.eventMode = 'static'; c.cursor = 'pointer'; c.on('pointertap', e => { if (this.buildType) return; e.stopPropagation(); this.onPick('obj', o.id); });
      this.objLayer.addChild(c);
    }
  }

  private textures = new Map<string, Texture>();
  private figure(id: string, col: number, small: boolean, place: Place, onTap: () => void) {
    let c = this.figures.get(id);
    if (!c) {
      c = new Container(); c.eventMode = 'static'; c.cursor = 'pointer'; c.on('pointertap', e => { e.stopPropagation(); onTap(); });
      const sh = new Graphics().ellipse(0, 0, small ? 7 : 10, small ? 3 : 4).fill({ color: 0, alpha: 0.35 });
      const b = new Sprite(); b.label = 'body'; b.anchor.set(0.5, 1); b.scale.set(small ? 1.6 : 2.2);
      c.addChild(sh, b); this.figures.set(id, c); this.dyn[place].addChild(c);
      (c as Container & { look?: Look }).look = { ...lookFromId(id.replace(/-(refl|double)$/, '')), ...(small ? {} : { top: col }) };
    }
    if (c.parent !== this.dyn[place]) this.dyn[place].addChild(c);
    return c;
  }
  /** Set the pixel sprite for a figure: pose, face and, for fans, a placard. */
  private body(c: Container, pose: Pose, face: Face, placard?: number) {
    const look = (c as Container & { look?: Look }).look!, key = `${JSON.stringify(look)}|${pose}|${face}|${placard ?? ''}`;
    let t = this.textures.get(key); if (!t) { t = Texture.from(drawPerson(look, pose, face, placard)); t.source.scaleMode = 'nearest'; this.textures.set(key, t); }
    (c.getChildByLabel('body') as Sprite).texture = t;
  }

  render(g: Game, now: number) {
    this.game = g; this.drawObjects(g);
    // litter
    this.litterG.clear();
    for (const l of g.litter) { const p = iso(l.x, l.y); this.litterG.rect(p.x - 3, p.y - 2, 6, 4).fill(0xf8f8f8).stroke({ width: 1, color: 0x999999 }); }
    const seen = new Set<string>();
    // members
    for (const m of g.members) {
      if (m.quit || m.loc === 'away') continue;
      const place: Place = m.loc === 'hall' ? 'hall' : 'house';
      const c = this.figure(m.id, m.colour, false, place, () => this.onPick('member', m.id)); seen.add(m.id);
      const p = iso(m.x, m.y); const moving = m.x !== m.tx || m.y !== m.ty;
      const sleeping = m.doing.startsWith('Asleep');
      c.position.set(p.x, p.y - (moving ? Math.abs(Math.sin(now / 90)) * 2 : m.doing.startsWith('Rehears') ? Math.abs(Math.sin(now / 120 + m.x)) * 6 : 0));
      c.rotation = sleeping ? -1.35 : 0; c.zIndex = p.y;
      const face: Face = sleeping ? 'asleep' : m.stress > 70 ? 'angry' : m.stress < 30 && m.needs.fun > 50 ? 'happy' : m.needs.sleep < 25 ? 'sad' : 'ok';
      this.body(c, moving ? (Math.floor(now / 160) % 2 ? 'walk1' : 'walk2') : /Signing/.test(m.doing) ? 'sit' : /Rehears/.test(m.doing) && Math.floor(now / 500) % 3 === 0 ? 'cheer' : /TV|Eating|Lunch/.test(m.doing) ? 'sit' : 'stand', face);
      this.nameTag(c, m);
      this.publicSelf(m, now, seen);
    }
    // fans
    for (const f of g.fans) {
      const fav = g.members.find(m => m.id === f.fav);
      const c = this.figure(f.id, fav?.colour ?? 0xffffff, true, 'hall', () => this.onPick('fan', f.id)); seen.add(f.id);
      const p = iso(f.x, f.y); c.position.set(p.x, p.y - (f.state === 'walk' || f.state === 'leave' ? Math.abs(Math.sin(now / 80 + f.x)) * 2 : f.mood > 75 ? Math.abs(Math.sin(now / 70)) * 4 : 0)); c.zIndex = p.y;
      c.alpha = f.mood < 25 ? 0.7 : 1;
      const walking = f.state === 'walk' || f.state === 'leave';
      this.body(c, walking ? (Math.floor(now / 170 + f.x) % 2 ? 'walk1' : 'walk2') : f.mood > 75 && Math.floor(now / 350 + f.x * 3) % 2 ? 'cheer' : 'stand', f.mood > 70 ? 'happy' : f.mood < 30 ? 'angry' : 'ok', f.kind === 'screamer' ? fav?.colour : undefined);
    }
    // staff
    for (const s of g.staff) {
      const c = this.figure(s.id, s.type === 'cleaner' ? 0x8d99ae : 0xe9c46a, false, 'hall', () => {}); seen.add(s.id);
      const p = iso(s.x, s.y); c.position.set(p.x, p.y); c.zIndex = p.y; this.body(c, Math.floor(now / 200) % 2 ? 'walk1' : 'walk2', 'ok');
    }
    for (const [id, c] of this.figures) if (!seen.has(id)) { c.destroy({ children: true }); this.figures.delete(id); }
    if (this.bubble && now > this.bubble.until) { this.bubble.t.destroy(); this.bubble = null; }
  }

  private nameTag(c: Container, m: Member) {
    let t = c.getChildByLabel('tag') as Text | null;
    const icon = m.condition === 'frosted' ? '💇 ' : m.condition === 'keychange' ? '🎵 ' : '';
    const mood = m.stress > 70 ? ' 💢' : m.needs.sleep < 20 ? ' 💤' : m.needs.food < 20 ? ' 🍔' : '';
    const text = `${icon}${m.name}${mood}`;
    if (!t) { t = label(text, 10); t.label = 'tag'; t.position.set(0, 12); c.addChild(t); }
    if (t.text !== text) t.text = text;
  }

  /** Perfect Blue: the mirror reflection lags; past a point the public self walks the house at night. */
  private publicSelf(m: Member, now: number, seen: Set<string>) {
    const hist = m.lagHistory ?? [];
    const atMirror = m.loc === 'house' && m.doing.startsWith('Staring');
    if (atMirror) {
      const id = `${m.id}-refl`; seen.add(id);
      const lag = m.split > 35 ? hist[0] ?? m : m;
      const c = this.figure(id, m.colour, false, 'house', () => this.onPick('member', m.id));
      const base = iso(HOUSE.mirror.x, 0.05); const dx = (lag.x - HOUSE.mirror.x) * 10;
      c.position.set(base.x + dx, base.y - 14); c.scale.set(0.55); c.alpha = 0.55; c.zIndex = -1; this.body(c, 'stand', 'ok');
    }
    const h = Math.floor(this.game.minute / 60) % 24;
    if (m.split > 50 && m.loc === 'house' && (h >= 23 || h < 4)) {
      const id = `${m.id}-double`; seen.add(id);
      const c = this.figure(id, m.colour, false, 'house', () => this.onPick('member', m.id));
      const p = iso(4.5 + Math.sin(now / 2600) * 3, 5.8 + Math.cos(now / 3100) * 0.7);
      c.position.set(p.x, p.y); c.zIndex = p.y; c.alpha = 0.18 + 0.22 * Math.abs(Math.sin(now / 150)); this.body(c, Math.floor(now / 300) % 2 ? 'walk1' : 'walk2', 'happy');
    }
  }

  say(text: string, entity: { x: number; y: number }, place: Place) {
    if (place !== this.place) return;
    this.bubble?.t.destroy();
    const t = new Text({ text, style: { fontFamily: 'Arial', fontSize: 12, fill: 0x1b1430, wordWrap: true, wordWrapWidth: 160 } });
    t.anchor.set(0.5, 1);
    const r = this.roots[place]; const p = iso(entity.x, entity.y); const gp = r.toGlobal({ x: p.x, y: p.y - 46 });
    t.position.set(gp.x, gp.y);
    const bg = new Graphics(); bg.roundRect(-t.width / 2 - 8, -t.height - 6, t.width + 16, t.height + 12, 8).fill(0xffffff).stroke({ width: 2, color: 0x1b1430 });
    t.addChildAt(bg, 0); bg.position.set(0, 0);
    this.fx.addChild(t); this.bubble = { t, until: performance.now() + 3500 };
  }

  coin(entity: { x: number; y: number }, amount: string) {
    if (this.place !== 'hall') return;
    const r = this.roots.hall; const p = iso(entity.x, entity.y); const gp = r.toGlobal({ x: p.x, y: p.y - 40 });
    const t = label(amount, 13, 0xffd23f); t.position.set(gp.x, gp.y); this.fx.addChild(t);
    const t0 = performance.now(); const tick = () => { const k = (performance.now() - t0) / 900; t.y = gp.y - k * 30; t.alpha = 1 - k; if (k < 1) requestAnimationFrame(tick); else t.destroy(); }; tick();
  }

  private hover(sx: number, sy: number) {
    this.ghost.clear();
    if (!this.buildType || this.place !== 'hall' || !this.game) return;
    const { x, y } = this.toGrid(sx, sy); if (x < 0 || y < 0 || x >= HALL.w || y >= HALL.h) return;
    tile(this.ghost, x, y, canBuild(this.game, x, y) ? 0x5bff9b : 0xff4d6d, 0xffffff); this.ghost.alpha = 0.55;
  }
  private tap(sx: number, sy: number) {
    if (!this.buildType || this.place !== 'hall') return;
    const { x, y } = this.toGrid(sx, sy); this.onBuild(this.buildType, x, y);
  }
}
