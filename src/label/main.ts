import { LabelView } from './view';
import {
  newLabel, tick, clockText, money, first, mood, dis, rel, relWord, membersOf, activeOf, hasRoom, avgAttr,
  buildRoom, sellRoom, buyHouseItem, setSchedule, setRole, setLead, renameAct, sign, startRecording, sendToCamp, writeOwnSong,
  songScore, releaseSingle, albumScore, makeAlbum, releaseAlbum, signBrand, declineBrand, counterBrand, toggleDemand, care, hand,
  bookingBlock, book, matchLabel, liveMatch, defaultPrep, startShow, midShowChoice, finishShow, resolve, royaltyPct, yearSummary,
  type Label, type Member, type Act, type Song, type Prep, type Carry,
} from './sim';
import {
  ROOMS, HOUSE_ITEMS, ROLES, TRAITS, NEEDS, NEED_NAME, ATTRS, ATTR_NAME, ACTIVITIES, ACTIVITY_NAME, ACTIVITY_HINT, BLOCKS, DAYS, VENUES, CONTRACTS, CARE,
  type RoomType, type HouseItem, type Role, type Activity, type VenueKey, type ContractKind, type CareKind,
} from './content';
import { GENRES, MOODS, ERAS, VOICES, validateStyle, buildPrompt, type SongStyle } from '../shared/song';
import { drawPerson, type Face } from '../shared/sprites';
import { drawSleeve } from './sleeve';
import { sfx, unlock } from '../ui/sound';

const SAVE = 'pop-label-v6', CARRY = 'pop-carry';
const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const player = (() => { try { let p = localStorage.getItem('pop-player'); if (!p) { p = crypto.randomUUID().replace(/-/g, '').slice(0, 16); localStorage.setItem('pop-player', p); } return p; } catch { return 'anon'; } })();

function load(): Label | null { try { const s = localStorage.getItem(SAVE); const x = s && JSON.parse(s); return x?.version === 6 ? x : null; } catch { return null; } }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(g)); } catch { /* storage full */ } }
function start(): Label {
  let carry: Carry | null = null; try { const c = localStorage.getItem(CARRY); carry = c ? JSON.parse(c) : null; } catch { /* none */ }
  const existing = load();
  if (carry && new URLSearchParams(location.search).has('carry')) {
    if (!existing || confirm(`Start a new label year with ${carry.name}, your church hall band? Your current label save will be replaced.`)) {
      try { localStorage.removeItem(CARRY); } catch { /* */ } history.replaceState(null, '', location.pathname); return newLabel(undefined, carry);
    }
  }
  return existing ?? newLabel();
}
let g = start();
let speed = 1, tab = 'people', selected: string | null = Object.keys(g.members)[0] ?? null, panelSig = '', acc = 0, lastWeek = g.week, lastInbox = g.inbox.length, modalOpen = false;
let pauseEv = true, selectedAct = Object.keys(g.acts)[0], deskFor: { actId: string; songId: string | null } | null = null, albumDraft: Record<string, string[]> = {}, negotiateMsg: Record<string, string> = {};

const view = new LabelView();
await view.init($('#stage'));
view.onPick = (kind, id) => { unlock(); sfx.click(); if (kind === 'member') { selected = id; view.selected = id; setTab('person'); const m = g.members[id]; if (m) view.say(id, `“${m.thought}”`); } if (kind === 'room') { pickedRoom = id; setTab('build'); } if (kind === 'house') { const a = Object.values(g.acts).find(x => x.house === Number(id)); if (a) { selectedAct = a.id; setTab('build'); } } };
view.onBuild = (t, x, y) => { const e = buildRoom(g, t, x, y); if (e) { sfx.bad(); flash(e); } else { sfx.build(); view.buildType = null; } dirty(); };
let pickedRoom: string | null = null;

// ----- top bar -----
const TABS: [string, string][] = [['people', 'People'], ['person', 'Person'], ['week', 'Week'], ['songs', 'Songs'], ['albums', 'Albums'], ['shows', 'Shows'], ['brands', 'Brands'], ['charts', 'Charts'], ['inbox', 'Inbox'], ['auditions', 'Auditions'], ['build', 'Build'], ['ledger', 'Ledger']];
$('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}">${n}${k === 'inbox' ? '<span class="badge" id="ibadge"></span>' : ''}</button>`).join('');
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b => b.onclick = () => { unlock(); setTab(b.dataset.tab!); });
document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.onclick = () => { unlock(); setSpeed(Number(b.dataset.speed)); });
$('#skip').onclick = () => { unlock(); skipToMorning(); };
($('#pauseEv') as HTMLInputElement).onchange = e => { pauseEv = (e.target as HTMLInputElement).checked; };
function cams() {
  const acts = Object.values(g.acts).sort((a, b) => a.house - b.house);
  const html = `<button data-cam="all">Street</button><button data-cam="label">Label</button>` + acts.map(a => `<button data-cam="${a.house}" style="border-color:${hex(a.colour)}">${esc(a.name)}</button>`).join('');
  const el = $('#cams'); if (el.dataset.sig !== html) { el.dataset.sig = html; el.innerHTML = html; el.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach(b => b.onclick = () => { const c = b.dataset.cam!; view.focus(c === 'all' || c === 'label' ? c : Number(c)); }); }
}
addEventListener('keydown', e => {
  if ((e.target as HTMLElement).matches('input, select, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); setSpeed(speed ? 0 : 1); } else if (e.key >= '1' && e.key <= '3') setSpeed(Number(e.key)); else if (e.key === 'Escape') { view.buildType = null; dirty(); }
});
addEventListener('pointerdown', unlock, { once: true });
function setSpeed(s: number) { speed = s; document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.classList.toggle('on', Number(b.dataset.speed) === s)); }
function setTab(t: string) { tab = t; dirty(); document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); if (t !== 'build') view.buildType = null; renderPanel(); }
function flash(text: string, who = '') { const d = document.createElement('div'); d.innerHTML = who ? `<b>${esc(who)}:</b> ${esc(text)}` : esc(text); $('#subs').appendChild(d); setTimeout(() => d.remove(), 9000); while ($('#subs').children.length > 4) $('#subs').firstElementChild!.remove(); }
const dirty = () => { panelSig = ''; };

