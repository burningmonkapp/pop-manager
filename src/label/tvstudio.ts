// The TV studio: you are the director in the gallery. Eight cameras, one live performance,
// and every close-up you give (or don't give) is noticed by the band.
// A nod to the 1998 Spice World game, where you ended the show choosing between eight camera shots.
import { drawPerson, type Pose } from '../shared/sprites';
import type { Look } from '../shared/look';
import { SPECIAL_MOVES, type Trait } from './content';
import type { Direction } from './sim';

export interface StudioMember { id: string; first: string; look: Look; trait: Trait }
interface Shot { key: string; label: string; target: (t: number) => { cx: number; cy: number; z: number }; who?: string[] }

const W = 480, H = 270, FLOOR = 214;
// Signature moves, named after the routines in the old game (sway, shoulder shimmy, knee wiggle, twirl...).
const ROUTINE = ['the sway', 'the shoulder shimmy', 'the point and sway', 'the knee wiggle', 'the twirl', 'the shuffle'];
const SPECIAL = SPECIAL_MOVES;

export function runStudio(host: HTMLElement, o: { members: StudioMember[]; title: string; act: string; colour: number; audio?: string; bpm?: number; seconds?: number }, done: (d: Direction) => void) {
  const secs = o.seconds ?? 20, ms = o.members, n = ms.length;
  const xs = ms.map((_, i) => 120 + (n === 1 ? 120 : (i * 240) / (n - 1)));
  const shots: Shot[] = [
    { key: 'wide', label: 'Wide', target: () => ({ cx: 240, cy: 150, z: 1 }) },
    { key: 'crane', label: 'Crane', target: t => ({ cx: 240 + Math.sin(t * 0.9) * 70, cy: 140 + Math.cos(t * 0.6) * 10, z: 1.45 }) },
    { key: 'crowd', label: 'Crowd', target: () => ({ cx: 240, cy: 236, z: 1.7 }) },
    ...ms.map((m, i) => ({ key: 'cu:' + m.id, label: `Close-up: ${m.first}`, who: [m.id], target: () => ({ cx: xs[i], cy: FLOOR - 40, z: 3.1 }) })),
  ];
  if (n >= 2 && shots.length < 8) shots.push({ key: 'two', label: `Two-shot: ${ms[0].first} & ${ms[1].first}`, who: [ms[0].id, ms[1].id], target: () => ({ cx: (xs[0] + xs[1]) / 2, cy: FLOOR - 44, z: 2.1 }) });
  while (shots.length > 8) shots.pop();

  host.innerHTML = `<div class="studio"><canvas width="${W}" height="${H}"></canvas>
    <div class="studio-shots">${shots.map((s, i) => `<button data-shot="${i}"><b>${i + 1}</b> ${s.label}</button>`).join('')}</div>
    <div class="studio-dez" id="st-dez">Floor manager Dez: "Stand by... and we're live!"</div></div>`;
  const cv = host.querySelector('canvas')!, x = cv.getContext('2d')!; x.imageSmoothingEnabled = false;
  const btns = [...host.querySelectorAll<HTMLButtonElement>('[data-shot]')];
  const dez = host.querySelector<HTMLElement>('#st-dez')!;
  const say = (s: string) => { dez.textContent = `Floor manager Dez: "${s}"`; };

  // sprites per pose
  const tex = new Map<string, HTMLCanvasElement>();
  const spr = (m: StudioMember, p: Pose) => { const k = m.id + p; if (!tex.has(k)) tex.set(k, drawPerson(m.look, p, 'happy')); return tex.get(k)!; };

  // three special moments, telegraphed 1.4 s ahead
  const order = [...ms].sort((a, b) => (b.trait === 'athletic' ? 1 : 0) - (a.trait === 'athletic' ? 1 : 0));
  const specials = [4.5, 10.5, 15.5].slice(0, Math.min(3, n + 1)).map((at, i) => ({ at: at + Math.random() * 1.5, m: i < order.length ? order[i] : ms[Math.floor(Math.random() * n)], seen: 0, warned: false, done: false }));

  let cur = 0, cuts = 0, t0 = performance.now(), last = t0, ended = false;
  const screen: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, 0]));
  const pick = (i: number) => { if (i === cur || ended || i >= shots.length) return; cur = i; cuts++; btns.forEach((b, j) => b.classList.toggle('on', j === i)); };
  btns.forEach((b, i) => b.onclick = () => pick(i)); btns[0].classList.add('on');
  const key = (e: KeyboardEvent) => { const k = Number(e.key); if (k >= 1 && k <= 8) { e.preventDefault(); pick(k - 1); } };
  addEventListener('keydown', key);

  let audio: HTMLAudioElement | null = null;
  if (o.audio) { audio = new Audio(o.audio); audio.volume = 0.55; audio.addEventListener('loadedmetadata', () => { try { audio!.currentTime = Math.min(30, audio!.duration / 3); } catch { /* fine */ } }); audio.play().catch(() => {}); }
  const beat = 60 / (o.bpm ?? 120);

  const frame = (now: number) => {
    const t = (now - t0) / 1000, dt = Math.min(0.1, (now - last) / 1000); last = now;
    const s = shots[cur];
    // screen time: close-ups count fully, two-shots half each, wide shots a little for everyone
    if (s.who) for (const id of s.who) screen[id] += dt / s.who.length; else if (s.key !== 'crowd') for (const m of ms) screen[m.id] += dt * 0.12;
    for (const sp of specials) {
      if (!sp.warned && t > sp.at - 1.4) { sp.warned = true; say(`${sp.m.first} ${SPECIAL[sp.m.trait].dez}! Camera ${shots.findIndex(q => q.key === 'cu:' + sp.m.id) + 1}!`); btns[shots.findIndex(q => q.key === 'cu:' + sp.m.id)]?.classList.add('flash'); }
      if (t > sp.at && t < sp.at + 2 && s.who?.includes(sp.m.id) && s.who.length === 1) sp.seen += dt;
      if (!sp.done && t > sp.at + 2) { sp.done = true; btns.forEach(b => b.classList.remove('flash')); say(sp.seen >= 0.6 ? `Got it! Lovely. That's going in the trailer.` : `We missed ${sp.m.first}'s ${SPECIAL[sp.m.trait].move}. They'll have seen that.`); }
    }
    if (!specials.some(sp => sp.warned && !sp.done) && Math.floor(t / 4) !== Math.floor((t - dt) / 4)) say(`Everyone into ${ROUTINE[Math.floor(t / 4) % ROUTINE.length]}... ${['Lovely.', 'Keep cutting.', 'Give me some variety!', 'Watch the clock.'][Math.floor(t / 4) % 4]}`);

    // ---- draw the studio ----
    const c = s.target(t); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#120b22'; x.fillRect(0, 0, W, H);
    x.setTransform(c.z, 0, 0, c.z, W / 2 - c.cx * c.z, H / 2 - c.cy * c.z);
    const g = x.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#2a1450'); g.addColorStop(1, '#5b2a86'); x.fillStyle = g; x.fillRect(-200, -100, 880, FLOOR + 100);
    for (let i = 0; i < 9; i++) { const lx = 30 + i * 52, on = (Math.floor(t / beat) + i) % 3 === 0; x.fillStyle = on ? 'rgba(255,230,120,0.16)' : 'rgba(120,200,255,0.06)'; x.beginPath(); x.moveTo(lx, 10); x.lineTo(lx - 40, FLOOR); x.lineTo(lx + 40, FLOOR); x.fill(); x.fillStyle = on ? '#ffe680' : '#8899aa'; x.fillRect(lx - 4, 4, 8, 6); }
    x.fillStyle = '#' + o.colour.toString(16).padStart(6, '0'); x.font = 'bold 30px system-ui, sans-serif'; x.textAlign = 'center'; x.globalAlpha = 0.85; x.fillText(o.act.toUpperCase(), 240, 70); x.globalAlpha = 1;
    x.fillStyle = '#ffffff22'; x.fillRect(60, 84, 360, 2);
    for (let i = -10; i < 30; i++) { x.fillStyle = (i % 2) ? '#c6bddd' : '#e8e2f4'; x.fillRect(i * 24, FLOOR, 24, 16); } x.fillStyle = '#8a7fb0'; x.fillRect(-200, FLOOR + 16, 880, 4); x.fillStyle = '#0d0818'; x.fillRect(-200, FLOOR + 20, 880, 200);
    ms.forEach((m, i) => {
      const k = Math.floor(t / beat + i * 0.5); let pose: Pose = k % 2 ? 'walk1' : 'walk2', dy = 0, rot = 0;
      const sp = specials.find(q => q.m.id === m.id && t > q.at && t < q.at + 2);
      if (sp) { const p = (t - sp.at) / 2; pose = 'cheer';
        if (m.trait === 'athletic') { dy = -Math.sin(p * Math.PI) * 40; rot = p * Math.PI * 2; }
        if (m.trait === 'wild') dy = -Math.abs(Math.sin(p * Math.PI * 3)) * 10;
        if (m.trait === 'brainy') pose = Math.floor(t * 6) % 2 ? 'stand' : 'cheer';
        if (m.trait === 'sweet' && p > 0.3) { x.fillStyle = '#ff5fa2'; x.font = '16px system-ui'; x.fillText('♥', xs[i] + 14 + p * 30, FLOOR - 70 - p * 30); } }
      const sw = Math.sin(t / beat * Math.PI) * 3, img = spr(m, pose);
      x.save(); x.translate(xs[i] + sw, FLOOR - 33 + dy); x.rotate(rot); x.drawImage(img, -21, -33, 42, 66); x.restore();
      if (m.trait === 'wild' && sp) { x.fillStyle = '#999'; x.save(); x.translate(xs[i] + 22, FLOOR - 20); x.rotate(Math.min(1.4, (t - sp.at) * 3)); x.fillRect(-1, -24, 2, 24); x.restore(); }
    });
    for (let i = 0; i < 26; i++) { const hx = i * 20 - 10 + (i % 2) * 6, hy = 250 + (i % 3) * 6 + Math.sin(t * 6 + i) * 2; x.fillStyle = ['#3b2a5c', '#4a3570', '#2e2148'][i % 3]; x.beginPath(); x.arc(hx, hy, 9, 0, 7); x.fill(); x.fillRect(hx - 11, hy + 6, 22, 30);
      if (i % 5 === 2) { const nm = '♥ ' + (ms[Math.floor(i / 5) % n]?.first ?? '').toUpperCase(); x.font = 'bold 7px system-ui'; const w = x.measureText(nm).width + 6; x.fillStyle = '#fff'; x.fillRect(hx - w / 2, hy - 26, w, 13); x.fillStyle = '#e63946'; x.textAlign = 'center'; x.fillText(nm, hx, hy - 16.5); } }
    // ---- gallery overlay ----
    x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = 'left'; x.font = 'bold 11px ui-monospace, monospace';
    x.fillStyle = '#d62828'; x.fillRect(8, 8, 62, 16); x.fillStyle = '#fff'; x.fillText('● ON AIR', 13, 20);
    x.fillStyle = '#000a'; x.fillRect(76, 8, 210, 16); x.fillStyle = '#ffe680'; x.fillText(`CAM ${cur + 1}  ${s.label.toUpperCase()}`.slice(0, 32), 81, 20);
    x.fillStyle = '#000a'; x.fillRect(8, H - 14, W - 16, 6); x.fillStyle = '#5bff9b'; x.fillRect(8, H - 14, (W - 16) * Math.min(1, t / secs), 6);
    x.textAlign = 'right'; x.fillStyle = '#fff'; x.fillText(`CUTS ${cuts}`, W - 10, 20);

    if (t < secs) requestAnimationFrame(frame); else finish();
  };
  const finish = () => {
    if (ended) return; ended = true; removeEventListener('keydown', key);
    if (audio) { const a = audio; let v = a.volume; const fade = setInterval(() => { v -= 0.05; if (v <= 0) { a.pause(); clearInterval(fade); } else a.volume = v; }, 60); }
    done({ cuts, screen, caught: specials.filter(q => q.seen >= 0.6).map(q => q.m.id), missed: specials.filter(q => q.seen < 0.6).map(q => q.m.id), seconds: secs });
  };
  requestAnimationFrame(frame);
}
