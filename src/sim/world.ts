import type { Wardrobe } from '../shared/look';
import { MEMBERS as PAPRIKA, SONGS as PAPRIKA_SONGS } from '../shared/paprika';
// Level 1: The Church Hall. Paprika, five of them, a terraced house and a hired church hall.
// The sim ticks once per game minute. Pure TypeScript: no rendering in here.

export type Loc = 'hall' | 'house' | 'away';
export type Plan = 'rehearse' | 'signing' | 'rest';
export type Trait = 'sweet' | 'wild' | 'shy' | 'brainy' | 'athletic';
export type Role = 'cute' | 'bad' | 'quiet' | 'clever' | 'sporty';
export type ObjType = 'signing' | 'merch' | 'tea' | 'loo' | 'bin' | 'salon';
export type Condition = 'frosted' | 'keychange' | null;

export const OBJ: Record<ObjType, { name: string; cost: number; icon: string; colour: number; blurb: string }> = {
  signing: { name: 'Signing table', cost: 300, icon: '✍', colour: 0xff5fa2, blurb: 'A member sits here on signing days. Fans queue for their favourite.' },
  merch:   { name: 'Merch stall',   cost: 800, icon: '👕', colour: 0x9b5de5, blurb: 'Posters and T-shirts. Price lever on the Levers tab.' },
  tea:     { name: 'Tea urn',       cost: 150, icon: '☕', colour: 0xc7b13a, blurb: 'Mums want tea. So does the band at lunch.' },
  loo:     { name: 'Portaloo',      cost: 400, icon: '🚻', colour: 0x52d6ff, blurb: 'Without one, fans leave early and complain to the paper.' },
  bin:     { name: 'Bin',           cost: 50,  icon: '🗑', colour: 0x6c757d, blurb: 'Fans bin litter if one is close by.' },
  salon:   { name: 'Salon chair',   cost: 500, icon: '💇', colour: 0x4cb782, blurb: 'With a stylist hired, cures Frosted Tips.' },
};
export const STAFF = {
  cleaner: { name: 'Cleaner', wage: 120, blurb: 'Picks up litter on the hall grounds.' },
  stylist: { name: 'Stylist', wage: 180, blurb: 'Works the salon chair. Needed to cure Frosted Tips.' },
} as const;
export type StaffType = keyof typeof STAFF;

export const ROLE_NAME: Record<Role, string> = { cute: 'The cute one', bad: 'The bad one', quiet: 'The quiet one', clever: 'The clever one', sporty: 'The sporty one' };
export const TRAIT_TEXT: Record<Trait, string> = { sweet: 'Sweet, wants to be liked', wild: 'Restless, hates rules', shy: 'Private, anxious under attention', athletic: 'Competitive, physical', brainy: 'Sharp, questions everything' };
const FITS: Record<Trait, Role> = { sweet: 'cute', wild: 'bad', shy: 'quiet', brainy: 'clever', athletic: 'sporty' };
export const CONDITION: Record<'frosted' | 'keychange' | 'mirror', { name: string; text: string; cure: string }> = {
  frosted: { name: 'Frosted Tips', text: "Hair has gone crunchy and they can't stop touching it. Fans notice.", cure: 'Salon chair with a stylist' },
  keychange: { name: 'Key Change Fever', text: 'Every song they sing goes up a tone. Every time.', cure: 'A rest day at home' },
  mirror: { name: 'Mirror Lag', text: 'Their reflection is a beat behind them.', cure: 'No room cures this. Ease off the role.' },
};

// ----- maps (tile coordinates) -----
export const HALL = { w: 16, h: 11, building: { x0: 0, y0: 0, x1: 7, y1: 6 }, rehearsal: { x0: 0, y0: 0, x1: 4, y1: 4 },
  carpark: { x0: 12, y0: 6, x1: 16, y1: 11 }, coach: { x: 15.2, y: 8.5 }, busStop: { x: 8.5, y: 5.5 } };
export const HOUSE = { w: 10, h: 8,
  beds: [{ x: 0.8, y: 0.8 }, { x: 2.6, y: 0.8 }, { x: 0.8, y: 2.6 }, { x: 2.6, y: 2.6 }, { x: 4.2, y: 1.7 }],
  mirror: { x: 5.5, y: 0.7 }, fridge: { x: 8.6, y: 0.8 }, table: { x: 8.2, y: 2.4 }, sofa: { x: 2.5, y: 6.3 }, tv: { x: 2.5, y: 4.6 },
  radio: { x: 7.4, y: 5.2 }, door: { x: 9.3, y: 7.3 } };
export const REHEARSAL_SPOTS = [{ x: 1, y: 1 }, { x: 2.6, y: 1.2 }, { x: 1.2, y: 2.8 }, { x: 2.8, y: 2.8 }, { x: 1.9, y: 2.0 }];

