import { initCloud, cloudChip } from './shared/cloud';
import { runTour, seenTour, tourButton } from './shared/tour';
import { Scenes, type Place } from './view/scene';
import {
  newGame, tick, build, sell, hire, fire, setRole, talk, acceptOffer, playGym, clock, hourOf, dayOf, DAYS, dissonance,
  OBJ, STAFF, ROLE_NAME, TRAIT_TEXT, CONDITION, type Game, type ObjType, type Plan, type Role, type StaffType, type GymPrep,
} from './sim/world';
import { GENRES, MOODS, ERAS, VOICES, validateStyle, type SongStyle } from './shared/song';
import { sfx, unlock } from './ui/sound';
import { MEMBERS as PAPRIKA, demoSrc, bakedDemo, notebookSong } from './shared/paprika';
import { WARDROBES, type Wardrobe } from './shared/look';

await initCloud();
const SAVE = 'pop-manager-l1';
cloudChip(document.querySelector('#top')!);
const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const money = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;

let g: Game = load() ?? newGame();
let speed = 1, tab = 'band', selected = g.members[0].id, lastSubs = g.subs.length, acc = 0, panelSig = '';
let lastMerch = g.stats.merchSold, lastTea = g.stats.teaSold, modalOpen = false;
const player = (() => { try { let p = localStorage.getItem('pop-player'); if (!p) { p = crypto.randomUUID().replace(/-/g, '').slice(0, 16); localStorage.setItem('pop-player', p); } return p; } catch { return 'anon'; } })();

function load(): Game | null { try { const s = localStorage.getItem(SAVE); const x = s && JSON.parse(s); if (x?.version === 6) { x.wardrobe ??= 'own'; for (const sg of x.songs ?? []) { const b = bakedDemo(sg.title); if (b && sg.demo?.status !== 'done') sg.demo = b; } return x; } return null; } catch { return null; } }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(g)); } catch { /* storage full or blocked */ } }

const scenes = new Scenes();
await scenes.init($('#stage'));
scenes.onBuild = (t, x, y) => { const e = build(g, t, x, y); if (e) { sfx.bad(); flash(e); } else { sfx.build(); if (g.money < OBJ[t].cost) scenes.buildType = null; } panelSig = ''; };
scenes.onPick = (kind, id) => {
  sfx.click();
  if (kind === 'member') { selected = id; setTab('band'); }
  if (kind === 'fan') { const f = g.fans.find(q => q.id === id); if (f) scenes.say(`“${f.thought}”  (${f.kind}, mood ${Math.round(f.mood)})`, f, 'hall'); }
  if (kind === 'obj') { const o = g.objects.find(q => q.id === id); if (o) { pickedObj = o.id; setTab('build'); } }
};
let pickedObj: string | null = null;

// ----- top bar -----
document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.onclick = () => { unlock(); setSpeed(Number(b.dataset.speed)); });
document.querySelectorAll<HTMLButtonElement>('[data-place]').forEach(b => b.onclick = () => { unlock(); setPlace(b.dataset.place as Place); });
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b => b.onclick = () => { unlock(); setTab(b.dataset.tab!); });
addEventListener('keydown', e => {
  if ((e.target as HTMLElement).matches('input, select, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); setSpeed(speed ? 0 : 1); } else if (e.key >= '1' && e.key <= '3') setSpeed(Number(e.key));
  else if (e.key === 'h') setPlace('hall'); else if (e.key === 'j') setPlace('house'); else if (e.key === 'Escape') { scenes.buildType = null; panelSig = ''; }
});
addEventListener('pointerdown', unlock, { once: true });
function setSpeed(s: number) { speed = s; document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.classList.toggle('on', Number(b.dataset.speed) === s)); }
let lastPC = 0;
function setPlace(p: Place) { scenes.show(p); document.querySelectorAll<HTMLButtonElement>('[data-place]').forEach(b => b.classList.toggle('on', b.dataset.place === p)); radio(); placeCounts(); }
const PLACE_NAME: Record<string, string> = { hall: "St Mary's Church Hall", house: '14 Elm Terrace' };
function placeCounts() {
  const n = { hall: 0, house: 0 } as Record<string, number>; for (const m of g.members) if (!m.quit && (m.loc === 'hall' || m.loc === 'house')) n[m.loc]++;
  $('#pc-hall').textContent = String(n.hall); $('#pc-house').textContent = String(n.house);
  const here = scenes.place, other = here === 'hall' ? 'house' : 'hall', nudge = $('#pb-nudge');
  if (!modalOpen && n[here] === 0 && n[other] > 0) { nudge.hidden = false; nudge.textContent = `Nobody's here right now. The band are at ${PLACE_NAME[other]} → go there`; nudge.onclick = () => setPlace(other as Place); }
  else nudge.hidden = true;
}
function setTab(t: string) { tab = t; panelSig = ''; document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); if (t !== 'build') scenes.buildType = null; renderPanel(); }
function flash(text: string) { const d = document.createElement('div'); d.innerHTML = `<b>!</b> ${esc(text)}`; $('#subs').appendChild(d); setTimeout(() => d.remove(), 9000); }

