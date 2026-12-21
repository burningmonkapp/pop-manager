// Cloud saves: one play code links every device. Saves go up a few seconds after
// play changes and whenever the tab is hidden; a newer save is pulled when the
// page opens or comes back into view.
import qrcode from 'qrcode-generator';
import { CODE_RE, normCode } from './cloud-code';

const KEYS = ['pop-manager-l1', 'pop-label-v6', 'pop-meta', 'pop-carry', 'pop-hints', 'pop-player'];
const CODE = 'pop-cloud-code', AT = 'pop-cloud-at', SENT = 'pop-cloud-sent';
const API = '/api/cloud';

type Snap = { at: number; data: Record<string, string> };

const rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { rawSet.call(localStorage, k, v); } catch { /* blocked */ } };
const del = (k: string) => { try { rawRemove.call(localStorage, k); } catch { /* blocked */ } };

export const code = () => get(CODE);
const localAt = () => Number(get(AT) ?? 0);
let status: 'off' | 'synced' | 'saving' | 'offline' = 'off';
let timer: number | undefined;
const listeners: (() => void)[] = [];
const changed = () => listeners.forEach(f => f());

function snapshot(): Snap {
  const data: Record<string, string> = {};
  for (const k of KEYS) { const v = get(k); if (v != null) data[k] = v; }
  return { at: localAt(), data };
}

function apply(s: Snap) {
  for (const k of KEYS) { if (k in s.data) put(k, s.data[k]); else if (k !== 'pop-player') del(k); }
  put(AT, String(s.at)); put(SENT, String(s.at));
}

function touch() {
  put(AT, String(Date.now()));
  if (!code()) return;
  status = 'saving'; changed();
  if (timer === undefined) timer = window.setTimeout(() => { timer = undefined; void push(); }, 4000);
}

// Any game write to a synced key counts as progress.
Storage.prototype.setItem = function (k: string, v: string) { rawSet.call(this, k, v); if (this === localStorage && KEYS.includes(k)) touch(); };
Storage.prototype.removeItem = function (k: string) { rawRemove.call(this, k); if (this === localStorage && KEYS.includes(k)) touch(); };

async function fetchSave(c: string, ms = 4000): Promise<Snap | null | 'missing'> {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(`${API}?code=${encodeURIComponent(c)}`, { signal: ac.signal, cache: 'no-store' });
    if (r.status === 404) return 'missing';
    if (!r.ok) return null;
    return await r.json() as Snap;
  } catch { return null; } finally { clearTimeout(t); }
}

export async function push(keepalive = false): Promise<void> {
  const c = code(); if (!c) return;
  clearTimeout(timer); timer = undefined;
  const s = snapshot();
  if (Number(get(SENT) ?? -1) === s.at) { status = 'synced'; changed(); return; }
  const body = JSON.stringify(s);
  try {
    const r = await fetch(`${API}?code=${encodeURIComponent(c)}`, { method: 'PUT', body, keepalive: keepalive && body.length < 60000, headers: { 'content-type': 'application/json' } });
    if (r.status === 409) { await pull(); location.reload(); return; } // another device has played since
    if (!r.ok) throw new Error(String(r.status));
    put(SENT, String(s.at)); status = 'synced';
  } catch { status = 'offline'; timer = window.setTimeout(() => { timer = undefined; void push(); }, 20000); }
  changed();
}

/** Bring this device up to date. Returns true if newer progress was loaded. */
export async function pull(): Promise<boolean> {
  const c = code(); if (!c) return false;
  const s = await fetchSave(c);
  if (s === 'missing') { del(CODE); status = 'off'; changed(); return false; }
  if (!s) { status = 'offline'; changed(); return false; }
  status = 'synced'; changed();
  if (s.at > localAt()) { apply(s); return true; }
  if (s.at < localAt()) void push();
  return false;
}

/** Join an existing code. The cloud copy replaces this device's progress. */
export async function join(raw: string): Promise<string | null> {
  const c = normCode(raw);
  if (!CODE_RE.test(c)) return 'Codes look like samba-robot-4821.';
  const s = await fetchSave(c, 8000);
  if (s === 'missing') return 'No save with that code.';
  if (!s) return 'Could not reach the save server. Try again.';
  put(CODE, c);
  if (s.at > 0) apply(s); else { put(SENT, '-1'); await push(); }
  status = 'synced'; changed();
  return null;
}

/** Make a new code and upload this device's progress to it. */
export async function create(): Promise<string | null> {
  try {
    const r = await fetch(API, { method: 'POST' });
    const j = await r.json() as { code?: string; error?: string };
    if (!j.code) return j.error ?? 'Could not make a code.';
    put(CODE, j.code); if (!localAt()) put(AT, String(Date.now())); put(SENT, '-1');
    await push(); return null;
  } catch { return 'Could not reach the save server. Try again.'; }
}