// ----- the clock -----
const HOURS_PER_SEC = [0, 0.4, 1, 2.5];
let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  let hps = 0;
  if (speed && !modalOpen && !g.yearOver) {
    const h = g.hour % 24, night = h >= 23 || h < 7; hps = HOURS_PER_SEC[speed] * (night ? 5 : 1);
    acc += dt * hps;
    let n = 0; while (acc >= 1 && n < 30) { acc -= 1; n++; if (advance()) break; }
  }
  view.render(g, now, dt, Math.max(0.4, hps));
  stats(); cams();
  if (now % 400 < 20 || panelSig === '') renderPanel();
  requestAnimationFrame(frame);
}
/** One hour. Returns true if something needs the player and the clock should stop. */
function advance(): boolean {
  const lines = tick(g);
  for (const l of lines) { flash(l); if (/NUMBER ONE/.test(l)) sfx.cheer(); if (/collapsed|left the|solo/.test(l)) sfx.bad(); }
  if (g.hour % 6 === 0) save();
  dirty();
  const live = liveMatch(g); if (live) { sfx.tannoy(); showMatch(live.id); return true; }
  if (g.inbox.length !== lastInbox) {
    const fresh = g.inbox.filter(i => !i.resolved).slice(0, g.inbox.length - lastInbox); lastInbox = g.inbox.length;
    if (fresh.length) { sfx.phone(); if (pauseEv) { showInbox(fresh[0].id); return true; } }
  }
  if (g.week !== lastWeek) { lastWeek = g.week; if (pauseEv && g.lastReport) { weekReport(); return true; } }
  if (g.yearOver) { save(); endYear(); return true; }
  return false;
}
function skipToMorning() { let n = 0; do { n++; if (advance()) break; } while (!(g.hour % 24 === 8) && n < 30); }
function stats() {
  const unread = g.inbox.filter(i => !i.resolved).length; const ib = document.getElementById('ibadge'); if (ib) ib.textContent = unread ? String(unread) : '';
  const html = `<span>Week <b>${g.week}</b>/52</span><span>${clockText(g)}</span><span><b>${money(g.money)}</b></span><span title="Attention: care actions left this week">Attention ${'●'.repeat(g.careTokens)}${'○'.repeat(Math.max(0, 3 - g.careTokens))}</span><span title="Demo credits for the Lyria studio">Demos <b>${g.demoCredits}</b></span>`;
  const el = $('#stats'); if (el.innerHTML !== html) el.innerHTML = html;
}

// ----- portraits -----
const portraits = new Map<string, string>();
function portrait(m: Member, face?: Face, cls = 'portrait') {
  const f: Face = face ?? (m.stress > 75 ? 'angry' : mood(m) > 66 ? 'happy' : mood(m) < 35 ? 'sad' : 'ok'), key = `${m.id}|${f}`;
  let url = portraits.get(key);
  if (!url) { const s = drawPerson(m.look, 'stand', f); const c = document.createElement('canvas'); c.width = 56; c.height = 88; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 56, 88); url = c.toDataURL(); portraits.set(key, url); }
  return `<img class="${cls}" src="${url}" alt="">`;
}

