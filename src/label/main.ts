import { initCloud, cloudChip } from '../shared/cloud';
import { LabelView } from './view';
import {
  newLabel, tick, clockText, money, first, mood, dis, rel, relWord, membersOf, activeOf, hasRoom, avgAttr,
  buildRoom, sellRoom, buyHouseItem, setSchedule, setRole, setLead, renameAct, sign, startRecording, sendToCamp, writeOwnSong,
  songScore, releaseSingle, albumScore, makeAlbum, releaseAlbum, signBrand, declineBrand, counterBrand, toggleDemand, care, hand,
  bookingBlock, book, matchLabel, liveMatch, defaultPrep, startShow, midShowChoice, finishShow, resolve, royaltyPct, yearSummary, STUDIO_VENUES,
  migrate, chooseCrisis, shout, absHour, looksNow, setWardrobe, restyle,
  type Label, type Member, type Act, type Song, type Prep, type Carry,
} from './sim';
import { SEASON_NAMES, goalStatus, seasonWeeks } from './seasons';
import { ART_STYLES, type ArtRequest, type ArtStyle } from '../shared/art';
import {
  ROOMS, HOUSE_ITEMS, ROLES, TRAITS, NEEDS, NEED_NAME, ATTRS, ATTR_NAME, ACTIVITIES, ACTIVITY_NAME, ACTIVITY_HINT, BLOCKS, DAYS, VENUES, CONTRACTS, CARE,
  type RoomType, type HouseItem, type Role, type Activity, type VenueKey, type ContractKind, type CareKind,
} from './content';
import { GENRES, MOODS, ERAS, VOICES, validateStyle, buildPrompt, type SongStyle } from '../shared/song';
import { drawPerson, type Face } from '../shared/sprites';
import { WARDROBES, STYLES, HAIRS, TOPS, BOTTOMS, EXTRAS, lookText, personWord, type Wardrobe, type Look } from '../shared/look';
import { drawSleeve } from './sleeve';
import { runStudio } from './tvstudio';
import { runTour, seenTour, tourButton } from '../shared/tour';
import { BAND, demoSrc, notebookSong } from '../shared/paprika';
import { sfx, unlock } from '../ui/sound';

await initCloud();
const SAVE = 'pop-label-v6', CARRY = 'pop-carry';
cloudChip(document.querySelector('#top')!);
const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const player = (() => { try { let p = localStorage.getItem('pop-player'); if (!p) { p = crypto.randomUUID().replace(/-/g, '').slice(0, 16); localStorage.setItem('pop-player', p); } return p; } catch { return 'anon'; } })();

function load(): Label | null { try { const s = localStorage.getItem(SAVE); const x = s && JSON.parse(s); return x?.version === 6 ? migrate(x) : null; } catch { return null; } }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(g)); } catch { /* storage full */ } }
function start(): Label {
  let carry: Carry | null = null; try { const c = localStorage.getItem(CARRY); carry = c ? JSON.parse(c) : null; } catch { /* none */ }
  const existing = load();
  if (carry && new URLSearchParams(location.search).has('carry')) {
    if (!existing || confirm(`Start a new label year with ${carry.name}, your church hall band? Your current label save will be replaced.`)) {
      try { localStorage.removeItem(CARRY); } catch { /* */ } history.replaceState(null, '', location.pathname); return withRep(newLabel(undefined, carry));
    }
  }
  return existing ?? withRep(newLabel());
}
interface Meta { years: { when: string; stars: number; seasons: number[]; no1s: number; xmas: boolean; money: number; albums: { title: string; act: string; sleeve: string }[] }[] }
function loadMeta(): Meta { try { return JSON.parse(localStorage.getItem('pop-meta') ?? '') as Meta; } catch { return { years: [] }; } }
/** Reputation from past years: every star you ever earned makes the next start a little easier. */
function withRep(x: Label): Label {
  const stars = loadMeta().years.reduce((t, y) => t + y.stars, 0);
  if (stars) { const bonus = Math.min(120000, stars * 4000); x.money += bonus; x.ledger.push({ week: 1, label: `Reputation from past years (${stars} stars)`, amount: bonus, payee: 'label' }); x.artCredits += Math.min(6, Math.floor(stars / 4)); }
  return x;
}
let g = start();
let speed = 1, tab = 'people', selected: string | null = Object.keys(g.members)[0] ?? null, panelSig = '', acc = 0, lastWeek = g.week, lastInbox = g.inbox.length, modalOpen = false;
let pauseEv = true, selectedAct = Object.keys(g.acts)[0], deskFor: { actId: string; songId: string | null } | null = null, albumDraft: Record<string, string[]> = {}, negotiateMsg: Record<string, string> = {};

const view = new LabelView();
await view.init($('#stage'));
view.onPick = (kind, id) => { unlock(); sfx.click(); if (kind === 'member') { selected = id; view.selected = id; setTab('person'); const m = g.members[id]; if (m) view.say(id, `“${m.thought}”`); } if (kind === 'room') { pickedRoom = id; setTab('build'); } if (kind === 'house') { const a = Object.values(g.acts).find(x => x.house === Number(id)); if (a) { selectedAct = a.id; setTab('build'); } } };
view.onDrop = (id, spot, house) => {
  const m = g.members[id]; unlock();
  if (!m || !spot) { flash('Put them down somewhere useful: a room at the label, the gate, or their own house.'); return; }
  const a = m.actId ? g.acts[m.actId] : null;
  if (spot.startsWith('home:') && a && house !== a.house) { flash(`That's not ${first(m)}'s house.`); sfx.bad(); return; }
  hand(g, id, spot); sfx.click(); view.say(id, ['"Put me down!"', '"Wheee"', '"Oi!"', '"Where am I?"', '"OK…"'][Math.floor(Math.random() * 5)]); save(); dirty();
};
view.onShout = id => { const t = shout(g, id); if (t) { sfx.bad(); view.say(id, t); save(); dirty(); } };
view.onBuild = (t, x, y) => { const e = buildRoom(g, t, x, y); if (e) { sfx.bad(); flash(e); } else { sfx.build(); view.buildType = null; } dirty(); };
let pickedRoom: string | null = null;