export function forget() { del(CODE); del(SENT); status = 'off'; changed(); }

/** Call once at page start, before the game reads its save. */
export async function initCloud(): Promise<void> {
  const q = new URLSearchParams(location.search).get('code');
  if (q) {
    const err = await join(q);
    const u = new URL(location.href); u.searchParams.delete('code'); history.replaceState(null, '', u);
    if (err) setTimeout(() => alert(err), 50);
  } else await pull();
  document.addEventListener('visibilitychange', async () => {
    if (!code()) return;
    if (document.visibilityState === 'hidden') void push(true);
    else if (await pull()) location.reload();
  });
  addEventListener('pagehide', () => { if (code()) void push(true); });
}

// ---- UI ----

const CSS = `
.cloud-chip{cursor:pointer;white-space:nowrap}
#cloudBox{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:999;padding:12px}
#cloudBox .card{background:var(--card,#222);color:var(--ink,#fff);border:2px solid var(--line,#555);border-radius:12px;padding:18px 20px;max-width:380px;width:100%;text-align:center;font:15px/1.4 system-ui,sans-serif}
#cloudBox .code{font:900 24px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.02em;margin:6px 0 10px;user-select:all;word-break:break-all}
#cloudBox .qr{background:#fff;display:inline-block;padding:8px;border-radius:6px;line-height:0}
#cloudBox input{width:100%;box-sizing:border-box;font:18px ui-monospace,Menlo,monospace;padding:8px;margin:6px 0;border-radius:6px;border:2px solid var(--line,#555);background:#111;color:#fff;text-align:center}
#cloudBox button{margin:4px}
#cloudBox .dim{color:var(--dim,#aaa);font-size:13px}
#cloudBox .err{color:#ff7a7a;min-height:1.2em}`;

function label(): string {
  const c = code();
  if (!c) return '☁ Play on another device';
  return { off: '☁', synced: '☁ Saved', saving: '☁ Saving…', offline: '☁ Offline' }[status] + ' · ' + c;
}

let styled = false;
export function openCloud(): void {
  if (!styled) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); styled = true; }
  document.getElementById('cloudBox')?.remove();
  const box = document.createElement('div'); box.id = 'cloudBox';
  const draw = (err = '') => {
    const c = code();
    if (c) {
      const link = `${location.origin}/?code=${c}`;
      const qr = qrcode(0, 'M'); qr.addData(link); qr.make();
      box.innerHTML = `<div class="card"><b>Your play code</b><div class="code">${c}</div>
        <div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: false })}</div>
        <p class="dim">On your phone or laptop, scan this, or open ${location.host} and type the code. Your game saves to it as you play.</p>
        <button class="on" data-a="copy">Copy link</button><button data-a="close">Done</button>
        <p class="dim" style="margin-top:12px">Keep the code to yourself: anyone with it can play your save. <a href="#" data-a="forget">Stop syncing this device</a></p></div>`;
    } else {
      box.innerHTML = `<div class="card"><b>Play on another device</b>
        <p class="dim">No account or password. Get a play code here, then type it in on the other device to carry on where you left off.</p>
        <button class="on" data-a="new">Get a play code</button>
        <p style="margin:14px 0 2px">Already have one?</p>
        <input id="cloudIn" placeholder="samba-robot-4821" autocapitalize="none" autocomplete="off" spellcheck="false">
        <div class="err">${err}</div>
        <button class="on" data-a="join">Load my game</button><button data-a="close">Cancel</button>
        <p class="dim">Loading a code replaces the progress on this device.</p></div>`;
    }
  };
  draw();
  box.onclick = async e => {
    const t = e.target as HTMLElement; const a = t.dataset.a;
    if (t === box || a === 'close') { box.remove(); return; }
    if (!a) return; e.preventDefault();
    if (a === 'copy') { await navigator.clipboard?.writeText(`${location.origin}/?code=${code()}`).catch(() => {}); t.textContent = 'Copied'; }
    if (a === 'forget') { forget(); draw(); }
    if (a === 'new') { t.textContent = 'Making…'; const err = await create(); draw(err ?? ''); }
    if (a === 'join') {
      const v = (box.querySelector('#cloudIn') as HTMLInputElement).value; t.textContent = 'Loading…';
      const err = await join(v); if (err) draw(err); else location.reload();
    }
  };
  document.body.append(box);
  (box.querySelector('#cloudIn') as HTMLInputElement | null)?.addEventListener('keydown', e => { if (e.key === 'Enter') (box.querySelector('[data-a=join]') as HTMLButtonElement).click(); });
}

/** A small status button that opens the code box. */
export function cloudChip(parent: HTMLElement): HTMLButtonElement {
  const b = document.createElement('button'); b.className = 'cloud-chip'; b.textContent = label();
  b.onclick = () => openCloud();
  listeners.push(() => { b.textContent = label(); });
  parent.append(b); return b;
}
