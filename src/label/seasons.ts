// What makes a year feel like a run of levels: four seasons with goals and stars, timed crises,
// a tabloid front page every Monday, and the persona's own social media.
import type { Label, Member, Act } from './sim';
import { absHour, activeOf, clamp, first, inbox, membersOf, money, moodlet, pay, rel } from './sim';
import { ROLES } from './content';

export interface SeasonStats { breakdowns: number; left: number; brandMoney: number; bestChart: number; grades: string[]; albums: number; startMoney: number; startFans: number }
export interface Goal { key: string; text: string; target: number }
export interface SeasonState { n: number; goals: Goal[]; stats: SeasonStats; results: { n: number; stars: number; met: boolean[]; goals: Goal[] }[] }
export interface CrisisOption { label: string; effect: string; cost?: number }
export interface Crisis { id: string; kind: string; title: string; body: string; deadline: number; started: number; options: CrisisOption[]; timeout: string; data: Record<string, string> }
export interface Tabloid { week: number; masthead: string; headline: string; sub: string; memberId: string | null; actId: string | null; kind: string }

export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const seasonOf = (week: number) => Math.min(4, Math.floor((week - 1) / 13) + 1);
export const seasonWeeks = (n: number) => [(n - 1) * 13 + 1, n * 13] as const;

const freshStats = (g: Label): SeasonStats => ({ breakdowns: 0, left: 0, brandMoney: 0, bestChart: 99, grades: [], albums: 0, startMoney: g.money, startFans: Object.values(g.acts).reduce((t, a) => t + a.fans, 0) });

/** The goals for a season. One fixed story goal, two drawn from the pool, scaled to the season. */
export function seasonGoals(g: Label, n: number, r: () => number): Goal[] {
  const fixed: Goal[] = [
    { key: 'top10', text: 'Get a single into the top 10', target: 10 },
    { key: 'album', text: 'Release an album', target: 1 },
    { key: 'showA', text: 'Get an A or S grade at a show', target: 1 },
    { key: 'xmas', text: 'Win the Christmas number one', target: 1 },
  ];
  const pool: Goal[] = [
    { key: 'nobreak', text: 'Nobody breaks down', target: 0 },
    { key: 'keep', text: 'Nobody leaves the label', target: 0 },
    { key: 'brands', text: `Take ${money(15000 * n)} from brands`, target: 15000 * n },
    { key: 'profit', text: `Finish ${money(40000 * n)} up on the season`, target: 40000 * n },
    { key: 'fans', text: `Win ${(8000 * n).toLocaleString('en-GB')} new fans`, target: 8000 * n },
    { key: 'no1', text: 'Get a number one single', target: 1 },
    { key: 'twoacts', text: 'Run two acts', target: 2 },
  ].filter(x => !(n === 1 && x.key === 'no1') && !(n > 1 && x.key === 'twoacts' && Object.keys(g.acts).length >= 2));
  const picks: Goal[] = [];
  while (picks.length < 2 && pool.length) picks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return [fixed[n - 1], ...picks];
}
/** Live progress: [met so far, a short status]. */
export function goalStatus(g: Label, goal: Goal): [boolean, string] {
  const s = g.season.stats, fans = Object.values(g.acts).reduce((t, a) => t + a.fans, 0);
  switch (goal.key) {
    case 'top10': return [s.bestChart <= 10, s.bestChart < 99 ? `best #${s.bestChart}` : 'nothing charted yet'];
    case 'no1': return [s.bestChart === 1, s.bestChart < 99 ? `best #${s.bestChart}` : 'nothing charted yet'];
    case 'album': return [s.albums >= 1, s.albums ? 'done' : 'not yet'];
    case 'showA': return [s.grades.some(x => x === 'A' || x === 'S'), s.grades.length ? `grades: ${s.grades.join(' ')}` : 'no shows yet'];
    case 'xmas': return [g.christmasNo1?.owner === 'player', g.week < 51 ? 'decided in week 51' : g.christmasNo1?.owner === 'player' ? 'yes!' : 'lost'];
    case 'nobreak': return [s.breakdowns === 0, s.breakdowns ? `${s.breakdowns} so far` : 'holding'];
    case 'keep': return [s.left === 0, s.left ? `${s.left} gone` : 'holding'];
    case 'brands': return [s.brandMoney >= goal.target, money(s.brandMoney)];
    case 'profit': return [g.money - s.startMoney >= goal.target, `${g.money - s.startMoney >= 0 ? '+' : '−'}${money(Math.abs(g.money - s.startMoney))}`];
    case 'fans': return [fans - s.startFans >= goal.target, `+${Math.max(0, fans - s.startFans).toLocaleString('en-GB')}`];
    case 'twoacts': return [Object.keys(g.acts).length >= 2, `${Object.keys(g.acts).length} act${Object.keys(g.acts).length === 1 ? '' : 's'}`];
  }
  return [false, ''];
}
export function initSeasons(g: Label, r: () => number) { g.season = { n: 1, goals: seasonGoals(g, 1, r), stats: freshStats(g), results: [] }; }
/** Called at the end of each week. Returns lines for the news when a season closes. */
export function seasonWeekEnd(g: Label, r: () => number): string[] {
  if (g.week % 13 !== 0 && g.week !== 52) return [];
  if (g.season.results.some(x => x.n === g.season.n)) return [];
  const met = g.season.goals.map(x => goalStatus(g, x)[0]), stars = met.filter(Boolean).length;
  g.season.results.push({ n: g.season.n, stars, met, goals: g.season.goals });
  const bonus = stars * 10000;
  if (bonus) pay(g, `${SEASON_NAMES[g.season.n - 1]}: Ron's bonus (${stars} star${stars === 1 ? '' : 's'})`, bonus, 'label');
  g.demoCredits += stars; g.artCredits += stars;
  const out = [`${SEASON_NAMES[g.season.n - 1]} is over: ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}.`];
  if (g.season.n < 4) { g.season.n++; g.season.goals = seasonGoals(g, g.season.n, r); g.season.stats = freshStats(g); }
  return out;
}