// ----- top bar -----
const TABS: [string, string][] = [['people', 'People'], ['person', 'Person'], ['week', 'Week'], ['songs', 'Songs'], ['albums', 'Albums'], ['shows', 'Shows'], ['brands', 'Brands'], ['charts', 'Charts'], ['inbox', 'Inbox'], ['auditions', 'Auditions'], ['build', 'Build'], ['ledger', 'Ledger']];
$('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}">${n}${k === 'inbox' ? '<span class="badge" id="ibadge"></span>' : ''}</button>`).join('');
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b => b.onclick = () => { unlock(); setTab(b.dataset.tab!); });
document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.onclick = () => { unlock(); setSpeed(Number(b.dataset.speed)); });
$('#skip').onclick = () => { unlock(); skipToMorning(); };
($('#pauseEv') as HTMLInputElement).onchange = e => { pauseEv = (e.target as HTMLInputElement).checked; };
let camNow: string = '';
function cams() {
  const acts = Object.values(g.acts).sort((a, b) => a.house - b.house);
  const count = (a: Act) => a.memberIds.filter(id => g.members[id]?.where.startsWith('home')).length;
  const atLabel = Object.values(g.members).filter(m => !m.where.startsWith('home')).length;
  const html = `<span class="pb-title">Places</span><button data-cam="all"><b>🗺 Elm Terrace</b><small>The whole street</small></button><button data-cam="label"><b>🏢 The Label</b><small>Studios and offices · ${atLabel} here</small></button>` +
    acts.map(a => `<button data-cam="${a.house}" style="border-color:${hex(a.colour)}"><b>🏠 ${esc(a.name)}'s house</b><small>No. ${14 + a.house * 2} · ${count(a)} home</small></button>`).join('') +
    `<button id="radioBtn" class="pb-radio${radioOn ? '' : ' off'}" title="Radio on or off">📻</button>`;
  const el = $('#cams');
  if (el.dataset.sig !== html) { el.dataset.sig = html; el.innerHTML = html;
    el.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach(b => b.onclick = () => { const c = b.dataset.cam!; camNow = c; view.focus(c === 'all' || c === 'label' ? c : Number(c)); cams(); });
    ($('#radioBtn') as HTMLButtonElement).onclick = () => { radioOn = !radioOn; try { localStorage.setItem('ff-radio', radioOn ? 'on' : 'off'); } catch { /* fine */ } if (!radioOn) ($('#radio') as HTMLAudioElement).pause(); el.dataset.sig = ''; cams(); }; }
  el.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach(b => b.classList.toggle('on', b.dataset.cam === camNow));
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
  stats(); cams(); seasonStrip(); crisisBanner();
  if (now % 400 < 20 || panelSig === '') renderPanel();
  requestAnimationFrame(frame);
}
/** One hour. Returns true if something needs the player and the clock should stop. */
function advance(): boolean {
  const lines = tick(g);
  for (const l of lines) { flash(l); if (/NUMBER ONE/.test(l)) sfx.cheer(); if (/collapsed|left the|solo/.test(l)) sfx.bad(); }
  if (g.hour % 6 === 0) save();
  dirty();
  if (g.crisis && g.crisis.id !== lastCrisis) { lastCrisis = g.crisis.id; sfx.tannoy(); setTimeout(() => sfx.phone(), 700); if (speed > 1) setSpeed(1); }
  if (g.lastCrisisResult && !g.crisis && lastCrisisShown !== g.lastCrisisResult) { lastCrisisShown = g.lastCrisisResult; flash(g.lastCrisisResult, 'Tannoy'); }
  hints();
  const live = liveMatch(g); if (live) { sfx.tannoy(); showMatch(live.id); return true; }
  if (g.inbox.length !== lastInbox) {
    const fresh = g.inbox.filter(i => !i.resolved).slice(0, g.inbox.length - lastInbox); lastInbox = g.inbox.length;
    if (fresh.length) { sfx.phone(); if (pauseEv) { showInbox(fresh[0].id); return true; } }
  }
  if (g.week !== lastWeek || (g.yearOver && lastWeek !== 53)) {
    lastWeek = g.yearOver ? 53 : g.week;
    const ended = g.season.results[g.season.results.length - 1], newSeason = ended && ended.n === (g.yearOver ? 4 : g.season.n - 1) && shownSeason !== ended.n;
    if (pauseEv && g.chart.length) queue(() => countdown());
    if (pauseEv && g.tabloid) queue(() => tabloid());
    if (newSeason) { shownSeason = ended.n; queue(() => seasonEnd(ended.n)); }
    if (pauseEv && g.lastReport) queue(() => weekReport());
    if (!g.yearOver) { nextModal(); return true; }
  }
  if (g.yearOver) { save(); queue(() => endYear()); nextModal(); return true; }
  return false;
}
function skipToMorning() { let n = 0; do { n++; if (advance()) break; } while (!(g.hour % 24 === 8) && n < 30); }
function stats() {
  const unread = g.inbox.filter(i => !i.resolved).length; const ib = document.getElementById('ibadge'); if (ib) ib.textContent = unread ? String(unread) : '';
  const html = `<span>Week <b>${g.week}</b>/52</span><span>${clockText(g)}</span><span><b>${money(g.money)}</b></span><span title="Attention: care actions left this week">Attention ${'●'.repeat(g.careTokens)}${'○'.repeat(Math.max(0, 3 - g.careTokens))}</span><span title="Demo credits for the Lyria studio">Demos <b>${g.demoCredits}</b></span><span title="Art credits for the art department">Art <b>${g.artCredits}</b></span>${g.week >= 40 ? `<span title="The Christmas number one race">Xmas race: <b>${(() => { const i = g.chart.findIndex(c => c.owner === 'player'); return i < 0 ? 'not in it' : '#' + (i + 1); })()}</b></span>` : ''}`;
  const el = $('#stats'); if (el.innerHTML !== html) el.innerHTML = html;
}