export interface Needs { sleep: number; food: number; fun: number; privacy: number }
export interface Member {
  id: string; name: string; colour: number; trait: Trait; traitKnown: boolean; role: Role;
  needs: Needs; stress: number; split: number; condition: Condition; dance: number; vocals: number; fame: number;
  loc: Loc; x: number; y: number; tx: number; ty: number; doing: string; busy: number; quit: boolean;
  lagHistory?: { x: number; y: number }[];
}
export interface Obj { id: string; type: ObjType; x: number; y: number; queue: string[]; serving: string | null; timer: number; seat: string | null }
export interface Fan {
  id: string; x: number; y: number; tx: number; ty: number; fav: string; wants: ('sign' | 'merch' | 'tea' | 'loo')[];
  mood: number; bladder: number; target: string | null; state: 'walk' | 'queue' | 'served' | 'leave'; litterIn: number; thought: string; kind: 'screamer' | 'mum' | 'collector';
}
export interface Staff { id: string; type: StaffType; x: number; y: number; tx: number; ty: number; target: number | null }
export interface Song { id: string; title: string; style: import('../shared/song').SongStyle; demo?: { id: string; status: string; reason?: string } }
export interface Sub { who: string; text: string; at: number }
export interface Offer { kind: 'radio'; deadline: number; accepted: boolean; leaveAt: number; backAt: number; resolved: boolean }
export interface Gym { at: number; status: 'pending' | 'prep' | 'done'; grade?: string; score?: number; lines?: string[] }

export interface Game {
  version: 6; seed: number; rng: number; minute: number; money: number; fame: number;
  plan: Plan[]; members: Member[]; objects: Obj[]; fans: Fan[]; staff: Staff[]; litter: { x: number; y: number }[];
  levers: { merchPrice: number; teaPrice: number; signMinutes: number };
  thoughts: Record<string, number>; ledger: { minute: number; label: string; amount: number }[];
  subs: Sub[]; offer: Offer | null; gym: Gym; songs: Song[]; demoCredits: number;
  stats: { fansToday: number; fansTotal: number; signed: number; merchSold: number; teaSold: number }; wardrobe: Wardrobe;
  over: null | { won: boolean; text: string }; nextId: number; seenDouble: boolean; mirrorWarned: boolean;
}