// ---------- crises: one at a time, on a clock ----------
export function maybeCrisis(g: Label, r: () => number) {
  if (g.crisis || g.week < 2) return;
  const h = g.hour % 24; if (h < 8 || h > 20) return;
  if (r() > 0.007) return;
  const now = absHour(g), acts = Object.values(g.acts).filter(a => activeOf(g, a).length);
  if (!acts.length) return;
  const a = acts[Math.floor(r() * acts.length)], ms = activeOf(g, a), m = ms[Math.floor(r() * ms.length)];
  const soonShow = g.matches.find(x => x.actId === a.id && x.status === 'booked' && (x.week - 1) * 168 + x.hour - now <= 30 && (x.week - 1) * 168 + x.hour - now > 4);
  const kinds = ['leak', 'mob', ...(soonShow ? ['missing', 'missing'] : []), ...(g.rooms.some(x => x.type === 'vocal') && a.recording ? ['booth'] : []), ...(m.stress > 55 ? ['tantrum', 'tantrum'] : [])];
  const kind = kinds[Math.floor(r() * kinds.length)];
  const base = { id: `c${g.nextId++}`, kind, started: now, data: { act: a.id, member: m.id } as Record<string, string> };
  if (kind === 'missing') g.crisis = { ...base, deadline: now + 4, title: `${m.name} hasn't come home`, body: `${a.name} are on at ${soonShow ? 'the show' : 'work'} soon and ${first(m)}'s phone is off. Someone saw them at a bus station.`, options: [{ label: 'Send a driver to find them (£500)', effect: 'missing_driver', cost: 500 }, { label: 'Ring their mum', effect: 'missing_mum' }, { label: 'Go on without them', effect: 'missing_without' }], timeout: 'missing_without' };
  if (kind === 'leak') g.crisis = { ...base, deadline: now + 3, title: 'A photographer has pictures', body: `Pictures of ${m.name} that do not fit "${ROLES[m.role].name.toLowerCase()}". The paper goes to print in three hours.`, options: [{ label: 'Buy the pictures (£6,000)', effect: 'leak_buy', cost: 6000 }, { label: 'Deny it', effect: 'leak_deny' }, { label: 'Lean in: give them the exclusive', effect: 'leak_lean' }], timeout: 'leak_runs' };
  if (kind === 'booth') g.crisis = { ...base, deadline: now + 5, title: 'The vocal booth has blown a fuse', body: `${a.name} are mid-session. The emergency engineer charges triple. The normal one can come tomorrow.`, options: [{ label: 'Emergency engineer (£3,000)', effect: 'booth_fix', cost: 3000 }, { label: 'Wait for tomorrow', effect: 'booth_wait' }], timeout: 'booth_wait' };
  if (kind === 'mob') g.crisis = { ...base, deadline: now + 4, title: `Fans are camped outside ${14 + a.house * 2} Elm Terrace`, body: `Forty of them, with a ladder. ${a.name} can see them from the bedroom window.`, options: [{ label: 'Hire security (£1,000)', effect: 'mob_security', cost: 1000 }, { label: `Send ${first(m)} out to sign things`, effect: 'mob_sign' }, { label: 'Leave it', effect: 'mob_leave' }], timeout: 'mob_leave' };
  if (kind === 'tantrum') g.crisis = { ...base, deadline: now + 3, title: `${m.name} won't come out of their room`, body: `"I'm not doing it today." The door is locked. The rest of ${a.name} are waiting in the minibus.`, options: [{ label: 'Talk them down', effect: 'tantrum_talk' }, { label: 'Let them have the day', effect: 'tantrum_day' }, { label: 'Tell them what happens if they don\'t', effect: 'tantrum_threat' }], timeout: 'tantrum_day' };
}
export function resolveCrisis(g: Label, effect: string): string {
  const c = g.crisis; if (!c) return ''; g.crisis = null;
  const a: Act | undefined = g.acts[c.data.act], m: Member | undefined = g.members[c.data.member], now = absHour(g);
  const opt = c.options.find(o => o.effect === effect); if (opt?.cost) pay(g, `Crisis: ${c.title}`, -opt.cost, 'staff', a?.id);
  if (!m || !a) return 'It sorted itself out.';
  switch (effect) {
    case 'missing_driver': moodlet(g, m, 'Brought back in a car', -5, 24); return `The driver finds ${first(m)} at Victoria coach station with a ticket home. They come back.`;
    case 'missing_mum': if (Math.random() < 0.55) { m.needs.family = clamp(m.needs.family + 30); return `${first(m)}'s mum talks them round. They come back crying.`; }
      m.missingUntil = now + 30; return `${first(m)}'s mum says "good for them" and hangs up. ${first(m)} is gone for a day.`;
    case 'missing_without': m.missingUntil = now + 30; m.resentment = clamp(m.resentment + 5); return `${a.name} go on a member short. ${first(m)} turns up tomorrow, says nothing.`;
    case 'leak_buy': return 'The pictures go in a drawer at the label. You will think about them.';
    case 'leak_deny': a.authenticity = clamp(a.authenticity - 5); if (Math.random() < 0.4) { a.fame = clamp(a.fame - 4); return 'The paper prints the denial next to the pictures.'; } return 'The denial holds. For now.';
    case 'leak_lean': a.fame = clamp(a.fame + 4); m.fame += 3; m.resentment = clamp(m.resentment + 10); m.split = clamp(m.split + 6); moodlet(g, m, 'Sold out by the label', -15, 96); return `Front page. ${first(m)} reads it on the bus like everyone else.`;
    case 'leak_runs': a.fame = clamp(a.fame + 2); a.authenticity = clamp(a.authenticity - 8); m.stress = clamp(m.stress + 15); moodlet(g, m, 'In the papers', -12, 96); return 'The story runs. Nobody at the label returned the call.';
    case 'booth_fix': return 'Fixed. The engineer leaves a sandwich wrapper on the desk.';
    case 'booth_wait': g.boothBrokenUntil = now + 24; return 'The booth is dead until tomorrow. Recording stops.';
    case 'mob_security': return 'Two men in fleeces move them along. One fan cries.';
    case 'mob_sign': m.needs.recognition = clamp(m.needs.recognition + 20); m.needs.privacy = clamp(m.needs.privacy - 25); a.fans += 400; m.fame += 1; return `${first(m)} signs forty things in the rain. The fans go home happy. ${first(m)} doesn't sleep.`;
    case 'mob_leave': for (const x of membersOf(g, a)) { x.needs.privacy = clamp(x.needs.privacy - 30); x.needs.sleep = clamp(x.needs.sleep - 15); moodlet(g, x, 'Fans outside all night', -10, 24); } return `Nobody in ${a.name} sleeps. Someone gets in the garden.`;
    case 'tantrum_talk': m.stress = clamp(m.stress - 12); m.resentment = clamp(m.resentment - 3); moodlet(g, m, 'Someone listened', 8, 24); m.handSpot = 'home:bed'; m.handUntil = now + 2; return `You sit on the landing and talk through the door for two hours. ${first(m)} comes out.`;
    case 'tantrum_day': m.handSpot = 'home:bed'; m.handUntil = now + 10; m.stress = clamp(m.stress - 8); return `${first(m)} stays in bed. The others go without them.`;
    case 'tantrum_threat': m.stress = clamp(m.stress + 15); m.resentment = clamp(m.resentment + 10); moodlet(g, m, 'Threatened by the manager', -15, 72); return `The door opens. ${first(m)} doesn't look at you all day.`;
  }
  return '';
}