// ----- portraits -----
const portraits = new Map<string, string>();
function portrait(m: Member, face?: Face, cls = 'portrait') {
  const lk = looksNow(g, m), f: Face = face ?? (m.stress > 75 ? 'angry' : mood(m) > 66 ? 'happy' : mood(m) < 35 ? 'sad' : 'ok'), key = `${m.id}|${f}|${JSON.stringify(lk)}`;
  let url = portraits.get(key);
  if (!url) { const s = drawPerson(lk, 'stand', f); const c = document.createElement('canvas'); c.width = 56; c.height = 88; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 56, 88); url = c.toDataURL(); portraits.set(key, url); }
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
const songLine = (s: Song) => `<b>${esc(s.title)}</b> <span class="small">${esc(s.genre)} · hook ${s.hook} · needs vocals ${s.vocalDemand}, dance ${s.danceDemand} · by ${esc(s.writtenBy)}${s.brandLyric ? ` · contains a ${esc(s.brandLyric)} lyric` : ''}</span>${s.style?.lyrics ? `<div class="small" style="white-space:pre-line;font-style:italic">${esc(s.style.lyrics)}</div>` : ''}`;
function demoBits(s: Song) {
  const d = s.demo;
  if (!d) return `<button data-act="desk" data-act-id="${actOfSong(s)}" data-id="${s.id}">✎ Desk</button> <button data-act="demo" data-id="${s.id}" ${g.demoCredits < 1 ? 'disabled' : ''}>Record demo (1 credit)</button>`;
  if (d.status === 'done') return `<audio class="player" controls preload="none" src="${demoSrc(d.id)}"></audio><button data-act="radio" data-id="${d.id}" data-act-id="${actOfSong(s)}">Put on the house radio</button>`;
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
      s += `<div class="row small">Wardrobe <select data-act="wardrobe" data-act-id="${a.id}">${(Object.keys(WARDROBES) as Wardrobe[]).map(w => `<option value="${w}" ${(a.wardrobe ?? 'own') === w ? 'selected' : ''}>${WARDROBES[w].name}</option>`).join('')}</select> <span>${esc(WARDROBES[a.wardrobe ?? 'own'].blurb)} Changing it costs ${money(hasRoom(g, 'styling') ? 500 : 2500)}.</span></div>`;
      for (const m of membersOf(g, a)) {
        const slip = m.split > 60 && Math.random() < 0.12;
        s += `<div class="mini ${m.id === selected ? 'sel' : ''}" data-act="select" data-id="${m.id}">${slip ? portrait(m, 'happy') : portrait(m)}<div><b>${slip ? esc(ROLES[m.role].name) : esc(m.name)}</b> <span class="small">${ROLES[m.role].name}${m.want ? ' · <span style="color:#ffe38a">' + esc(m.want.text) + '</span>' : ''}</span>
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
    s += `<div class="row"><button data-act="find" data-id="${m.id}">🔍 Find on the map</button></div>`;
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
    const L = m.look, sw = (k: keyof Look, cols: number[]) => cols.map(c => `<button class="swatch ${L[k] === c ? 'on' : ''}" data-act="restyle" data-id="${m.id}" data-k="${k}" data-v="${c}" style="background:${hex(c)}" title="${hex(c)}"></button>`).join('');
    s += `<h3>Stylist <span class="small">${hasRoom(g, 'styling') ? 'free with your styling room' : '£300 a change, free with a styling room'}</span></h3>
      <div class="row small">Hair <select data-act="restyle-sel" data-id="${m.id}" data-k="style">${STYLES.map(x => `<option ${L.style === x ? 'selected' : ''}>${x}</option>`).join('')}</select> Extra <select data-act="restyle-sel" data-id="${m.id}" data-k="extra">${EXTRAS.filter((x, i) => EXTRAS.indexOf(x) === i).map(x => `<option ${L.extra === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="row small">Hair colour ${sw('hair', HAIRS)}</div><div class="row small">Top ${sw('top', TOPS)}</div><div class="row small">Bottoms ${sw('bottom', BOTTOMS)}</div>
      <div class="small">${(m.actId && g.acts[m.actId]?.wardrobe !== 'own') ? `On duty they wear the act's wardrobe (${esc(WARDROBES[g.acts[m.actId!].wardrobe!].name.toLowerCase())}); these are their own clothes.` : 'These are their own clothes, and the act wears its own clothes.'} ${m.want?.key === 'haircut' ? 'They want a new look: this will make their day.' : m.trait === 'sweet' ? '' : 'Change their hair without them asking and they may mind.'}</div>`;
    s += artBlock(`portrait:${m.id}`, 'Publicity portrait', 'Commission a portrait');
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
        s += `<div class="mem">${songLine(sg)}${out ? artBlock(`cover:${id}`, 'Single cover', 'Commission a cover') : ''}<div class="row">${out ? `<span class="small">Single out week ${out.week}${peak < 99 ? `, peaked at #${peak}` : ''}</span>` : `<button data-act="release" data-act-id="${a.id}" data-id="${id}">Release as a single</button>`}${onAlbum ? ` <span class="small">On "${esc(onAlbum.title)}"</span>` : ''}</div><div class="row">${demoBits(sg)}</div></div>`;
      }
    }
    return s;
  },
  albums() {
    let s = `<div class="row small">Art department style <select data-act="artstyle">${(Object.keys(ART_STYLES) as ArtStyle[]).map(k => `<option value="${k}" ${g.artStyle === k ? 'selected' : ''}>${k === 'anime' ? '90s anime cel' : '90s pop magazine photo'}</option>`).join('')}</select> · ${g.artCredits} art credit${g.artCredits === 1 ? '' : 's'}</div><p class="hint">An album takes six to twelve recorded songs. Its sleeve is drawn from the band as they are now, and any brand deal that bought a place on the sleeve gets one. Released albums sell for twenty weeks and have their own chart.</p>`;
    for (const a of Object.values(g.acts)) {
      s += `<div class="act-h"><b style="color:${hex(a.colour)}">${esc(a.name)}</b><span class="small">${a.recordedIds.length} recorded songs</span></div>`;
      for (const al of Object.values(g.albums).filter(x => x.actId === a.id && x.owner === 'player')) {
        const playable = al.songIds.filter(id => g.songs[id]?.demo?.status === 'done').length;
        s += `<div class="offer"><b>${esc(al.title)}</b> <span class="small">${al.week === null ? 'Not released' : `Out week ${al.week} · ${al.sales.toLocaleString('en-GB')} sold`}</span><canvas class="sleeve" data-sleeve="${al.id}" width="300" height="300"></canvas>
          <div class="row"><button data-act="sleeve-dl" data-id="${al.id}">Download sleeve</button> <button data-act="play-album" data-id="${al.id}" ${playable ? '' : 'disabled'}>▶ Play the album (${playable}/${al.songIds.length} demos)</button> ${al.week === null ? `<button class="on" data-act="album-release" data-id="${al.id}">Release (£8,000 pressing and marketing)</button>` : ''}</div>
          ${al.songIds.map((id, i) => { const sg = g.songs[id]; return `<div class="track"><span class="small">${i + 1}</span><span>${esc(sg.title)} <span class="small">${esc(sg.genre)} · by ${esc(sg.writtenBy)}${(sg as Song & { ghost?: boolean }).ghost ? ' · additional vocals: uncredited' : ''}</span></span><span>${sg.demo?.status === 'done' ? '♪' : sg.demo ? '…' : `<button data-act="demo" data-id="${id}" ${g.demoCredits < 1 ? 'disabled' : ''}>Demo</button>`}</span></div>`; }).join('')}
          ${artBlock(`sleeve:${al.id}`, 'Painted sleeve', 'Have the art department paint the sleeve')}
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
    case 'art': commission(k); return;
    case 'find': if (!view.focusOn(id)) flash('They are away from Elm Terrace right now.'); else if (innerWidth <= 820) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
    case 'restyle': err = restyle(g, id, { [k]: Number(b.dataset.v) } as Partial<Look>); break;
    case 'art-reset': delete g.art[k]; break;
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
  if (act === 'artstyle') g.artStyle = el.value as ArtStyle;
  if (act === 'wardrobe') { const e2 = setWardrobe(g, el.dataset.actId!, el.value as Wardrobe); if (e2) flash(e2); else sfx.build(); }
  if (act === 'restyle-sel') { const e2 = restyle(g, el.dataset.id!, { [el.dataset.k!]: el.value } as Partial<Look>); if (e2) flash(e2); }
  save(); dirty(); renderPanel();
});

// ----- the songwriting desk and the Lyria studio -----
function openDesk() {
  if (!deskFor) return; const sg = deskFor.songId ? g.songs[deskFor.songId] : null, a = g.acts[deskFor.actId];
  const nb = !sg && a.name === BAND ? notebookSong(a.songIds.map(i => g.songs[i]?.title ?? '')) : undefined;
  const st: SongStyle = sg?.style ?? nb?.style ?? { genre: sg?.genre && sg.genre in GENRES ? sg.genre : 'Bubblegum', mood: 'euphoric', era: 'late 90s', voice: 'girl band', bpm: 118, subject: '' };
  const sel = (id: string, opts: string[], v: string) => `<select id="${id}">${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  modal(`<h2>Songwriting desk${sg ? '' : ': your own song'}</h2><p class="small">${sg ? `${esc(sg.writtenBy)} wrote the hook. You decide what it's called and how it sounds.` : `One idea a week. Your hooks are honest but amateur.`}${nb ? ` 📓 From Paprika's notebook: “${esc(nb.title)}” is filled in. Keep the title and it comes with their own recording, free.` : ''} For ${esc(a.name)}.</p>
    <div class="row">Title <input id="dk-title" maxlength="40" value="${esc(sg?.title ?? nb?.title ?? '')}" placeholder="e.g. Bus Stop Heart" style="flex:1"></div>
    <div class="row">Genre ${sel('dk-genre', Object.keys(GENRES), st.genre)} Mood ${sel('dk-mood', [...MOODS], st.mood)}</div>
    <div class="row">Era ${sel('dk-era', Object.keys(ERAS), st.era)} Voice ${sel('dk-voice', Object.keys(VOICES), st.voice)}</div>
    <div class="row">Tempo <input id="dk-bpm" type="number" min="60" max="180" value="${st.bpm}" style="width:70px"> BPM</div>
    <div class="row" style="flex-direction:column;align-items:stretch">What's it about? <input id="dk-subj" maxlength="140" value="${esc(st.subject)}" placeholder="missing the last bus home after a school disco"></div>
    <div class="row" style="flex-direction:column;align-items:stretch">Your lines (the chorus; the studio writes the rest) <textarea id="dk-lyr" maxlength="400" rows="3">${esc(st.lyrics ?? '')}</textarea></div>
    <p class="small">No real artists, song titles or lyrics: the studio refuses them.</p><details><summary class="small">What gets sent to the studio</summary><p class="small" id="dk-prompt"></p></details>
    <div id="dk-err" class="negv"></div><div class="row"><button id="dk-save">Save</button> <button class="on" id="dk-demo" ${g.demoCredits < 1 ? 'disabled' : ''}>Save and record a demo (1 credit)</button> <button id="dk-close">Close</button></div>`);
  const read = (): SongStyle => ({ genre: ($('#dk-genre') as HTMLSelectElement).value, mood: ($('#dk-mood') as HTMLSelectElement).value, era: ($('#dk-era') as HTMLSelectElement).value, voice: ($('#dk-voice') as HTMLSelectElement).value, bpm: Number(($('#dk-bpm') as HTMLInputElement).value), subject: ($('#dk-subj') as HTMLInputElement).value, lyrics: ($('#dk-lyr') as HTMLTextAreaElement).value });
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
let radioTrack = Object.values(g.songs).reverse().find(s => s.demo?.status === 'done')?.demo?.id ?? '', playQueue: string[] = [];
let radioOn = (() => { try { return localStorage.getItem('ff-radio') !== 'off'; } catch { return true; } })();
function playRadio() { const a = $('#radio') as HTMLAudioElement; if (!radioTrack || !radioOn) return; a.src = demoSrc(radioTrack); a.volume = 0.6; a.play().catch(() => {}); }
function playAlbum(albumId: string) {
  const al = g.albums[albumId]; playQueue = al.songIds.map(id => g.songs[id]?.demo).filter(d => d?.status === 'done').map(d => d!.id);
  const a = $('#radio') as HTMLAudioElement; const next = () => { const id = playQueue.shift(); if (!id) { a.onended = null; return; } a.src = demoSrc(id); a.play().catch(() => {}); };
  a.onended = next; next(); flash(`Playing "${al.title}".`);
}

// ----- modals -----
function modal(html: string) { modalOpen = true; $('#modalCard').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { modalOpen = false; $('#modal').hidden = true; dirty(); nextModal(); }
const modalQueue: (() => void)[] = [];
function queue(f: () => void) { modalQueue.push(f); }
function nextModal() { if (modalOpen) return; const f = modalQueue.shift(); if (f) f(); }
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
    const go = () => { startShow(g, x.id, prep); playBeats(x.id, 0, () => {
      const c = midShowChoice(g, x);
      $('#m-mid').innerHTML = `<p><b>${esc(c.question)}</b></p><div class="row">${c.options.map(o => `<button data-dec="${o.key}" title="${esc(o.hint)}">${esc(o.label)}</button>`).join('')}</div>`;
      $('#m-mid').querySelectorAll<HTMLButtonElement>('[data-dec]').forEach(b => b.onclick = () => {
        const n = x.beats!.length; const res = finishShow(g, x.id, b.dataset.dec!); $('#m-mid').innerHTML = '';
        playBeats(x.id, n, () => { $('#m-mid').innerHTML = `<div class="grade">${x.grade}</div>${res.map(r => `<p>${esc(r)}</p>`).join('')}<p><button class="on" id="m-done">Back to the label</button></p>`; (x.grade === 'F' || x.grade === 'C' ? sfx.bad : sfx.cheer)(); $('#m-done').onclick = () => { save(); closeModal(); }; });
      });
    }); };
    if (!STUDIO_VENUES.includes(x.venue)) { go(); return; }
    // TV: you're in the gallery
    const sg = prep.songId ? g.songs[prep.songId] : null;
    $('#modalCard').innerHTML = `<h2>The gallery: ${esc(a.name)} on ${d.name}</h2><p class="small">You're the director. Cut between the cameras (tap, or keys 1 to 8). Keep it moving, share the close-ups, and when Dez shouts, get the shot. Everyone in the band will know who you put on screen.</p><div id="m-studio"></div>`;
    runStudio($('#m-studio'), { members: ms.map(m => ({ id: m.id, first: m.name.split(' ')[0], look: looksNow(g, m), trait: m.trait })), title: sg?.title ?? '', act: a.name, colour: a.colour,
      audio: sg?.demo?.status === 'done' ? demoSrc(sg.demo.id) : undefined, bpm: sg?.style?.bpm }, dir => { x.direction = dir; go(); });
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
    ${s.tieIn && s.tieIn.status === 'out' ? `<p>${esc(s.tieIn.title)} sold ${s.tieIn.units.toLocaleString('en-GB')} copies${s.tieIn.award ? `, and won <b>${s.tieIn.award}</b> from the readers of Joypad Weekly` : ''}. ${esc(s.tieIn.reviews[0] ?? '')}</p>` : ''}
    <div class="bigstars">${g.season.results.map((x, i) => `<span style="animation-delay:${i * 0.3}s">${'★'.repeat(x.stars)}${'☆'.repeat(3 - x.stars)}</span>`).join(' ')}</div>
    <p class="small" style="text-align:center">Your stars carry over: every star makes next year's start bigger.</p>
    <p><b>Ten years later, a TV company asks everyone back for a reunion.</b></p>
    ${s.wouldReunite.map(m => `<div class="mini">${portrait(m, 'happy')}<div><b>${esc(m.name)}</b> says yes. <span class="small">“${m.story[0] ? esc(m.story[0].replace(/^Wk \d+: /, '')) : 'Good times.'} I'd do it again.”</span></div></div>`).join('')}
    ${s.wouldNot.map(m => `<div class="mini">${portrait(m, 'angry')}<div><b>${esc(m.name)}</b> says no. <span class="small">“Ask them about ${esc(m.story[0] ? m.story[0].replace(/^Wk \d+: /, '').toLowerCase() : 'the contract')}.”</span></div></div>`).join('')}
    <p><button class="on" id="again">Start a new year</button> <a href="/">Back to the title</a></p>`);
  try {
    const meta = loadMeta(), stars = g.season.results.reduce((t, x) => t + x.stars, 0);
    if (!meta.years.some(y => y.when === `${g.seed}`)) {
      meta.years.push({ when: `${g.seed}`, stars, seasons: g.season.results.map(x => x.stars), no1s: s.no1s, xmas: s.christmas?.owner === 'player', money: s.money, albums: s.albums.map(al => ({ title: al.title, act: al.actName, sleeve: drawSleeve(g, al, 160).toDataURL('image/jpeg', 0.8) })) });
      localStorage.setItem('pop-meta', JSON.stringify(meta));
    }
  } catch { /* storage full */ }
  $('#again').onclick = () => { g = withRep(newLabel()); lastInbox = g.inbox.length; lastWeek = 1; shownSeason = 0; save(); closeModal(); };
}

setSpeed(1); requestAnimationFrame(frame);
document.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach(b => b.onclick = () => { const z = b.dataset.zoom; if (z === 'in') view.zoomCentre(1.3); else if (z === 'out') view.zoomCentre(1 / 1.3); else if (z === 'me' && selected) { if (!view.focusOn(selected)) flash('They are away right now.'); } else view.focus('start'); });
if (g.yearOver) endYear(); else { const live = liveMatch(g); if (live) showMatch(live.id); else { const first0 = g.inbox.find(i => !i.resolved); if (first0 && g.week === 1 && g.hour < 10) showInbox(first0.id); } }
void avgAttr; void MOODS;

// ===================== the feel layer =====================
let lastCrisis = '', lastCrisisShown = '', shownSeason = g.season.results.length ? g.season.results[g.season.results.length - 1].n : 0;

function seasonStrip() {
  const n = g.season.n, [w0, w1] = seasonWeeks(n), done = g.season.results.find(x => x.n === n);
  const goals = done ? done.goals.map((x, i) => [x, done.met[i], done.met[i] ? 'done' : 'missed'] as const) : g.season.goals.map(x => { const [ok, st] = goalStatus(g, x); return [x, ok, st] as const; });
  const live = goals.filter(x => x[1]).length;
  const html = `<div class="sh"><b>${SEASON_NAMES[n - 1]}</b><span class="small">week ${Math.min(g.week, w1) - w0 + 1} of 13</span><span class="stars">${'★'.repeat(live)}${'☆'.repeat(3 - live)}</span></div>` +
    goals.map(([x, ok, st]) => `<div class="goal ${ok ? 'met' : ''}"><b>${ok ? '✓' : '○'} ${esc(x.text)}</b><span>${esc(st)}</span></div>`).join('');
  const el = $('#season'); if (el.innerHTML !== html) el.innerHTML = html;
}
function crisisBanner() {
  const el = $('#crisis'), c = g.crisis;
  if (!c) { if (!el.hidden) el.hidden = true; return; }
  const left = c.deadline - absHour(g) - (acc % 1);
  const mins = Math.max(0, Math.round(left * 60)), clock = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
  const sig = c.id + clock;
  if (el.dataset.sig === sig) return; el.dataset.sig = sig; el.hidden = false; el.classList.toggle('urgent', left < 1);
  el.innerHTML = `<h4><span>⚠ ${esc(c.title)}</span><span class="clock">${clock}</span></h4><p>${esc(c.body)}</p><div class="row">${c.options.map(o => `<button data-crisis="${o.effect}" ${o.cost && g.money < o.cost ? 'disabled' : ''}>${esc(o.label)}</button>`).join('')}</div>`;
  el.querySelectorAll<HTMLButtonElement>('[data-crisis]').forEach(b => b.onclick = () => { unlock(); const t = chooseCrisis(g, b.dataset.crisis!); lastCrisisShown = t; flash(t, 'Tannoy'); sfx.click(); save(); dirty(); crisisBanner(); });
}

// The Sunday chart countdown, ten to one.
function countdown() {
  const rows = g.chart.slice(0, 10), prev = g.prevChart;
  const mine = rows.findIndex(c => c.owner === 'player');
  modal(`<h2>The chart, week ${g.yearOver ? 52 : g.week - 1}</h2><p class="small">Counting down from ten…</p><table class="cd" style="width:100%">${[...rows].map((c, i) => ({ c, i })).reverse().map(({ c, i }, k) => {
    const was = prev.indexOf(c.songId), mv = was < 0 ? '<span class="new">NEW</span>' : was > i ? `<span class="up">▲${was - i}</span>` : was < i ? `<span class="down">▼${i - was}</span>` : '<span class="small">=</span>';
    return `<tr class="${c.owner === 'player' ? 'me' : ''}" style="animation-delay:${0.25 + k * 0.55}s"><td>${i + 1}</td><td class="mv">${mv}</td><td>${esc(c.title)}</td><td class="small">${esc(c.act)}</td></tr>`;
  }).join('')}</table><p id="cd-end" class="small" style="opacity:0;animation:in .4s forwards;animation-delay:${0.4 + rows.length * 0.55}s">${mine < 0 ? 'None of yours in the top ten.' : mine === 0 ? 'NUMBER ONE.' : `Your best: number ${mine + 1}.`}</p><p><button class="on" id="cd-ok">Carry on</button></p>`);
  for (let k = 0; k < rows.length; k++) setTimeout(() => { const c = rows[rows.length - 1 - k]; if (c.owner === 'player') sfx.coin(); else sfx.click(); }, 250 + k * 550);
  setTimeout(() => { if (mine === 0) { sfx.cheer(); confetti(); view.shake(8); } else if (mine >= 0 && mine < 3) sfx.cheer(); }, 400 + rows.length * 550);
  $('#cd-ok').onclick = closeModal;
}

// The Monday paper.
function drawPaper(t: NonNullable<Label['tabloid']>, img?: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 620; c.height = 430; const x = c.getContext('2d')!;
  x.fillStyle = '#f3efe4'; x.fillRect(0, 0, 620, 430);
  x.fillStyle = '#d62828'; x.fillRect(0, 0, 620, 70); x.fillStyle = '#fff'; x.font = '900 46px Impact, "Arial Black", sans-serif'; x.textAlign = 'left'; x.fillText(t.masthead, 18, 52);
  x.fillStyle = '#1b1430'; x.font = '12px Georgia, serif'; x.fillText(`Monday · week ${t.week + 1} · 35p`, 18, 90);
  // photo
  const px = 18, py = 104, pw = 270, ph = 300; x.fillStyle = '#222'; x.fillRect(px, py, pw, ph);
  if (img) { const s = Math.max(pw / img.width, ph / img.height); x.drawImage(img, px + (pw - img.width * s) / 2, py + (ph - img.height * s) / 2, img.width * s, img.height * s); }
  else {
    const people = t.memberId && g.members[t.memberId] ? [g.members[t.memberId]] : t.actId && g.acts[t.actId] ? membersOf(g, g.acts[t.actId]).slice(0, 4) : [];
    x.imageSmoothingEnabled = false; x.fillStyle = '#555'; x.fillRect(px, py, pw, ph);
    people.forEach((m, i) => { const sc = people.length > 1 ? 6 : 10, w = 14 * sc, h = 22 * sc, cx = px + pw / 2 + (i - (people.length - 1) / 2) * (pw / Math.max(1, people.length)); x.drawImage(drawPerson(looksNow(g, m), 'walk1', 'sad'), cx - w / 2, py + ph - h - 6, w, h); });
    const d = x.getImageData(px, py, pw, ph); for (let i = 0; i < d.data.length; i += 4) { const v = (d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11) + (Math.random() - 0.5) * 26; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } x.putImageData(d, px, py);
  }
  x.strokeStyle = '#1b1430'; x.lineWidth = 2; x.strokeRect(px, py, pw, ph);
  // headline
  x.fillStyle = '#1b1430'; x.textAlign = 'left'; let f = 54; const words = t.headline.split(' ');
  const lines = (size: number) => { x.font = `900 ${size}px Impact, "Arial Black", sans-serif`; const out: string[] = []; let line = ''; for (const w of words) { const tr = line ? `${line} ${w}` : w; if (x.measureText(tr).width > 296 && line) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; };
  let L = lines(f); while ((L.length * f * 1.02 > 230 || L.some(l => x.measureText(l).width > 300)) && f > 22) { f -= 3; L = lines(f); }
  L.forEach((l, i) => x.fillText(l, 304, 140 + i * f * 1.02));
  x.font = 'italic 16px Georgia, serif'; const sub = t.sub.split(' '); let line = '', y = 160 + L.length * f * 1.02;
  for (const w of sub) { const tr = line ? `${line} ${w}` : w; if (x.measureText(tr).width > 296 && line) { x.fillText(line, 304, y); y += 20; line = w; } else line = tr; } x.fillText(line, 304, y);
  x.font = 'bold 12px Arial, sans-serif'; x.fillStyle = '#d62828'; x.fillText('EXCLUSIVE · FULL STORY PAGES 4, 5, 6 & 7', 304, 400);
  return c;
}
function tabloid() {
  const t = g.tabloid!; const key = `tabloid:${t.week}`, job = g.art[key];
  modal(`<h2>Monday's paper</h2><div id="paper"></div><div class="row">${job?.status === 'done' ? '' : job && !['failed', 'unavailable', 'limited'].includes(job.status) ? '<span class="small">The photographer is on it…</span>' : `<button data-paper-art ${g.artCredits < 1 ? 'disabled' : ''}>Send a photographer (1 art credit)</button>`}<button class="on" id="tb-ok">Turn the page</button></div>`);
  const show = (img?: HTMLImageElement) => { const p = document.getElementById('paper'); if (!p) return; p.innerHTML = ''; const c = drawPaper(t, img); c.className = 'paper'; p.appendChild(c); };
  show(); if (job?.status === 'done') { const im = new Image(); im.onload = () => show(im); im.src = `/api/art/image?id=${job.id}`; }
  ($('#modalCard').querySelector('[data-paper-art]') as HTMLButtonElement | null)?.addEventListener('click', () => { commission(key); closeModal(); });
  $('#tb-ok').onclick = closeModal;
}
function seasonEnd(n: number) {
  const r = g.season.results.find(x => x.n === n)!;
  modal(`<h2>${SEASON_NAMES[n - 1]} is over</h2><div class="bigstars">${[0, 1, 2].map(i => `<span style="animation-delay:${0.4 + i * 0.5}s">${i < r.stars ? '★' : '☆'}</span>`).join('')}</div>
    ${r.goals.map((x, i) => `<div class="goal" style="color:${r.met[i] ? '#5bff9b' : '#ff6b8b'}">${r.met[i] ? '✓' : '✗'} ${esc(x.text)}</div>`).join('')}
    <p>${r.stars ? `Ron's bonus: ${money(r.stars * 10000)}, plus ${r.stars} demo credit${r.stars === 1 ? '' : 's'} and ${r.stars} art credit${r.stars === 1 ? '' : 's'}.` : 'No bonus. Ron says nothing, which is worse.'}</p>
    ${n < 4 && !g.yearOver ? `<p><b>${SEASON_NAMES[n]}</b>: ${g.season.goals.map(x => esc(x.text)).join(' · ')}</p>` : ''}<p><button class="on" id="se-ok">On</button></p>`);
  for (let i = 0; i < r.stars; i++) setTimeout(() => sfx.coin(), 400 + i * 500); if (r.stars === 3) setTimeout(() => { sfx.cheer(); confetti(); }, 1900);
  $('#se-ok').onclick = closeModal;
}

// Ron explains things the first time they matter, once per player.
const seenHints: Set<string> = (() => { try { return new Set(JSON.parse(localStorage.getItem('pop-hints') ?? '[]')); } catch { return new Set(); } })();
function hint(key: string, text: string) { if (seenHints.has(key)) return; seenHints.add(key); try { localStorage.setItem('pop-hints', JSON.stringify([...seenHints])); } catch { /* */ } flash(text, 'Ron (A&R)'); sfx.tannoy(); }
function hints() {
  const ms = Object.values(g.members);
  if (g.week === 1 && g.hour >= 10) hint('goals', 'Three goals a season, top of the side panel. Hit them for stars and a bonus. Stars carry over to next year.');
  if (g.week === 1 && g.hour >= 14) hint('drag', 'Grab anyone on the map and drop them in a room, at the gate or in their house. Right-click to shout at them. It works, for a while.');
  if (g.week >= 2 && !hasRoom(g, 'dance')) hint('dance', 'No dance studio? Rehearsals in the corridor count for half. Build tab.');
  if (ms.some(m => m.want)) hint('want', 'See a ? over someone\'s head? They want something. Give it to them and they glow for a day.');
  if (Object.values(g.acts).some(a => a.recordedIds.length)) hint('record', 'A recorded song can go out as a single, or wait for the album. Six songs make an album.');
  if (g.brandOffers.length) hint('brand', 'A brand wants in. Untick what your lot would hate and watch the fee fall. Or don\'t.');
  if (g.crisis) hint('crisis', 'Crises run on the clock. Ignore one and it decides itself, badly.');
  if (ms.some(m => m.split > 35)) hint('split', 'Watch the public self bar. The further it goes, the stranger the nights get at that house.');
  if (g.week >= 40) hint('xmas', 'The Christmas race is on. Your best chart position is in the top bar now. Week 51 decides it.');
}
function confetti() {
  const c = $('#confetti') as HTMLCanvasElement, x = c.getContext('2d')!; c.width = innerWidth; c.height = innerHeight;
  const cols = ['#ff5fa2', '#52d6ff', '#ffd23f', '#5bff9b', '#9b5de5'], ps = Array.from({ length: 180 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * 5)], r: Math.random() * 6 }));
  const t0 = performance.now(); const step = (t: number) => { x.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.x += p.vx; p.y += p.vy; p.r += 0.1; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); } if (t - t0 < 3500) requestAnimationFrame(step); else x.clearRect(0, 0, c.width, c.height); }; requestAnimationFrame(step);
}

// ----- the art department (Gemini image models) -----
function artBlock(key: string, title: string, button: string) {
  const j = g.art[key];
  if (j?.status === 'done') return `<div><span class="small">${esc(title)}</span><img class="artimg" src="/api/art/image?id=${j.id}" alt="${esc(title)}"><a class="small" href="/api/art/image?id=${j.id}" download="${esc(title)}.png">Download</a></div>`;
  if (j && ['failed', 'unavailable', 'limited', 'missing'].includes(j.status)) return `<div class="cond">${esc(j.reason ?? 'The art department could not do it.')} <button data-act="art-reset" data-k="${key}">Try again</button></div>`;
  if (j) return `<div class="doing">The art department is on it (${esc(j.status)})…</div>`;
  return `<div class="row"><button data-act="art" data-k="${key}" ${g.artCredits < 1 ? 'disabled' : ''}>🎨 ${esc(button)} (1 art credit)</button></div>`;
}
function refOf(m: Member) { const s = drawPerson(looksNow(g, m), 'stand', 'ok'), c = document.createElement('canvas'); c.width = 112; c.height = 176; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 112, 176); return c.toDataURL('image/png').split(',')[1]; }
const describe = (m: Member) => `${first(m)}: ${personWord(first(m), m.age)} aged ${m.age}, ${lookText(looksNow(g, m))}`;
async function commission(key: string) {
  if (g.artCredits < 1 || (g.art[key] && g.art[key].status !== 'failed')) return;
  const [kind, id] = key.split(':'); let people: Member[] = [], req: ArtRequest | null = null;
  if (kind === 'portrait' && g.members[id]) { people = [g.members[id]]; req = { kind: 'portrait', style: g.artStyle, who: people.map(describe) }; }
  if (kind === 'cover' && g.songs[id]) { const a = g.acts[actOfSong(g.songs[id])]; if (!a) return; people = membersOf(g, a).slice(0, 5); req = { kind: 'cover', style: g.artStyle, who: people.map(describe), act: a.name, title: g.songs[id].title, mood: g.songs[id].style?.mood }; }
  if (kind === 'sleeve' && g.albums[id]) { const al = g.albums[id], a = g.acts[al.actId]; if (!a) return; people = membersOf(g, a).slice(0, 6); req = { kind: 'sleeve', style: g.artStyle, who: people.map(describe), act: a.name, title: al.title }; }
  if (kind === 'tabloid' && g.tabloid) { const t = g.tabloid; people = t.memberId && g.members[t.memberId] ? [g.members[t.memberId]] : t.actId && g.acts[t.actId] ? membersOf(g, g.acts[t.actId]).slice(0, 4) : []; if (!people.length) return; req = { kind: 'tabloid', style: g.artStyle, who: people.map(describe), scene: `${t.headline.toLowerCase()}: ${t.sub}` }; }
  if (!req) return;
  g.art[key] = { id: '', status: 'sending' }; dirty();
  try {
    const r = await fetch('/api/art/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ art: req, refs: people.map(refOf), player }) });
    const j = await r.json();
    if (j.error) { delete g.art[key]; flash(j.error); return; }
    if (j.status === 'unavailable' || j.status === 'limited') { g.art[key] = { id: '', status: j.status, reason: j.reason }; return; }
    g.art[key] = { id: j.id, status: j.status }; g.artCredits--; g.ledger.push({ week: g.week, label: `Art department: ${key.split(':')[0]} (AI-generated)`, amount: -300, payee: 'staff' }); g.money -= 300;
    pollArt(key);
  } catch { delete g.art[key]; flash('Could not reach the art department. Are you online?'); }
  finally { save(); dirty(); }
}
async function pollArt(key: string) {
  const j0 = g.art[key]; if (!j0?.id || ['done', 'failed'].includes(j0.status)) return;
  try { const j = await (await fetch(`/api/art/status?id=${j0.id}`)).json(); j0.status = j.status; j0.reason = j.reason; if (j.status === 'done') { sfx.cheer(); flash('The art department has sent something over.'); } } catch { /* retry */ }
  save(); dirty(); if (!['done', 'failed', 'missing'].includes(j0.status)) setTimeout(() => pollArt(key), 5000);
}
for (const k of Object.keys(g.art)) pollArt(k);

// ----- walkthrough for new players -----
const LABEL_TOUR = () => { setSpeed(0); runTour('label', [
  { title: 'Year one at the label', text: 'You run a small record label for a year. Up to three acts, each living in its own house on Elm Terrace, all coming to your building to work. The aim: hits, fans and money, without wrecking the people who make them.' },
  { title: 'Seasons and stars', sel: '#season', text: 'The year has four seasons. Each one sets three goals, and each goal you meet is a star. Stars carry over to your next year.' },
  { title: 'Places', sel: '#cams', text: 'Jump between <b>the whole street</b>, <b>the Label</b> (studios, offices and the rooms you build) and <b>each act’s house</b>. The numbers show who is where. People live at home in the evenings and come to the label for scheduled work.' },
  { title: 'People', sel: '[data-tab="people"]', before: () => setTab('people'), text: 'Every act and member. Click someone (here or on the map) to open their page: needs, mood, what they want, their story so far, and the stylist. On the map you can <b>drag a person</b> somewhere to send them there, and <b>right-click</b> to shout at them to hurry up.' },
  { title: 'The week', sel: '[data-tab="week"]', before: () => setTab('week'), text: 'Plan each act’s week in three blocks a day (morning, afternoon, evening): rehearse, record, press, gig, rest or free time. Overwork shows up as stress, then as breakdowns and people quitting.' },
  { title: 'Inbox', sel: '[data-tab="inbox"]', before: () => setTab('inbox'), text: 'Decisions land here: offers, rows, rival labels, the press. With “pause on events” ticked, time stops when one arrives so you never miss it.' },
  { title: 'Shows', sel: '[data-tab="shows"]', before: () => setTab('shows'), text: 'Book match days, from pubs and schools up to arenas. On TV you sit in the gallery and <b>direct the cameras yourself</b>: who gets the close-ups matters to the band.' },
  { title: 'Songs and brands', sel: '[data-tab="songs"]', before: () => setTab('songs'), text: 'Write songs and get real recordings made. Paprika’s notebook holds two more of theirs. On the Brands tab, companies pay to be in your acts’ lives. Every demand you accept costs the band some authenticity or control.' },
  { title: 'Off you go', sel: '#tourBtn', before: () => setTab('people'), text: 'Time starts when you close this. ⏭ skips to the next morning. Replay the walkthrough from “? How to play” any time.' },
], () => setSpeed(1)); };
tourButton($('#top'), LABEL_TOUR);
const startTour = () => { if (modalOpen) setTimeout(startTour, 500); else LABEL_TOUR(); };
if (!seenTour('label')) setTimeout(startTour, 700);