// ----- rng -----
function rand(g: Game) { let t = (g.rng += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const pick = <T>(g: Game, a: readonly T[]) => a[Math.floor(rand(g) * a.length)];
const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const nid = (g: Game, p: string) => `${p}${g.nextId++}`;
export const hourOf = (m: number) => Math.floor(m / 60) % 24;
export const dayOf = (m: number) => Math.floor(m / 1440);
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const clock = (m: number) => `${DAYS[dayOf(m) % 7]} ${String(hourOf(m)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const dissonance = (m: Member) => (FITS[m.trait] === m.role ? 0 : m.trait === 'shy' && m.role === 'bad' ? 3 : m.trait === 'sweet' && m.role === 'bad' ? 2 : 1);

export function say(g: Game, who: string, text: string) { g.subs.push({ who, text, at: g.minute }); if (g.subs.length > 30) g.subs.shift(); }
function spend(g: Game, label: string, amount: number) { g.money += amount; g.ledger.push({ minute: g.minute, label, amount: Math.round(amount) }); if (g.ledger.length > 300) g.ledger.shift(); }
function think(g: Game, f: Fan, t: string) { f.thought = t; g.thoughts[t] = (g.thoughts[t] ?? 0) + 1; }

// ----- new game -----
export function newGame(seed = Math.floor(Math.random() * 1e9)): Game {
  const g: Game = {
    version: 6, seed, rng: seed, minute: 7 * 60, money: 4000, fame: 20, plan: ['rehearse', 'rehearse', 'rehearse', 'rehearse', 'rehearse', 'signing', 'rest'],
    members: [], objects: [], fans: [], staff: [], litter: [], levers: { merchPrice: 8, teaPrice: 1, signMinutes: 2 },
    thoughts: {}, ledger: [], subs: [], offer: null, gym: { at: 4 * 1440 + 14 * 60, status: 'pending' }, songs: [], demoCredits: 2,
    stats: { fansToday: 0, fansTotal: 0, signed: 0, merchSold: 0, teaSold: 0 }, over: null, nextId: 1, seenDouble: false, mirrorWarned: false, wardrobe: 'own',
  };
  const people: [string, number, Trait, Role][] = PAPRIKA.map(p => [p.name.split(' ')[0], p.colour, p.trait, p.role]);
  g.songs = PAPRIKA_SONGS.slice(0, 1).map((x, i) => ({ id: `song-p${i}`, title: x.title, style: { ...x.style }, demo: { id: x.demo, status: 'done' } }));
  people.forEach(([name, colour, trait, role], i) => {
    const b = HOUSE.beds[i];
    g.members.push({ id: `m${i}`, name, colour, trait, traitKnown: i === 1, role, needs: { sleep: 80, food: 60, fun: 60, privacy: 80 }, stress: 10, split: 0,
      condition: null, dance: 30 + rand(g) * 20, vocals: 30 + rand(g) * 20, fame: 0, loc: 'house', x: b.x, y: b.y, tx: b.x, ty: b.y, doing: 'Waking up', busy: 0, quit: false });
  });
  g.objects.push({ id: 'o0', type: 'signing', x: 9, y: 3, queue: [], serving: null, timer: 0, seat: null });
  say(g, 'Ron (A&R)', "Right. Paprika. Five of them, a church hall and four grand. Get them a school gym show on Friday graded B or better, and keep all five. Don't make me regret this.");
  say(g, 'Ron (A&R)', 'Fans turn up on signing days. Saturday is a signing day. Build them something to spend money on.');
  return g;
}

// ----- building -----
export function canBuild(g: Game, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= HALL.w || y >= HALL.h) return false;
  const r = HALL.rehearsal, c = HALL.carpark;
  if (x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1) return false;
  if (x >= c.x0 && x < c.x1 && y >= c.y0 && y < c.y1) return false;
  if (Math.abs(x + 0.5 - HALL.busStop.x) < 1 && Math.abs(y + 0.5 - HALL.busStop.y) < 1) return false;
  return !g.objects.some(o => o.x === x && o.y === y);
}
export function build(g: Game, type: ObjType, x: number, y: number): string | null {
  if (!canBuild(g, x, y)) return "Can't build there.";
  if (g.money < OBJ[type].cost) return "Can't afford it.";
  g.objects.push({ id: nid(g, 'o'), type, x, y, queue: [], serving: null, timer: 0, seat: null });
  spend(g, `Built ${OBJ[type].name}`, -OBJ[type].cost);
  return null;
}
export function sell(g: Game, id: string) {
  const o = g.objects.find(q => q.id === id); if (!o) return;
  for (const f of g.fans) if (f.target === id) { f.target = null; f.state = 'walk'; }
  g.objects = g.objects.filter(q => q !== o);
  spend(g, `Sold ${OBJ[o.type].name}`, Math.round(OBJ[o.type].cost * 0.5));
}
export function hire(g: Game, type: StaffType): string | null {
  if (g.staff.some(s => s.type === type)) return `You already have a ${STAFF[type].name.toLowerCase()}.`;
  g.staff.push({ id: nid(g, 's'), type, x: HALL.coach.x, y: HALL.coach.y, tx: 10, ty: 6, target: null });
  say(g, 'Tannoy', `A new ${STAFF[type].name.toLowerCase()} has started. Please make them feel welcome.`);
  return null;
}
export function fire(g: Game, type: StaffType) { g.staff = g.staff.filter(s => s.type !== type); }

export function setRole(g: Game, id: string, role: Role) {
  const m = g.members.find(q => q.id === id); if (!m || m.role === role) return;
  m.role = role; m.stress = clamp(m.stress + 4);
  if (FITS[m.trait] === role) { m.split = clamp(m.split - 15); m.traitKnown = true; say(g, 'Ron (A&R)', `${m.name} as ${ROLE_NAME[role].toLowerCase()}? Fine. Less to sell. But fine.`); }
}
export function talk(g: Game, id: string): string {
  const m = g.members.find(q => q.id === id); if (!m) return '';
  if (m.loc !== 'house' || hourOf(g.minute) < 18) return `${m.name} is busy. Catch them at home in the evening.`;
  m.stress = clamp(m.stress - 12); m.split = clamp(m.split - 4); m.traitKnown = true;
  return `You sit with ${m.name} for a while. ${TRAIT_TEXT[m.trait]}.`;
}

export function acceptOffer(g: Game) { if (g.offer && !g.offer.resolved) { g.offer.accepted = true; say(g, 'Tannoy', 'The band will leave for the radio station at 12:00.'); } }

// ----- the tick -----
const near = (ax: number, ay: number, bx: number, by: number, d = 0.25) => Math.abs(ax - bx) < d && Math.abs(ay - by) < d;
function step(e: { x: number; y: number; tx: number; ty: number }, speed: number) {
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
  if (d <= speed) { e.x = e.tx; e.y = e.ty; return true; }
  e.x += dx / d * speed; e.y += dy / d * speed; return false;
}

export function tick(g: Game) {
  if (g.over) return;
  g.minute++;
  const h = hourOf(g.minute), d = dayOf(g.minute), mm = g.minute % 60, plan = g.plan[d % 7];
  if (h === 0 && mm === 0 && d < 7) { g.thoughts = {}; g.stats.fansToday = 0; }
  if (d >= 7) return endLevel(g);

  events(g, d, h, mm);
  for (const m of g.members) if (!m.quit) memberTick(g, m, d, h, mm, plan);
  fanSpawn(g, h, plan, d);
  for (const f of [...g.fans]) fanTick(g, f, h);
  for (const o of g.objects) objTick(g, o);
  for (const s of g.staff) staffTick(g, s);
  if (h === 18 && mm === 0) payday(g);
}

function events(g: Game, d: number, h: number, mm: number) {
  // the radio emergency: Wednesday
  if (d === 2 && h === 9 && mm === 0 && !g.offer) {
    g.offer = { kind: 'radio', deadline: d * 1440 + 11 * 60 + 30, accepted: false, leaveAt: d * 1440 + 12 * 60, backAt: d * 1440 + 15 * 60, resolved: false };
    say(g, 'Tannoy', 'Phone call for the manager. Phone call for the manager.');
    say(g, 'Ron (A&R)', 'Local radio. Live session at one. They need an answer by half eleven. Take it.');
  }
  const o = g.offer;
  if (o && !o.resolved) {
    if (!o.accepted && g.minute >= o.deadline) { o.resolved = true; say(g, 'Ron (A&R)', "Too slow. They've booked a lad with a ukulele."); }
    if (o.accepted && g.minute === o.leaveAt) { for (const m of g.members) if (!m.quit) { m.loc = 'away'; m.doing = 'At the radio station'; } say(g, 'Tannoy', 'The band have left for the radio station.'); }
    if (o.accepted && g.minute === o.backAt) {
      o.resolved = true;
      const ms = g.members.filter(m => !m.quit);
      const v = ms.reduce((t, m) => t + m.vocals - (m.condition === 'keychange' ? 15 : 0), 0) / ms.length;
      const gain = v > 45 ? 10 : 6; g.fame += gain;
      for (const m of ms) { m.loc = 'hall'; m.x = HALL.busStop.x; m.y = HALL.busStop.y; m.tx = m.x; m.ty = m.y; m.split = clamp(m.split + 3); }
      say(g, 'Ron (A&R)', v > 45 ? 'Not bad. The DJ played it twice. Expect more fans.' : "Rough. Someone went up a key on their own. Still, it's airtime.");
      spend(g, 'Radio session fee', 150);
    }
  }
  // conditions
  if (h === 6 && mm === 0) {
    const ms = g.members.filter(m => !m.quit && !m.condition);
    if (ms.length && rand(g) < 0.3) { const m = pick(g, ms); m.condition = 'frosted'; say(g, 'Tannoy', `Could ${m.name} please stop touching their hair.`); }
    else if (ms.length && rand(g) < 0.15) { const m = pick(g, ms); m.condition = 'keychange'; say(g, 'Ron (A&R)', `${m.name} has Key Change Fever. Everything goes up a tone. Rest day cures it.`); }
  }
  // match day
  if (g.gym.status === 'pending' && g.minute === g.gym.at) { g.gym.status = 'prep'; say(g, 'Tannoy', 'The minibus for St Aldhelm’s school is waiting outside.'); }
  if (d === 4 && h === 9 && mm === 0 && g.gym.status === 'pending') say(g, 'Ron (A&R)', 'School gym today at two. This is the one that counts.');
}

function memberTick(g: Game, m: Member, d: number, h: number, mm: number, plan: Plan) {
  const n = m.needs;
  n.food = clamp(n.food - 0.06); n.fun = clamp(n.fun - 0.035); n.sleep = clamp(n.sleep - 0.065);
  if (m.loc === 'away') { m.stress = clamp(m.stress + 0.01); return; }
  const working = plan !== 'rest' && h >= 10 && h < 17 && g.gym.status !== 'prep';
  // the minibus
  if (m.loc === 'house' && working && !(g.offer?.accepted && g.minute >= g.offer.leaveAt && g.minute < g.offer.backAt)) {
    m.doing = 'Heading for the minibus'; m.tx = HOUSE.door.x; m.ty = HOUSE.door.y;
    if (step(m, 0.12)) { m.loc = 'hall'; m.x = HALL.busStop.x; m.y = HALL.busStop.y; m.tx = m.x; m.ty = m.y; }
    return;
  }
  if (m.loc === 'hall' && !working) {
    for (const o of g.objects) if (o.seat === m.id) o.seat = null;
    m.doing = 'Waiting for the minibus home'; m.tx = HALL.busStop.x; m.ty = HALL.busStop.y;
    if (step(m, 0.12)) { m.loc = 'house'; m.x = HOUSE.door.x; m.y = HOUSE.door.y; m.tx = m.x; m.ty = m.y; }
    return;
  }
  const dis = dissonance(m);
  if (m.loc === 'hall') {
    // salon cure
    const salon = g.objects.find(o => o.type === 'salon'); const stylist = g.staff.some(s => s.type === 'stylist');
    if (m.condition === 'frosted' && salon && stylist && !(plan === 'signing' && g.objects.some(o => o.seat === m.id))) {
      m.doing = 'In the salon chair'; m.tx = salon.x + 0.5; m.ty = salon.y + 0.5;
      if (step(m, 0.1)) { m.busy++; if (m.busy > 45) { m.condition = null; m.busy = 0; say(g, 'Tannoy', `${m.name}'s hair has been dealt with.`); } }
      return;
    }
    if (h === 13 && mm < 30) {
      const tea = g.objects.find(o => o.type === 'tea');
      m.doing = tea ? 'Lunch by the tea urn' : 'Lunch: a sandwich on the steps';
      if (tea) { m.tx = tea.x + 0.3; m.ty = tea.y + 0.9; } else { m.tx = 7.5; m.ty = 5.5; }
      step(m, 0.1); n.food = clamp(n.food + (tea ? 3.2 : 2)); return;
    }
    if (plan === 'signing') {
      let seat = g.objects.find(o => o.type === 'signing' && o.seat === m.id);
      if (!seat) seat = g.objects.find(o => o.type === 'signing' && !o.seat); if (seat) seat.seat = m.id;
      if (seat) {
        m.doing = 'Signing at the table'; m.tx = seat.x + 0.5; m.ty = seat.y + 0.05; step(m, 0.1);
        n.privacy = clamp(n.privacy - 0.12); n.sleep = clamp(n.sleep - 0.02);
        m.stress = clamp(m.stress + 0.012 + dis * 0.006);
        m.split = clamp(m.split + 0.04 * (0.5 + dis) * (seat.serving ? 1.4 : 1));
        return;
      }
    }
    const i = g.members.indexOf(m), spot = REHEARSAL_SPOTS[i % REHEARSAL_SPOTS.length];
    m.doing = plan === 'signing' ? 'No free table: rehearsing' : 'Rehearsing the routine';
    m.tx = spot.x + Math.sin(g.minute / 7 + i) * 0.4; m.ty = spot.y + Math.cos(g.minute / 9 + i) * 0.3; step(m, 0.1);
    m.dance = clamp(m.dance + 0.012 * (n.sleep > 30 ? 1 : 0.4)); m.vocals = clamp(m.vocals + 0.009);
    n.sleep = clamp(n.sleep - 0.03); m.stress = clamp(m.stress + 0.004 + dis * 0.002);
    if (m.condition === 'keychange') m.stress = clamp(m.stress + 0.004);
    m.split = clamp(m.split + dis * 0.002);
    return;
  }
  // at home: free will
  n.privacy = clamp(n.privacy + 0.08);
  if (plan === 'rest' && m.condition === 'keychange' && h >= 12) { m.condition = null; say(g, 'Tannoy', `${m.name} is singing in the right key again.`); }
  const bed = HOUSE.beds[g.members.indexOf(m) % HOUSE.beds.length];
  if (m.busy > 0) { m.busy--; }
  let goal: { x: number; y: number; doing: string; act: () => void };
  if (h >= 23 || h < 7 || n.sleep < 20) goal = { ...bed, doing: 'Asleep', act: () => { n.sleep = clamp(n.sleep + 0.22); m.stress = clamp(m.stress - 0.015); } };
  else if (n.food < 45 || (m.busy > 0 && m.doing.startsWith('Eating'))) goal = { ...HOUSE.table, doing: 'Eating at the kitchen table', act: () => { n.food = clamp(n.food + 1.6); } };
  else if (m.split > 35 && (g.minute + g.members.indexOf(m) * 97) % 240 < 25) goal = { ...HOUSE.mirror, doing: 'Staring into the bathroom mirror', act: () => { m.split = clamp(m.split + 0.01); } };
  else if (n.fun < 60) goal = { ...HOUSE.sofa, doing: 'Watching TV', act: () => { n.fun = clamp(n.fun + 0.4); m.stress = clamp(m.stress - 0.02); } };
  else goal = { x: 5 + Math.sin(g.minute / 30 + bed.x) * 2.5, y: 5.6 + Math.cos(g.minute / 40) * 0.8, doing: 'Hanging about downstairs', act: () => { m.stress = clamp(m.stress - 0.01); } };
  m.doing = goal.doing; const SPREAD = [[-0.5, -0.25], [0.5, -0.25], [0, 0.3], [-0.55, 0.55], [0.55, 0.55]], sp = SPREAD[g.members.indexOf(m) % 5], ox = sp[0];
  m.tx = goal.x + (goal.doing.startsWith('Asleep') ? 0 : ox); m.ty = goal.y + (goal.doing.startsWith('Asleep') ? 0 : sp[1]);
  if (step(m, 0.08)) goal.act();
  if (goal.doing.startsWith('Eating')) m.busy = Math.max(m.busy, 1);
  m.split = clamp(m.split - (dis === 0 ? 0.006 : 0.001));
  // public self on the floor of the house
  m.lagHistory = m.lagHistory ?? []; m.lagHistory.push({ x: m.x, y: m.y }); if (m.lagHistory.length > 20) m.lagHistory.shift();
  if (m.split > 40 && !g.mirrorWarned && m.doing.startsWith('Staring')) { g.mirrorWarned = true; say(g, 'Ron (A&R)', `Is ${m.name}'s reflection... no. Long week. Ignore me.`); }
  if (m.split > 50 && !g.seenDouble && (h >= 23 || h < 3)) { g.seenDouble = true; say(g, 'Tannoy', '…'); say(g, 'Ron (A&R)', `Someone's up in the living room at this hour. Looks like ${m.name}. ${m.name}'s in bed.`); }
  // breaking point
  if (m.stress >= 100) { m.quit = true; m.loc = 'away'; m.doing = 'Gone. Not answering the phone.'; say(g, 'Tannoy', `${m.name} has left the building.`); say(g, 'Ron (A&R)', 'You lost one. Four-piece girl groups exist. Barely.'); }
  for (const k of ['sleep', 'food', 'fun', 'privacy'] as const) if (n[k] < 15) m.stress = clamp(m.stress + 0.02);
}