// ----- the loop: 1x = 4 game minutes a second by day; nights run 4x faster -----
let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  if (speed && !modalOpen && !g.over) {
    const h = hourOf(g.minute), night = h >= 23 || h < 7;
    acc += dt * 4 * speed * (night ? 4 : 1);
    let n = 0;
    while (acc >= 1 && n < 200) { acc -= 1; n++; const hBefore = hourOf(g.minute); tick(g); if (hourOf(g.minute) !== hBefore) save(); if (afterTick()) break; }
  }
  scenes.render(g, now);
  if (now - lastPC > 500) { lastPC = now; placeCounts(); }
  stats(); subs(); banner();
  if (now % 500 < 20 || panelSig === '') renderPanel();
  requestAnimationFrame(frame);
}

/** Returns true to stop ticking this frame. */
function afterTick(): boolean {
  if (g.stats.merchSold > lastMerch) { const o = g.objects.find(q => q.type === 'merch'); if (o) scenes.coin({ x: o.x + 0.5, y: o.y }, `+£${g.levers.merchPrice}`); sfx.coin(); }
  if (g.stats.teaSold > lastTea) { const o = g.objects.find(q => q.type === 'tea'); if (o) scenes.coin({ x: o.x + 0.5, y: o.y }, `+£${g.levers.teaPrice}`); }
  lastMerch = g.stats.merchSold; lastTea = g.stats.teaSold;
  if (g.gym.status === 'prep') { gymPrep(); return true; }
  if (g.over) { save(); endModal(); return true; }
  return false;
}

function stats() {
  const ms = g.members.filter(m => !m.quit);
  const gymIn = g.gym.at - g.minute;
  const html = `<span>${clock(g.minute)}</span><span>Day ${Math.min(7, dayOf(g.minute) + 1)}/7</span><span><b>${money(g.money)}</b></span><span>Fame <b>${Math.round(g.fame)}</b></span>` +
    `<span>Band ${ms.length}/4</span><span>${g.gym.status === 'done' ? `Gym: <b>${g.gym.grade}</b>` : gymIn > 0 ? `Gym in ${Math.floor(gymIn / 1440)}d ${Math.floor(gymIn % 1440 / 60)}h` : 'Gym now'}</span>`;
  const el = $('#stats'); if (el.innerHTML !== html) el.innerHTML = html;
}
function subs() {
  if (g.subs.length === lastSubs) return;
  const fresh = g.subs.slice(lastSubs - g.subs.length || -1);
  lastSubs = g.subs.length;
  for (const s of fresh) {
    const d = document.createElement('div'); d.innerHTML = `<b>${esc(s.who)}:</b> ${esc(s.text)}`; $('#subs').appendChild(d); setTimeout(() => d.remove(), 9000);
    if (s.who === 'Tannoy') sfx.tannoy();
    if (s.text.startsWith('Phone call')) sfx.phone();
    if (s.text.includes('left the building')) sfx.bad();
  }
  while ($('#subs').children.length > 4) $('#subs').firstElementChild!.remove();
}
function banner() {
  const b = $('#banner'), o = g.offer;
  if (o && !o.resolved && !o.accepted) {
    const left = o.deadline - g.minute;
    const html = `📻 Local radio wants a live session at 13:00. Answer in ${Math.floor(left / 60)}h ${String(left % 60).padStart(2, '0')}m <button id="acceptRadio">Take it</button>`;
    if (b.innerHTML !== html) { b.innerHTML = html; $('#acceptRadio').onclick = () => { acceptOffer(g); sfx.click(); }; }
    b.hidden = false;
  } else b.hidden = true;
}