// ----- panel -----
const panel = $('#panel');
function renderPanel() {
  const html = (TABS_RENDER[tab] ?? (() => ''))();
  if (html === panelSig) return; panelSig = html;
  const active = document.activeElement as HTMLElement | null;
  if (active && panel.contains(active) && active.matches('input[type=text], input:not([type]), input[type=number], textarea')) return; // don't clobber typing
  panel.innerHTML = html; afterRender();
}
const bar = (v: number, col: string, title = '') => `<div class="bar" title="${title}"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></div>`;
const pips = (v: number) => `<span class="pips">${'■'.repeat(Math.round(v / 2))}${'□'.repeat(10 - Math.round(v / 2))}</span> ${v.toFixed(1)}`;
const actOpts = (sel: string, extra = '') => Object.values(g.acts).map(a => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${esc(a.name)}</option>`).join('') + extra;
const songLine = (s: Song) => `<b>${esc(s.title)}</b> <span class="small">${esc(s.genre)} · hook ${s.hook} · needs vocals ${s.vocalDemand}, dance ${s.danceDemand} · by ${esc(s.writtenBy)}${s.brandLyric ? ` · contains a ${esc(s.brandLyric)} lyric` : ''}</span>`;
function demoBits(s: Song) {
  const d = s.demo;
  if (!d) return `<button data-act="desk" data-act-id="${actOfSong(s)}" data-id="${s.id}">✎ Desk</button> <button data-act="demo" data-id="${s.id}" ${g.demoCredits < 1 ? 'disabled' : ''}>Record demo (1 credit)</button>`;
  if (d.status === 'done') return `<audio class="player" controls preload="none" src="/api/song/audio?id=${d.id}"></audio><button data-act="radio" data-id="${d.id}" data-act-id="${actOfSong(s)}">Put on the house radio</button>`;
  if (['failed', 'unavailable', 'limited', 'missing'].includes(d.status)) return `<span class="cond">${esc(d.reason ?? 'The studio could not record it.')}</span> <button data-act="demo-reset" data-id="${s.id}">Try again</button>`;
  return `<span class="doing">In the studio (${esc(d.status)})… a minute or two.</span>`;
}
const actOfSong = (s: Song) => Object.values(g.acts).find(a => a.songIds.includes(s.id) || a.recordedIds.includes(s.id) || a.recording?.songId === s.id)?.id ?? '';

const TABS_RENDER: Record<string, () => string> = {
  people() {
    let s = `<p class="hint">Click someone here or on the map. Each act lives in its own house on Elm Terrace and comes to the label for scheduled work. Drag the map to move around, scroll to zoom.</p>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span class="small">${14 + a.house * 2} Elm Terrace · fame ${a.fame.toFixed(1)} · ${a.fans.toLocaleString('en-GB')} fans</span></div>`;
      s += `<div class="row small">Tension ${bar(a.tension, '#ff4d6d', 'Group tension')} Authenticity ${bar(a.authenticity, '#5bff9b', 'Authenticity')}</div>`;
      s += `<div class="row small">Lead <select data-act="lead" data-act-id="${a.id}"><option value="">No lead (shared vocals)</option>${membersOf(g, a).map(m => `<option value="${m.id}" ${a.leadId === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select> <button data-act="rename" data-act-id="${a.id}">Rename</button></div>`;
      for (const m of membersOf(g, a)) {
        s += `<div class="mini ${m.id === selected ? 'sel' : ''}" data-act="select" data-id="${m.id}">${portrait(m)}<div><b>${esc(m.name)}</b> <span class="small">${ROLES[m.role].name}${m.want ? ' · <span style="color:#ffe38a">' + esc(m.want.text) + '</span>' : ''}</span>
          <div class="small">${esc(m.doing)}</div><div class="row small" style="margin:0">Mood ${bar(mood(m), '#5bff9b')} Stress ${bar(m.stress, '#ff4d6d')}</div></div></div>`;
      }
    }
    return s;
  },
  person() {
    const m = selected ? g.members[selected] : null; if (!m) return `<p class="hint">Click someone on the map or on the People tab.</p>`;
    const a = m.actId ? g.acts[m.actId] : null, md = mood(m);
    let s = `<div class="who">${portrait(m, undefined, 'portrait big')}<div><h3>${esc(m.name)}</h3><div class="small">${m.age} · from ${esc(m.hometown)} · likes ${esc(m.likes)}</div><div class="small">${esc(m.backstory)}</div>
      <div class="small">${a ? `<span style="color:${hex(a.colour)}">${esc(a.name)}</span>` : ''} · ${CONTRACTS_LABEL(m)}</div><div class="thought">“${esc(m.thought)}”</div><div class="doing">${esc(m.doing)}</div></div></div>`;
    s += `<div class="row">Mood ${bar(md, md > 66 ? '#5bff9b' : md < 35 ? '#ff4d6d' : '#ffd23f')} <b>${Math.round(md)}</b></div>`;
    s += `<div class="mood">${m.moodlets.map(x => `<span class="${x.v >= 0 ? 'p' : 'n'}">${x.v >= 0 ? '+' : ''}${x.v} ${esc(x.text)}</span>`).join('') || '<span>Nothing much happening</span>'}</div>`;
    if (m.want) s += `<div class="want">💭 ${esc(m.want.text)}. <span class="small">Gets a mood boost if it happens in the next ${Math.max(0, m.want.until - ((g.week - 1) * 168 + g.hour))} hours.</span></div>`;
    s += `<div class="row">Real self: <b>${m.traitKnown ? esc(TRAITS[m.trait]) : 'not sure yet (talk to them)'}</b></div>`;
    s += `<div class="row">Role <select data-act="role" data-id="${m.id}">${(Object.keys(ROLES) as Role[]).map(r => `<option value="${r}" ${r === m.role ? 'selected' : ''}>${ROLES[r].name}</option>`).join('')}</select>${m.traitKnown && dis(m) >= 2 ? '<span class="cond">The role chafes. The public self pulls away faster.</span>' : ''}</div>`;
    s += `<h3>Needs</h3><div class="bars">${NEEDS.map(k => `${NEED_NAME[k]} ${bar(m.needs[k], k === 'sleep' ? '#52d6ff' : k === 'food' ? '#ffd23f' : k === 'fun' ? '#5bff9b' : k === 'family' ? '#ff9f1c' : '#9b5de5')}`).join('')}</div>`;
    s += `<h3>Inside</h3><div class="bars">Stress ${bar(m.stress, '#ff4d6d')}Resentment ${bar(m.resentment, '#e63946')}Solo itch ${bar(m.solo, '#ff9f1c')}Public self ${bar(m.split, '#ff5fa2', 'How far the person fans see has come away from the person in the house')}</div>`;
    if (m.split > 35) s += `<div class="cond">Mirror lag: the reflection in the bathroom is a beat behind them.${m.split > 50 ? ' At night someone who looks like them walks round the living room.' : ''}</div>`;
    s += `<h3>Skills</h3><div style="font-size:12px">${ATTRS.map(k => `<div>${ATTR_NAME[k].padEnd(9, ' ')} ${pips(m.attrs[k])}</div>`).join('')}</div>`;
    if (a) s += `<h3>People</h3><table>${membersOf(g, a).filter(o => o.id !== m.id).map(o => { const v = rel(a, m.id, o.id); return `<tr><td>${esc(o.name)}</td><td class="n">${relWord(v)} (${Math.round(v)})</td></tr>`; }).join('')}${m.romanceWith && g.members[m.romanceWith] ? `<tr><td colspan=2 class="cond">Secretly seeing ${esc(g.members[m.romanceWith].name)}</td></tr>` : ''}</table>`;
    s += `<h3>Your attention (${g.careTokens} left this week)</h3><div class="row">${(Object.keys(CARE) as CareKind[]).map(k => `<button data-act="care" data-k="${k}" data-id="${m.id}" title="${esc(CARE[k])}" ${g.careTokens < 1 || m.caredThisWeek.includes(k) ? 'disabled' : ''}>${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>`;
    s += `<div class="row small">Hand of god, 3 hours: ${['label:gate', 'label:dance', 'label:vocal', 'home:bed'].map(sp => `<button data-act="hand" data-k="${sp}" data-id="${m.id}">${({ 'label:gate': 'To the fans', 'label:dance': 'Dance studio', 'label:vocal': 'Vocal booth', 'home:bed': 'Send to bed' } as Record<string, string>)[sp]}</button>`).join('')}</div>`;
    s += `<h3>Story so far</h3><ul class="story">${m.story.map(x => `<li>${esc(x)}</li>`).join('') || '<li>Just arrived.</li>'}</ul>`;
    return s;
  },
  week() {
    let s = `<p class="hint">Three blocks a day. Outside booked blocks, and overnight, they live their lives at home. More than about 16 booked blocks a week and they start to crack. Pay is Friday at 17:00.</p>`;
    for (const a of Object.values(g.acts)) {
      const booked = a.schedule.filter(x => x !== 'free').length;
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span class="small">${booked} of 21 blocks booked${a.atCamp ? ' · away at camp this week' : ''}</span></div><table class="sched"><tr><th></th>${DAYS.map((d, i) => `<th style="${i === Math.floor(g.hour / 24) ? 'color:#ff5fa2' : ''}">${d.slice(0, 3)}</th>`).join('')}</tr>`;
      BLOCKS.forEach((b, bi) => { s += `<tr><td class="small">${b.name}</td>${DAYS.map((_, d) => { const v = a.schedule[d * 3 + bi]; return `<td><select data-act="sched" data-act-id="${a.id}" data-i="${d * 3 + bi}" class="${v !== 'free' ? 'on' : ''}" title="${esc(ACTIVITY_HINT[v])}">${ACTIVITIES.map(x => `<option value="${x}" ${x === v ? 'selected' : ''}>${ACTIVITY_NAME[x]}</option>`).join('')}</select></td>`; }).join('')}</tr>`; });
      s += `</table>`;
    }
    return s + `<p class="hint">${ACTIVITIES.map(x => `<b>${ACTIVITY_NAME[x]}</b>: ${esc(ACTIVITY_HINT[x])}`).join('<br>')}</p>`;
  },
  songs() {
    let s = `<p class="hint">Songs come from camp, or from you (one idea a week). Shape any song at the desk: name it, pick a style, and record a real demo with Google's Lyria model. Recording happens in Record blocks. Recorded songs go out as singles or onto an album.</p>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span><button data-act="camp" data-act-id="${a.id}" ${a.atCamp ? 'disabled' : ''}>Songwriting camp (£12,000, a week)</button> <button data-act="write" data-act-id="${a.id}" ${g.ownWriteUsed >= g.week ? 'disabled' : ''}>Write one yourself</button></span></div>`;
      if (a.recording) { const sg = g.songs[a.recording.songId]; s += `<div class="row">Recording <b>${esc(sg.title)}</b>${a.recording.ghostVocals ? ' (with uncredited session singers)' : ''} <div class="prog" style="flex:1"><i style="width:${Math.min(100, a.recording.progress)}%"></i></div></div>`; }
      if (a.songIds.length) s += `<div class="small">Not recorded yet</div>`;
      for (const id of a.songIds) {
        const sg = g.songs[id], sc = songScore(g, a, sg, false), tot = Math.round(Object.values(sc).reduce((t, x) => t + x, 0));
        s += `<div class="mem">${songLine(sg)}<div class="small">Projected chart score ${tot} (${Object.entries(sc).filter(([k]) => k !== 'Luck').map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${v}`).join(' · ')})</div>
          <div class="row">${a.recording ? '' : `<button data-act="record" data-act-id="${a.id}" data-id="${id}">Record it</button> <label class="small"><input type="checkbox" data-ghost="${id}"> session singers (£4k, uncredited)</label>`}</div><div class="row">${demoBits(sg)}</div></div>`;
      }
      const rec = a.recordedIds.filter(id => g.songs[id]);
      if (rec.length) s += `<div class="small">Recorded</div>`;
      for (const id of rec) {
        const sg = g.songs[id], out = g.releases.find(x => x.songId === id), peak = g.chartHistory.reduce((p, h) => { const i = h.top.findIndex(x => x.songId === id); return i >= 0 ? Math.min(p, i + 1) : p; }, 99);
        const onAlbum = Object.values(g.albums).find(al => al.songIds.includes(id));
        s += `<div class="mem">${songLine(sg)}<div class="row">${out ? `<span class="small">Single out week ${out.week}${peak < 99 ? `, peaked at #${peak}` : ''}</span>` : `<button data-act="release" data-act-id="${a.id}" data-id="${id}">Release as a single</button>`}${onAlbum ? ` <span class="small">On "${esc(onAlbum.title)}"</span>` : ''}</div><div class="row">${demoBits(sg)}</div></div>`;
      }
    }
    return s;
  },
  albums() {
    let s = `<p class="hint">An album takes six to twelve recorded songs. Its sleeve is drawn from the band as they are now, and any brand deal that bought a place on the sleeve gets one. Released albums sell for twenty weeks and have their own chart.</p>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span class="small">${a.recordedIds.length} recorded songs</span></div>`;
      for (const al of Object.values(g.albums).filter(x => x.actId === a.id && x.owner === 'player')) {
        const playable = al.songIds.filter(id => g.songs[id]?.demo?.status === 'done').length;
        s += `<div class="offer"><b>${esc(al.title)}</b> <span class="small">${al.week === null ? 'Not released' : `Out week ${al.week} · ${al.sales.toLocaleString('en-GB')} sold`}</span><canvas class="sleeve" data-sleeve="${al.id}" width="300" height="300"></canvas>
          <div class="row"><button data-act="sleeve-dl" data-id="${al.id}">Download sleeve</button> <button data-act="play-album" data-id="${al.id}" ${playable ? '' : 'disabled'}>▶ Play the album (${playable}/${al.songIds.length} demos)</button> ${al.week === null ? `<button class="on" data-act="album-release" data-id="${al.id}">Release (£8,000 pressing and marketing)</button>` : ''}</div>
          ${al.songIds.map((id, i) => { const sg = g.songs[id]; return `<div class="track"><span class="small">${i + 1}</span><span>${esc(sg.title)} <span class="small">${esc(sg.genre)} · by ${esc(sg.writtenBy)}${(sg as Song & { ghost?: boolean }).ghost ? ' · additional vocals: uncredited' : ''}</span></span><span>${sg.demo?.status === 'done' ? '♪' : sg.demo ? '…' : `<button data-act="demo" data-id="${id}" ${g.demoCredits < 1 ? 'disabled' : ''}>Demo</button>`}</span></div>`; }).join('')}
          ${al.week === null ? `<div class="small">Projected: ${Object.entries(albumScore(g, a, al.songIds)).map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${v}`).join(' · ')}</div>` : ''}</div>`;
      }
      if (a.recordedIds.length >= 6) {
        const pick = albumDraft[a.id] ?? a.recordedIds.slice(0, 10);
        s += `<div class="offer"><b>New album</b><div class="row">Title <input id="altitle-${a.id}" maxlength="40" placeholder="Leave blank and the label will name it"></div>${a.recordedIds.map(id => `<label class="small"><input type="checkbox" data-alpick="${a.id}" value="${id}" ${pick.includes(id) ? 'checked' : ''}> ${esc(g.songs[id].title)}</label>`).join('<br>')}
          <div class="small">Projected: ${Object.entries(albumScore(g, a, pick)).map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${v}`).join(' · ')}</div><button data-act="album-make" data-act-id="${a.id}">Make the album</button></div>`;
      } else s += `<p class="small">Record ${6 - a.recordedIds.length} more song${6 - a.recordedIds.length === 1 ? '' : 's'} to make an album.</p>`;
    }
    return s;
  },
  shows() {
    let s = `<p class="hint">Book a fixture and the clock stops on the day: you pick the lead, the song, the outfit and the team talk, then call it mid-show.</p>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span class="small">fame ${a.fame.toFixed(1)}</span></div>`;
      for (const v of Object.keys(VENUES) as VenueKey[]) { if (v === 'xmas') continue; const block = bookingBlock(g, a, v), d = VENUES[v];
        s += `<div class="row"><button data-act="book" data-act-id="${a.id}" data-k="${v}" ${block ? 'disabled' : ''}>Book</button> <b>${d.name}</b> <span class="small">${DAYS[d.day].slice(0, 3)} ${d.hour}:00 · fee up to ${money(d.fee)}${block ? ` · ${block}` : ''}</span></div>`; }
      for (const x of g.matches.filter(q => q.actId === a.id && q.status === 'booked')) s += `<div class="small">Booked: ${esc(matchLabel(x))}</div>`;
      for (const x of g.matches.filter(q => q.actId === a.id && q.status === 'done').slice(-3).reverse()) s += `<div class="small">Week ${x.week}: ${VENUES[x.venue].name}, grade <b>${x.grade}</b></div>`;
    }
    return s;
  },
  brands() {
    let s = `<p class="hint">Brands want your acts. Drop demands and their offer falls; push the fee and they may walk. Everything signed goes on the public rate card below, and costs authenticity and the members' sense of control.</p>`;
    if (!g.brandOffers.length) s += `<p class="small">No open offers. They come in most weeks.</p>`;
    for (const o of g.brandOffers) {
      const a = g.acts[o.actId];
      s += `<div class="offer"><b>${esc(o.brand)}</b> <span class="small">${o.tier} · for ${esc(a?.name ?? '?')}</span><div>Offer on the table: <b>${money(o.lastCounter)}</b> ${o.status === 'agreed' ? '<span class="pos">Agreed</span>' : o.status === 'walked' ? '<span class="negv">Walked</span>' : `<span class="small">patience ${'●'.repeat(Math.max(0, Math.ceil(o.patience)))}</span>`}</div>
        ${o.demands.map((d, i) => `<label><input type="checkbox" data-act="demand" data-id="${o.id}" data-i="${i}" ${d.on ? 'checked' : ''} ${o.status !== 'open' ? 'disabled' : ''}> ${esc(d.label)} <span class="small">(authenticity −${d.auth}, control −${d.ctrl}${d.objects ? `, the ${d.objects} ones will hate it` : ''}${d.sleeve ? ', goes on the album sleeve' : ''})</span></label>`).join('')}
        ${negotiateMsg[o.id] ? `<div class="thought">${esc(negotiateMsg[o.id])}</div>` : ''}
        <div class="row">${o.status === 'open' ? `Ask for £<input type="number" id="ask-${o.id}" value="${Math.round(o.lastCounter * 1.25 / 500) * 500}" style="width:90px"> <button data-act="counter" data-id="${o.id}">Counter</button>` : ''} ${o.status !== 'walked' ? `<button class="on" data-act="sign-brand" data-id="${o.id}">Sign at ${money(o.lastCounter)}</button>` : ''} <button data-act="decline-brand" data-id="${o.id}">${o.status === 'walked' ? 'Clear' : 'Decline'}</button></div></div>`;
    }
    s += `<h3>Public rate card</h3>${g.brandDeals.length ? `<table>${g.brandDeals.map(d => `<tr><td>${esc(d.brand)}</td><td>${esc(g.acts[d.actId]?.name ?? '?')}</td><td class="n">${money(d.fee)}</td></tr><tr><td colspan=3 class="small">Week ${d.week}: ${esc(d.demand ?? '')}. Authenticity −${d.authenticityHit}.</td></tr>`).join('')}</table>` : '<p class="small">Nothing signed yet.</p>'}`;
    return s;
  },
  charts() {
    const row = (i: number, t: string, a: string, me: boolean, n: string) => `<tr class="${me ? 'me' : ''}"><td>${i}</td><td>${esc(t)}</td><td>${esc(a)}</td><td class="n">${n}</td></tr>`;
    let s = `<h3>Singles</h3>${g.chart.length ? `<table class="chart">${g.chart.map((c, i) => row(i + 1, c.title, c.act, c.owner === 'player', c.score.toFixed(0))).join('')}</table>` : '<p class="small">The chart comes out on Sunday night.</p>'}`;
    s += `<h3>Albums</h3>${g.albumChart.length ? `<table class="chart">${g.albumChart.map((c, i) => row(i + 1, c.title, c.act, c.owner === 'player', c.units.toLocaleString('en-GB'))).join('')}</table>` : '<p class="small">No albums charting yet.</p>'}`;
    s += `<p class="hint">${g.week < 45 ? `The Christmas number one is decided in week 51.` : g.week <= 51 ? `The Christmas race is on. Week 51 decides it.` : `Christmas number one: ${g.christmasNo1 ? esc(`"${g.christmasNo1.title}" by ${g.christmasNo1.act}`) : 'nobody'}.`}</p>`;
    s += `<h3>Rivals</h3><table>${g.rivals.map(r => `<tr><td>${esc(r.name)}</td><td class="small">${esc(r.manager)}</td><td class="n">${r.fame.toFixed(0)}</td></tr>`).join('')}</table>`;
    return s;
  },
  inbox() {
    if (!g.inbox.length) return `<p class="hint">Nothing yet.</p>`;
    return g.inbox.slice(0, 25).map(i => `<div class="offer"><b>${esc(i.title)}</b> <span class="small">week ${i.week}</span><p>${esc(i.body)}</p>${i.resolved ? `<div class="small">You chose: ${esc(i.resolved)}</div>` : `<div class="row">${i.choices.map((c, k) => `<button data-act="choose" data-id="${i.id}" data-i="${k}">${esc(c.label)}</button>`).join('')}</div>`}</div>`).join('');
  },
  auditions() {
    let s = `<p class="hint">Fresh hopefuls arrive every six weeks. Signing costs £5,000. You won't know who they really are until you spend time with them.</p><div class="row small">Sign to <select id="signTo">${actOpts(selectedAct, Object.keys(g.acts).length < 3 ? '<option value="new">A new act (moves into the next house)</option>' : '')}</select> on <select id="terms">${(Object.keys(CONTRACTS) as ContractKind[]).map(k => `<option value="${k}" ${k === 'standard' ? 'selected' : ''}>${CONTRACTS[k].label}: ${CONTRACTS[k].royaltyPct}% royalties, £${CONTRACTS[k].wage}/wk, ${CONTRACTS[k].weeksLeft} weeks${CONTRACTS[k].romanceBan ? ', no romance' : ''}</option>`).join('')}</select></div>`;
    for (const m of g.auditionPool) s += `<div class="mini">${portrait(m)}<div><b>${esc(m.name)}</b> <span class="small">${m.age} · ${esc(m.hometown)} · likes ${esc(m.likes)}</span><div class="small">${ATTRS.map(k => `${ATTR_NAME[k]} ${Math.round(m.attrs[k])}`).join(' · ')}</div><div class="small">${esc(m.backstory)}</div><button data-act="sign" data-id="${m.id}">Sign</button></div></div>`;
    return s;
  },
  build() {
    let s = `<h3>The label building</h3><p class="hint">Pick a room, then click the floor of the label. Esc to stop. Click a built room to sell it.</p><div class="grid">`;
    for (const t of Object.keys(ROOMS) as RoomType[]) { const d = ROOMS[t], has = hasRoom(g, t); s += `<button data-act="build" data-k="${t}" class="${view.buildType === t ? 'on' : ''}" ${g.money < d.cost ? 'disabled' : ''}>${d.name} · ${money(d.cost)}${has ? ' ✓' : ''}<small>${d.blurb} Upkeep ${money(d.upkeep)}/wk.</small></button>`; }
    s += `</div>`;
    const pr = g.rooms.find(r => r.id === pickedRoom); if (pr) s += `<div class="row">${ROOMS[pr.type].name} <button data-act="sell-room" data-id="${pr.id}">Sell for ${money(ROOMS[pr.type].cost * 0.4)}</button></div>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${14 + a.house * 2} Elm Terrace · ${esc(a.name)}</b></div><div class="grid">`;
      for (const k of Object.keys(HOUSE_ITEMS) as HouseItem[]) { const it = HOUSE_ITEMS[k], has = a.houseItems.includes(k); s += `<button data-act="house" data-act-id="${a.id}" data-k="${k}" ${has || g.money < it.cost ? 'disabled' : ''}>${it.name} · ${money(it.cost)}${has ? ' ✓' : ''}<small>${it.blurb}</small></button>`; }
      s += `</div>`;
    }
    return s;
  },
  ledger() {
    const by: Record<string, number> = {}; for (const l of g.ledger) by[l.payee] = (by[l.payee] ?? 0) + l.amount;
    const inc = g.ledger.filter(l => l.amount > 0).reduce((t, l) => t + l.amount, 0), paid = -(by.members ?? 0);
    let s = `<div class="row">Money in this year: <b>${money(inc)}</b> · paid to members: <b>${money(paid)}</b> (${inc ? Math.round(paid / inc * 100) : 0}p in every pound)</div>`;
    for (const a of Object.values(g.acts)) s += `<div class="small">${esc(a.name)}: average royalty ${royaltyPct(g, a).toFixed(0)}%. ${membersOf(g, a).map(m => `${esc(first(m))} ${money(m.earned)}`).join(' · ')}</div>`;
    s += `<table>${[...g.ledger].reverse().slice(0, 60).map(l => `<tr><td class="small">wk ${l.week}</td><td>${esc(l.label)}</td><td class="n ${l.amount < 0 ? 'negv' : 'pos'}">${l.amount < 0 ? '−' : '+'}£${Math.abs(l.amount).toLocaleString('en-GB')}</td></tr>`).join('')}</table>`;
    return s;
  },
};
const CONTRACTS_LABEL = (m: Member) => `${m.contract.label} contract: ${m.contract.royaltyPct}% royalties, ${money(m.contract.wage)}/wk, earned ${money(m.earned)}`;
setTab('people');

