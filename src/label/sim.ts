// The label game: one year, several acts, each living in its own house on Elm Terrace and working at the label.
// Ported from slice 0.4.1 (hourly tick, 52 weeks) and extended with homes, wants, moodlets, albums and demos.
import {
  ATTRS, NEEDS, ROLES_LIST, TRAITS_LIST, ROOMS, ACTIVITY_ROOM, HOUSE_ITEMS, ROLES, TRAITS, DISSONANCE, ROLE_TABLOID,
  FIRST_NAMES, LAST_NAMES, HOMETOWNS, LIKES, BACKSTORY, TITLE_A, TITLE_B, ALBUM_TITLES, GENRES, WRITERS, ACT_NAMES, RIVALS, ACT_COLOURS,
  WANTS, BRANDS, VENUES, FINAL_BEATS, GOOD_LINES, BAD_LINES, CONTRACTS, BLOCKS, DEFAULT_SCHEDULE, PAY_HOUR, DAYS,
  type Attr, type Need, type Role, type Trait, type Activity, type RoomType, type HouseItem, type ContractKind, type WantKey,
  type Demand, type VenueKey, type CareKind, SPECIAL_MOVES,
} from './content';
import { randomLook, dress, type Look, type Wardrobe } from '../shared/look';
import { BAND, BAND_COLOUR, MEMBERS as PAPRIKA, SONGS as PAPRIKA_SONGS, bakedDemo } from '../shared/paprika';
import type { SongStyle } from '../shared/song';
import { initSeasons, seasonWeekEnd, maybeCrisis, resolveCrisis, makeTabloid, personaPosts, type SeasonState, type Crisis, type Tabloid } from './seasons';

// ---------- types ----------
export interface Moodlet { text: string; v: number; until: number }
export interface Member {
  id: string; name: string; age: number; hometown: string; likes: string; backstory: string; look: Look;
  attrs: Record<Attr, number>; needs: Record<Need, number>; trait: Trait; traitKnown: boolean; role: Role;
  stress: number; outWeeks: number; fame: number; actId: string | null; contract: { label: string; royaltyPct: number; romanceBan: boolean; imageRights: boolean; wage: number; weeksLeft: number };
  earned: number; romanceWith: string | null; romanceHeat: number; resentment: number; roleChangeAsked: boolean; solo: number; soloAsked: boolean;
  caredThisWeek: CareKind[]; split: number; where: string; doing: string; busyUntil: number; freeKey: string | null; handUntil: number; handSpot: string | null;
  want: { key: WantKey; text: string; until: number } | null; moodlets: Moodlet[]; story: string[]; thought: string; missingUntil?: number; hurryUntil?: number;
}
export interface Act {
  id: string; name: string; colour: number; house: number; memberIds: string[]; fame: number; fans: number; songIds: string[]; recordedIds: string[];
  recording: { songId: string; progress: number; ghostVocals: boolean } | null; schedule: Activity[]; brandIds: string[]; authenticity: number;
  atCamp: boolean; leadId: string | null; rel: Record<string, number>; tension: number; houseItems: HouseItem[]; gigTake: number; wardrobe?: Wardrobe;
}
export interface Song {
  id: string; title: string; genre: string; hook: number; vocalDemand: number; danceDemand: number; shelfLife: number; writtenBy: string;
  style?: SongStyle; demo?: { id: string; status: string; reason?: string }; ownWrite?: boolean; brandLyric?: string;
}
export interface Release { songId: string; actId: string; owner: 'player' | 'rival'; week: number; baseScore: number; breakdown: Record<string, number>; ghostVocals: boolean; weeksOut: number }
export interface Album {
  id: string; actId: string; owner: 'player' | 'rival'; actName: string; title: string; songIds: string[]; week: number | null;
  baseScore: number; weeksOut: number; sales: number; seed: number; sleeveBrands: string[]; breakdown: Record<string, number>;
}
export interface BrandOffer {
  id: string; brand: string; tier: string; fee: number; actId: string; demands: (Demand & { on: boolean })[]; round: number; patience: number;
  reservation: number; lastCounter: number; status: 'open' | 'agreed' | 'walked'; demand?: string; authenticityHit?: number; controlHit?: number; week?: number;
}
export interface Choice { label: string; effect: string }
export interface InboxItem { id: string; week: number; title: string; body: string; data?: Record<string, string | number>; choices: Choice[]; resolved?: string }
export interface Beat { text: string; delta: number; tag: 'good' | 'bad' | 'flat' | 'event'; member?: string }
export interface Prep { leadId: string | null; outfit: 'safe' | 'edgy' | 'brand'; songId: string | null; talk: 'calm' | 'hype' | 'threat' }
export interface Match {
  id: string; actId: string; venue: VenueKey; week: number; hour: number; status: 'booked' | 'live' | 'done' | 'missed';
  prep?: Prep; meter?: number; beats?: Beat[]; decision?: string; grade?: string; results?: string[]; direction?: Direction;
}
/** What you did in the TV gallery: how often you cut, who got the close-ups, which big moments you caught. */
export interface Direction { cuts: number; screen: Record<string, number>; caught: string[]; missed: string[]; seconds: number }
export const STUDIO_VENUES: VenueKey[] = ['tv', 'xmas'];
export interface Rival { id: string; name: string; manager: string; fame: number; nextRelease: number; nextAlbum: number }
export interface ChartRow { songId: string; title: string; act: string; owner: 'player' | 'rival'; score: number }
export interface AlbumRow { albumId: string; title: string; act: string; owner: 'player' | 'rival'; units: number }
export interface Room { id: string; type: RoomType; x: number; y: number; w: number; h: number }

export interface Label {
  version: 6; seed: number; rng: number; week: number; hour: number; money: number;
  rooms: Room[]; members: Record<string, Member>; acts: Record<string, Act>; songs: Record<string, Song>; releases: Release[]; albums: Record<string, Album>;
  brandOffers: BrandOffer[]; brandDeals: BrandOffer[]; inbox: InboxItem[]; ledger: { week: number; label: string; amount: number; payee: string; actId?: string }[];
  rivals: Rival[]; chart: ChartRow[]; albumChart: AlbumRow[]; chartHistory: { week: number; top: ChartRow[] }[]; auditionPool: Member[]; log: string[];
  matches: Match[]; christmasNo1: ChartRow | null; yearOver: boolean; nextId: number; careTokens: number; demoCredits: number; ownWriteUsed: number;
  lastReport: null | { week: number; money: number; lines: string[]; acts: { id: string; name: string; fame: number; tension: number }[] };
  weekNews: string[]; eventHours: number[]; reportBase: { money: number; fame: Record<string, number> }; news: { at: number; text: string }[];
  season: SeasonState; crisis: Crisis | null; tabloid: Tabloid | null; artCredits: number; art: Record<string, { id: string; status: string; reason?: string }>;
  tieIn?: TieIn | null; tieInOffered?: boolean;
  artStyle: 'anime' | 'magazine'; prevChart: string[]; boothBrokenUntil: number; weekEvents: { kind: string; actId?: string; memberId?: string; text?: string }[]; lastCrisisResult: string;
}
export type { Crisis, Tabloid, SeasonState };
/** The band's own video game. */
export interface TieIn { actId: string; actName: string; title: string; status: 'dev' | 'out' | 'pulled'; quality: number; due: number; units: number; reviews: string[]; faces: string[]; award?: string }
/** Bring older saves up to date. */
export function migrate(g: Label): Label {
  const r = rngOf(g);
  for (const a of Object.values(g.acts)) a.wardrobe ??= 'own';
  // Paprika's own songs come with the game's recordings
  for (const a of Object.values(g.acts)) if (a.name === BAND) for (const id of a.songIds) { const sg = g.songs[id], b = sg && bakedDemo(sg.title); if (b && sg.demo?.status !== 'done') sg.demo = b; }
  g.artCredits ??= 4; g.art ??= {}; g.artStyle ??= 'anime'; g.prevChart ??= []; g.boothBrokenUntil ??= 0; g.weekEvents ??= []; g.crisis ??= null; g.tabloid ??= null; g.lastCrisisResult ??= '';
  if (!g.season) { initSeasons(g, () => r.next()); const lab: Label = g; lab.season.n = Math.min(4, Math.floor((g.week - 1) / 13) + 1); }
  save(g, r); return g;
}
const ev = (g: Label, kind: string, actId?: string, memberId?: string, text?: string) => { g.weekEvents.push({ kind, actId, memberId, text }); };

// ---------- helpers ----------
export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const r1 = (v: number) => Math.round(v * 10) / 10;
export const money = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;
export const first = (m: { name: string }) => m.name.split(' ')[0];
export const absHour = (g: Label) => (g.week - 1) * 168 + g.hour;
export const clockText = (g: Label) => `${DAYS[Math.floor(g.hour / 24)]} ${String(g.hour % 24).padStart(2, '0')}:00`;
class Rng {
  constructor(public s: number) { this.s >>>= 0; }
  next() { let e = (this.s = (this.s + 1831565813) >>> 0); e = Math.imul(e ^ (e >>> 15), e | 1); e ^= e + Math.imul(e ^ (e >>> 7), e | 61); return ((e ^ (e >>> 14)) >>> 0) / 4294967296; }
  int(a: number, b: number) { return Math.floor(this.next() * (b - a + 1)) + a; }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]; }
  chance(p: number) { return this.next() < p; }
}
const rngOf = (g: Label) => new Rng(g.rng);
const save = (g: Label, r: Rng) => { g.rng = r.s; };
const nid = (g: Label, p: string) => `${p}${g.nextId++}`;
export const dis = (m: Member) => DISSONANCE[m.trait][m.role];
export const membersOf = (g: Label, a: Act) => a.memberIds.map(id => g.members[id]).filter(Boolean);
export const activeOf = (g: Label, a: Act) => membersOf(g, a).filter(m => m.outWeeks <= 0 && !((m.missingUntil ?? 0) > absHour(g)));
export const avgAttr = (g: Label, a: Act, k: Attr) => { const ms = activeOf(g, a); return ms.length ? ms.reduce((t, m) => t + m.attrs[k], 0) / ms.length : 0; };
export const hasRoom = (g: Label, t: RoomType) => g.rooms.some(r => r.type === t);
export function pay(g: Label, label: string, amount: number, payee: string, actId?: string) {
  g.money += amount; g.ledger.push({ week: g.week, label, amount: Math.round(amount), payee, actId }); if (g.ledger.length > 600) g.ledger.splice(0, 100);
}
export function inbox(g: Label, item: Omit<InboxItem, 'id' | 'week'>) { g.inbox.unshift({ ...item, id: nid(g, 'i'), week: g.week }); if (g.inbox.length > 60) g.inbox.pop(); }
function news(g: Label, text: string) { g.news.push({ at: absHour(g), text }); if (g.news.length > 40) g.news.shift(); g.weekNews.push(text); }
function story(m: Member, g: Label, text: string) { m.story.unshift(`Wk ${g.week}: ${text}`); if (m.story.length > 10) m.story.pop(); }
export function moodlet(g: Label, m: Member, text: string, v: number, hours = 24) {
  m.moodlets = m.moodlets.filter(x => x.text !== text); m.moodlets.push({ text, v, until: absHour(g) + hours }); if (m.moodlets.length > 6) m.moodlets.shift();
}
export function mood(m: Member) {
  const needs = NEEDS.reduce((t, k) => t + m.needs[k], 0) / NEEDS.length;
  return clamp(needs * 0.7 + 30 - m.stress * 0.35 + m.moodlets.reduce((t, x) => t + x.v, 0));
}
const relKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const rel = (a: Act, x: string, y: string) => a.rel[relKey(x, y)] ?? 0;
function bumpRel(a: Act, x: string, y: string, d: number) { const k = relKey(x, y); a.rel[k] = Math.max(-50, Math.min(50, (a.rel[k] ?? 0) + d)); }
function seedRels(a: Act, r: Rng) { for (const x of a.memberIds) for (const y of a.memberIds) if (x < y && a.rel[relKey(x, y)] === undefined) a.rel[relKey(x, y)] = r.int(-12, 18); }
export function relWord(v: number) { return v >= 30 ? 'Best mates' : v >= 12 ? 'Friends' : v > -8 ? 'Colleagues' : v > -25 ? 'Tense' : 'Can\'t stand each other'; }
const titleOf = (r: Rng) => `${r.pick(TITLE_A)} ${r.pick(TITLE_B)}`;

// ---------- creation ----------
export function newMember(g: Label, r: Rng, level: number): Member {
  const attrs = {} as Record<Attr, number>; for (const k of ATTRS) attrs[k] = clamp(Math.round(level + r.int(-5, 5)), 1, 20);
  const needs = {} as Record<Need, number>; for (const k of NEEDS) needs[k] = r.int(55, 85);
  return {
    id: nid(g, 'm'), name: `${r.pick(FIRST_NAMES)} ${r.pick(LAST_NAMES)}`, age: r.int(16, 23), hometown: r.pick(HOMETOWNS), likes: r.pick(LIKES), backstory: r.pick(BACKSTORY),
    look: randomLook(() => r.next()), attrs, needs, trait: r.pick(TRAITS_LIST), traitKnown: false, role: r.pick(ROLES_LIST), stress: r.int(5, 20), outWeeks: 0, fame: 0, actId: null,
    contract: { ...CONTRACTS.standard }, earned: 0, romanceWith: null, romanceHeat: 0, resentment: 0, roleChangeAsked: false, solo: 0, soloAsked: false, caredThisWeek: [], split: 0,
    where: 'home:sofa', doing: 'Settling in', busyUntil: 0, freeKey: null, handUntil: 0, handSpot: null, want: null, moodlets: [], story: [], thought: 'New place. New life.',
  };
}
export function newSong(g: Label, r: Rng, level: number, writer?: string): Song {
  const s: Song = { id: nid(g, 's'), title: titleOf(r), genre: r.pick(GENRES), hook: clamp(Math.round(level + r.int(-5, 6)), 1, 20), vocalDemand: r.int(6, 18), danceDemand: r.int(4, 18), shelfLife: r.int(6, 14), writtenBy: writer ?? r.pick(WRITERS) };
  g.songs[s.id] = s; return s;
}
function newAct(g: Label, name: string): Act {
  const n = Object.keys(g.acts).length;
  const a: Act = { id: nid(g, 'a'), name, colour: ACT_COLOURS[n % ACT_COLOURS.length], house: n, memberIds: [], fame: 5, fans: 500, songIds: [], recordedIds: [], recording: null,
    schedule: DEFAULT_SCHEDULE.slice(), brandIds: [], authenticity: 80, atCamp: false, leadId: null, rel: {}, tension: 0, houseItems: [], gigTake: 0, wardrobe: 'own' };
  g.acts[a.id] = a; return a;
}