// ----- side panel -----
const panel = $('#panel');
function renderPanel() {
  const html = tabs[tab]?.() ?? '';
  if (html === panelSig) return; panelSig = html;
  if (tab === 'desk' && panel.contains(document.activeElement) && document.activeElement !== document.body) return; // don't clobber typing
  panel.innerHTML = html;
}
const bar = (v: number, col: string) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></div>`;
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const tabs: Record<string, () => string> = {
  band() {
    let s = `<h3>The band</h3><div class="row">Wardrobe <select data-act="wardrobe">${(Object.keys(WARDROBES) as Wardrobe[]).map(w => `<option value="${w}" ${g.wardrobe === w ? 'selected' : ''}>${WARDROBES[w].name}</option>`).join('')}</select></div><p class="small">${esc(WARDROBES[g.wardrobe].blurb)} What they wear also changes the school gym score: some of them love a look, some of them hate it.</p><p class="hint">Click a member in either place to select them. Evenings at home are when you can talk to them. The public self bar is how far the person fans see has come away from the person in the house.</p>`;
    for (const m of g.members) {
      const where = m.quit ? 'Gone' : m.loc === 'house' ? '🏠 House' : m.loc === 'hall' ? '⛪ Hall' : '🚐 Away';
      const dis = dissonance(m);
      s += `<div class="mem ${m.id === selected ? 'sel' : ''}"><header><span><span class="dot" style="background:${hex(m.colour)}"></span><b>${esc(m.name)}</b> <small>${where}</small></span>` +
        (m.quit ? '' : `<span><button data-act="goto" data-id="${m.id}" title="Go to where they are">👁</button> <button data-act="talk" data-id="${m.id}">Talk</button></span>`) + `</header>`;
      if (!m.quit) {
        s += `<div class="row">Role <select data-act="role" data-id="${m.id}">${(Object.keys(ROLE_NAME) as Role[]).map(r => `<option value="${r}" ${r === m.role ? 'selected' : ''}>${ROLE_NAME[r]}</option>`).join('')}</select>` +
          `<small>${m.traitKnown ? esc(TRAIT_TEXT[m.trait]) : 'Real self: talk to find out'}${m.traitKnown && dis ? ' · role chafes' : ''}</small></div>`;
        s += `<div class="bars">Sleep ${bar(m.needs.sleep, '#52d6ff')}Food ${bar(m.needs.food, '#ffd23f')}Fun ${bar(m.needs.fun, '#5bff9b')}Privacy ${bar(m.needs.privacy, '#9b5de5')}` +
          `Stress ${bar(m.stress, '#ff4d6d')}Public self ${bar(m.split, '#ff5fa2')}Dance ${bar(m.dance, '#ffffff')}Vocals ${bar(m.vocals, '#ffffff')}</div>`;
        s += `<div class="doing">${esc(m.doing)}</div>`;
        if (m.condition) s += `<div class="cond">${CONDITION[m.condition].name}: ${CONDITION[m.condition].text} Cure: ${CONDITION[m.condition].cure}.</div>`;
        if (m.split > 35) s += `<div class="cond">${CONDITION.mirror.name}: ${CONDITION.mirror.text} ${CONDITION.mirror.cure}</div>`;
      } else s += `<div class="doing">${esc(m.doing)}</div>`;
      s += `</div>`;
    }
    return s;
  },
  week() {
    const d = dayOf(g.minute);
    let s = `<h3>This week</h3><p class="hint">The minibus takes the band to the hall at 10:00 and home at 17:00 on work days.<br>Rehearse: skills go up, few fans come.<br>Signing: fans come by coach, members sit at signing tables, the public self grows.<br>Rest: they stay home, recover, and Key Change Fever clears.</p><table>`;
    for (let i = 0; i < 7; i++) {
      const p = g.plan[i], past = i < d;
      s += `<tr><td>${DAYS[i]}${i === d ? ' ◀' : ''}</td><td>${i === 4 ? '<b>School gym 14:00</b> ' : ''}${i === 2 ? '<small>(radio?)</small>' : ''}</td><td><select data-act="plan" data-i="${i}" ${past ? 'disabled' : ''}>` +
        (['rehearse', 'signing', 'rest'] as Plan[]).map(x => `<option value="${x}" ${x === p ? 'selected' : ''}>${x[0].toUpperCase() + x.slice(1)}</option>`).join('') + `</select></td></tr>`;
    }
    return s + `</table>`;
  },
  build() {
    let s = `<h3>Build at the hall</h3><p class="hint">Pick something, then click a grass or floor tile on the hall map. Esc to stop. Click a built thing to sell it.</p><div class="grid">`;
    for (const t of Object.keys(OBJ) as ObjType[]) { const o = OBJ[t]; s += `<button data-act="build" data-t="${t}" class="${scenes.buildType === t ? 'on' : ''}" ${g.money < o.cost ? 'disabled' : ''}>${o.icon} ${o.name} · ${money(o.cost)}<small>${o.blurb}</small></button>`; }
    s += `</div>`;
    const po = g.objects.find(o => o.id === pickedObj);
    if (po) s += `<div class="mem"><b>${OBJ[po.type].icon} ${OBJ[po.type].name}</b> · queue ${po.queue.length}${po.seat ? ` · ${esc(g.members.find(m => m.id === po.seat)?.name ?? '')} sitting` : ''} <button data-act="sell" data-id="${po.id}">Sell for ${money(OBJ[po.type].cost / 2)}</button></div>`;
    s += `<h3>Staff</h3><p class="hint">Wages are paid daily at 18:00, with hall hire and the band's pocket money.</p>`;
    for (const t of Object.keys(STAFF) as StaffType[]) {
      const has = g.staff.some(x => x.type === t);
      s += `<div class="row"><b>${STAFF[t].name}</b> ${money(STAFF[t].wage)}/day <small>${STAFF[t].blurb}</small> <button data-act="${has ? 'fire' : 'hire'}" data-t="${t}">${has ? 'Let go' : 'Hire'}</button></div>`;
    }
    return s;
  },
  levers() {
    const L = g.levers;
    return `<h3>Levers</h3><p class="hint">Theme Park rules. Fans tell you what they think on the Fans tab.</p>` +
      `<div class="row">Merch price <input type="range" min="3" max="20" value="${L.merchPrice}" data-act="lever" data-k="merchPrice"> <b>£${L.merchPrice}</b></div>` +
      `<div class="row">Tea price <input type="range" min="0.5" max="3" step="0.5" value="${L.teaPrice}" data-act="lever" data-k="teaPrice"> <b>£${L.teaPrice.toFixed(2)}</b></div>` +
      `<div class="row">Minutes per autograph <input type="range" min="1" max="4" value="${L.signMinutes}" data-act="lever" data-k="signMinutes"> <b>${L.signMinutes}</b></div>` +
      `<p class="hint">Faster signing moves the queue, but fans notice when they're rushed.</p>`;
  },
  fans() {
    const th = Object.entries(g.thoughts).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const moods = g.fans.length ? Math.round(g.fans.reduce((t, f) => t + f.mood, 0) / g.fans.length) : 0;
    return `<h3>Fans</h3><div class="row">At the hall now: <b>${g.fans.length}</b> · Today: <b>${g.stats.fansToday}</b> · All week: <b>${g.stats.fansTotal}</b> · Mood now: <b>${moods || '–'}</b></div>` +
      `<div class="row">Autographs ${g.stats.signed} · Merch sold ${g.stats.merchSold} · Teas ${g.stats.teaSold} · Litter on the ground ${g.litter.length}</div>` +
      `<h3>What they're thinking today</h3>` + (th.length ? `<table>${th.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v}</td></tr>`).join('')}</table>` : `<p class="hint">No fans yet today. Fans come on signing days, between 11:00 and 17:00.</p>`) +
      `<p class="hint">Click a fan on the map to hear them.</p>`;
  },
  desk() {
    let s = `<h3>Songwriting camp</h3><p class="hint">Write a song for the band. Demo credits: <b>${g.demoCredits}</b>. A demo is a real recording, made by Google's Lyria model, about 90 seconds, costs ${money(200)} of studio time in-game, and plays on the radio at the house. Describe your own subject: real artists and songs are refused.</p>`;
    const nb = notebookSong(g.songs.map(x => x.title)), pre = nb?.style;
    if (nb) s += `<p class="hint">📓 Paprika's notebook: they've been working on “${esc(nb.title)}”. It's filled in below. Write it as it is and it comes with their own recording, no demo credit needed. Or clear it and write your own.</p>`;
    s += `<div class="row">Title <input id="sTitle" maxlength="40" placeholder="e.g. Bus Stop Heart" value="${esc(nb?.title ?? '')}"></div>`;
    s += `<div class="row">Genre <select id="sGenre">${Object.keys(GENRES).map(k => `<option ${pre?.genre === k ? 'selected' : ''}>${k}</option>`).join('')}</select> Mood <select id="sMood">${MOODS.map(k => `<option ${pre?.mood === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>`;
    s += `<div class="row">Era <select id="sEra">${Object.keys(ERAS).map(k => `<option ${(pre?.era ?? 'late 90s') === k ? 'selected' : ''}>${k}</option>`).join('')}</select> Voice <select id="sVoice">${Object.keys(VOICES).map(k => `<option ${k === 'girl band' ? 'selected' : ''}>${k}</option>`).join('')}</select></div>`;
    s += `<div class="row">BPM <input id="sBpm" type="number" min="60" max="180" value="${pre?.bpm ?? 118}" style="width:70px"></div>`;
    s += `<div class="row" style="flex-direction:column;align-items:stretch">About <input id="sSubject" maxlength="140" placeholder="missing the last bus home after a school disco" value="${esc(pre?.subject ?? '')}"></div>`;
    s += `<div class="row" style="flex-direction:column;align-items:stretch">Your lines (optional, the chorus) <textarea id="sLyrics" maxlength="400" rows="3" placeholder="Lines the song must use. The studio writes the rest.">${esc(pre?.lyrics ?? '')}</textarea></div>`;
    s += `<div class="row"><button data-act="write">Write it</button><span id="sErr" class="negv"></span></div><h3>Songs</h3>`;
    if (!g.songs.length) s += `<p class="hint">No songs yet.</p>`;
    for (const song of [...g.songs].reverse()) {
      const d = song.demo;
      s += `<div class="mem"><b>${esc(song.title)}</b> <small>${esc(song.style.genre)}, ${esc(song.style.mood)}, ${song.style.bpm} BPM</small><div class="doing">${esc(song.style.subject)}</div>${song.style.lyrics ? `<div class="small" style="white-space:pre-line;font-style:italic">${esc(song.style.lyrics)}</div>` : ''}`;
      if (!d) s += `<button data-act="demo" data-id="${song.id}" ${g.demoCredits < 1 || g.money < 200 ? 'disabled' : ''}>Record a demo</button>`;
      else if (d.status === 'done') s += `<audio class="player" controls preload="none" src="${demoSrc(d.id)}"></audio><button data-act="radio" data-id="${d.id}">Put it on the house radio</button>`;
      else if (d.status === 'failed' || d.status === 'unavailable' || d.status === 'limited') s += `<div class="cond">${esc(d.reason ?? 'The studio could not record it.')}</div>`;
      else s += `<div class="doing">In the studio (${esc(d.status)})… usually a minute or two.</div>`;
      s += `</div>`;
    }
    return s;
  },
  ledger() {
    const rows = [...g.ledger].reverse().slice(0, 40);
    return `<h3>Ledger</h3><p class="hint">Every pound in and out.</p><table>${rows.map(r => `<tr><td>${clock(r.minute)}</td><td>${esc(r.label)}</td><td class="n ${r.amount < 0 ? 'negv' : 'pos'}">${r.amount < 0 ? '−' : '+'}£${Math.abs(r.amount)}</td></tr>`).join('')}</table>`;
  },
};

panel.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
  const act = b.dataset.act, id = b.dataset.id ?? '';
  sfx.click();
  if (act === 'talk') flash(talk(g, id));
  if (act === 'goto') { const m = g.members.find(q => q.id === id); selected = id; if (m && m.loc !== 'away') { setPlace(m.loc === 'hall' ? 'hall' : 'house'); requestAnimationFrame(() => scenes.focusOn(id)); if (innerWidth <= 820) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
  if (act === 'build') { const t = b.dataset.t as ObjType; scenes.buildType = scenes.buildType === t ? null : t; if (scenes.buildType) setPlace('hall'); }
  if (act === 'sell') { sell(g, id); pickedObj = null; }
  if (act === 'hire') { const err = hire(g, b.dataset.t as StaffType); if (err) flash(err); }
  if (act === 'fire') fire(g, b.dataset.t as StaffType);
  if (act === 'write') writeSong();
  if (act === 'demo') recordDemo(id);
  if (act === 'radio') { radioTrack = id; radioFresh = true; if (!radioOn) { radioOn = true; radioButton(); } if (scenes.place !== 'house') setPlace('house'); else radio(); flash('The house radio is playing the demo.'); }
  panelSig = ''; renderPanel();
});
panel.addEventListener('change', e => {
  const el = e.target as HTMLInputElement | HTMLSelectElement, act = el.dataset.act;
  if (act === 'role') setRole(g, el.dataset.id!, el.value as Role);
  if (act === 'plan') g.plan[Number((el as HTMLSelectElement).dataset.i)] = el.value as Plan;
  if (act === 'lever') (g.levers as Record<string, number>)[el.dataset.k!] = Number(el.value);
  if (act === 'wardrobe') { g.wardrobe = el.value as Wardrobe; sfx.build(); }
  panelSig = ''; renderPanel();
});
panel.addEventListener('input', e => { const el = e.target as HTMLInputElement; if (el.dataset.act === 'lever') { (g.levers as Record<string, number>)[el.dataset.k!] = Number(el.value); panelSig = ''; renderPanel(); } });

// ----- songs and the Lyria demo studio -----
function writeSong() {
  const v = (id: string) => ($(`#${id}`) as HTMLInputElement).value;
  const style: SongStyle = { genre: v('sGenre'), mood: v('sMood'), era: v('sEra'), voice: v('sVoice'), bpm: Number(v('sBpm')), subject: v('sSubject'), lyrics: ($('#sLyrics') as HTMLTextAreaElement).value };
  const title = v('sTitle').trim();
  const err = !title ? 'Give it a title.' : validateStyle(style);
  if (err) { $('#sErr').textContent = err; return; }
  const baked = bakedDemo(title);
  g.songs.push({ id: `song${g.nextId++}`, title: title.slice(0, 40), style, demo: baked });
  if (baked) { radioTrack = baked.id; radioFresh = true; radio(); sfx.cheer(); flash(`Paprika already had a recording of “${title}”. It's on the house radio.`); }
  save(); (document.activeElement as HTMLElement)?.blur();
}
async function recordDemo(id: string) {
  const song = g.songs.find(s => s.id === id); if (!song || song.demo || g.demoCredits < 1 || g.money < 200) return;
  song.demo = { id: '', status: 'sending' };
  try {
    const r = await fetch('/api/song/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ style: song.style, player }) });
    const j = await r.json();
    if (j.error) { song.demo = undefined; flash(j.error); return; }
    if (j.status === 'unavailable' || j.status === 'limited') { song.demo = { id: '', status: j.status, reason: j.reason }; return; }
    song.demo = { id: j.id, status: j.status };
    g.demoCredits--; g.money -= 200; g.ledger.push({ minute: g.minute, label: `Demo studio: ${song.title}`, amount: -200 });
    poll(song.id);
  } catch { song.demo = undefined; flash('Could not reach the studio. Are you online?'); }
  finally { save(); panelSig = ''; renderPanel(); }
}
async function poll(songId: string) {
  const song = g.songs.find(s => s.id === songId); if (!song?.demo?.id) return;
  if (['done', 'failed'].includes(song.demo.status)) return;
  try { const j = await (await fetch(`/api/song/status?id=${song.demo.id}`)).json(); song.demo.status = j.status; song.demo.reason = j.reason;
    if (j.status === 'done') { sfx.cheer(); flash(`The demo of “${song.title}” is back from the studio.`); radioTrack = song.demo.id; radioFresh = true; radio(); }
  } catch { /* try again */ }
  save(); panelSig = '';
  if (!['done', 'failed', 'missing'].includes(song.demo.status)) setTimeout(() => poll(songId), 6000);
}
for (const s of g.songs) if (s.demo?.id) poll(s.id);
let radioTrack = [...g.songs].reverse().find(s => s.demo?.status === 'done')?.demo?.id ?? '';
// The house radio plays a demo once when you walk in, then goes quiet. 📻 turns it off for good.
let radioOn = (() => { try { return localStorage.getItem('ff-radio') !== 'off'; } catch { return true; } })(), radioLast = 0, radioFresh = false;
function radio() {
  const a = $('#radio') as HTMLAudioElement;
  if (!radioOn || scenes.place !== 'house' || !radioTrack) { a.pause(); return; }
  const src = demoSrc(radioTrack);
  if (!radioFresh && performance.now() - radioLast < 5 * 60_000) return;
  radioFresh = false; radioLast = performance.now(); a.src = src; a.currentTime = 0; a.volume = 0.45; a.play().catch(() => {});
}
function radioButton() { const b = $('#radioBtn'); b.classList.toggle('off', !radioOn); b.title = radioOn ? 'House radio: on (plays a song once when you go in). Click to turn off.' : 'House radio: off. Click to turn on.'; }
$('#radioBtn').onclick = () => { radioOn = !radioOn; try { localStorage.setItem('ff-radio', radioOn ? 'on' : 'off'); } catch { /* fine */ } radioButton(); if (radioOn) { radioFresh = true; radio(); } else ($('#radio') as HTMLAudioElement).pause(); };
radioButton();

// ----- modals: school gym and the end of the week -----
function modal(html: string) { modalOpen = true; $('#modalCard').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { modalOpen = false; $('#modal').hidden = true; }
function gymPrep() {
  const ms = g.members.filter(m => !m.quit);
  modal(`<h2>Match day: St Aldhelm's school gym</h2><p>The minibus is outside. 300 children on a sprung floor. Ron is in the car park, smoking.</p>` +
    `<div class="row">Lead vocal <select id="gLead"><option value="">Share it out</option>${ms.map(m => `<option value="${m.id}">${esc(m.name)} (vocals ${Math.round(m.vocals)})</option>`).join('')}</select></div>` +
    `<div class="row">Outfits <select id="gOutfit">${(Object.keys(WARDROBES) as Wardrobe[]).map(w => `<option value="${w}" ${g.wardrobe === w ? 'selected' : ''}>${WARDROBES[w].name}</option>`).join('')}</select></div>` +
    `<div class="row">Changing room talk <select id="gTalk"><option value="calm">Calm them down</option><option value="hype">Hype them up</option><option value="threat">Tell them what happens if they fail</option></select></div>` +
    `<p><button id="gGo" class="on">Go on</button></p>`);
  $('#gGo').onclick = () => {
    const prep: GymPrep = { lead: ($('#gLead') as HTMLSelectElement).value || null, outfit: ($('#gOutfit') as HTMLSelectElement).value as GymPrep['outfit'], talk: ($('#gTalk') as HTMLSelectElement).value as GymPrep['talk'] };
    const r = playGym(g, prep); save();
    modal(`<h2>St Aldhelm's school gym</h2><div class="lines">${r.lines.map((l, i) => `<div style="animation-delay:${0.5 + i * 0.6}s">${esc(l)}</div>`).join('')}</div>` +
      `<div class="lines"><div style="animation-delay:${0.8 + r.lines.length * 0.6}s"><div class="grade">${r.grade}</div><p style="text-align:center">Score ${r.score}. You needed a B (55).</p><p style="text-align:center"><button id="gDone" class="on">Back on the minibus</button></p></div></div>`);
    setTimeout(() => (r.grade === 'F' || r.grade === 'C' ? sfx.bad : sfx.cheer)(), (0.8 + r.lines.length * 0.6) * 1000);
    $('#gDone').onclick = () => { closeModal(); panelSig = ''; };
  };
}
function endModal() {
  if (!g.over) return;
  modal(`<h2>${g.over.won ? 'Sunday night' : 'Sunday night'}</h2><p>${esc(g.over.text)}</p><p class="hint">${g.over.won ? "Ron's label wants to sign them. A house on Elm Terrace, a warehouse, a year." : 'Ron will take them to the label anyway. Cheaper.'}</p><p><button id="toLabel" class="on">Take them to the label</button> <button id="again">Play the week again</button></p>`);
  $('#toLabel').onclick = () => {
    const carry = { name: 'Paprika', fame: g.fame, songs: g.songs.map(sg => ({ title: sg.title, style: sg.style, demo: sg.demo?.status === 'done' ? sg.demo : undefined })), members: g.members.filter(m => !m.quit).map(m => ({ name: PAPRIKA.find(p => p.name.startsWith(m.name))?.name ?? m.name, trait: m.trait, role: m.role, dance: m.dance, vocals: m.vocals, stress: m.stress, split: m.split, fame: m.fame })) };
    try { localStorage.setItem('pop-carry', JSON.stringify(carry)); } catch { /* */ }
    location.href = '/label/?carry=1';
  };
  $('#again').onclick = () => { g = newGame(); lastSubs = 0; lastMerch = 0; lastTea = 0; save(); closeModal(); panelSig = ''; };
}
if (g.over) endModal();
else if (g.gym.status === 'prep') gymPrep();

setSpeed(1); setPlace('hall'); setTab('band');
document.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach(b => b.onclick = () => { const z = b.dataset.zoom; if (z === 'in') scenes.zoomCentre(1.3); else if (z === 'out') scenes.zoomCentre(1 / 1.3); else scenes.resetCam(); });
requestAnimationFrame(frame);

// ----- start where the band are, and walk new players through it -----
setPlace(g.members.some(m => !m.quit && m.loc === 'hall') ? 'hall' : 'house');
const HALL_TOUR = () => { setSpeed(0); runTour('hall', [
  { title: 'Welcome to FAME FARM', text: "You've got Paprika, five girls, for one week. In a few days they play a school gym show (the countdown is up here). Get a grade B or better and keep all five, and they move on to the record label." , sel: '#stats' },
  { title: 'Two places to look at', sel: '.placebar', text: "<b>St Mary's Church Hall</b> is where they rehearse and fans come. <b>14 Elm Terrace</b> is the house they live in. Switch between them here. The numbers show how many of the band are in each, and 📻 turns the house radio on or off." },
  { title: 'Time', sel: '.speed', text: 'The week runs like Theme Hospital: pause, play, fast and faster. Space bar pauses. Nothing happens while paused, so stop and think whenever you like.' },
  { title: 'The band', sel: '[data-tab="band"]', before: () => setTab('band'), text: 'Each girl has needs (sleep, food, fun, privacy) and stress. Keep them out of the red. The <b>public self</b> bar is the gap between the girl in the house and the one the fans see. In the evenings you can <b>Talk</b> to them and find out who they really are.' },
  { title: 'The week', sel: '[data-tab="week"]', before: () => setTab('week'), text: 'Plan each work day: rehearse to build dance and vocals, or do signings to bring in fans. Rest matters too. Tired, stressed people quit.' },
  { title: 'Build the hall', sel: '[data-tab="build"]', before: () => setTab('build'), text: "Put things in the hall like Theme Park: a merch stall, a tea urn, seats. Fans spend money and tell you what they think on the Fans tab. The Levers tab sets prices." },
  { title: 'Songs', sel: '[data-tab="desk"]', before: () => setTab('desk'), text: "Paprika already have “Kiss Maybe”, with a real recording. Their notebook holds two more. Write them here, or write your own, and the studio records them." },
  { title: 'The map', sel: '#stage', before: () => setTab('band'), text: 'Click anyone to see what they are doing. Zoom with the + and − buttons, the mouse wheel or a pinch, and drag to look around. The 👁 button next to each girl takes you to her.' },
  { title: "That's it", sel: '#tourBtn', text: 'The week starts when you close this. You can replay the walkthrough from “? How to play” at any time.' },
], () => setSpeed(1)); };
tourButton($('#top'), HALL_TOUR);
if (!seenTour('hall')) setTimeout(HALL_TOUR, 600);