function fanSpawn(g: Game, h: number, plan: Plan, d: number) {
  if (h < 11 || h >= 17) return;
  const mult = plan === 'signing' ? 1 : plan === 'rehearse' ? 0.25 : 0.08;
  const rate = Math.min(0.45, (g.fame / 260) * mult * (d % 7 >= 5 ? 1.8 : 1));
  if (rand(g) > rate || g.fans.length > 80) return;
  const ms = g.members.filter(m => !m.quit);
  let tot = ms.reduce((t, m) => t + 10 + m.fame, 0), r = rand(g) * tot, fav = ms[0];
  for (const m of ms) { r -= 10 + m.fame; if (r <= 0) { fav = m; break; } }
  const kind = pick(g, ['screamer', 'screamer', 'mum', 'collector'] as const);
  const wants: Fan['wants'] = ['sign']; if (rand(g) < (kind === 'collector' ? 0.95 : 0.55)) wants.push('merch'); if (kind === 'mum' || rand(g) < 0.3) wants.unshift('tea');
  const f: Fan = { id: nid(g, 'f'), x: HALL.coach.x, y: HALL.coach.y + rand(g) - 0.5, tx: 0, ty: 0, fav: fav.id, wants, mood: 60, bladder: rand(g) * 40, target: null, state: 'walk', litterIn: -1, thought: 'Is this the place?', kind };
  f.tx = f.x; f.ty = f.y;
  g.fans.push(f); g.stats.fansToday++; g.stats.fansTotal++;
  if (g.stats.fansTotal === 1) say(g, 'Ron (A&R)', 'Your first fan. Treat her like a cash machine with feelings.');
}