/** Carry-over from the church hall level. */
export interface Carry { name: string; songs?: { title: string; style: SongStyle; demo?: { id: string; status: string } }[]; members: { name: string; trait: string; role: string; dance: number; vocals: number; stress: number; split: number; fame: number }[]; fame: number }

export function newLabel(seed = Math.floor(Math.random() * 1e9), carry?: Carry): Label {
  const g: Label = {
    version: 6, seed, rng: seed, week: 1, hour: 8, money: 150000, rooms: [], members: {}, acts: {}, songs: {}, releases: [], albums: {}, brandOffers: [], brandDeals: [], inbox: [], ledger: [],
    rivals: [], chart: [], albumChart: [], chartHistory: [], auditionPool: [], log: [], matches: [], christmasNo1: null, yearOver: false, nextId: 1, careTokens: 3, demoCredits: 3, ownWriteUsed: 0,
    lastReport: null, weekNews: [], eventHours: [40, 110], reportBase: { money: 150000, fame: {} }, news: [],
    season: undefined as unknown as SeasonState, crisis: null, tabloid: null, artCredits: 4, art: {}, artStyle: 'anime', prevChart: [], boothBrokenUntil: 0, weekEvents: [], lastCrisisResult: '',
  };
  const r = rngOf(g);
  g.rooms.push({ id: nid(g, 'r'), type: 'vocal', x: 1, y: 1, w: 3, h: 3 });
  g.rooms.push({ id: nid(g, 'r'), type: 'canteen', x: 6, y: 1, w: 3, h: 2 });
  let a: Act;
  if (carry && carry.members.length) {
    a = newAct(g, carry.name); a.fame = clamp(8 + carry.fame * 0.15); a.fans = 1500 + Math.round(carry.fame * 30);
    for (const c of carry.members) {
      const m = newMember(g, r, 9);
      const preset = PAPRIKA.find(p => p.name === c.name || p.name.startsWith(c.name + ' '));
      m.name = preset?.name ?? (c.name.includes(' ') ? c.name : `${c.name} ${r.pick(LAST_NAMES)}`); if (preset) m.look = { ...preset.look }; m.trait = (TRAITS_LIST as string[]).includes(c.trait) ? c.trait as Trait : m.trait;
      m.role = (ROLES_LIST as string[]).includes(c.role) ? c.role as Role : m.role;
      m.attrs.dance = clamp(Math.round(c.dance / 5), 1, 20); m.attrs.vocals = clamp(Math.round(c.vocals / 5), 1, 20);
      m.stress = clamp(c.stress * 0.6); m.split = clamp(c.split * 0.8); m.fame = c.fame / 4; m.traitKnown = true;
      story(m, g, 'Signed to the label after the church hall week.');
      m.actId = a.id; a.memberIds.push(m.id); g.members[m.id] = m;
    }
    inbox(g, { title: 'Welcome to the building', body: `Ron's label has signed ${a.name}. You get a converted warehouse, a house on Elm Terrace for the band, £150,000 and a year. Win the Christmas number one in week 51, make an album, and try to keep them together.`, choices: [{ label: "Let's go", effect: 'ok' }] });
  } else {
    a = newAct(g, BAND); a.fame = 12; a.fans = 2500;
    for (const p of PAPRIKA) {
      const m = newMember(g, r, 10); m.name = p.name; m.look = { ...p.look }; m.trait = p.trait; m.role = p.role;
      m.actId = a.id; a.memberIds.push(m.id); g.members[m.id] = m;
    }
    inbox(g, { title: 'Welcome to the building', body: `You inherit ${BAND}: five of them, a song of their own (two more in their notebook), a converted warehouse and a terraced house at 14 Elm Terrace. Build a dance studio, sign a second act from the audition pool, make an album, and win the Christmas number one in week 51.`, choices: [{ label: "Let's go", effect: 'ok' }] });
  }
  a.colour = BAND_COLOUR;
  // the band's own songs: from the church hall if they came from there, otherwise Paprika's three
  for (const x of ((carry?.songs?.length ? carry.songs : PAPRIKA_SONGS.slice(0, 1)) as { title: string; style: SongStyle; demo?: { id: string; status: string } }[])) {
    const sg = newSong(g, r, 12, a.name); sg.title = x.title.slice(0, 40); sg.style = { ...x.style }; sg.genre = x.style.genre;
    sg.hook = clamp(sg.hook + 1, 1, 20); const demo = bakedDemo(x.title) ?? (x as { demo?: { id: string; status: string } }).demo; if (demo?.status === 'done') sg.demo = { ...demo };
    a.songIds.push(sg.id);
  }
  seedRels(a, r);
  for (let i = 0; i < 10; i++) g.auditionPool.push(newMember(g, r, r.int(6, 14)));
  g.rivals = RIVALS.map((x, i) => ({ id: `rv${i}`, name: x.act, manager: `${x.manager} (${x.style})`, fame: 20 + i * 12, nextRelease: 2 + i * 3, nextAlbum: 14 + i * 9 }));
  g.log.push(`Week 1: you take over ${a.name}.`);
  initSeasons(g, () => r.next());
  save(g, r); return g;
}

// ---------- player actions ----------
export function canPlaceRoom(g: Label, t: RoomType, x: number, y: number) {
  const { w, h } = ROOMS[t];
  if (x < 0 || y < 0 || x + w > 16 || y + h > 12) return false;
  if (x + w > 11 && y + h > 9) return false; // gate and office corner
  return !g.rooms.some(o => x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y);
}
export function buildRoom(g: Label, t: RoomType, x: number, y: number): string | null {
  const d = ROOMS[t]; if (!canPlaceRoom(g, t, x, y)) return "Doesn't fit there."; if (g.money < d.cost) return "You can't afford it.";
  g.rooms.push({ id: nid(g, 'r'), type: t, x, y, w: d.w, h: d.h }); pay(g, `Built ${d.name}`, -d.cost, 'building'); return null;
}
export function sellRoom(g: Label, id: string) { const r = g.rooms.find(x => x.id === id); if (!r) return; g.rooms = g.rooms.filter(x => x !== r); pay(g, `Sold ${ROOMS[r.type].name}`, ROOMS[r.type].cost * 0.4, 'building'); }
export function buyHouseItem(g: Label, actId: string, item: HouseItem): string | null {
  const a = g.acts[actId]; if (!a) return 'No act.'; if (a.houseItems.includes(item)) return 'Already got one.';
  if (g.money < HOUSE_ITEMS[item].cost) return "You can't afford it.";
  a.houseItems.push(item); pay(g, `${a.name} house: ${HOUSE_ITEMS[item].name}`, -HOUSE_ITEMS[item].cost, 'building', a.id);
  for (const m of membersOf(g, a)) moodlet(g, m, `New ${HOUSE_ITEMS[item].name.toLowerCase()} at the house`, 6, 48);
  return null;
}
export const setSchedule = (g: Label, actId: string, slot: number, act: Activity) => { g.acts[actId].schedule[slot] = act; };
export function setRole(g: Label, id: string, role: Role) { const m = g.members[id]; if (m && m.role !== role) { m.role = role; m.stress = clamp(m.stress + 5); story(m, g, `Rebranded as ${ROLES[role].name.toLowerCase()}.`); } }
export function setLead(g: Label, actId: string, id: string | null) {
  const a = g.acts[actId]; if (a.leadId === id) return; a.leadId = id;
  if (id) { for (const m of membersOf(g, a)) if (m.id !== id) m.resentment = clamp(m.resentment + 4); const l = g.members[id]; fulfil(g, l, 'lead'); story(l, g, `Made lead singer of ${a.name}.`); }
}
export function renameAct(g: Label, actId: string, name: string) { const n = name.trim().slice(0, 24); if (n) g.acts[actId].name = n; }

export function sign(g: Label, candId: string, actId: string | 'new', terms: ContractKind): string | null {
  const i = g.auditionPool.findIndex(x => x.id === candId); if (i < 0) return 'Candidate gone.';
  if (g.money < 5000) return "You can't afford the signing fee.";
  let a: Act;
  if (actId === 'new') {
    if (Object.keys(g.acts).length >= 3) return 'Elm Terrace has three houses. Three acts is the limit.';
    const r = rngOf(g); const used = new Set(Object.values(g.acts).map(x => x.name));
    a = newAct(g, ACT_NAMES.find(n => !used.has(n)) ?? `Act ${g.nextId}`); a.songIds.push(newSong(g, r, 9).id); save(g, r);
    news(g, `${a.name} move into ${14 + a.house * 2} Elm Terrace.`);
  } else a = g.acts[actId];
  if (a.memberIds.length >= 6) return 'Acts max out at six.';
  const m = g.auditionPool.splice(i, 1)[0];
  m.contract = { ...CONTRACTS[terms] }; m.actId = a.id; a.memberIds.push(m.id); g.members[m.id] = m;
  if (terms === 'predatory') m.resentment += 10;
  story(m, g, `Signed to ${a.name} on ${CONTRACTS[terms].label.toLowerCase()} terms.`);
  const r = rngOf(g); seedRels(a, r); save(g, r);
  pay(g, `Signing fee: ${m.name} (${CONTRACTS[terms].label} terms)`, -5000, 'members', a.id);
  return null;
}
export function startRecording(g: Label, actId: string, songId: string, ghost: boolean): string | null {
  const a = g.acts[actId]; if (a.recording) return 'Already recording.';
  a.recording = { songId, progress: 0, ghostVocals: ghost }; a.songIds = a.songIds.filter(x => x !== songId);
  if (ghost) pay(g, 'Session vocalists (uncredited)', -4000, 'staff', actId);
  return null;
}
export function sendToCamp(g: Label, actId: string): string | null {
  const a = g.acts[actId]; if (a.atCamp) return 'Already booked.'; if (g.money < 12000) return "You can't afford camp.";
  a.atCamp = true; pay(g, `Songwriting camp: ${a.name}`, -12000, 'camp', actId); return null;
}
/** The player writes a song at the desk. One idea a week; hooks are amateur. */
export function writeOwnSong(g: Label, actId: string, title: string, style: SongStyle): string | null {
  if (g.ownWriteUsed >= g.week) return 'You have one idea a week. Try again next week.';
  const r = rngOf(g); const s = newSong(g, r, 9, 'You'); s.title = title.slice(0, 40); s.genre = style.genre; s.style = style; s.ownWrite = true;
  const baked = g.acts[actId].name === BAND ? bakedDemo(title) : undefined;
  if (baked) { s.demo = baked; s.writtenBy = BAND; s.hook = clamp(s.hook + 2, 1, 20); }
  s.hook = clamp(s.hook + (style.bpm >= 110 && style.bpm <= 130 ? 1 : 0), 1, 20); save(g, r);
  g.acts[actId].songIds.push(s.id); g.ownWriteUsed = g.week; return null;
}

export function songScore(g: Label, a: Act, s: Song, ghost: boolean, r?: Rng) {
  const v = ghost ? 18 : avgAttr(g, a, 'vocals'), d = avgAttr(g, a, 'dance');
  const b: Record<string, number> = {
    Hook: s.hook * 3, 'Vocal fit': -Math.max(0, s.vocalDemand - v) * 2, 'Dance fit': -Math.max(0, s.danceDemand - d) * 1.5,
    'Star power': ((avgAttr(g, a, 'looks') + avgAttr(g, a, 'charisma')) / 2) * 1.5, Fame: a.fame * 0.6, 'Line-up': -Math.max(0, 4 - activeOf(g, a).length) * 8,
    'Promo (press slots)': a.schedule.filter(x => x === 'press').length * 4 * (hasRoom(g, 'pr') ? 1.5 : 1),
  };
  if (s.demo?.status === 'done') b['Real demo'] = 3;
  b.Authenticity = -Object.values(b).reduce((t, x) => t + x, 0) * 0.3 * (1 - a.authenticity / 100);
  b.Luck = r ? r.int(0, 15) : 7.5;
  for (const k in b) b[k] = r1(b[k]);
  return b;
}
export function releaseSingle(g: Label, actId: string, songId: string): string | null {
  const a = g.acts[actId]; if (!a.recordedIds.includes(songId)) return 'Not recorded.';
  if (g.releases.some(x => x.songId === songId)) return 'Already out.';
  const r = rngOf(g); const s = g.songs[songId]; const ghost = !!(s as Song & { ghost?: boolean }).ghost;
  const b = songScore(g, a, s, ghost, r);
  g.releases.push({ songId, actId, owner: 'player', week: g.week, baseScore: Object.values(b).reduce((t, x) => t + x, 0), breakdown: b, ghostVocals: ghost, weeksOut: 0 });
  g.log.push(`Week ${g.week}: ${a.name} release "${s.title}".`); news(g, `${a.name} release "${s.title}".`);
  inbox(g, { title: `TV booker wants ${a.name}`, body: `Saturday morning TV can fit ${a.name} in this weekend to promote "${s.title}".`, data: { act: a.id }, choices: [{ label: 'Book it', effect: 'book_tv' }, { label: 'Not this time', effect: 'ok' }] });
  save(g, r); return null;
}

