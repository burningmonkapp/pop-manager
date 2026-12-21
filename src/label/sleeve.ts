// Album sleeves, generated: the band as pixel figures, a title, a palette from the genre, and any brand the deal put on it.
import { drawPerson } from '../shared/sprites';
import { looksNow, type Album, type Label } from './sim';

const PALETTES: Record<string, [string, string, string]> = {
  'Bubblegum': ['#ff9ad5', '#ffe066', '#ffffff'], 'Ballad': ['#1d3557', '#a8dadc', '#f1faee'], 'Dance-pop': ['#7b2ff7', '#f107a3', '#ffffff'],
  'R&B-lite': ['#3d2c2e', '#d4a373', '#fefae0'], 'Pop-punk': ['#111111', '#ff3c38', '#ffffff'], 'Eurodance': ['#00b4d8', '#90e0ef', '#03045e'],
};
const FONTS = ['Impact, "Arial Black", sans-serif', 'Georgia, "Times New Roman", serif', '"Courier New", monospace', '"Trebuchet MS", sans-serif', '"Arial Black", Arial, sans-serif'];

export function drawSleeve(g: Label, al: Album, size = 600): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d')!;
  let s = al.seed >>> 0; const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const genres = al.songIds.map(id => g.songs[id]?.genre).filter(Boolean); const genre = genres.sort((a, b) => genres.filter(q => q === b).length - genres.filter(q => q === a).length)[0] ?? 'Bubblegum';
  const [bg, accent, ink] = PALETTES[genre] ?? PALETTES.Bubblegum, layout = Math.floor(r() * 3), font = FONTS[Math.floor(r() * FONTS.length)];
  const grad = x.createLinearGradient(0, 0, size * (layout === 1 ? 1 : 0.2), size); grad.addColorStop(0, bg); grad.addColorStop(1, accent); x.fillStyle = grad; x.fillRect(0, 0, size, size);
  if (layout === 0) { x.globalAlpha = 0.18; x.fillStyle = ink; for (let i = 0; i < 14; i++) x.fillRect(0, i * size / 14, size, size / 40); x.globalAlpha = 1; }
  if (layout === 2) { x.globalAlpha = 0.2; x.fillStyle = ink; x.beginPath(); x.arc(size * 0.7, size * 0.35, size * 0.3, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; }
  // the band, pixel figures, lead in front and bigger
  const a = g.acts[al.actId]; const ms = a ? a.memberIds.map(id => g.members[id]).filter(Boolean) : [];
  x.imageSmoothingEnabled = false;
  const lead = a?.leadId; const order = [...ms].sort((p, q) => (p.id === lead ? 1 : 0) - (q.id === lead ? 1 : 0));
  order.forEach((m, i) => {
    const n = order.length, slot = size * 0.9 / Math.max(1, n), base = Math.min(slot / 14 * 0.92, size * 0.02), isLead = m.id === lead, sc = base * (isLead ? 1.15 : 1), w = 14 * sc, h = 22 * sc;
    const cx = size / 2 + (i - (n - 1) / 2) * slot;
    const spr = drawPerson(looksNow(g, m), isLead ? 'stand' : r() < 0.3 ? 'cheer' : 'stand', 'ok');
    x.drawImage(spr, cx - w / 2, size * 0.93 - h + (isLead ? 10 : 0), w, h);
  });
  if (!order.length) { x.fillStyle = ink; x.globalAlpha = 0.3; x.fillRect(size * 0.3, size * 0.45, size * 0.4, size * 0.45); x.globalAlpha = 1; }
  // title and act
  x.fillStyle = ink; x.strokeStyle = bg; x.lineWidth = 6; x.textAlign = 'center';
  const fit = (text: string, max: number, px: number) => { let f = px; do { x.font = `${f}px ${font}`; f -= 2; } while (x.measureText(text).width > max && f > 14); };
  fit(al.actName.toUpperCase(), size * 0.86, 64); x.strokeText(al.actName.toUpperCase(), size / 2, size * 0.14); x.fillText(al.actName.toUpperCase(), size / 2, size * 0.14);
  fit(al.title, size * 0.8, 40); x.strokeText(al.title, size / 2, size * 0.22); x.fillText(al.title, size / 2, size * 0.22);
  // the sticker: tells you about the single
  const single = al.songIds.map(id => g.songs[id]).find(sg => g.releases.some(rl => rl.songId === sg.id));
  if (single) { x.save(); x.translate(size * 0.84, size * 0.4); x.scale(size / 600, size / 600); x.rotate(-0.25); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(0, 0, 62, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1b1430'; x.font = 'bold 13px Arial, sans-serif'; x.fillText('INCLUDES THE', 0, -14); x.fillText('HIT SINGLE', 0, 2); x.font = 'bold 12px Arial, sans-serif'; x.fillText(`"${single.title.slice(0, 16)}"`, 0, 20); x.restore(); }
  // brand obligations
  if (al.sleeveBrands.length) { x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(0, size - 34, size, 34); x.fillStyle = '#1b1430'; x.font = 'bold 15px Arial, sans-serif'; x.fillText(`IN ASSOCIATION WITH ${al.sleeveBrands.join(' · ').toUpperCase()}`, size / 2, size - 12); }
  return c;
}