function afterRender() {
  panel.querySelectorAll<HTMLCanvasElement>('canvas[data-sleeve]').forEach(c => { const al = g.albums[c.dataset.sleeve!]; if (al) c.getContext('2d')!.drawImage(drawSleeve(g, al, 300), 0, 0); });
}

panel.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]'); if (!b || b.tagName === 'SELECT' || (b.tagName === 'INPUT' && b.getAttribute('type') !== 'button')) return;
  const act = b.dataset.act!, id = b.dataset.id ?? '', actId = b.dataset.actId ?? '', k = b.dataset.k ?? '';
  sfx.click(); let err: string | null = null;
  switch (act) {
    case 'select': selected = id; view.selected = id; setTab('person'); return;
    case 'rename': { const n = prompt('New name for the act', g.acts[actId].name); if (n) renameAct(g, actId, n); break; }
    case 'care': err = care(g, id, k as CareKind); if (!err) view.say(id, k === 'scold' ? '“Fine.”' : k === 'praise' ? '“Really? Thanks.”' : k === 'treat' ? '“Chips!”' : '“…Can I tell you something?”'); break;
    case 'hand': hand(g, id, k); break;
    case 'camp': err = sendToCamp(g, actId); break;
    case 'write': deskFor = { actId, songId: null }; openDesk(); return;
    case 'desk': deskFor = { actId, songId: id }; openDesk(); return;
    case 'demo': recordDemo(id); return;
    case 'demo-reset': { const sg = g.songs[id]; if (sg) sg.demo = undefined; break; }
    case 'radio': radioTrack = id; playRadio(); flash('The house radio is playing the demo.'); return;
    case 'record': { const ghost = (panel.querySelector(`[data-ghost="${id}"]`) as HTMLInputElement | null)?.checked ?? false; err = startRecording(g, actId, id, ghost); break; }
    case 'release': err = releaseSingle(g, actId, id); if (!err) sfx.cheer(); break;
    case 'album-make': { const title = (document.getElementById(`altitle-${actId}`) as HTMLInputElement | null)?.value ?? ''; const ids = [...panel.querySelectorAll<HTMLInputElement>(`[data-alpick="${actId}"]:checked`)].map(x => x.value); err = makeAlbum(g, actId, title, ids); break; }
    case 'album-release': err = releaseAlbum(g, id); if (!err) sfx.cheer(); break;
    case 'sleeve-dl': { const al = g.albums[id]; const a = document.createElement('a'); a.href = drawSleeve(g, al, 1200).toDataURL('image/png'); a.download = `${al.actName} - ${al.title}.png`.replace(/[\\/:*?"<>|]/g, ''); a.click(); return; }
    case 'play-album': playAlbum(id); return;
    case 'book': err = book(g, actId, k as VenueKey); if (!err) flash(`Booked: ${VENUES[k as VenueKey].name}.`); break;
    case 'counter': { const v = Number((document.getElementById(`ask-${id}`) as HTMLInputElement).value); negotiateMsg[id] = counterBrand(g, id, v); break; }
    case 'sign-brand': signBrand(g, id); sfx.coin(); break;
    case 'decline-brand': declineBrand(g, id); break;
    case 'choose': resolve(g, id, Number(b.dataset.i)); break;
    case 'sign': err = sign(g, id, ($('#signTo') as HTMLSelectElement).value, ($('#terms') as HTMLSelectElement).value as ContractKind); if (!err) { sfx.cheer(); const nm = Object.values(g.acts); selectedAct = nm[nm.length - 1].id; } break;
    case 'build': view.buildType = view.buildType === k ? null : k as RoomType; if (view.buildType) view.focus('label'); break;
    case 'sell-room': sellRoom(g, id); pickedRoom = null; break;
    case 'house': err = buyHouseItem(g, actId, k as HouseItem); if (!err) sfx.build(); break;
  }
  if (err) { sfx.bad(); flash(err); }
  save(); dirty(); renderPanel();
});
panel.addEventListener('change', e => {
  const el = e.target as HTMLInputElement | HTMLSelectElement, act = el.dataset.act;
  if (act === 'lead') setLead(g, el.dataset.actId!, el.value || null);
  if (act === 'role') setRole(g, el.dataset.id!, el.value as Role);
  if (act === 'sched') setSchedule(g, el.dataset.actId!, Number(el.dataset.i), el.value as Activity);
  if (act === 'demand') negotiateMsg[el.dataset.id!] = toggleDemand(g, el.dataset.id!, Number(el.dataset.i));
  if ((el as HTMLInputElement).dataset.alpick) { const a = (el as HTMLInputElement).dataset.alpick!; albumDraft[a] = [...panel.querySelectorAll<HTMLInputElement>(`[data-alpick="${a}"]:checked`)].map(x => x.value); }
  if (el.id === 'signTo') selectedAct = el.value;
  save(); dirty(); renderPanel();
});

// ----- the songwriting desk and the Lyria studio -----
function openDesk() {
  if (!deskFor) return; const sg = deskFor.songId ? g.songs[deskFor.songId] : null, a = g.acts[deskFor.actId];
  const st: SongStyle = sg?.style ?? { genre: sg?.genre && sg.genre in GENRES ? sg.genre : 'Bubblegum', mood: 'euphoric', era: 'late 90s', voice: 'mixed group', bpm: 118, subject: '' };
  const sel = (id: string, opts: string[], v: string) => `<select id="${id}">${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  modal(`<h2>Songwriting desk${sg ? '' : ': your own song'}</h2><p class="small">${sg ? `${esc(sg.writtenBy)} wrote the hook. You decide what it's called and how it sounds.` : `One idea a week. Your hooks are honest but amateur.`} For ${esc(a.name)}.</p>
    <div class="row">Title <input id="dk-title" maxlength="40" value="${esc(sg?.title ?? '')}" placeholder="e.g. Bus Stop Heart" style="flex:1"></div>
    <div class="row">Genre ${sel('dk-genre', Object.keys(GENRES), st.genre)} Mood ${sel('dk-mood', [...MOODS], st.mood)}</div>
    <div class="row">Era ${sel('dk-era', Object.keys(ERAS), st.era)} Voice ${sel('dk-voice', Object.keys(VOICES), st.voice)}</div>
    <div class="row">Tempo <input id="dk-bpm" type="number" min="60" max="180" value="${st.bpm}" style="width:70px"> BPM</div>
    <div class="row" style="flex-direction:column;align-items:stretch">What's it about? <input id="dk-subj" maxlength="140" value="${esc(st.subject)}" placeholder="missing the last bus home after a school disco"></div>
    <p class="small">No real artists, song titles or lyrics: the studio refuses them.</p><details><summary class="small">What gets sent to the studio</summary><p class="small" id="dk-prompt"></p></details>
    <div id="dk-err" class="negv"></div><div class="row"><button id="dk-save">Save</button> <button class="on" id="dk-demo" ${g.demoCredits < 1 ? 'disabled' : ''}>Save and record a demo (1 credit)</button> <button id="dk-close">Close</button></div>`);
  const read = (): SongStyle => ({ genre: ($('#dk-genre') as HTMLSelectElement).value, mood: ($('#dk-mood') as HTMLSelectElement).value, era: ($('#dk-era') as HTMLSelectElement).value, voice: ($('#dk-voice') as HTMLSelectElement).value, bpm: Number(($('#dk-bpm') as HTMLInputElement).value), subject: ($('#dk-subj') as HTMLInputElement).value });
  const upd = () => { const e = validateStyle(read()); $('#dk-prompt').textContent = e ? `(${e})` : buildPrompt(read()); }; $('#modalCard').querySelectorAll('input,select').forEach(x => x.addEventListener('input', upd)); upd();
  const commit = (): Song | null => {
    const style = read(), title = ($('#dk-title') as HTMLInputElement).value.trim(), e = !title ? 'Give it a title.' : validateStyle(style);
    if (e) { $('#dk-err').textContent = e; return null; }
    if (sg) { sg.title = title; sg.style = style; sg.genre = style.genre; return sg; }
    const err = writeOwnSong(g, deskFor!.actId, title, style); if (err) { $('#dk-err').textContent = err; return null; }
    const a2 = g.acts[deskFor!.actId]; return g.songs[a2.songIds[a2.songIds.length - 1]];
  };
  $('#dk-save').onclick = () => { if (commit()) { closeModal(); save(); dirty(); } };
  $('#dk-demo').onclick = () => { const s2 = commit(); if (s2) { closeModal(); recordDemo(s2.id); } };
  $('#dk-close').onclick = closeModal;
}
async function recordDemo(songId: string) {
  const sg = g.songs[songId]; if (!sg || sg.demo || g.demoCredits < 1) return;
  if (!sg.style) { deskFor = { actId: actOfSong(sg), songId }; openDesk(); flash('Shape it at the desk first: pick a style and say what it is about.'); return; }
  sg.demo = { id: '', status: 'sending' }; dirty();
  try {
    const r = await fetch('/api/song/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ style: sg.style, player }) });
    const j = await r.json();
    if (j.error) { sg.demo = undefined; flash(j.error); return; }
    if (j.status === 'unavailable' || j.status === 'limited') { sg.demo = { id: '', status: j.status, reason: j.reason }; return; }
    sg.demo = { id: j.id, status: j.status }; g.demoCredits--; g.money -= 500; g.ledger.push({ week: g.week, label: `Demo studio: "${sg.title}" (Lyria, AI-generated)`, amount: -500, payee: 'staff' });
    poll(sg.id);
  } catch { sg.demo = undefined; flash('Could not reach the studio. Are you online?'); }
  finally { save(); dirty(); }
}
async function poll(songId: string) {
  const sg = g.songs[songId]; if (!sg?.demo?.id || ['done', 'failed'].includes(sg.demo.status)) return;
  try { const j = await (await fetch(`/api/song/status?id=${sg.demo.id}`)).json(); sg.demo.status = j.status; sg.demo.reason = j.reason;
    if (j.status === 'done') { sfx.cheer(); flash(`The demo of "${sg.title}" is back from the studio.`); radioTrack = sg.demo.id; playRadio(); }
  } catch { /* retry */ }
  save(); dirty(); if (!['done', 'failed', 'missing'].includes(sg.demo.status)) setTimeout(() => poll(songId), 6000);
}
for (const sg of Object.values(g.songs)) if (sg.demo?.id) poll(sg.id);
let radioTrack = Object.values(g.songs).reverse().find(s => s.demo?.status === 'done')?.demo?.id ?? '', queue: string[] = [];
function playRadio() { const a = $('#radio') as HTMLAudioElement; if (!radioTrack) return; a.src = `/api/song/audio?id=${radioTrack}`; a.volume = 0.6; a.play().catch(() => {}); }
function playAlbum(albumId: string) {
  const al = g.albums[albumId]; queue = al.songIds.map(id => g.songs[id]?.demo).filter(d => d?.status === 'done').map(d => d!.id);
  const a = $('#radio') as HTMLAudioElement; const next = () => { const id = queue.shift(); if (!id) { a.onended = null; return; } a.src = `/api/song/audio?id=${id}`; a.play().catch(() => {}); };
  a.onended = next; next(); flash(`Playing "${al.title}".`);
}

// ----- modals -----
function modal(html: string) { modalOpen = true; $('#modalCard').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { modalOpen = false; $('#modal').hidden = true; dirty(); }
function showInbox(id: string) {
  const i = g.inbox.find(q => q.id === id); if (!i) return;
  modal(`<h2>${esc(i.title)}</h2><p>${esc(i.body)}</p><div class="row">${i.choices.map((c, k) => `<button data-ch="${k}">${esc(c.label)}</button>`).join('')}<button data-ch="later" class="small">Decide later</button></div>`);
  $('#modalCard').querySelectorAll<HTMLButtonElement>('[data-ch]').forEach(b => b.onclick = () => { if (b.dataset.ch !== 'later') resolve(g, id, Number(b.dataset.ch)); save(); closeModal(); });
}
function weekReport() {
  const r = g.lastReport!; modal(`<h2>Week ${r.week} report</h2><p>Bank ${r.money >= 0 ? 'up' : 'down'} ${money(Math.abs(r.money))}.</p><table>${r.acts.map(a => `<tr><td>${esc(a.name)}</td><td class="small">fame ${a.fame >= 0 ? '+' : ''}${a.fame}</td><td class="small">tension ${a.tension}</td></tr>`).join('')}</table>
    <div class="small">${r.lines.map(l => `<div>· ${esc(l)}</div>`).join('')}</div><p><button class="on" id="rep-ok">On to week ${g.week}</button></p>`);
  $('#rep-ok').onclick = closeModal;
}
function showMatch(matchId: string) {
  const x = g.matches.find(q => q.id === matchId)!, a = g.acts[x.actId], d = VENUES[x.venue], p = defaultPrep(g, x), ms = activeOf(g, a);
  const songs = [...a.recordedIds, ...a.songIds].map(id => g.songs[id]).filter(Boolean);
  modal(`<h2>Match day: ${esc(a.name)} at ${d.name}</h2><p class="small">${esc(d.blurb)}</p>
    <div class="row">Lead <select id="m-lead"><option value="">Share it out</option>${ms.map(m => `<option value="${m.id}" ${p.leadId === m.id ? 'selected' : ''}>${esc(m.name)} (vocals ${m.attrs.vocals.toFixed(0)}, charisma ${m.attrs.charisma.toFixed(0)})</option>`).join('')}</select></div>
    <div class="row">Song <select id="m-song">${songs.map(s => `<option value="${s.id}" ${p.songId === s.id ? 'selected' : ''}>${esc(s.title)} (vocals ${s.vocalDemand}, dance ${s.danceDemand})</option>`).join('')}</select></div>
    <div class="row">Outfits <select id="m-outfit"><option value="safe">Safe matching outfits</option><option value="edgy">Edgy</option>${a.brandIds.length ? '<option value="brand">Head-to-toe brand</option>' : ''}</select></div>
    <div class="row">Team talk <select id="m-talk"><option value="calm">Calm them down</option><option value="hype">Hype them up</option><option value="threat">Tell them what happens if they fail</option></select></div>
    <div class="row">${ms.map(m => portrait(m)).join('')}</div><p><button class="on" id="m-go">Go on</button></p>`);
  $('#m-go').onclick = () => {
    const prep: Prep = { leadId: ($('#m-lead') as HTMLSelectElement).value || null, songId: ($('#m-song') as HTMLSelectElement).value || null, outfit: ($('#m-outfit') as HTMLSelectElement).value as Prep['outfit'], talk: ($('#m-talk') as HTMLSelectElement).value as Prep['talk'] };
    startShow(g, x.id, prep); playBeats(x.id, 0, () => {
      const c = midShowChoice(g, x);
      $('#m-mid').innerHTML = `<p><b>${esc(c.question)}</b></p><div class="row">${c.options.map(o => `<button data-dec="${o.key}" title="${esc(o.hint)}">${esc(o.label)}</button>`).join('')}</div>`;
      $('#m-mid').querySelectorAll<HTMLButtonElement>('[data-dec]').forEach(b => b.onclick = () => {
        const n = x.beats!.length; const res = finishShow(g, x.id, b.dataset.dec!); $('#m-mid').innerHTML = '';
        playBeats(x.id, n, () => { $('#m-mid').innerHTML = `<div class="grade">${x.grade}</div>${res.map(r => `<p>${esc(r)}</p>`).join('')}<p><button class="on" id="m-done">Back to the label</button></p>`; (x.grade === 'F' || x.grade === 'C' ? sfx.bad : sfx.cheer)(); $('#m-done').onclick = () => { save(); closeModal(); }; });
      });
    });
  };
}
function playBeats(matchId: string, from: number, done: () => void) {
  const x = g.matches.find(q => q.id === matchId)!, d = VENUES[x.venue];
  if (from === 0) $('#modalCard').innerHTML = `<h2>${esc(g.acts[x.actId].name)} at ${d.name}</h2><div class="meter"><i id="m-meter" style="width:50%"></i></div><div id="m-beats"></div><div id="m-mid"></div>`;
  let meter = x.beats!.slice(0, from).reduce((t, b) => Math.max(0, Math.min(100, t + b.delta)), 50), i = from;
  const step = () => {
    if (i >= x.beats!.length) { done(); return; }
    const b = x.beats![i++]; meter = Math.max(0, Math.min(100, meter + b.delta));
    const el = document.createElement('div'); el.className = `beat ${b.tag}`; el.textContent = `${b.text} ${b.delta ? `(${b.delta > 0 ? '+' : ''}${b.delta})` : ''}`; $('#m-beats').appendChild(el);
    ($('#m-meter') as HTMLElement).style.width = `${meter}%`; if (b.tag === 'good') sfx.coin(); if (b.tag === 'bad') sfx.bad();
    setTimeout(step, 750);
  };
  step();
}
function endYear() {
  const s = yearSummary(g);
  modal(`<h2>Week 52: the documentary</h2><p>Bank ${money(s.money)}. The label took ${money(s.labelIncome)} this year and paid the members ${money(s.memberPaid)}: ${Math.round(s.memberShare * 100)}p in every pound.</p>
    <p>${s.no1s} number one single${s.no1s === 1 ? '' : 's'}. ${s.albums.length} album${s.albums.length === 1 ? '' : 's'}${s.albums.length ? `, ${s.albums.reduce((t, a) => t + a.sales, 0).toLocaleString('en-GB')} copies sold` : ''}. Christmas number one: ${s.christmas ? esc(`"${s.christmas.title}" by ${s.christmas.act}`) : 'nobody'}. Brand money: ${money(s.brandTotal)}. ${s.breakdowns} breakdown${s.breakdowns === 1 ? '' : 's'}.</p>
    <p><b>Ten years later, a TV company asks everyone back for a reunion.</b></p>
    ${s.wouldReunite.map(m => `<div class="mini">${portrait(m, 'happy')}<div><b>${esc(m.name)}</b> says yes. <span class="small">“${m.story[0] ? esc(m.story[0].replace(/^Wk \d+: /, '')) : 'Good times.'} I'd do it again.”</span></div></div>`).join('')}
    ${s.wouldNot.map(m => `<div class="mini">${portrait(m, 'angry')}<div><b>${esc(m.name)}</b> says no. <span class="small">“Ask them about ${esc(m.story[0] ? m.story[0].replace(/^Wk \d+: /, '').toLowerCase() : 'the contract')}.”</span></div></div>`).join('')}
    <p><button class="on" id="again">Start a new year</button> <a href="/">Back to the title</a></p>`);
  $('#again').onclick = () => { g = newLabel(); lastInbox = g.inbox.length; lastWeek = 1; save(); closeModal(); };
}

setSpeed(1); requestAnimationFrame(frame);
if (g.yearOver) endYear(); else { const live = liveMatch(g); if (live) showMatch(live.id); else { const first0 = g.inbox.find(i => !i.resolved); if (first0 && g.week === 1 && g.hour < 10) showInbox(first0.id); } }
void avgAttr; void MOODS;