// ----- albums -----
export function albumScore(g: Label, a: Act, songIds: string[]) {
  const ss = songIds.map(id => g.songs[id]);
  const hooks = ss.reduce((t, s) => t + s.hook, 0) / Math.max(1, ss.length);
  const hits = ss.filter(s => g.chartHistory.some(h => h.top.some(x => x.songId === s.id))).length;
  const b: Record<string, number> = {
    'Average hook': hooks * 3, 'Singles that charted': hits * 6, 'Act fame': a.fame * 0.8, 'Length': Math.min(10, ss.length) * 1.5,
    'Real demos': ss.filter(s => s.demo?.status === 'done').length * 1.5, 'Ghost vocals risk': -ss.filter(s => (s as Song & { ghost?: boolean }).ghost).length * 1,
  };
  b.Authenticity = -Object.values(b).reduce((t, x) => t + x, 0) * 0.25 * (1 - a.authenticity / 100);
  for (const k in b) b[k] = r1(b[k]); return b;
}
export function makeAlbum(g: Label, actId: string, title: string, songIds: string[]): string | null {
  const a = g.acts[actId];
  if (songIds.length < 6) return 'An album needs at least six recorded songs.';
  if (songIds.length > 12) return 'Twelve tracks is plenty.';
  if (songIds.some(id => !a.recordedIds.includes(id))) return 'Only recorded songs can go on the album.';
  const r = rngOf(g);
  const sleeveBrands = g.brandDeals.filter(d => d.actId === actId && d.demands.some(x => x.on && x.sleeve)).map(d => d.brand);
  const id = nid(g, 'al');
  g.albums[id] = { id, actId, owner: 'player', actName: a.name, title: title.trim().slice(0, 40) || r.pick(ALBUM_TITLES), songIds: songIds.slice(), week: null, baseScore: 0, weeksOut: 0, sales: 0, seed: r.int(1, 1e9), sleeveBrands, breakdown: albumScore(g, a, songIds) };
  save(g, r); return null;
}
export function releaseAlbum(g: Label, albumId: string): string | null {
  const al = g.albums[albumId]; if (!al || al.week !== null) return 'Already out.';
  const a = g.acts[al.actId]; if (!a) return 'That act is gone.';
  const r = rngOf(g); al.breakdown = albumScore(g, a, al.songIds); al.breakdown.Luck = r.int(0, 12);
  al.baseScore = Object.values(al.breakdown).reduce((t, x) => t + x, 0); al.week = g.week;
  pay(g, `Pressing and marketing: "${al.title}"`, -8000, 'label', a.id);
  a.fame = clamp(a.fame + 3);
  for (const m of membersOf(g, a)) { moodlet(g, m, 'Our album is out', 15, 72); story(m, g, `Album "${al.title}" released.`); }
  news(g, `${a.name} release the album "${al.title}".`); g.season.stats.albums++; ev(g, 'album', a.id, undefined, `"${al.title}"`); g.log.push(`Week ${g.week}: ${a.name} album "${al.title}".`);
  save(g, r); return null;
}

// ----- brands -----
const offerValue = (o: BrandOffer) => o.demands.filter(d => d.on).reduce((t, d) => t + d.value, 0);
const ceiling = (o: BrandOffer) => o.reservation * (0.35 + 0.65 * offerValue(o));
export function signBrand(g: Label, id: string) {
  const o = g.brandOffers.find(x => x.id === id); if (!o || o.status === 'walked') return;
  g.brandOffers = g.brandOffers.filter(x => x.id !== id); o.status = 'agreed'; o.fee = Math.round(o.lastCounter / 100) * 100; o.week = g.week;
  const on = o.demands.filter(d => d.on);
  o.demand = on.map(d => d.label).join('; ') || 'Logo only'; o.authenticityHit = on.reduce((t, d) => t + d.auth, 0); o.controlHit = on.reduce((t, d) => t + d.ctrl, 0);
  const a = g.acts[o.actId]; g.brandDeals.push(o); a.brandIds.push(o.id); a.authenticity = clamp(a.authenticity - o.authenticityHit);
  for (const m of membersOf(g, a)) {
    m.needs.control = clamp(m.needs.control - o.controlHit);
    const objections = on.filter(d => d.objects === m.trait);
    if (objections.length) { m.resentment = clamp(m.resentment + 8 * objections.length); m.stress = clamp(m.stress + 6 * objections.length); moodlet(g, m, `Made to do the ${o.brand} thing`, -10, 96); story(m, g, `Hated the ${o.brand} deal.`); }
  }
  if (on.some(d => d.label.startsWith('Lyric placement'))) { const s = a.songIds[0] ? g.songs[a.songIds[0]] : null; if (s) s.brandLyric = o.brand; }
  if (on.some(d => d.label.startsWith('Rename the next single'))) { const s = a.songIds[0] ? g.songs[a.songIds[0]] : null; if (s) s.title = `${s.title} (${o.brand} Edit)`; }
  pay(g, `${o.brand} deal (${a.name}): paid in full`, o.fee, 'brand', a.id); g.season.stats.brandMoney += o.fee; ev(g, 'brand', a.id, undefined, o.brand);
  shareOut(g, a, (o.fee * royaltyPct(g, a)) / 100, `${o.brand}: members' share`);
}
export const declineBrand = (g: Label, id: string) => { g.brandOffers = g.brandOffers.filter(x => x.id !== id); };
export function counterBrand(g: Label, id: string, ask: number): string {
  const o = g.brandOffers.find(x => x.id === id); if (!o || o.status !== 'open') return '';
  const c = ceiling(o); o.round++;
  if (ask <= c) { o.lastCounter = ask; o.status = 'agreed'; return `"Done. ${money(ask)} it is." Sign it or walk.`; }
  o.patience -= ask > c * 1.3 ? 2 : 1;
  if (o.patience <= 0) { o.status = 'walked'; return `"We're going to take this elsewhere." ${o.brand} has walked.`; }
  o.lastCounter = Math.round((o.lastCounter + (Math.min(ask, c) - o.lastCounter) * 0.55) / 100) * 100;
  return ask > c * 1.3 ? `"That's not a serious number." They come up to ${money(o.lastCounter)}, irritated.` : `"We can stretch to ${money(o.lastCounter)}."`;
}
export function toggleDemand(g: Label, id: string, i: number): string {
  const o = g.brandOffers.find(x => x.id === id); if (!o || o.status !== 'open') return '';
  const d = o.demands[i], before = offerValue(o); d.on = !d.on; const after = offerValue(o);
  if (!d.on && after < 0.3) { d.on = true; return '"Without that there\'s no deal."'; }
  o.lastCounter = Math.round((o.lastCounter * (0.35 + 0.65 * after)) / (0.35 + 0.65 * before) / 100) * 100;
  if (!d.on) { o.patience -= 0.5; if (o.patience <= 0) { o.status = 'walked'; return `${o.brand} has walked.`; } }
  return d.on ? `"Happy to include that." Offer now ${money(o.lastCounter)}.` : `"Fine, we'll drop it." Offer now ${money(o.lastCounter)}.`;
}

// ----- care (three a week, Tamagotchi style) -----
export function care(g: Label, id: string, kind: CareKind): string | null {
  const m = g.members[id]; if (!m) return 'Gone.';
  if (g.careTokens <= 0) return 'No attention left this week.';
  if (m.caredThisWeek.includes(kind)) return 'Already done that this week.';
  g.careTokens--; m.caredThisWeek.push(kind); const r = rngOf(g);
  if (kind === 'talk') { m.stress = clamp(m.stress - 10); m.resentment = clamp(m.resentment - 5); if (r.chance(0.5) && !m.traitKnown) { m.traitKnown = true; story(m, g, `Opened up to you: ${TRAITS[m.trait].toLowerCase()}.`); } moodlet(g, m, 'Had a proper talk', 8); }
  if (kind === 'treat') { m.needs.food = clamp(m.needs.food + 20); m.needs.recognition = clamp(m.needs.recognition + 15); m.needs.fun = clamp(m.needs.fun + 10); pay(g, `Treat for ${m.name}`, -300, 'members', m.actId ?? undefined); fulfil(g, m, 'haircut'); moodlet(g, m, 'Got a treat', 10); }
  if (kind === 'praise') { m.needs.recognition = clamp(m.needs.recognition + 25); m.solo = clamp(m.solo + 4); fulfil(g, m, 'praise'); moodlet(g, m, 'The manager said well done', 10); }
  if (kind === 'scold') { m.stress = clamp(m.stress + 10); m.resentment = clamp(m.resentment + 8); m.solo = clamp(m.solo - 10); moodlet(g, m, 'Got told off', -12); }
  save(g, r); return null;
}
/** The hand of god: drop a member somewhere for three hours. */
export function hand(g: Label, id: string, spot: string | null) {
  const m = g.members[id]; if (!m) return;
  if (spot) { m.handSpot = spot; m.handUntil = absHour(g) + 3; m.where = spot; m.doing = 'Put here by your hand'; } else { m.handUntil = 0; m.handSpot = null; }
}

// ----- wants -----
function fulfil(g: Label, m: Member | undefined, key: WantKey) {
  if (!m || m.want?.key !== key) return;
  m.want = null; m.stress = clamp(m.stress - 8); m.needs.recognition = clamp(m.needs.recognition + 5);
  moodlet(g, m, `Got what they wanted`, 15, 24); m.thought = 'That was exactly what I needed.';
}
function wantTick(g: Label, m: Member, r: Rng) {
  const now = absHour(g);
  if (m.want && now > m.want.until) { moodlet(g, m, `Never got to: ${m.want.text.replace('Wants ', '').replace(/^to /, '')}`, -10, 48); if (m.want.key === 'lead' || m.want.key === 'praise') m.resentment = clamp(m.resentment + 1); m.want = null; }
  if (!m.want && r.chance(0.008)) {
    const keys = Object.keys(WANTS) as WantKey[];
    const weight = (k: WantKey) => k === 'callhome' ? (100 - m.needs.family) : k === 'nightout' ? (m.trait === 'wild' ? 60 : 15) : k === 'lead' ? (m.trait === 'athletic' || m.solo > 30 ? 50 : 10) :
      k === 'liein' ? (100 - m.needs.sleep) : k === 'fans' ? (m.trait === 'shy' ? 3 : 100 - m.needs.recognition) : k === 'praise' ? (m.trait === 'sweet' ? 45 : 15) : 20;
    const tot = keys.reduce((t, k) => t + weight(k), 0); let x = r.next() * tot, key = keys[0];
    for (const k of keys) { x -= weight(k); if (x <= 0) { key = k; break; } }
    if (key === 'lead' && g.acts[m.actId ?? '']?.leadId === m.id) return;
    m.want = { key, text: WANTS[key], until: now + 72 };
  }
}

