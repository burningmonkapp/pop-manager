// Make a mid-year save for browser testing: a bot plays to week 30 with two acts, an album and a booked show.
import { writeFileSync } from 'node:fs';
import { newLabel, tick, buildRoom, sign, startRecording, releaseSingle, makeAlbum, book, autoShow, resolve, sendToCamp } from '../src/label/sim';
const g = newLabel(4242);
while (g.week < 30 || g.hour < 150) {
  tick(g);
  for (const x of g.matches.filter(q => q.status === 'live' && !q.prep)) autoShow(g, x);
  for (const i of g.inbox) if (!i.resolved && g.week < 29) resolve(g, i.id, 0);
  if (g.hour === 9) {
    if (g.week === 1) { buildRoom(g, 'dance', 10, 1); buildRoom(g, 'pr', 1, 6); }
    if (g.week === 3) { sign(g, g.auditionPool[0].id, 'new', 'fair'); sign(g, g.auditionPool[0].id, Object.values(g.acts)[1].id, 'standard'); sign(g, g.auditionPool[0].id, Object.values(g.acts)[1].id, 'predatory'); }
    for (const a of Object.values(g.acts)) {
      if (!a.recording && a.songIds.length) startRecording(g, a.id, a.songIds[0], false); if (!a.songIds.length && !a.atCamp) sendToCamp(g, a.id);
      const un = a.recordedIds.filter(id => !g.releases.some(r => r.songId === id)); if (un.length && g.week % 5 === 0) releaseSingle(g, a.id, un[0]);
      if (a.recordedIds.length >= 6 && !Object.values(g.albums).some(al => al.actId === a.id)) makeAlbum(g, a.id, 'Bigger Than Us', a.recordedIds.slice(0, 8));
    }
  }
  if (g.week === 29 && g.hour === 100) book(g, Object.values(g.acts)[0].id, 'radio');
}
for (const a of Object.values(g.acts)) a.atCamp = false; book(g, Object.values(g.acts)[0].id, 'school', true);
writeFileSync('/tmp/label-save.json', JSON.stringify(g));
console.log('week', g.week, 'hour', g.hour, 'albums', Object.keys(g.albums).length, 'acts', Object.keys(g.acts).length, 'matches', g.matches.filter(m => m.status === 'booked').length, 'rec', Object.values(g.acts).map(a => a.recordedIds.length));
