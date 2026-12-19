// Headless bots play a full label year.
import { newLabel, tick, buildRoom, sign, startRecording, releaseSingle, makeAlbum, releaseAlbum, signBrand, resolve, book, autoShow, sendToCamp, buyHouseItem, yearSummary, type Label } from '../src/label/sim';
function play(style: 'idle' | 'decent' | 'greedy', seed: number) {
  const g: Label = newLabel(seed);
  let t0 = Date.now();
  while (!g.yearOver) {
    const out = tick(g);
    for (const x of g.matches.filter(q => q.status === 'live' && !q.prep)) autoShow(g, x);
    if (style === 'idle') { for (const i of g.inbox) if (!i.resolved) resolve(g, i.id, i.choices.length - 1 > 0 && i.choices.some(c=>c.effect==='poach_sell') ? 1 : 0); continue; }
    if (g.hour === 9) {
      if (g.week === 1) { buildRoom(g, 'dance', 10, 1); buildRoom(g, 'pr', 1, 6); }
      if (g.week === 3 && g.auditionPool.length) { const best = g.auditionPool.slice().sort((a, b) => b.attrs.vocals - a.attrs.vocals); sign(g, best[0].id, 'new', style === 'greedy' ? 'predatory' : 'fair'); if (best[1]) sign(g, best[1].id, Object.values(g.acts)[1]?.id ?? 'new', style === 'greedy' ? 'predatory' : 'fair'); if (best[2]) sign(g, best[2].id, Object.values(g.acts)[1]?.id ?? 'new', 'standard'); }
      if (g.week === 4 && style === 'decent') for (const a of Object.values(g.acts)) { buyHouseItem(g, a.id, 'beds'); buyHouseItem(g, a.id, 'landline'); }
      for (const a of Object.values(g.acts)) {
        if (!a.recording && a.songIds.length) startRecording(g, a.id, a.songIds.sort((x, y) => g.songs[y].hook - g.songs[x].hook)[0], style === 'greedy');
        if (!a.songIds.length && !a.atCamp && g.money > 40000) sendToCamp(g, a.id);
        const unreleased = a.recordedIds.filter(id => !g.releases.some(r => r.songId === id));
        if (unreleased.length && g.week % 4 === 0) releaseSingle(g, a.id, unreleased[0]);
        if (a.recordedIds.length >= 6 && !Object.values(g.albums).some(al => al.actId === a.id)) { makeAlbum(g, a.id, '', a.recordedIds.slice(0, 8)); const al = Object.values(g.albums).find(x => x.actId === a.id)!; releaseAlbum(g, al.id); }
        if (g.week % 3 === 0 && g.hour === 9) book(g, a.id, g.week % 2 ? 'school' : 'radio');
      }
      for (const o of [...g.brandOffers]) if (style === 'greedy' || o.tier === 'wholesome') signBrand(g, o.id);
    }
    for (const i of g.inbox) if (!i.resolved) {
      const nice = ['ok', 'romance_public', 'role_accept', 'home_yes', 'poach_raise', 'split_down', 'book_tv', 'book_xmas', 'solo_promise', 'club_quiet', 'row_split', 'ghost_admit'];
      const harsh = ['ok', 'romance_bury', 'role_refuse', 'home_no', 'poach_refuse', 'split_leave', 'book_tv', 'book_xmas', 'solo_contract', 'club_lean', 'row_leak', 'ghost_deny'];
      const pref = style === 'greedy' ? harsh : nice; let k = i.choices.findIndex(c => pref.includes(c.effect)); resolve(g, i.id, k < 0 ? 0 : k);
    }
  }
  const s = yearSummary(g), ms = Object.values(g.members);
  return { style, seed, money: s.money, income: s.labelIncome, memberShare: (s.memberShare * 100).toFixed(1) + '%', no1s: s.no1s, xmas: s.christmas?.owner ?? '-', albums: s.albums.length,
    albumSales: s.albums.reduce((t, a) => t + a.sales, 0), acts: Object.keys(g.acts).length, members: ms.length, breakdowns: s.breakdowns, resent: Math.round(s.avgResentment), reunite: s.wouldReunite.length,
    stars: g.season.results.map(x => x.stars).join(''), crises: g.log.filter(l => l.includes('Too late')).length, solo: g.rivals.filter(r => r.id.startsWith('solo')).length, split: Math.round(ms.reduce((t, m) => t + m.split, 0) / Math.max(1, ms.length)), ms: Date.now() - t0 };
}
const rows = []; for (const st of ['idle', 'decent', 'greedy'] as const) for (const seed of [11, 22, 33]) rows.push(play(st, seed));
console.table(rows);