// ----- match days (venues) -----
export function bookingBlock(g: Label, a: Act, v: VenueKey) {
  const d = VENUES[v];
  if (d.inviteOnly) return 'Invitation only';
  if (a.fame < d.minFame) return `Needs fame ${d.minFame}`;
  if (d.weeks && (g.week + 1 < d.weeks[0] || g.week > d.weeks[1])) return `Weeks ${d.weeks[0]}-${d.weeks[1]} only`;
  if (g.matches.filter(x => x.actId === a.id && (x.status === 'booked' || x.status === 'live')).length >= 2) return 'Two fixtures already booked';
  return null;
}
export function book(g: Label, actId: string, v: VenueKey, force = false): string | null {
  const a = g.acts[actId]; if (!a) return 'No act.';
  if (!force) { const b = bookingBlock(g, a, v); if (b) return b; }
  const d = VENUES[v]; const hour = d.day * 24 + d.hour; let week = g.week; if (hour <= g.hour) week++; if (v === 'xmas') week = 50;
  if (week > 52) return 'Too late in the year.';
  if (g.matches.some(x => x.actId === actId && x.week === week && x.hour === hour && x.status === 'booked')) return 'Already booked then.';
  g.matches.push({ id: nid(g, 'x'), actId, venue: v, week, hour, status: 'booked' }); return null;
}
export const matchLabel = (x: Match) => `${VENUES[x.venue].name}, week ${x.week} ${DAYS[Math.floor(x.hour / 24)]} ${String(x.hour % 24).padStart(2, '0')}:00`;
export const liveMatch = (g: Label) => g.matches.find(x => x.status === 'live' && !x.prep);
function memberPerf(g: Label, m: Member, v: VenueKey, prep: Prep, phase: number, r: Rng) {
  const d = VENUES[v]; let s = 0, w = 0;
  for (const [k, f] of Object.entries(d.demand) as [Attr, number][]) { s += m.attrs[k] * f; w += f; }
  let p = s / w;
  if (prep.leadId === m.id) p += 2; else if (prep.leadId && m.resentment > 40) p -= 1;
  if (prep.talk === 'hype') p += 1.2; if (prep.talk === 'threat') p += phase === 1 ? 2.5 : -1.5; if (prep.talk === 'calm') p += 0.5;
  if (m.needs.sleep < 30) p -= 3; if (m.stress > 70) p -= 2;
  if (prep.outfit === 'edgy') p += m.trait === 'wild' || m.role === 'bad' ? 1.5 : m.trait === 'shy' ? -2.5 : 0;
  if (prep.outfit === 'brand') p -= m.needs.control < 40 ? 1 : 0;
  const a0 = m.actId ? g.acts[m.actId] : null; p += wardrobeBonus(a0?.wardrobe ?? 'own', v, m.trait);
  const song = prep.songId ? g.songs[prep.songId] : null;
  if (song) p -= Math.max(0, song.vocalDemand - m.attrs.vocals) * 0.15 + Math.max(0, song.danceDemand - m.attrs.dance) * 0.12;
  if (mood(m) > 70) p += 0.8; if (mood(m) < 30) p -= 1;
  return p + (r.next() * 2 - 1) * (prep.talk === 'calm' ? 3 : 4.5);
}
function beatsFor(g: Label, a: Act, x: Match, text: string, phase: number, r: Rng, bonus: Record<string, number> = {}): Beat[] {
  const d = VENUES[x.venue], ms = activeOf(g, a);
  const perf = ms.map(m => ({ m, p: memberPerf(g, m, x.venue, x.prep!, phase, r) + (bonus[m.id] ?? 0) }));
  const avg = perf.reduce((t, q) => t + q.p, 0) / Math.max(1, perf.length) - d.diff;
  const out: Beat[] = [{ text, delta: Math.round(avg * 1.6), tag: avg >= 1.5 ? 'good' : avg <= -1.5 ? 'bad' : 'flat' }];
  const split = ms.filter(m => m.split > 60);
  if (split.length && r.chance(0.18)) { const m = r.pick(split); out.push({ text: `${first(m)} sees themself in the crowd, wearing the outfit from the poster. ${first(m)} freezes.`, delta: -7, tag: 'event', member: m.id }); m.stress = clamp(m.stress + 8); }
  perf.sort((p, q) => q.p - p.p); const best = perf[0], worst = perf[perf.length - 1];
  if (best && best.p >= d.diff + 4) out.push({ text: `${first(best.m)} ${r.pick(GOOD_LINES)}.`, delta: 4, tag: 'good', member: best.m.id });
  if (worst && worst !== best && worst.p <= d.diff - 4) out.push({ text: `${first(worst.m)} ${r.pick(BAD_LINES)}.`, delta: -5, tag: 'bad', member: worst.m.id });
  return out;
}
export function defaultPrep(g: Label, x: Match): Prep {
  const a = g.acts[x.actId]; const rel = g.releases.filter(r => r.owner === 'player' && r.actId === a.id).sort((p, q) => q.week - p.week)[0];
  return { leadId: a.leadId && g.members[a.leadId] ? a.leadId : null, outfit: 'safe', songId: rel?.songId ?? a.recordedIds[0] ?? a.songIds[0] ?? null, talk: 'calm' };
}
export function startShow(g: Label, matchId: string, prep: Prep) {
  const x = g.matches.find(q => q.id === matchId); if (!x) return;
  const a = g.acts[x.actId], r = rngOf(g); x.prep = prep; x.meter = 50; x.beats = [];
  if (prep.leadId) fulfil(g, g.members[prep.leadId], 'lead');
  for (const t of VENUES[x.venue].beats) for (const b of beatsFor(g, a, x, t, 1, r)) { x.beats.push(b); x.meter = clamp(x.meter + b.delta); }
  if (x.direction) for (const b of directionBeats(g, a, x.direction, VENUES[x.venue].name)) { x.beats.push(b); x.meter = clamp(x.meter + b.delta); }
  save(g, r);
}
/** The gallery's choices become part of the show, and the band remember who the camera loved. */
export function directionBeats(g: Label, a: Act, d: Direction, venue: string): Beat[] {
  const out: Beat[] = [], ms = activeOf(g, a).filter(m => m.id in d.screen), per = d.cuts / Math.max(1, d.seconds) * 20;
  if (per < 4) out.push({ text: 'Camera one, the whole song. Viewers at home reach for the remote.', delta: -5, tag: 'bad' });
  else if (per > 24) out.push({ text: 'The cutting is so frantic the presenter looks seasick.', delta: -4, tag: 'bad' });
  else if (per >= 7 && per <= 16) out.push({ text: 'Slick direction. The gallery gives you a round of applause.', delta: 6, tag: 'good' });
  else out.push({ text: 'Tidy direction.', delta: 2, tag: 'flat' });
  for (const id of d.caught) { const m = g.members[id]; if (!m) continue; const mv = SPECIAL_MOVES[m.trait].move;
    out.push({ text: `${first(m)}'s ${mv}, caught in close-up. It's replayed all week.`, delta: 5, tag: 'good', member: m.id }); m.fame += 2; m.needs.recognition = clamp(m.needs.recognition + 12); moodlet(g, m, `My ${mv} made the telly`, 10, 72); story(m, g, `Did ${mv} on ${venue}. The camera caught it.`); }
  for (const id of d.missed) { const m = g.members[id]; if (!m) continue; const mv = SPECIAL_MOVES[m.trait].move;
    out.push({ text: `${first(m)} did ${mv}. The camera was somewhere else.`, delta: -2, tag: 'bad', member: m.id }); m.resentment = clamp(m.resentment + 3); moodlet(g, m, `Nobody filmed my ${mv}`, -8, 72); }
  const tot = ms.reduce((t, m) => t + d.screen[m.id], 0);
  if (ms.length >= 2 && tot > 0) {
    const share = ms.map(m => ({ m, s: d.screen[m.id] / tot })).sort((p, q) => q.s - p.s), top = share[0];
    if (top.s > 0.45) { out.push({ text: `${first(top.m)} gets most of the close-ups. The camera loves them.`, delta: 1, tag: 'event', member: top.m.id }); top.m.fame += 2; top.m.solo = clamp(top.m.solo + 5); top.m.split = clamp(top.m.split + 3);
      for (const q of share.slice(1)) { q.m.resentment = clamp(q.m.resentment + 4); bumpRel(a, q.m.id, top.m.id, -3); } }
    for (const q of share) if (q.s < 0.07 && ms.length >= 3) { out.push({ text: `${first(q.m)} is barely on screen. They noticed.`, delta: -1, tag: 'bad', member: q.m.id }); q.m.resentment = clamp(q.m.resentment + 6); q.m.needs.recognition = clamp(q.m.needs.recognition - 15); }
    if (top.s <= 0.34 && share[share.length - 1].s >= 0.1) { out.push({ text: 'Everyone gets their moment on camera.', delta: 3, tag: 'good' }); for (const q of share) q.m.resentment = clamp(q.m.resentment - 2); }
  }
  return out;
}
export function midShowChoice(g: Label, x: Match) {
  const a = g.acts[x.actId];
  const unsung = activeOf(g, a).filter(m => m.id !== x.prep?.leadId).sort((p, q) => q.attrs.vocals - p.attrs.vocals)[0];
  return (x.meter ?? 50) < 45
    ? { question: "It's slipping. The floor manager is looking at you.", options: [
        { key: 'push', label: 'Push the lead forward', hint: 'Lead carries it. Everyone else notices.' },
        { key: 'singalong', label: 'Turn it into a singalong', hint: 'Works if they have charisma.' },
        { key: 'carry', label: 'Keep calm, carry on', hint: 'No risk, no rescue.' }] }
    : { question: "It's going well. Go for it?", options: [
        { key: 'dance', label: 'Extended dance break', hint: 'Big if they can dance. Costs stamina.' },
        ...(unsung ? [{ key: 'verse:' + unsung.id, label: `Give ${first(unsung)} a verse`, hint: 'A star moment for someone who never gets one.' }] : []),
        { key: 'safe', label: 'Play it safe', hint: 'Bank what you have.' }] };
}
export function finishShow(g: Label, matchId: string, decision: string): string[] {
  const x = g.matches.find(q => q.id === matchId); if (!x || !x.prep) return [];
  const a = g.acts[x.actId], r = rngOf(g), d = VENUES[x.venue], ms = activeOf(g, a), bonus: Record<string, number> = {}, extra: Beat[] = [];
  x.decision = decision; const [k, who] = decision.split(':');
  if (k === 'push' && x.prep.leadId) { bonus[x.prep.leadId] = 4; for (const m of ms) if (m.id !== x.prep.leadId) m.resentment = clamp(m.resentment + 4); extra.push({ text: `You push ${first(g.members[x.prep.leadId])} to the front.`, delta: 2, tag: 'event' }); }
  if (k === 'push' && !x.prep.leadId) extra.push({ text: 'There is no lead to push. They all look at each other.', delta: -4, tag: 'bad' });
  if (k === 'singalong') { const c = avgAttr(g, a, 'charisma'); extra.push({ text: c >= 12 ? 'The crowd takes the chorus off them. Goosebumps.' : 'They try to get a singalong going. Nobody joins in.', delta: c >= 12 ? 9 : -6, tag: c >= 12 ? 'good' : 'bad' }); }
  if (k === 'dance') { const dd = avgAttr(g, a, 'dance'); for (const m of ms) m.needs.sleep -= 10; extra.push({ text: dd >= 12 ? 'The extended break brings the house down.' : "The extended break exposes who can't dance.", delta: dd >= 12 ? 10 : -7, tag: dd >= 12 ? 'good' : 'bad' }); }
  if (k === 'verse' && g.members[who]) { const m = g.members[who], ok = m.attrs.vocals >= 12; m.fame += ok ? 3 : 0; m.solo = clamp(m.solo + (ok ? 6 : 0)); m.needs.recognition = clamp(m.needs.recognition + 25);
    extra.push({ text: ok ? `${first(m)} takes the verse. Nobody knew they could sing like that.` : `${first(m)} takes the verse. It's brave.`, delta: ok ? 8 : -2, tag: ok ? 'good' : 'flat', member: m.id }); fulfil(g, m, 'lead'); story(m, g, `Took a verse at ${d.name}.`); }
  if (k === 'safe' || k === 'carry') extra.push({ text: 'They keep it tight.', delta: 1, tag: 'flat' });
  for (const b of extra) { x.beats!.push(b); x.meter = clamp(x.meter! + b.delta); }
  for (const t of FINAL_BEATS) for (const b of beatsFor(g, a, x, t, 2, r, bonus)) { x.beats!.push(b); x.meter = clamp(x.meter! + b.delta); }
  const f = x.meter!; x.grade = f >= 85 ? 'S' : f >= 70 ? 'A' : f >= 55 ? 'B' : f >= 40 ? 'C' : 'F';
  const res: string[] = [], fee = Math.round((d.fee * Math.max(0.1, f / 85)) / 100) * 100;
  pay(g, `${d.name}: ${a.name} (grade ${x.grade})`, fee, 'label', a.id);
  const fame = (d.fame * (f - 45)) / 30; a.fame = clamp(a.fame + fame); const fans = Math.round((d.fans * f) / 100); a.fans += fans;
  if (x.prep.outfit === 'edgy') a.authenticity = clamp(a.authenticity - 2);
  if (x.prep.outfit === 'brand') { a.authenticity = clamp(a.authenticity - 3); if (a.brandIds.length) { pay(g, `Brand visibility bonus: ${a.name}`, 1500, 'brand', a.id); res.push('The brand got its shot. A bonus lands.'); } }
  for (const m of ms) {
    m.needs.recognition = clamp(m.needs.recognition + 15); m.stress = clamp(m.stress + (x.grade === 'S' ? -6 : x.grade === 'F' ? 10 : 3));
    if (x.prep.talk === 'threat') m.resentment = clamp(m.resentment + 6); if (x.prep.talk === 'hype') m.stress = clamp(m.stress + 2);
    moodlet(g, m, x.grade === 'S' || x.grade === 'A' ? `Smashed ${d.name}` : x.grade === 'F' ? `Bombed at ${d.name}` : `Got through ${d.name}`, x.grade === 'S' ? 20 : x.grade === 'A' ? 12 : x.grade === 'F' ? -15 : 3, 48);
    fulfil(g, m, 'gig');
  }
  for (const b of x.beats!) if (b.member && g.members[b.member]) { const m = g.members[b.member]; if (b.tag === 'good') m.fame += 1.5; if (b.tag === 'bad') { m.stress = clamp(m.stress + 5); m.resentment = clamp(m.resentment + 2); } }
  if (x.prep.leadId && g.members[x.prep.leadId]) g.members[x.prep.leadId].fame += 1;
  const last = g.releases.filter(q => q.owner === 'player' && q.actId === a.id).sort((p, q) => q.week - p.week)[0];
  if (last && g.week - last.week <= 6) { const t = (f - 50) * (x.venue === 'xmas' ? 0.6 : 0.2); last.baseScore += t; res.push(`"${g.songs[last.songId].title}" ${t >= 0 ? 'gets a bump' : 'takes a hit'} in the charts (${t >= 0 ? '+' : ''}${Math.round(t)}).`); }
  res.unshift(`Grade ${x.grade}. Fee ${money(fee)}. Fame ${fame >= 0 ? '+' : ''}${fame.toFixed(1)}. ${fans.toLocaleString('en-GB')} new fans.`);
  const head = x.grade === 'S' ? `"${a.name.toUpperCase()} OWN ${d.name.toUpperCase()}"` : x.grade === 'F' ? `"${a.name.toUpperCase()}: WAS THAT LIVE?"` : x.grade === 'A' ? `"${a.name} win over ${d.name.toLowerCase()} crowd"` : `"${a.name} turn up, do the job"`;
  res.push(`Tomorrow's headline: ${head}`); x.results = res; x.status = 'done'; g.season.stats.grades.push(x.grade); if (x.grade === 'S' || x.grade === 'A') ev(g, 'showS', a.id); if (x.grade === 'F') ev(g, 'showF', a.id);
  g.log.push(`Week ${g.week}: ${a.name} at ${d.name}, grade ${x.grade}.`); news(g, `${a.name} at ${d.name}: grade ${x.grade}.`);
  save(g, r); return res;
}
export function autoShow(g: Label, x: Match) { startShow(g, x.id, defaultPrep(g, x)); return finishShow(g, x.id, midShowChoice(g, x).options[0].key); }

