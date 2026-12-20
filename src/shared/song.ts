// Shared by the game and the Netlify functions: the songwriting desk -> a Lyria prompt.
// The title stays in the game. No real artists or other people's songs are sent: only the band's own lines.
// Google's filters also block requests for specific artist voices or copyrighted lyrics.
export const GENRES: Record<string, string> = {
  'Bubblegum': 'bright bubblegum pop with glossy synths, handclaps and a sing-along hook',
  'Ballad': 'a big piano power ballad with a string pad and a final-chorus key change',
  'Dance-pop': 'four-to-the-floor dance-pop with a bouncy bassline and stacked vocal harmonies',
  'R&B-lite': 'smooth swung R&B-pop with a laid-back beat and silky harmonies',
  'Pop-punk': 'upbeat pop-punk with chugging guitars, live drums and a shout-along chorus',
  'Eurodance': 'Eurodance with rave stabs, a pounding kick and a soaring anthemic chorus',
  'Girl-group': 'late-1990s girl-group pop with five contrasting voices trading lines, sassy spoken asides and a big chanted chorus',
  'Samba-pop': 'Brazilian samba-pop with a batucada drum section, surdo, cuica, a carnival whistle and a bright sing-along chorus',
  'Rap-pop': 'early-1990s hip-hop pop with a breakbeat, vinyl scratches, rapped verses and a sung chorus',
  'Pop-metal': 'early-1990s metal and pop crossover with crunchy detuned guitars, double kick drums, rapped verses and a shouted gang chorus',
};
export const MOODS = ['euphoric', 'heartbroken', 'cheeky', 'defiant', 'dreamy', 'desperate'] as const;
export const ERAS: Record<string, string> = { 'early 90s': 'early-1990s', 'late 90s': 'late-1990s', 'early 2000s': 'early-2000s' };
export const VOICES: Record<string, string> = {
  'boy band': 'a boy band: a bright male lead with group harmonies on the chorus',
  'girl band': 'a girl group: a powerful female lead with tight group harmonies',
  'mixed group': 'a mixed pop group trading male and female lead lines',
};
export interface SongStyle { genre: string; mood: string; era: string; voice: string; bpm: number; subject: string; lyrics?: string }

export const BANNED = /\b(style of|sounds? like|in the vein|cover of|remix of|feat\.?|featuring|spice girls|take that|westlife|boyzone|s club|steps|atomic kitten|girls aloud|sugababes|5ive|one direction|little mix|nsync|backstreet|britney|madonna|beyonce|taylor swift|kylie|robbie williams|abba|beatles|bts|blackpink)\b/i;
export function validateStyle(st: Partial<SongStyle>): string | null {
  if (!st.genre || !(st.genre in GENRES)) return 'Pick a genre.';
  if (!st.mood || !(MOODS as readonly string[]).includes(st.mood)) return 'Pick a mood.';
  if (!st.era || !(st.era in ERAS)) return 'Pick an era.';
  if (!st.voice || !(st.voice in VOICES)) return 'Pick a voice.';
  const bpm = Number(st.bpm); if (!Number.isFinite(bpm) || bpm < 60 || bpm > 180) return 'Tempo must be 60 to 180 BPM.';
  const s = (st.subject ?? '').trim();
  if (s.length < 3 || s.length > 140) return "Say what it's about in 3 to 140 characters.";
  if (/[<>{}\[\]\\]/.test(s)) return 'Plain words only, please.';
  if (BANNED.test(s)) return 'No real artists or songs: describe the subject in your own words.';
  const l = (st.lyrics ?? '').trim();
  if (l.length > 400) return 'Keep your lines under 400 characters: the studio writes the rest.';
  if (/[<>{}\\]/.test(l)) return 'Plain words only in the lyrics.';
  if (l && BANNED.test(l)) return 'Your own words only in the lyrics.';
  return null;
}
export function buildPrompt(st: SongStyle): string {
  return `Create an original ${ERAS[st.era]} UK manufactured-pop song, about 90 seconds long: ${GENRES[st.genre]}. ` +
    `Mood: ${st.mood}. Write original lyrics about ${st.subject.trim().replace(/\s+/g, ' ')}. Sung by ${VOICES[st.voice]}. ` +
    `${Math.round(st.bpm)} BPM, [Verse] [Chorus] [Verse] [Chorus] structure, radio-ready hook, polished commercial production.` +
    (st.lyrics?.trim() ? ` The chorus must use these exact lines, written by the band; write the rest of the lyrics around them:\n${st.lyrics.trim().replace(/[<>{}\\]/g, '')}` : '');
}
export async function jobId(prompt: string, model: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${model}|${prompt}`));
  return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