// ---------- the Monday paper ----------
const MASTHEADS = ['THE DAILY SHOUT', 'THE SUNDAY SQUEAL', 'POP SPY', 'THE MORNING GOSSIP'];
export function makeTabloid(g: Label, r: () => number, events: { kind: string; actId?: string; memberId?: string; text?: string }[]) {
  const pick = (k: string) => events.find(e => e.kind === k);
  const actName = (id?: string) => (id && g.acts[id]?.name) || 'POP BAND';
  const mName = (id?: string) => (id && g.members[id] ? first(g.members[id]) : 'STAR');
  let t: Tabloid | null = null;
  const T = (kind: string, headline: string, sub: string, memberId: string | null, actId: string | null) => ({ week: g.week, masthead: MASTHEADS[Math.floor(r() * MASTHEADS.length)], headline, sub, memberId, actId, kind });
  const e = pick('no1') ?? pick('collapse') ?? pick('solo') ?? pick('row') ?? pick('showF') ?? pick('showS') ?? pick('album') ?? pick('brand');
  if (e?.kind === 'no1') t = T('no1', `${actName(e.actId).toUpperCase()} ARE NUMBER ONE!`, `"We just want to thank the fans," says the band, reading from a card.`, null, e.actId ?? null);
  else if (e?.kind === 'collapse') t = T('collapse', `${mName(e.memberId).toUpperCase()}'S AGONY`, `Pop star "exhausted", say pals. Label: "They are fine."`, e.memberId ?? null, null);
  else if (e?.kind === 'solo') t = T('solo', `${mName(e.memberId).toUpperCase()} GOES IT ALONE`, `"It's not about the money," says star, signing for more money.`, null, null);
  else if (e?.kind === 'row') t = T('row', `BUST-UP!`, `${e.text ?? 'Band in rehearsal punch-up'}: "they hate each other," says source.`, e.memberId ?? null, null);
  else if (e?.kind === 'showF') t = T('show', `${actName(e.actId).toUpperCase()}: WAS THAT LIVE?`, 'Fans demand refunds after shambolic show.', null, e.actId ?? null);
  else if (e?.kind === 'showS') t = T('show', `${actName(e.actId).toUpperCase()} MANIA!`, 'Screaming fans, fainting mums, one broken barrier.', null, e.actId ?? null);
  else if (e?.kind === 'album') t = T('album', `${actName(e.actId).toUpperCase()}'S BIG ALBUM`, `${e.text ?? 'The new record'}: "our most personal yet", insists label.`, null, e.actId ?? null);
  else if (e?.kind === 'brand') t = T('brand', `${actName(e.actId).toUpperCase()} CASH IN`, `${e.text ?? 'A big brand'} deal "worth a fortune".`, null, e.actId ?? null);
  if (!t) {
    const ms = Object.values(g.members).filter(m => m.actId && m.outWeeks <= 0); if (!ms.length) return null;
    const m = ms.sort((p, q) => q.fame - p.fame)[Math.floor(r() * Math.min(3, ms.length))];
    const lines = [[`${first(m).toUpperCase()}'S SECRET SADNESS`, `"They never smile when the cameras are off," says neighbour.`], [`${first(m).toUpperCase()} BUYS MILK`, 'Pop star seen in corner shop "like a normal person".'],
      [`IS ${first(m).toUpperCase()} THE REAL TALENT?`, 'Insiders say the others "just stand there".'], [`${first(m).toUpperCase()}: MY HELL`, `Exclusive: life inside ${14 + (g.acts[m.actId!]?.house ?? 0) * 2} Elm Terrace.`]];
    const [h, s] = lines[Math.floor(r() * lines.length)]; t = T('gossip', h, s, m.id, m.actId);
  }
  return t;
}

// ---------- Perfect Blue: the persona posts ----------
const POSTS = ['Living my best life!! Love u all xx', 'So blessed to do what I love every day', 'Never been happier honestly', 'Thank u for making my dreams come true!!', 'Who else is excited for the new single??', 'Lovely quiet night in with the band x'];
export function personaPosts(g: Label, r: () => number): string[] {
  const out: string[] = [];
  for (const m of Object.values(g.members)) if (m.split > 60 && r() < 0.5) {
    const handle = `@${first(m).toLowerCase()}_official`;
    out.push(`${handle} posted: "${POSTS[Math.floor(r() * POSTS.length)]}" (${first(m)} has not opened the app in weeks)`);
  }
  return out;
}
export { rel, inbox };