// ----- inbox choices -----
export function resolve(g: Label, id: string, idx: number) {
  const item = g.inbox.find(q => q.id === id); if (!item || item.resolved) return;
  const ch = item.choices[idx]; item.resolved = ch.label;
  const d = item.data ?? {}, m = d.member ? g.members[d.member as string] : undefined, m2 = d.member2 ? g.members[d.member2 as string] : undefined, r = rngOf(g);
  const actOf = (x?: Member) => (x?.actId ? g.acts[x.actId] : undefined);
  switch (ch.effect) {
    case 'romance_public': if (m && m2) { for (const x of [m, m2]) { x.contract.romanceBan = false; x.stress = clamp(x.stress - 10); x.fame += 5; moodlet(g, x, 'Allowed to be together', 20, 96); } const a = actOf(m); if (a) { a.fame = clamp(a.fame + 4); a.fans = Math.round(a.fans * 0.95); } } break;
    case 'romance_enforce': if (m && m2) for (const x of [m, m2]) { x.romanceWith = null; x.resentment = clamp(x.resentment + 20); x.stress = clamp(x.stress + 15); moodlet(g, x, 'Made to break up', -25, 168); story(x, g, 'Made to end a relationship by the label.'); } break;
    case 'romance_bury': pay(g, 'PR: story buried', -5000, 'staff'); if (m && m2) { const ok = hasRoom(g, 'pr') || r.chance(0.5); for (const x of [m, m2]) x.romanceHeat = ok ? 12 : 1; if (!ok) g.log.push(`Week ${g.week}: the burial failed. It's coming out.`); } break;
    case 'role_accept': if (m) { m.role = (Object.keys(ROLES) as Role[]).find(k => ROLES[k].fits === m.trait)!; m.traitKnown = true; m.stress = clamp(m.stress - 25); m.split = Math.max(0, m.split - 40); const a = actOf(m); if (a) a.fame = clamp(a.fame - 3); moodlet(g, m, 'Allowed to be themself', 20, 168); story(m, g, 'Dropped the role. Became themself again.'); } break;
    case 'role_refuse': if (m) { m.resentment = clamp(m.resentment + 15); m.stress = clamp(m.stress + 10); moodlet(g, m, 'Told the fans love the act', -15, 96); } break;
    case 'home_yes': if (m) { m.outWeeks = Math.max(m.outWeeks, 1); m.needs.family = 85; m.stress = clamp(m.stress - 10); story(m, g, `A week at home in ${m.hometown}.`); } break;
    case 'home_no': if (m) { m.stress = clamp(m.stress + 12); m.resentment = clamp(m.resentment + 5); moodlet(g, m, 'Not allowed home', -12, 96); } break;
    case 'poach_sell': if (m) { pay(g, `Transfer fee: ${m.name} to ${d.rival}`, Number(d.fee), 'rival'); const a = actOf(m); imageRightsCheck(g, m, a ?? null); if (a) { a.memberIds = a.memberIds.filter(x => x !== m.id); if (a.leadId === m.id) a.leadId = null; } delete g.members[m.id]; g.log.push(`Week ${g.week}: ${m.name} sold to ${d.rival}.`); g.season.stats.left++; } break;
    case 'poach_refuse': if (m) { m.needs.control = clamp(m.needs.control - 10); m.resentment = clamp(m.resentment + 5); } break;
    case 'poach_raise': if (m) { m.contract.wage += 250; m.stress = clamp(m.stress - 8); m.needs.recognition = clamp(m.needs.recognition + 20); moodlet(g, m, 'Got a pay rise', 12, 96); } break;
    case 'split_down': pay(g, 'Lawyers: fan account removed', -2000, 'staff'); if (m) { m.split = clamp(m.split - 20); m.stress = clamp(m.stress - 5); } break;
    case 'split_leave': if (m) { m.fame += 2; m.split = clamp(m.split + 8); m.stress = clamp(m.stress + 8); story(m, g, 'Read a diary they never wrote. Four times.'); } break;
    case 'book_tv': if (d.act) { const e = book(g, d.act as string, 'tv', true); if (e) g.log.push(`Week ${g.week}: TV booking failed: ${e}`); } break;
    case 'book_xmas': if (d.act) book(g, d.act as string, 'xmas', true); break;
    case 'solo_lead': if (m?.actId) { setLead(g, m.actId, m.id); m.solo = clamp(m.solo - 25); } break;
    case 'solo_promise': if (m) { m.solo = clamp(m.solo - 30); m.needs.control = clamp(m.needs.control + 15); story(m, g, 'Was promised a solo record.'); } break;
    case 'solo_contract': if (m) { m.solo = clamp(m.solo - 15); m.resentment = clamp(m.resentment + 20); m.stress = clamp(m.stress + 10); } break;
    case 'solo_release': if (m) { const out: string[] = []; goSolo(g, m, r, out); out.forEach(t => g.log.push(`Week ${g.week}: ${t}`)); } break;
    case 'club_ground': if (m) { m.needs.control = clamp(m.needs.control - 20); m.resentment = clamp(m.resentment + 10); m.solo = clamp(m.solo + 5); moodlet(g, m, 'Grounded', -10, 120); } break;
    case 'club_lean': if (m) { m.role = 'bad'; m.fame += 3; const a = actOf(m); if (a) a.fame = clamp(a.fame + 2); story(m, g, 'Became "the bad one" in the papers.'); } break;
    case 'row_split': if (m && m2) for (const x of [m, m2]) { x.handSpot = 'home:bed'; x.handUntil = absHour(g) + 3; x.stress = clamp(x.stress - 5); } break;
    case 'row_push': if (m && m2) for (const x of [m, m2]) { x.stress = clamp(x.stress + 10); x.resentment = clamp(x.resentment + 6); } break;
    case 'row_leak': if (m && m2) { const a = actOf(m); if (a) { a.fame = clamp(a.fame + 4); a.authenticity = clamp(a.authenticity - 6); } for (const x of [m, m2]) { x.resentment = clamp(x.resentment + 12); story(x, g, 'The label leaked a video of a row.'); } } break;
    case 'ghost_deny': { const a = g.acts[d.act as string]; if (a) { a.authenticity = clamp(a.authenticity - 10); if (r.chance(0.5)) { a.fame = clamp(a.fame - 15); g.log.push(`Week ${g.week}: the denial fell apart.`); } } break; }
    case 'tiein_fast': case 'tiein_good': { const a = g.acts[d.act as string]; if (!a) break; const fast = ch.effect === 'tiein_fast';
      pay(g, `Video game licence: ${a.name}`, fast ? 50000 : 25000, 'brand', a.id); shareOut(g, a, ((fast ? 50000 : 25000) * royaltyPct(g, a)) / 100, 'Video game: members\' share');
      g.tieIn = { actId: a.id, actName: a.name, title: `${a.name}: The Video Game`, status: 'dev', quality: fast ? r.int(2, 4) : r.int(5, 7), due: g.week + (fast ? 8 : 12), units: 0, reviews: [], faces: [...a.memberIds] };
      for (const x of membersOf(g, a)) { x.needs.control = clamp(x.needs.control - 8); moodlet(g, x, 'A week in a motion-capture suit', -6, 96); story(x, g, 'Wore a suit covered in ping-pong balls for a video game.'); }
      news(g, `${a.name} are getting their own video game.`); break; }
    case 'tiein_no': { const a = g.acts[d.act as string]; if (a) { a.authenticity = clamp(a.authenticity + 3); for (const x of membersOf(g, a)) x.needs.control = clamp(x.needs.control + 5); } break; }
    case 'rights_ok': break;
    case 'rights_pay': pay(g, `Lawyers: clearing ${d.name}'s image rights`, -Number(d.cost), 'staff'); g.log.push(`Week ${g.week}: ${d.name}'s lawyer gives the go-ahead. The launch goes on.`); break;
    case 'rights_redo': { pay(g, `Reshoots without ${d.name}`, -6000, 'staff'); if (g.tieIn?.status === 'dev') { g.tieIn.due += 3; g.tieIn.quality = Math.max(1, g.tieIn.quality - 1); g.tieIn.faces = g.tieIn.faces.filter(f => f !== d.id); }
      const a = g.acts[d.act as string]; if (a) a.authenticity = clamp(a.authenticity - 2); break; }
    case 'rights_pull': { const a = g.acts[d.act as string]; if (g.tieIn?.status === 'dev' && g.tieIn.actId === d.act) { g.tieIn.status = 'pulled'; pay(g, 'Video game cancelled: licence fee returned', -20000, 'brand'); }
      for (const o of g.brandDeals) if (o.actId === d.act && g.week - (o.week ?? 0) <= 12) pay(g, `${o.brand}: campaign pulled, half the fee returned`, -Math.round(o.fee / 2), 'brand');
      if (a) a.fame = clamp(a.fame - 4); break; }
    case 'ghost_admit': { const a = g.acts[d.act as string]; if (a) { a.fame = clamp(a.fame - 8); a.authenticity = clamp(a.authenticity + 5); } break; }
  }
  save(g, r);
}

function goSolo(g: Label, m: Member, r: Rng, out: string[]) {
  const a = m.actId ? g.acts[m.actId] : null, fee = Math.round((m.contract.weeksLeft * 20 + m.fame * 400) / 1000) * 1000;
  pay(g, `Contract buyout: ${m.name} goes solo`, fee, 'rival', a?.id);
  if (a) { a.memberIds = a.memberIds.filter(x => x !== m.id); if (a.leadId === m.id) a.leadId = null; a.fame = clamp(a.fame - 15); a.fans = Math.round(a.fans * 0.8);
    for (const o of membersOf(g, a)) { o.resentment = clamp(o.resentment + (rel(a, m.id, o.id) > 10 ? 6 : -4)); moodlet(g, o, `${first(m)} left the band`, rel(a, m.id, o.id) > 10 ? -15 : 5, 168); } }
  g.rivals.push({ id: `solo-${m.id}`, name: m.name, manager: `Solo, ex-${a?.name ?? 'your stable'}`, fame: clamp(20 + m.fame * 2.5), nextRelease: g.week + r.int(2, 5), nextAlbum: 60 });
  imageRightsCheck(g, m, a); delete g.members[m.id]; g.season.stats.left++; ev(g, 'solo', a?.id, m.id);
  out.push(`${m.name} has left ${a?.name ?? 'the label'} to go solo. Their new label paid you ${money(fee)}. They're a rival now.`);
}
/** Somebody walks just before a launch with their face on it. Whether you can still use it depends on a clause you agreed months ago. */
function imageRightsCheck(g: Label, m: Member, a: Act | null) {
  if (!a) return;
  const game = g.tieIn?.status === 'dev' && g.tieIn.actId === a.id && g.tieIn.faces.includes(m.id);
  const camp = g.brandDeals.find(o => o.actId === a.id && g.week - (o.week ?? 0) <= 12);
  if (!game && !camp) return;
  const what = game ? `${g.tieIn!.title}, out in ${g.tieIn!.due - g.week} week${g.tieIn!.due - g.week === 1 ? '' : 's'}` : `the ${camp!.brand} campaign`;
  if (m.contract.imageRights) {
    inbox(g, { title: `${m.name} has gone. Their face hasn't.`, body: `${m.name} is on every box and poster for ${what}. Your contract gave the label their image rights, so it all goes ahead with them on it. Their lawyer sends a very long letter. The papers love it.`, data: { act: a.id }, choices: [{ label: 'Carry on', effect: 'rights_ok' }] });
    a.authenticity = clamp(a.authenticity - 2); a.fame = clamp(a.fame + 1); return;
  }
  const cost = Math.round((4000 + m.fame * 250) / 500) * 500;
  inbox(g, { title: `${m.name} walked. You don't own their face.`, body: `${m.name} is on everything for ${what}, and their contract kept their image rights. Their lawyer says nothing goes out with that face on it unless you pay.`,
    data: { act: a.id, id: m.id, name: m.name, cost }, choices: [
      { label: `Pay their lawyer ${money(cost)} to clear it`, effect: 'rights_pay' },
      { label: 'Redo it without them (£6,000, delays the game)', effect: 'rights_redo' },
      { label: 'Pull it and give money back', effect: 'rights_pull' }] });
}
/** A console maker wants the band's video game. It will be an "interactive magazine". */
function tieInWeek(g: Label, r: Rng, out: string[]) {
  const t = g.tieIn;
  if (!t && !g.tieInOffered && g.week >= 10 && g.week <= 40) {
    const a = Object.values(g.acts).filter(x => x.fame >= 25).sort((p, q) => q.fame - p.fame)[0];
    if (a && r.chance(0.2)) { g.tieInOffered = true;
      inbox(g, { title: `Tamashi Interactive want ${a.name}: The Video Game`, body: `A console maker wants to put ${a.name} in a game for the Tamashi Station. Their pitch: an "interactive magazine" for fans who don't play games. You mix the songs, learn the dances, then direct the TV show from eight cameras. "They'll be in every bedroom in the country." They need the band's faces, voices and a week in motion-capture suits.`,
        data: { act: a.id }, choices: [
          { label: 'Take £50,000 and let them rush it (8 weeks)', effect: 'tiein_fast' },
          { label: 'Take £25,000 and insist on a decent game (12 weeks)', effect: 'tiein_good' },
          { label: 'Turn it down', effect: 'tiein_no' }] }); }
    return;
  }
  if (!t || t.status !== 'dev' || g.week < t.due) return;
  const a = g.acts[t.actId]; t.status = 'out';
  const q = t.quality, sc = (base: number, out10 = true) => { const v = Math.max(1, Math.min(10, base + r.int(-1, 1))); return out10 ? `${v}/10` : `${Math.max(1, Math.round(v / 2))}/5`; };
  const bad = ['A few minutes of pressing buttons, then the credits.', "You can't even change their outfits.", 'Each of them has been reduced to a single personality trait.', 'Interactive? It is a magazine with a joypad.', 'The dancing makes them look like they are being electrocuted.'];
  const good = ['Surprisingly charming. The camera-directing bit is a genuine laugh.', 'Made with real care for the fans.', 'Better than it has any right to be.'];
  t.reviews = [`Joypad Weekly: ${sc(q)}. "${q >= 5 ? r.pick(good) : r.pick(bad)}"`, `Console Monthly: ${sc(q, false)}. "${q >= 5 ? r.pick(good) : r.pick(bad)}"`, `PixelPress: ${sc(q)}. "${q >= 6 ? r.pick(good) : r.pick(bad)}"`, `The Broadsheet: "${q >= 6 ? 'The best of a dubious genre.' : 'The illusion of choice, sold to children.'}"`];
  const fans = a ? a.fans : 20000; t.units = Math.round((8000 + fans * 0.6) * (0.6 + q * 0.08) / 100) * 100;
  const roy = Math.round(t.units * 1.5); pay(g, `${t.title}: royalties`, roy, 'brand', a?.id); if (a) { shareOut(g, a, (roy * royaltyPct(g, a)) / 100, 'Video game royalties: members\' share'); a.fans += Math.round(t.units * 0.4); a.fame = clamp(a.fame + 3); a.authenticity = clamp(a.authenticity - (10 - q)); }
  if (q <= 3) t.award = 'Worst Game of the Year';
  for (const id of t.faces) { const m = g.members[id]; if (!m) continue; m.split = clamp(m.split + 8);
    moodlet(g, m, q <= 4 ? 'Saw myself as a cartoon' : 'Played myself on the telly', q <= 4 ? -10 : 6, 168); if (q <= 4 && (m.trait === 'brainy' || m.trait === 'wild')) m.resentment = clamp(m.resentment + 6); }
  out.push(`${t.title} is out. ${t.reviews[0]} It sold out anyway: ${t.units.toLocaleString('en-GB')} copies, mostly bought by mums and daughters. Royalties ${money(roy)}.`);
  news(g, `${t.title}: ${t.reviews[0]}`); ev(g, 'tiein', t.actId, undefined, t.title);
}
export const royaltyPct = (g: Label, a: Act) => { const ms = membersOf(g, a); return ms.length ? ms.reduce((t, m) => t + m.contract.royaltyPct, 0) / ms.length : 0; };
export function shareOut(g: Label, a: Act, amount: number, label: string) {
  const ms = membersOf(g, a); if (!ms.length || amount <= 0) return;
  for (const m of ms) m.earned += amount / ms.length; pay(g, label, -amount, 'members', a.id);
}
function tensionOf(g: Label, a: Act) {
  const ms = membersOf(g, a); if (ms.length < 2) return 0;
  const res = ms.reduce((t, m) => t + m.resentment, 0) / ms.length, pairs: number[] = [];
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) pairs.push(rel(a, ms[i].id, ms[j].id));
  const bad = pairs.reduce((t, v) => t + Math.max(0, -v), 0) / pairs.length, fames = ms.map(m => m.fame), gap = Math.max(...fames) - Math.min(...fames), st = ms.reduce((t, m) => t + m.stress, 0) / ms.length;
  return clamp(res * 0.6 + bad * 1.2 + gap * 0.6 + st * 0.2);
}