function fanTick(g: Game, f: Fan, h: number) {
  f.bladder = clamp(f.bladder + 0.12);
  if (f.bladder > 70 && !f.wants.includes('loo')) f.wants.unshift('loo');
  if (f.litterIn > 0 && --f.litterIn === 0) {
    const bin = g.objects.find(o => o.type === 'bin' && Math.hypot(o.x - f.x, o.y - f.y) < 3.5);
    if (!bin) { g.litter.push({ x: f.x + (rand(g) - 0.5) * 0.3, y: f.y + (rand(g) - 0.5) * 0.3 }); }
  }
  if (g.minute % 10 === 0) { const dirty = g.litter.filter(l => Math.hypot(l.x - f.x, l.y - f.y) < 2).length; if (dirty >= 2) { f.mood -= dirty; think(g, f, 'This place is a tip'); } }
  if (f.state === 'leave') { f.tx = HALL.coach.x; f.ty = HALL.coach.y; if (step(f, 0.1)) g.fans = g.fans.filter(q => q !== f); return; }
  if (h >= 17 || f.mood < 15 || (!f.wants.length && f.state === 'walk')) {
    if (f.target) leaveQueue(g, f);
    if (f.mood >= 70) think(g, f, 'Best day ever!'); else if (f.mood < 30) think(g, f, 'Never coming back');
    if (f.wants.includes('loo') && !g.objects.some(o => o.type === 'loo')) think(g, f, 'No toilets? Writing to the paper');
    f.state = 'leave'; return;
  }
  if (f.state === 'walk') {
    if (!f.target) {
      const want = f.wants[0];
      const type: ObjType = want === 'sign' ? 'signing' : want;
      let opts = g.objects.filter(o => o.type === type && (type !== 'signing' || o.seat));
      if (type === 'signing') { const fav = opts.filter(o => o.seat === f.fav); if (fav.length) opts = fav; else if (opts.length) { const m = g.members.find(q => q.id === f.fav)!; think(g, f, `Where's ${m.name}?`); f.mood -= 4; } }
      if (!opts.length) {
        f.wants.shift();
        if (type === 'signing') { think(g, f, 'Nobody is signing today'); f.mood -= 10; }
        else if (type === 'loo') { think(g, f, 'Desperate for a wee'); f.mood -= 18; f.bladder = 0; }
        else if (type === 'tea') { think(g, f, "Not even a cup of tea"); f.mood -= 4; }
        else if (type === 'merch') { think(g, f, 'Nothing to buy'); f.mood -= 3; }
        return;
      }
      opts.sort((a, b) => a.queue.length - b.queue.length);
      const o = opts[0]; f.target = o.id; o.queue.push(f.id);
    }
    const o = g.objects.find(q => q.id === f.target);
    if (!o) { f.target = null; return; }
    const pos = o.queue.indexOf(f.id);
    f.tx = o.x + 0.5 + 0.15 * pos; f.ty = o.y + 1.2 + 0.32 * pos;
    if (step(f, 0.1)) f.state = 'queue';
    return;
  }
  if (f.state === 'queue') {
    const o = g.objects.find(q => q.id === f.target); if (!o) { f.target = null; f.state = 'walk'; return; }
    const pos = o.queue.indexOf(f.id); f.tx = o.x + 0.5 + 0.15 * pos; f.ty = o.y + 1.2 + 0.32 * pos; step(f, 0.1);
    f.mood -= 0.04 + (pos > 6 ? 0.04 : 0);
    if (pos > 5 && g.minute % 15 === 0) think(g, f, 'This queue is massive');
    if (o.type === 'signing' && !o.seat) { leaveQueue(g, f); f.state = 'walk'; return; }
  }
}
function leaveQueue(g: Game, f: Fan) { const o = g.objects.find(q => q.id === f.target); if (o) { o.queue = o.queue.filter(id => id !== f.id); if (o.serving === f.id) o.serving = null; } f.target = null; }

