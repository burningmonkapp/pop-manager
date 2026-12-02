// Headless check of level 1: three bots play the week.
import { newGame, tick, playGym, build, hire, acceptOffer, type Game } from '../src/sim/world';
function play(style: 'idle' | 'decent' | 'greedy', seed: number) {
  const g = newGame(seed);
  if (style !== 'idle') {
    build(g, 'tea', 10, 1); build(g, 'loo', 11, 3); build(g, 'bin', 10, 5); build(g, 'merch', 9, 7);
    if (style === 'greedy') { g.plan = ['signing', 'signing', 'rehearse', 'signing', 'rehearse', 'signing', 'signing']; g.levers.merchPrice = 15; g.levers.signMinutes = 1; }
    else { g.plan = ['rehearse', 'rehearse', 'signing', 'rehearse', 'rehearse', 'signing', 'rest']; }
  }
  let hiredCleaner = false;
  while (!g.over) {
    tick(g);
    if (style !== 'idle' && g.offer && !g.offer.accepted && !g.offer.resolved) acceptOffer(g);
    if (style === 'decent' && !hiredCleaner && g.minute > 2 * 1440) { hire(g, 'cleaner'); hiredCleaner = true; }
    if (g.gym.status === 'prep') playGym(g, { lead: style === 'idle' ? null : g.members.slice().sort((a, b) => b.vocals - a.vocals)[0].id, outfit: 'tracksuits', talk: style === 'greedy' ? 'threat' : 'hype' });
  }
  const ms = g.members;
  return { style, seed, grade: g.gym.grade, score: g.gym.score, money: Math.round(g.money), fame: Math.round(g.fame), fans: g.stats.fansTotal, signed: g.stats.signed, merch: g.stats.merchSold,
    litter: g.litter.length, quit: ms.filter(m => m.quit).length, stress: ms.map(m => Math.round(m.stress)).join('/'), split: ms.map(m => Math.round(m.split)).join('/'), won: g.over!.won,
    thoughts: Object.entries(g.thoughts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} (${v})`).join('; ') };
}
const rows = [];
for (const s of ['idle', 'decent', 'greedy'] as const) for (const seed of [1, 2, 3]) rows.push(play(s, seed * 7919));
console.table(rows.map(({ thoughts, ...r }) => r));
for (const r of rows.filter(r => r.seed === 7919)) console.log(r.style, '→', r.thoughts);