// ---------- the hourly tick ----------
const blockOf = (h: number) => { const i = BLOCKS.findIndex(b => h >= b.from && h < b.to); return i < 0 ? null : i; };
function doActivity(g: Label, a: Act | null, m: Member, act: Activity) {
  const room = (t: RoomType) => hasRoom(g, t), k = (m.hurryUntil ?? 0) > absHour(g) ? 1.5 : 1;
  if (act === 'rehearse') { m.attrs.dance = clamp(m.attrs.dance + (room('dance') ? 0.012 : 0.005) * k, 1, 20); m.attrs.stamina = clamp(m.attrs.stamina + 0.004, 1, 20); m.needs.sleep -= 1; m.stress += 0.3; }
  if (act === 'record') { m.attrs.vocals = clamp(m.attrs.vocals + (room('vocal') ? 0.008 : 0.003) * k, 1, 20); m.stress += 0.2; }
  if (act === 'press') { m.attrs.media = clamp(m.attrs.media + 0.005, 1, 20); m.needs.privacy -= 3; m.needs.recognition += 2; m.fame += 0.06 * ROLE_TABLOID[m.role]; m.stress += 0.45; }
  if (act === 'gig') { m.needs.sleep -= 1.5; m.needs.recognition += 2.5; m.needs.family -= 0.5; m.stress += 0.3; m.needs.fun += 1; }
  if (act === 'rest') { m.needs.sleep += a?.houseItems.includes('beds') ? 4 : 2.5; m.needs.family += 1; m.needs.privacy += 1.5; m.needs.fun += 1; m.stress -= 0.6; }
}
function actWork(g: Label, a: Act, act: Activity, out: string[]) {
  const ms = activeOf(g, a).filter(m => m.handUntil <= absHour(g)); if (!ms.length) return;
  if (act === 'record' && a.recording && a.recording.progress < 100 && g.boothBrokenUntil <= absHour(g)) {
    const v = ms.reduce((t, m) => t + m.attrs.vocals, 0) / ms.length;
    a.recording.progress += ((hasRoom(g, 'vocal') ? 1 : 0.4) * (5 + v * 0.4)) / 4;
    if (a.recording.progress >= 100) {
      const s = g.songs[a.recording.songId]; if (a.recording.ghostVocals) (s as Song & { ghost?: boolean }).ghost = true;
      a.recordedIds.push(s.id); out.push(`${a.name} finished recording "${s.title}". Release it as a single or save it for the album.`); a.recording = null;
      for (const m of ms) moodlet(g, m, 'Finished a song', 6, 24);
    }
  }
  if (act === 'press') { const med = avgAttr(g, a, 'media'), boost = ms.reduce((t, m) => t + ROLE_TABLOID[m.role], 0) / ms.length; a.fame = clamp(a.fame + ((0.8 + med / 12) * (hasRoom(g, 'pr') ? 1.5 : 1) * boost) / 10); }
  if (act === 'gig') {
    const take = (400 + Math.sqrt(a.fans) * 10) / 4; a.fans += Math.round((30 + a.fame * 3) / 4); a.gigTake += take;
    const h = g.hour % 24; if (BLOCKS.some(b => h === b.to - 1)) { const n = a.gigTake; a.gigTake = 0; pay(g, `Gig: ${a.name}`, n, 'label', a.id); shareOut(g, a, (n * royaltyPct(g, a)) / 100, `Gig: ${a.name} members' share`); }
  }
}
interface Option { key: string; util: number; where: string; doing: string; dur: number; thought: string }
function chooseFree(g: Label, a: Act | null, m: Member, r: Rng): Option {
  const h = g.hour % 24, night = h >= 23 || h < 8, n = m.needs, o: Option[] = [], items = a?.houseItems ?? [];
  o.push({ key: 'sleep', util: night ? 60 + (100 - n.sleep) * 1.5 : n.sleep < 25 ? 100 - n.sleep : (m.want?.key === 'liein' && h < 12 ? 50 : 0), where: 'home:bed', doing: night ? 'Asleep' : 'Napping', dur: night ? Math.max(1, (32 - h) % 24) : 2, thought: 'Zzz' });
  o.push({ key: 'eat', util: (100 - n.food) * 1.3 + ([8, 13, 18].includes(h) ? 30 : 0), where: 'home:kitchen', doing: items.includes('kitchen') ? 'Cooking a proper meal' : 'Eating cereal for tea', dur: 1, thought: items.includes('kitchen') ? 'Actual vegetables.' : 'Cereal again.' });
  o.push({ key: 'phone', util: (100 - n.family) * 0.9 + (m.want?.key === 'callhome' ? 30 : 0), where: 'home:phone', doing: `Phoning home to ${m.hometown}`, dur: 1, thought: 'Mum says the dog misses me.' });
  o.push({ key: 'telly', util: (100 - n.fun) * 0.9, where: 'home:sofa', doing: items.includes('console') ? 'On the console' : 'Watching telly', dur: 2, thought: items.includes('console') ? 'One more go.' : `Watching something about ${m.likes}.` });
  if (a && a.memberIds.length > 1) {
    const mate = activeOf(g, a).filter(x => x.id !== m.id).sort((p, q) => rel(a, m.id, q.id) - rel(a, m.id, p.id))[0];
    if (mate) o.push({ key: 'hang:' + mate.id, util: 20 + Math.max(0, rel(a, m.id, mate.id)) * 0.6 + (m.trait === 'sweet' ? 15 : 0) + (m.want?.key === 'hangout' ? 30 : 0), where: 'home:sofa', doing: `Hanging out with ${first(mate)}`, dur: 2, thought: `${first(mate)} gets it.` });
  }
  const practice = m.trait === 'athletic' && hasRoom(g, 'dance') ? 'dance' : (m.trait === 'brainy' || m.trait === 'sweet') && hasRoom(g, 'vocal') ? 'vocal' : null;
  if (practice && !night) o.push({ key: 'practise', util: 18 + (100 - n.control) * 0.2, where: `label:${practice}`, doing: 'Practising alone', dur: 2, thought: 'If I get better they can\'t drop me.' });
  if (h >= 21 || h < 2) o.push({ key: 'sneak', util: (m.trait === 'wild' ? 40 : 2) + (100 - n.privacy) * 0.3 + (m.solo > 50 ? 15 : 0) + (m.want?.key === 'nightout' ? 35 : 0), where: 'out', doing: 'Sneaked out', dur: 3, thought: 'Nobody owns me after midnight.' });
  if (m.stress > 55) o.push({ key: 'mope', util: m.stress * 0.6 + (m.trait === 'shy' ? 15 : 0), where: 'home:bathroom', doing: items.includes('lock') ? 'Locked in the bathroom' : 'Sitting on the stairs', dur: 2, thought: 'I don\'t want to be looked at.' });
  if (m.split > 35 && !night) o.push({ key: 'mirror', util: 10 + m.split * 0.4, where: 'home:bathroom', doing: 'Staring into the bathroom mirror', dur: 1, thought: 'Is that what I look like?' });
  if (m.fame > 3 && !night) o.push({ key: 'fans', util: (100 - n.recognition) * 0.6 + (m.trait === 'shy' ? -20 : 0) + (m.want?.key === 'fans' ? 30 : 0), where: 'label:gate', doing: 'Signing for fans at the gate', dur: 1, thought: 'They know all the words.' });
  if (m.romanceWith && g.members[m.romanceWith] && (h >= 20 || h < 1)) o.push({ key: 'romance', util: 55, where: 'home:garden', doing: `In the garden with ${first(g.members[m.romanceWith])}`, dur: 2, thought: 'Don\'t tell anyone.' });
  o.push({ key: 'idle', util: 12, where: 'home:sofa', doing: 'Scrolling their phone', dur: 1, thought: 'Someone said something about us online.' });
  for (const x of o) x.util += r.next() * 12;
  return o.sort((p, q) => q.util - p.util)[0];
}
function applyFree(g: Label, a: Act | null, m: Member, key: string, r: Rng) {
  const n = m.needs, items = a?.houseItems ?? [];
  switch (key.split(':')[0]) {
    case 'sleep': n.sleep += items.includes('beds') ? 12 : 8; n.privacy += 1; m.stress -= 0.1; if (g.hour % 24 >= 9 && g.hour % 24 < 12) fulfil(g, m, 'liein'); return;
    case 'eat': n.food += items.includes('kitchen') ? 55 : 35; return;
    case 'phone': n.family += items.includes('landline') ? 30 : 18; m.stress -= 0.2; fulfil(g, m, 'callhome'); return;
    case 'telly': n.fun += items.includes('console') ? 14 : 8; m.stress -= 0.15; return;
    case 'hang': { const id = key.split(':')[1]; if (a && g.members[id]) bumpRel(a, m.id, id, 0.8); m.stress -= 0.25; n.recognition += 0.5; n.fun += 4; fulfil(g, m, 'hangout'); return; }
    case 'practise': if (m.where === 'label:dance') m.attrs.dance = clamp(m.attrs.dance + 0.01, 1, 20); else m.attrs.vocals = clamp(m.attrs.vocals + 0.008, 1, 20); n.control += 1.5; return;
    case 'sneak':
      n.privacy += 6; n.control += 4; n.sleep -= 2; n.fun += 6; m.stress -= 0.4; fulfil(g, m, 'nightout');
      if (r.chance(0.04)) {
        m.fame += 1; if (a) a.authenticity = clamp(a.authenticity + 1);
        inbox(g, { title: `${m.name} photographed leaving a club at ${String(g.hour % 24).padStart(2, '0')}:00`, body: 'The pictures are already online.', data: { member: m.id },
          choices: [{ label: 'Say nothing', effect: 'club_quiet' }, { label: 'Ground them (curfew)', effect: 'club_ground' }, { label: 'Lean in: "the bad one"', effect: 'club_lean' }] });
      }
      return;
    case 'mope': m.stress -= items.includes('lock') ? 0.9 : 0.5; n.privacy += items.includes('lock') ? 6 : 3; return;
    case 'mirror': m.split = clamp(m.split + 0.05); n.privacy += 1; return;
    case 'fans': n.recognition += 6; n.privacy -= 3; m.fame += 0.05; fulfil(g, m, 'fans'); if (r.chance(0.2)) moodlet(g, m, 'A fan cried when they met me', 6, 12); return;
    case 'romance': n.privacy -= 1; m.stress -= 1; n.fun += 3; if (m.romanceWith && a) bumpRel(a, m.id, m.romanceWith, 1.5); return;
    default: n.recognition -= 0.2; n.fun += 1;
  }
}
function memberTick(g: Label, m: Member, r: Rng, out: string[]) {
  const a = m.actId ? g.acts[m.actId] : null, now = absHour(g), h = g.hour % 24, day = Math.floor(g.hour / 24);
  const burn = () => { m.needs.sleep -= 2.2; m.needs.food -= hasRoom(g, 'canteen') ? 2.2 : 3; m.needs.fun -= 0.6; };
  m.needs.family -= 0.3; m.needs.privacy -= 0.2; m.needs.recognition -= 0.12; m.needs.control -= 0.05; m.needs.fun -= 0.4;
  m.moodlets = m.moodlets.filter(x => x.until > now);
  const finish = () => {
    for (const k of NEEDS) m.needs[k] = clamp(m.needs[k]);
    let s = (dis(m) * 2.6 - 2.2) / 50 + (m.resentment / 100) * 0.04;
    for (const k of NEEDS) if (m.needs[k] < 30) s += (30 - m.needs[k]) / 10 / 40;
    if (mood(m) > 70) s -= 0.05;
    m.stress = clamp(m.stress + s);
    const d = dis(m); m.split = clamp(m.split + (d >= 2 && m.fame > 2 ? (d - 1) * 0.025 * (1 + m.fame / 40) * (m.stress > 40 ? 1.5 : 1) : -0.04));
    if (m.stress >= 100 && m.outWeeks <= 0) {
      m.outWeeks = 3; m.stress = 45; m.resentment = clamp(m.resentment + 15); m.traitKnown = true; if (a) a.fame = clamp(a.fame + 3);
      out.push(`${m.name} has collapsed. Out for three weeks. The tabloids love it.`); g.log.push(`Week ${g.week}: ${m.name} broke down.`); story(m, g, 'Collapsed. Three weeks off.');
      moodlet(g, m, 'Burnt out', -20, 504); g.season.stats.breakdowns++; ev(g, 'collapse', a?.id, m.id);
    }
    wantTick(g, m, r);
  };
  if (m.outWeeks > 0) { m.where = 'home:bed'; m.doing = m.needs.family > 80 ? `At home in ${m.hometown}` : 'Off sick, in bed'; if (m.needs.family > 80) m.where = 'away'; for (const k of NEEDS) m.needs[k] += 0.4; m.stress -= 0.3; return finish(); }
  if (a?.atCamp) { m.where = 'away'; m.doing = 'At songwriting camp'; burn(); return finish(); }
  if ((m.missingUntil ?? 0) > now) { m.where = 'away'; m.doing = 'Missing. Phone off.'; m.thought = '…'; m.needs.privacy += 3; burn(); return finish(); }
  const show = g.matches.find(x => (x.status === 'live' || (x.status === 'done' && x.week === g.week && x.hour === g.hour)) && x.actId === a?.id);
  if (show) { m.where = 'away'; m.doing = `On stage: ${VENUES[show.venue].name}`; m.thought = 'Don\'t look at the cameras. Look at the cameras.'; burn(); return finish(); }
  if (g.hour === PAY_HOUR) { m.where = 'label:office'; m.doing = `Collecting ${money(m.contract.wage)} pay`; m.thought = m.contract.royaltyPct < 10 ? `${money(m.contract.wage)}. For a week of this.` : 'Payday.'; burn(); return finish(); }
  if (m.handUntil > now && m.handSpot) {
    m.where = m.handSpot; burn();
    const act = ({ 'label:dance': 'rehearse', 'label:vocal': 'record', 'label:pr': 'press', 'home:bed': 'rest' } as Record<string, Activity>)[m.handSpot];
    if (act) { doActivity(g, a, m, act); m.doing = `Made to ${act === 'rest' ? 'rest' : act} (your hand)`; }
    else if (m.handSpot === 'label:gate') { m.doing = 'Sent out to the fans'; m.needs.recognition += 10; m.needs.privacy -= 6; m.fame += 0.1; }
    else m.doing = 'Put here by your hand';
    m.needs.control -= 1; m.resentment = clamp(m.resentment + 0.3); m.thought = 'Why am I here?'; return finish();
  }
  const b = blockOf(h), slot = a && b !== null ? a.schedule[day * 3 + b] : 'free';
  if (a && slot && slot !== 'free') {
    const room = ACTIVITY_ROOM[slot];
    m.where = slot === 'gig' ? 'away' : slot === 'rest' ? 'home:bed' : room && hasRoom(g, room) ? `label:${room}` : 'label:corridor';
    m.doing = ({ rehearse: 'Rehearsing', record: 'Recording', press: 'Doing press', gig: 'Out at a pub gig', rest: 'Resting (scheduled)' } as Record<string, string>)[slot];
    if (m.where === 'label:corridor') m.doing += ' (no room, half effect)';
    if (h === 13 && hasRoom(g, 'canteen') && slot !== 'gig' && slot !== 'rest') { m.where = 'label:canteen'; m.doing = 'Lunch in the canteen'; m.needs.food += 30; }
    m.thought = slot === 'press' && dis(m) >= 2 ? `They want ${ROLES[m.role].name.toLowerCase()}. I'm not that.` : slot === 'rehearse' ? 'Five, six, seven, eight.' : slot === 'record' ? 'Again. From the top.' : m.thought;
    if (slot !== 'rest') burn(); doActivity(g, a, m, slot); if (slot === 'gig') fulfil(g, m, 'gig'); m.busyUntil = now; return finish();
  }
  if (m.busyUntil <= now || !m.freeKey) { const c = chooseFree(g, a, m, r); m.freeKey = c.key; m.where = c.where; m.doing = c.doing; m.busyUntil = now + c.dur; m.thought = c.thought; }
  if (m.freeKey !== 'sleep') burn();
  applyFree(g, a, m, m.freeKey!, r); m.stress -= 0.02; m.needs.control += 0.1;
  return finish();
}