function objTick(g: Game, o: Obj) {
  if (!o.serving) {
    const next = o.queue[0]; if (!next) return;
    const f = g.fans.find(q => q.id === next);
    if (!f) { o.queue.shift(); return; }
    if (f.state !== 'queue') return;
    if (o.type === 'signing' && !o.seat) return;
    o.serving = next; o.timer = o.type === 'signing' ? g.levers.signMinutes : o.type === 'loo' ? 3 : 1;
    return;
  }
  if (--o.timer > 0) return;
  const f = g.fans.find(q => q.id === o.serving); o.queue.shift(); o.serving = null;
  if (!f) return;
  f.target = null; f.state = 'walk'; f.wants.shift();
  const L = g.levers;
  if (o.type === 'signing') {
    const m = g.members.find(q => q.id === o.seat); if (!m) return;
    const isFav = m.id === f.fav;
    f.mood += isFav ? 18 : 7; m.fame += isFav ? 0.6 : 0.3; g.fame += 0.15; g.stats.signed++;
    m.needs.fun = clamp(m.needs.fun + 0.6);
    if (L.signMinutes <= 1) { f.mood -= 6; think(g, f, `${m.name} barely looked at me`); }
    else if (m.condition === 'frosted') { f.mood -= 4; think(g, f, `What's happened to ${m.name}'s hair?`); }
    else think(g, f, isFav ? `${m.name} signed my arm!!` : `${m.name} was nice I suppose`);
  } else if (o.type === 'merch') {
    const p = L.merchPrice, buy = 1 - p / 22 + (f.kind === 'collector' ? 0.25 : 0);
    if (rand(g) < buy) { spend(g, 'Merch', p); g.stats.merchSold++; f.litterIn = 10 + Math.floor(rand(g) * 30); f.mood += 4; think(g, f, p <= 6 ? 'Got a poster, bargain' : 'Got a T-shirt'); }
    else { f.mood -= 6; think(g, f, `£${p} for a poster? Rip-off`); }
  } else if (o.type === 'tea') {
    const p = L.teaPrice;
    if (rand(g) < 1.15 - p / 3) { spend(g, 'Tea', p); g.stats.teaSold++; f.litterIn = 5 + Math.floor(rand(g) * 20); f.mood += 5; think(g, f, 'Lovely cuppa'); }
    else { f.mood -= 5; think(g, f, `£${p} for a tea bag in hot water?`); }
  } else if (o.type === 'loo') { f.bladder = 0; f.mood += 6; think(g, f, 'Thank God for that'); }
  f.mood = clamp(f.mood);
}

