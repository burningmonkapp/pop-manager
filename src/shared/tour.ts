// A short first-time walkthrough. Each step points at part of the screen; the card sits at the bottom so it
// never covers the thing it is talking about. Shown once per level, replayable from the ? button.
export interface Step { sel?: string; title: string; text: string; before?: () => void }

const CSS = `
#tour{position:fixed;left:12px;bottom:12px;z-index:1000;width:min(400px,calc(100vw - 24px));background:#1b1035;color:#fff;border:3px solid #ffe680;border-radius:12px;padding:14px 16px 12px;box-shadow:0 6px 0 #000a;font:15px/1.45 system-ui,sans-serif}
#tour h3{margin:0 0 6px;color:#ffe680;font-size:17px}
#tour p{margin:0 0 10px}
#tour .row{display:flex;gap:6px;align-items:center}
#tour button.on{background:#ff5fa2 !important;color:#fff !important;border-color:#000}
#tour .row .n{margin-left:auto;opacity:.6;font-size:12px}
.tour-hi{outline:4px solid #ffe680 !important;outline-offset:2px;border-radius:6px;position:relative;z-index:900;animation:tourpulse 1.1s ease-in-out infinite}
@keyframes tourpulse{50%{outline-color:#ff5fa2}}
@media (max-width:820px){#tour{left:8px;right:8px;width:auto;bottom:8px;font-size:14px}}`;

let styled = false;
export function seenTour(key: string) { try { return localStorage.getItem('ff-tour-' + key) === 'done'; } catch { return true; } }

export function runTour(key: string, steps: Step[], onEnd?: () => void) {
  if (!styled) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); styled = true; }
  document.getElementById('tour')?.remove();
  const box = document.createElement('div'); box.id = 'tour'; document.body.append(box);
  let i = 0, hi: Element | null = null;
  const end = () => { hi?.classList.remove('tour-hi'); box.remove(); try { localStorage.setItem('ff-tour-' + key, 'done'); } catch { /* fine */ } onEnd?.(); };
  const show = () => {
    const st = steps[i]; st.before?.();
    hi?.classList.remove('tour-hi'); hi = st.sel ? document.querySelector(st.sel) : null;
    if (hi) { hi.classList.add('tour-hi'); hi.scrollIntoView({ block: innerWidth <= 820 ? 'center' : 'nearest', behavior: 'smooth' }); }
    box.innerHTML = `<h3>${st.title}</h3><p>${st.text}</p><div class="row">${i > 0 ? '<button data-t="back">Back</button>' : ''}<button class="on" data-t="next">${i === steps.length - 1 ? 'Start playing' : 'Next'}</button><button data-t="skip">Skip tour</button><span class="n">${i + 1} / ${steps.length}</span></div>`;
  };
  box.onclick = e => { const t = (e.target as HTMLElement).dataset.t; if (t === 'next') { if (++i >= steps.length) end(); else show(); } if (t === 'back') { i--; show(); } if (t === 'skip') end(); };
  show();
}

/** A small "?" button that replays the tour. */
export function tourButton(parent: Element, go: () => void) {
  const b = document.createElement('button'); b.id = 'tourBtn'; b.textContent = '? How to play'; b.title = 'Replay the walkthrough'; b.onclick = go; parent.append(b); return b;
}