function randomEvents(g: Label, r: Rng) {
  const ms = Object.values(g.members).filter(m => m.outWeeks <= 0), banned = ms.filter(m => m.contract.romanceBan && !m.romanceWith && m.actId);
  if (banned.length >= 2 && r.chance(0.07)) {
    const a = r.pick(banned), b = banned.find(x => x.id !== a.id && x.actId === a.actId) ?? banned.find(x => x.id !== a.id)!;
    a.romanceWith = b.id; b.romanceWith = a.id; a.romanceHeat = b.romanceHeat = r.int(3, 6); a.stress = clamp(a.stress - 10); b.stress = clamp(b.stress - 10);
    moodlet(g, a, `Seeing ${first(b)}`, 15, 168); moodlet(g, b, `Seeing ${first(a)}`, 15, 168);
    inbox(g, { title: 'Your PR office hears things', body: `${a.name} and ${b.name} are seeing each other. Their contracts forbid it. It'll leak in a few weeks.`, data: { member: a.id, member2: b.id },
      choices: [{ label: 'Let them go public', effect: 'romance_public' }, { label: 'Enforce the clause', effect: 'romance_enforce' }, { label: 'Bury it (£5k)', effect: 'romance_bury' }] });
  }
  const chafing = ms.filter(m => dis(m) >= 2 && m.stress > 55 && !m.roleChangeAsked);
  if (chafing.length && r.chance(0.35)) {
    const m = r.pick(chafing); m.roleChangeAsked = true; m.traitKnown = true; const fit = (Object.keys(ROLES) as Role[]).find(k => ROLES[k].fits === m.trait)!;
    inbox(g, { title: `${m.name} wants a word`, body: `"I'm not ${ROLES[m.role].name.toLowerCase()}. I never was. Can I be ${ROLES[fit].name.toLowerCase()}?"`, data: { member: m.id }, choices: [{ label: 'Yes, rebrand them', effect: 'role_accept' }, { label: 'No. The fans love it.', effect: 'role_refuse' }] });
  }
  const homesick = ms.filter(m => m.needs.family < 25);
  if (homesick.length && r.chance(0.4)) { const m = r.pick(homesick); inbox(g, { title: `${m.name} is homesick`, body: `They haven't been back to ${m.hometown} in weeks. They want one week at home.`, data: { member: m.id }, choices: [{ label: 'Send them home', effect: 'home_yes' }, { label: 'Not now', effect: 'home_no' }] }); }
  const famous = ms.filter(m => m.fame > 8);
  if (famous.length && g.rivals.length && r.chance(0.05)) {
    const m = famous.sort((p, q) => q.fame - p.fame)[0], rv = r.pick(g.rivals), fee = Math.round((20000 + m.fame * 2500) / 1000) * 1000;
    inbox(g, { title: `Bid for ${m.name}`, body: `${rv.manager} offers ${money(fee)} for ${m.name}.`, data: { member: m.id, fee, rival: rv.name }, choices: [{ label: 'Sell', effect: 'poach_sell' }, { label: 'Refuse', effect: 'poach_refuse' }, { label: 'Refuse, raise their wage', effect: 'poach_raise' }] });
  }
}

/** Advance one hour. Returns news lines for the ticker. */
export function tick(g: Label): string[] {
  if (g.yearOver) return [];
  const r = rngOf(g), out: string[] = [], h = g.hour % 24, day = Math.floor(g.hour / 24), b = blockOf(h);
  for (const x of g.matches.filter(q => q.status === 'live' && q.prep === undefined && q.week < g.week)) { save(g, r); out.push(...autoShow(g, x)); r.s = g.rng; }
  const due = g.matches.find(x => x.status === 'booked' && x.week === g.week && x.hour === g.hour);
  if (due) {
    const a = g.acts[due.actId];
    if (!a || !activeOf(g, a).length || a.atCamp) { due.status = 'missed'; g.log.push(`Week ${g.week}: ${a?.name ?? 'An act'} missed ${VENUES[due.venue].name}. The booker won't forget.`); }
    else { due.status = 'live'; out.push(`MATCH DAY: ${a.name} at ${VENUES[due.venue].name}.`); }
  }
  for (const m of Object.values(g.members)) memberTick(g, m, r, out);
  for (const a of Object.values(g.acts)) {
    if (a.atCamp || b === null) continue;
    const slot = a.schedule[day * 3 + b];
    if (slot && slot !== 'free' && slot !== 'rest') actWork(g, a, slot, out);
    if (slot === 'rehearse' && a.tension > 65 && r.chance(0.03)) {
      const ms = activeOf(g, a);
      if (ms.length > 1) {
        const x = r.pick(ms), y = r.pick(ms.filter(q => q.id !== x.id));
        bumpRel(a, x.id, y.id, -10); x.stress = clamp(x.stress + 8); y.stress = clamp(y.stress + 8); a.fame = clamp(a.fame + 1);
        moodlet(g, x, `Rowed with ${first(y)}`, -15, 48); moodlet(g, y, `Rowed with ${first(x)}`, -15, 48); ev(g, 'row', a.id, x.id, `${first(x)} and ${first(y)}`);
        inbox(g, { title: 'Row in the dance studio', body: `${x.name} and ${y.name} are shouting at each other mid-routine. Someone is filming.`, data: { member: x.id, member2: y.id },
          choices: [{ label: 'Send them both home', effect: 'row_split' }, { label: 'Make them finish the routine', effect: 'row_push' }, { label: 'Leak the video', effect: 'row_leak' }] });
      }
    }
  }
  if (g.hour === PAY_HOUR) {
    const wages = Object.values(g.members).reduce((t, m) => t + m.contract.wage, 0);
    if (wages) { pay(g, 'Payday: member wages', -wages, 'members'); for (const m of Object.values(g.members)) { m.earned += m.contract.wage; if (m.contract.royaltyPct < 10) m.resentment = clamp(m.resentment + 1); } }
    const upkeep = g.rooms.reduce((t, x) => t + ROOMS[x.type].upkeep, 0) + Object.keys(g.acts).length * 250;
    pay(g, 'Staff, upkeep and Elm Terrace rent', -upkeep, 'staff'); out.push(`Payday. ${money(wages)} in wages, ${money(upkeep)} in upkeep and rent.`);
  }
  if (g.eventHours.includes(g.hour)) randomEvents(g, r);
  if (g.crisis && absHour(g) >= g.crisis.deadline) { const c = g.crisis; g.lastCrisisResult = resolveCrisis(g, c.timeout); out.push(`Too late: ${c.title}. ${g.lastCrisisResult}`); }
  else maybeCrisis(g, () => r.next());
  save(g, r);
  for (const t of out) news(g, t);
  out.forEach(t => g.log.push(`Week ${g.week} ${clockText(g)}: ${t}`)); if (g.log.length > 400) g.log.splice(0, 100);
  g.hour++;
  if (g.hour >= 168) { g.hour = 0; out.push(...weekEnd(g)); }
  return out;
}