function staffTick(g: Game, s: Staff) {
  if (s.type === 'cleaner') {
    if (s.target === null || !g.litter[s.target]) {
      let best = -1, bd = 1e9; g.litter.forEach((l, i) => { const dd = Math.hypot(l.x - s.x, l.y - s.y); if (dd < bd) { bd = dd; best = i; } });
      s.target = best >= 0 ? best : null;
      if (s.target === null) { s.tx = 10 + Math.sin(g.minute / 50) * 2; s.ty = 7; }
    }
    if (s.target !== null) { const l = g.litter[s.target]; s.tx = l.x; s.ty = l.y; if (step(s, 0.09)) { g.litter.splice(s.target, 1); s.target = null; } return; }
    step(s, 0.05);
  } else {
    const salon = g.objects.find(o => o.type === 'salon');
    if (salon) { s.tx = salon.x + 1.1; s.ty = salon.y + 0.5; } step(s, 0.08);
  }
}

function payday(g: Game) {
  for (const s of g.staff) spend(g, `${STAFF[s.type].name} wage`, -STAFF[s.type].wage);
  spend(g, 'Church hall hire', -120);
  const bits = g.members.filter(m => !m.quit).length * 25; spend(g, 'Band pocket money', -bits);
}

// ----- the school gym (match day) -----
export interface GymPrep { lead: string | null; outfit: Wardrobe; talk: 'calm' | 'hype' | 'threat' }
export function playGym(g: Game, prep: GymPrep) {
  const ms = g.members.filter(m => !m.quit);
  const lines: string[] = [];
  let score = 0;
  const skill = ms.reduce((t, m) => t + (m.dance + m.vocals) / 2, 0) / Math.max(1, ms.length);
  const sleep = ms.reduce((t, m) => t + m.needs.sleep, 0) / Math.max(1, ms.length);
  const stress = ms.reduce((t, m) => t + m.stress, 0) / Math.max(1, ms.length);
  score += skill * 0.55; lines.push(`They know the routine (skill ${Math.round(skill)}): +${Math.round(skill * 0.55)}`);
  const s2 = (100 - stress) * 0.15; score += s2; lines.push(`Nerves (stress ${Math.round(stress)}): +${Math.round(s2)}`);
  const s3 = (sleep - 50) * 0.15; score += s3; lines.push(`${sleep < 40 ? 'Yawning through the chorus' : 'Fresh enough'} (sleep ${Math.round(sleep)}): ${s3 >= 0 ? '+' : ''}${Math.round(s3)}`);
  const crowd = Math.min(20, g.fame * 0.35); score += crowd; lines.push(`Their own fans in the gym (fame ${Math.round(g.fame)}): +${Math.round(crowd)}`);
  if (ms.length < g.members.length) { score -= 10; lines.push('A gap in the line-up where someone used to stand: −10'); }
  const lead = ms.find(m => m.id === prep.lead);
  if (lead) { const b = (lead.vocals - 40) * 0.3; score += b; lines.push(`${lead.name} takes the lead: ${b >= 0 ? '+' : ''}${Math.round(b)}`); for (const m of ms) if (m !== lead) m.stress = clamp(m.stress + 4); lead.fame += 3; }
  { const fit: Record<Wardrobe, { all: number; loves: string[]; hates: string[]; name: string }> = {
      own: { all: 0, loves: [], hates: [], name: 'their own clothes' }, matching: { all: 1, loves: ['athletic'], hates: ['wild'], name: 'matching tracksuits' }, glam: { all: 0, loves: ['sweet'], hates: ['brainy'], name: 'glitter' },
      street: { all: 0, loves: ['wild'], hates: [], name: 'street gear' }, carnival: { all: 1, loves: ['wild', 'athletic'], hates: ['shy'], name: 'carnival feathers' }, metal: { all: 0, loves: ['wild'], hates: ['shy', 'sweet'], name: 'leather' } };
    const f = fit[prep.outfit];
    for (const m of ms) { const b = f.all + (f.loves.includes(m.trait) ? 3 : 0) - (f.hates.includes(m.trait) ? 4 : 0); score += b; if (b) lines.push(`${m.name} in ${f.name}: ${b > 0 ? '+' : ''}${b}`); m.split = clamp(m.split + (prep.outfit === 'own' ? -3 : 4)); } }
  if (prep.talk === 'hype') { score += 4; lines.push('Hyped up in the changing room: +4'); }
  if (prep.talk === 'threat') { score += 7; lines.push('You threatened them. Sharp, scared, good: +7'); for (const m of ms) m.stress = clamp(m.stress + 12); }
  for (const m of ms) if (m.condition) { const b = m.condition === 'frosted' ? -3 : -6; score += b; lines.push(`${m.name}: ${CONDITION[m.condition].name}: ${b}`); }
  const luck = Math.round(rand(g) * 10 - 5); score += luck; lines.push(`Gym acoustics and luck: ${luck >= 0 ? '+' : ''}${luck}`);
  score = Math.round(score);
  const grade = score >= 80 ? 'S' : score >= 68 ? 'A' : score >= 55 ? 'B' : score >= 42 ? 'C' : 'F';
  g.gym = { ...g.gym, status: 'done', grade, score, lines };
  g.fame += grade === 'S' ? 15 : grade === 'A' ? 10 : grade === 'B' ? 7 : 3;
  spend(g, `School gym show (grade ${grade})`, grade === 'F' ? 50 : 200);
  for (const m of ms) { m.split = clamp(m.split + 4); m.needs.sleep = clamp(m.needs.sleep - 10); }
  say(g, 'Ron (A&R)', grade === 'S' || grade === 'A' ? 'Kids were crying. Good crying. We might have something.' : grade === 'B' ? 'Job done. Teachers want them back.' : "The PE teacher asked if they'd considered other careers.");
  return { grade, score, lines };
}

function endLevel(g: Game) {
  const ms = g.members;
  const kept = ms.every(m => !m.quit);
  const won = (g.gym.grade === 'S' || g.gym.grade === 'A' || g.gym.grade === 'B') && kept;
  const sp = [...ms].sort((a, b) => b.split - a.split)[0];
  const letter = sp && sp.split > 25
    ? `A fan letter arrives for ${sp.name}. It describes, in detail, what ${sp.name} watched on TV on Thursday night, from the sofa, in the house. Nobody else was there.`
    : 'A fan letter arrives. It is mostly hearts.';
  g.over = { won, text: `${won ? 'Level complete.' : 'Level failed.'} School gym: grade ${g.gym.grade ?? 'not played'}. ${kept ? 'All five still in the band.' : 'You lost someone along the way.'} ${g.stats.fansTotal} fans came, ${g.stats.signed} autographs, £${Math.round(g.money)} in the bank.\n\n${letter}` };
}

// ----- autoplay hook for the headless test -----
export function runMinutes(g: Game, n: number) { for (let i = 0; i < n && !g.over; i++) { tick(g); if (g.gym.status === 'prep') playGym(g, { lead: g.members[0].id, outfit: g.wardrobe, talk: 'calm' }); } }