function weekEnd(g: Label): string[] {
  const r = rngOf(g), out: string[] = [];
  for (const a of Object.values(g.acts)) if (a.atCamp) {
    const ss = [0, 1, 2].map(() => newSong(g, r, r.int(8, 15))); a.songIds.push(...ss.map(s => s.id)); a.atCamp = false; g.demoCredits++;
    out.push(`${a.name} back from camp with ${ss.length} songs (best hook ${Math.max(...ss.map(s => s.hook))}). +1 demo credit.`);
    for (const m of activeOf(g, a)) { m.needs.family = clamp(m.needs.family - 10); m.needs.control = clamp(m.needs.control + 10); }
  }
  for (const m of Object.values(g.members)) {
    if (m.outWeeks > 0) m.outWeeks--;
    if (hasRoom(g, 'styling')) m.attrs.looks = clamp(m.attrs.looks + 0.05, 1, 20);
    m.contract.weeksLeft = Math.max(0, m.contract.weeksLeft - 1);
    if (!m.traitKnown && r.chance(0.06)) { m.traitKnown = true; out.push(`You're getting to know ${m.name}: ${TRAITS[m.trait]}.`); }
    if (m.romanceWith && --m.romanceHeat <= 0 && g.members[m.romanceWith]) {
      const o = g.members[m.romanceWith];
      inbox(g, { title: `EXCLUSIVE: ${m.name} and ${o.name}`, body: 'The secret romance is front page. Their contracts ban it.', data: { member: m.id, member2: o.id }, choices: [{ label: 'Let them go public', effect: 'romance_public' }, { label: 'Enforce the clause', effect: 'romance_enforce' }] });
      m.romanceWith = null; o.romanceWith = null;
    }
  }
  for (const a of Object.values(g.acts)) a.fame = clamp(a.fame - 0.6);
  relationsAndSolo(g, r, out);
  if (g.week === 48) for (const a of Object.values(g.acts)) if (g.chart.slice(0, 10).some(c => c.owner === 'player' && g.releases.find(x => x.songId === c.songId)?.actId === a.id))
    inbox(g, { title: `Christmas special: ${a.name} are invited`, body: 'Week 50, Saturday night, the whole country watching. A good show here moves the Christmas number one race.', data: { act: a.id }, choices: [{ label: 'Accept', effect: 'book_xmas' }, { label: 'Decline', effect: 'ok' }] });
  for (const m of Object.values(g.members)) if (m.split > 70 && r.chance(0.12) && !g.inbox.some(i => !i.resolved && i.data?.member === m.id && i.title.includes('fan account'))) {
    inbox(g, { title: `A fan account posts as ${m.name}`, body: `It has 40,000 followers and it is more convincing as ${ROLES[m.role].name.toLowerCase()} than ${first(m)} is. Tonight it posted a diary entry ${first(m)} never wrote. ${first(m)} has read it four times.`,
      data: { member: m.id }, choices: [{ label: 'Get it taken down (£2k)', effect: 'split_down' }, { label: 'Leave it. It sells.', effect: 'split_leave' }, { label: 'Let them drop the role', effect: 'role_accept' }] });
  }
  // rivals release singles and albums
  for (const rv of g.rivals) {
    rv.fame = clamp(rv.fame + 0.4);
    if (g.week >= rv.nextRelease) {
      const s = newSong(g, r, r.int(9, 15)); const score = 30 + rv.fame * 0.6 + s.hook * 2 + r.int(0, 20) + (g.week >= 46 ? 15 : 0);
      g.releases.push({ songId: s.id, actId: rv.id, owner: 'rival', week: g.week, baseScore: score, breakdown: {}, ghostVocals: false, weeksOut: 0 });
      rv.nextRelease = g.week + r.int(6, 10); if (g.week >= 44 && g.week < 51) rv.nextRelease = Math.min(rv.nextRelease, 50);
    }
    if (g.week >= rv.nextAlbum) {
      const id = nid(g, 'al');
      g.albums[id] = { id, actId: rv.id, owner: 'rival', actName: rv.name, title: r.pick(ALBUM_TITLES), songIds: [], week: g.week, baseScore: 40 + rv.fame * 0.8 + r.int(0, 25), weeksOut: 0, sales: 0, seed: r.int(1, 1e9), sleeveBrands: [], breakdown: {} };
      rv.nextAlbum = g.week + r.int(18, 26);
    }
  }
  // singles chart
  const rows: ChartRow[] = [];
  for (const x of g.releases) {
    const s = g.songs[x.songId], life = Math.max(0, 1 - x.weeksOut / s.shelfLife), score = x.baseScore * life ** 0.8 * (x.weeksOut === 0 ? 0.85 : 1); x.weeksOut++;
    if (score > 3) rows.push({ songId: s.id, title: s.title, act: x.owner === 'player' ? g.acts[x.actId]?.name ?? '(split)' : g.rivals.find(q => q.id === x.actId)?.name ?? '?', owner: x.owner, score: r1(score) });
  }
  rows.sort((p, q) => q.score - p.score); g.prevChart = g.chart.map(c => c.songId); g.chart = rows.slice(0, 20); g.chartHistory.push({ week: g.week, top: g.chart.slice(0, 10) });
  g.chart.forEach((row, i) => {
    if (row.owner !== 'player') return;
    const rel0 = g.releases.find(x => x.songId === row.songId)!, a = g.acts[rel0.actId]; if (!a) return;
    const take = (21 - (i + 1)) * 100 * (1 + a.fame / 50);
    pay(g, `Chart #${i + 1}: "${row.title}"`, take, 'label', a.id); shareOut(g, a, (take * royaltyPct(g, a)) / 100, `"${row.title}": members' royalties`);
    const bump = i < 3 ? 1.2 : i < 10 ? 0.6 : 0.2; a.fame = clamp(a.fame + bump);
    for (const m of membersOf(g, a)) { m.fame += bump * (a.leadId === m.id ? 2.5 : 0.6); if (i === 0) { moodlet(g, m, 'NUMBER ONE', 25, 168); story(m, g, `Number one with "${row.title}".`); } }
    a.fans += Math.round((21 - (i + 1)) * 40);
    g.season.stats.bestChart = Math.min(g.season.stats.bestChart, i + 1);
    if (i === 0) { out.push(`NUMBER ONE: ${a.name} - "${row.title}".`); ev(g, 'no1', a.id); }
    if (rel0.ghostVocals && r.chance(0.04)) inbox(g, { title: '"WHO REALLY SANG IT?"', body: `A session singer is talking to a tabloid about "${row.title}".`, data: { act: a.id }, choices: [{ label: 'Deny everything', effect: 'ghost_deny' }, { label: 'Admit it, spin it', effect: 'ghost_admit' }] });
  });
  // album chart
  const arows: AlbumRow[] = [];
  for (const al of Object.values(g.albums)) {
    if (al.week === null) continue;
    const a = al.owner === 'player' ? g.acts[al.actId] : null;
    const decay = Math.max(0, 1 - al.weeksOut / 20) ** 0.9, fansNow = a ? a.fans : 20000;
    const units = Math.round(al.baseScore * decay * (20 + Math.sqrt(fansNow) * 0.8)); al.weeksOut++;
    if (units > 50) { al.sales += units; arows.push({ albumId: al.id, title: al.title, act: a?.name ?? al.actName, owner: al.owner, units }); }
    if (a && units > 0) { const take = units * 1.5; pay(g, `Album sales: "${al.title}" (${units.toLocaleString('en-GB')})`, take, 'label', a.id); shareOut(g, a, (take * royaltyPct(g, a)) / 100, `"${al.title}": members' royalties`); a.fans += Math.round(units / 60); }
  }
  arows.sort((p, q) => q.units - p.units); g.albumChart = arows.slice(0, 10);
  if (g.albumChart[0]?.owner === 'player') out.push(`NUMBER ONE ALBUM: "${g.albumChart[0].title}" by ${g.albumChart[0].act}.`);
  if (g.week === 51) {
    g.christmasNo1 = g.chart[0] ?? null;
    if (g.christmasNo1?.owner === 'player') { pay(g, 'Christmas number one bonus', 50000, 'label'); out.push(`CHRISTMAS NUMBER ONE: "${g.christmasNo1.title}" by ${g.christmasNo1.act}!`); }
    else if (g.christmasNo1) out.push(`Christmas number one went to ${g.christmasNo1.act}. Not you.`);
    g.log.push(`Week 51: Christmas No.1 - ${g.christmasNo1?.act ?? 'nobody'}.`);
  }
  if (g.week === 45) out.push('The Christmas number one race is on. Week 51 decides it.');
  // brand offers and auditions
  if (r.chance(0.3)) {
    const acts = Object.values(g.acts).filter(a => a.memberIds.length);
    if (acts.length) {
      const a = r.pick(acts), b = r.pick(BRANDS), fee = Math.round((r.int(b.fee[0], b.fee[1]) * (0.6 + a.fame / 60)) / 500) * 500;
      g.brandOffers.push({ id: nid(g, 'b'), brand: b.brand, tier: b.tier, fee, actId: a.id, demands: b.demands.map(d => ({ ...d, on: true })), round: 0, patience: r.int(2, 4), reservation: Math.round(fee * (1.2 + r.next() * 0.45)), lastCounter: fee, status: 'open' });
      g.brandOffers = g.brandOffers.filter(o => o.status !== 'walked'); if (g.brandOffers.length > 4) g.brandOffers.shift();
      out.push(`${b.brand} want to talk about ${a.name}.`);
    }
  }
  if (g.week % 6 === 0) { for (let i = 0; i < 3; i++) g.auditionPool.push(newMember(g, r, r.int(6, 15))); if (g.auditionPool.length > 12) g.auditionPool.splice(0, g.auditionPool.length - 12); }
  g.eventHours = [r.int(10, 160), r.int(10, 160)];
  out.push(...personaPosts(g, () => r.next()));
  wardrobeWeek(g);
  tieInWeek(g, r, out);
  g.tabloid = makeTabloid(g, () => r.next(), g.weekEvents); g.weekEvents = [];
  out.push(...seasonWeekEnd(g, () => r.next()));
  out.forEach(t => g.log.push(`Week ${g.week}: ${t}`));
  const lines = [...g.weekNews, ...out];
  g.lastReport = { week: g.week, money: Math.round(g.money - g.reportBase.money), lines: lines.slice(-12), acts: Object.values(g.acts).map(a => ({ id: a.id, name: a.name, fame: r1(a.fame - (g.reportBase.fame[a.id] ?? a.fame)), tension: Math.round(a.tension) })) };
  g.weekNews = []; g.careTokens = 3; for (const m of Object.values(g.members)) m.caredThisWeek = [];
  if (g.week >= 52) g.yearOver = true; else g.week++;
  g.reportBase = { money: g.money, fame: Object.fromEntries(Object.values(g.acts).map(a => [a.id, a.fame])) };
  save(g, r); return out;
}
function relationsAndSolo(g: Label, r: Rng, out: string[]) {
  for (const a of Object.values(g.acts)) {
    const ms = membersOf(g, a); if (!ms.length) continue;
    const rest = a.atCamp ? 3 : a.schedule.filter(x => x === 'rest').length;
    for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
      const x = ms[i], y = ms[j]; let d = rest * 0.15 - 0.4 + (r.next() - 0.5) * 2;
      if (x.trait === 'wild' || y.trait === 'wild') d -= 0.6; if (x.romanceWith === y.id) d += 3; if (a.leadId && (a.leadId === x.id || a.leadId === y.id)) d -= 0.5;
      if (x.likes === y.likes) d += 0.8; if (a.houseItems.includes('console')) d += (r.next() - 0.45) * 1.2;
      bumpRel(a, x.id, y.id, d);
    }
    const avgFame = ms.reduce((t, m) => t + m.fame, 0) / ms.length;
    for (const m of ms) {
      if (a.leadId) { if (m.id === a.leadId) m.fame += 0.5; else m.resentment = clamp(m.resentment + 0.5); }
      let itch = 0.3 + (m.fame - avgFame) * 0.12 + m.resentment * 0.035 + (m.needs.control < 35 ? 1.5 : 0) + a.tension * 0.02 + (m.id === a.leadId ? 1 : 0);
      if (m.resentment < 10 && m.needs.control > 60) itch -= 1.2;
      m.solo = clamp(m.solo + itch);
      if (m.solo >= 100 && m.outWeeks <= 0) goSolo(g, m, r, out);
      else if (m.solo >= 70 && !m.soloAsked) {
        m.soloAsked = true; m.traitKnown = true;
        inbox(g, { title: `${m.name} is thinking of going solo`, body: `A rival label has been in their ear. Group tension in ${a.name} is at ${Math.round(a.tension)}.`, data: { member: m.id },
          choices: [{ label: 'Give them the lead', effect: 'solo_lead' }, { label: 'Promise a solo record next year', effect: 'solo_promise' }, { label: 'Remind them of their contract', effect: 'solo_contract' }, { label: 'Let them go (take the buyout)', effect: 'solo_release' }] });
      }
    }
    a.tension = tensionOf(g, a);
    if (a.tension > 75 && r.chance(0.15) && ms.length > 1) {
      const x = r.pick(ms), y = r.pick(ms.filter(q => q.id !== x.id));
      bumpRel(a, x.id, y.id, -10); x.stress = clamp(x.stress + 8); y.stress = clamp(y.stress + 8); a.fame = clamp(a.fame + 1);
      out.push(`${x.name} and ${y.name} had a row in rehearsal. It's on video.`);
    }
  }
}

/** The year-end documentary: what it cost, who got paid, who would come back. */
export function yearSummary(g: Label) {
  const ms = Object.values(g.members), by: Record<string, number> = {};
  for (const l of g.ledger) by[l.payee] = (by[l.payee] ?? 0) + l.amount;
  const income = g.ledger.filter(l => l.amount > 0).reduce((t, l) => t + l.amount, 0), paid = -(by.members ?? 0);
  return {
    money: Math.round(g.money), labelIncome: Math.round(income), memberPaid: Math.round(paid), memberShare: income ? paid / income : 0,
    avgResentment: ms.length ? ms.reduce((t, m) => t + m.resentment, 0) / ms.length : 0, breakdowns: g.log.filter(l => l.includes('broke down')).length,
    no1s: new Set(g.chartHistory.filter(h => h.top[0]?.owner === 'player').map(h => h.top[0].songId)).size, christmas: g.christmasNo1,
    wouldReunite: ms.filter(m => m.resentment < 40), wouldNot: ms.filter(m => m.resentment >= 40), albums: Object.values(g.albums).filter(a => a.owner === 'player' && a.week !== null),
    brandTotal: g.brandDeals.reduce((t, d) => t + d.fee, 0), tieIn: g.tieIn ?? null,
  };
}
export { ROOMS, HOUSE_ITEMS, VENUES, ROLES, TRAITS, BRANDS, CONTRACTS };

export function chooseCrisis(g: Label, effect: string) { const t = resolveCrisis(g, effect); g.lastCrisisResult = t; return t; }

/** Dungeon Keeper's slap, as a shout: free, works for a few hours, and they remember it. */
export function shout(g: Label, id: string): string {
  const m = g.members[id]; if (!m) return '';
  m.hurryUntil = absHour(g) + 4; m.stress = clamp(m.stress + 6); m.resentment = clamp(m.resentment + 2); moodlet(g, m, 'Shouted at', -8, 12);
  const lines = ['"Alright! Alright!"', '"I AM working."', '"…"', '"Don\'t shout at me."', '"Fine."'];
  return lines[Math.floor(Math.random() * lines.length)];
}

// ----- the wardrobe -----
const VENUE_FIT: Record<Wardrobe, Partial<Record<VenueKey, number>>> = {
  own: { radio: 0.5 }, matching: { school: 1.5, tv: 0.5 }, glam: { tv: 1.5, arena: 2, xmas: 1.5 }, street: { radio: 1, school: 0.5 }, carnival: { festival: 2, tv: 0.5 }, metal: { festival: 1.5, arena: 0.5 },
};
const HATES: Record<Wardrobe, Trait[]> = { own: [], matching: ['wild'], glam: ['brainy'], street: [], carnival: ['shy'], metal: ['shy', 'sweet'] };
const LOVES: Record<Wardrobe, Trait[]> = { own: [], matching: ['athletic'], glam: ['sweet'], street: ['wild'], carnival: ['wild', 'athletic'], metal: ['wild'] };
export function wardrobeBonus(w: Wardrobe, v: VenueKey, t: Trait) { return (VENUE_FIT[w][v] ?? 0) + (LOVES[w].includes(t) ? 1 : 0) - (HATES[w].includes(t) ? 1.5 : 0); }
/** What a member looks like today: their own look, dressed by the act's wardrobe. */
export function looksNow(g: Label, m: Member): Look { const a = m.actId ? g.acts[m.actId] : null; return a ? dress(m.look, a.wardrobe ?? 'own', a.colour) : m.look; }
export function setWardrobe(g: Label, actId: string, w: Wardrobe): string | null {
  const a = g.acts[actId]; if (!a || a.wardrobe === w) return null;
  const cost = hasRoom(g, 'styling') ? 500 : 2500; if (g.money < cost) return "You can't afford the stylist.";
  a.wardrobe = w; pay(g, `Stylist: ${a.name} in ${w === 'own' ? 'their own clothes' : w}`, -cost, 'staff', a.id);
  for (const m of membersOf(g, a)) {
    if (HATES[w].includes(m.trait)) { m.stress = clamp(m.stress + 6); m.resentment = clamp(m.resentment + 3); moodlet(g, m, `Made to wear ${w === 'metal' ? 'leather' : w}`, -10, 120); story(m, g, `Put in ${w === 'own' ? 'their own clothes' : w} by the label. Hated it.`); }
    else if (LOVES[w].includes(m.trait) || w === 'own') moodlet(g, m, w === 'own' ? 'Wearing my own clothes' : 'Love the new look', 8, 96);
    m.needs.control = clamp(m.needs.control + (w === 'own' ? 10 : -5));
  }
  return null;
}
/** The stylist on one person: hair and colours. Free with a styling room. Fulfils a "new look" want, otherwise they may mind. */
export function restyle(g: Label, id: string, patch: Partial<Look>): string | null {
  const m = g.members[id]; if (!m) return 'Gone.';
  const cost = hasRoom(g, 'styling') ? 0 : 300; if (g.money < cost) return "You can't afford it.";
  const hairChanged = (patch.style && patch.style !== m.look.style) || (patch.hair !== undefined && patch.hair !== m.look.hair);
  m.look = { ...m.look, ...patch }; if (cost) pay(g, `Stylist: ${m.name}`, -cost, 'staff', m.actId ?? undefined);
  if (m.want?.key === 'haircut') fulfil(g, m, 'haircut');
  else if (hairChanged && m.trait !== 'sweet') { m.needs.control = clamp(m.needs.control - 8); moodlet(g, m, 'They changed my hair without asking', -6, 72); }
  return null;
}
/** Weekly drift from the wardrobe: costume pushes the public self away; own clothes pull it back. */
function wardrobeWeek(g: Label) {
  for (const a of Object.values(g.acts)) for (const m of membersOf(g, a)) {
    if ((a.wardrobe ?? 'own') === 'own') { m.split = clamp(m.split - 1.2); a.authenticity = clamp(a.authenticity + 0.1); }
    else { m.split = clamp(m.split + (HATES[a.wardrobe!].includes(m.trait) ? 1.5 : 0.6)); m.attrs.looks = clamp(m.attrs.looks + 0.05, 1, 20); }
  }
}
