// Play codes: two words and four digits, easy to read out and type on a phone.
const A = ['samba', 'robot', 'glitter', 'kiss', 'crazy', 'pepper', 'chilli', 'disco', 'velvet', 'neon', 'cherry', 'rocket', 'tiger', 'sugar', 'thunder', 'lemon',
  'silver', 'golden', 'electric', 'midnight', 'candy', 'cosmic', 'jungle', 'plastic', 'bubble', 'turbo', 'hyper', 'lucky', 'wild', 'sonic', 'magic', 'super'];
const B = ['girls', 'band', 'chorus', 'encore', 'single', 'remix', 'tour', 'stage', 'record', 'anthem', 'demo', 'hook', 'verse', 'mixtape', 'jukebox', 'riot',
  'parade', 'carnival', 'fever', 'heart', 'star', 'dream', 'groove', 'echo', 'rhythm', 'spotlight', 'poster', 'sequin', 'tambourine', 'amp', 'drum', 'mic'];

export const CODE_RE = /^[a-z]+-[a-z]+-\d{4}$/;

export function normCode(s: string): string {
  return s.trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');
}

export function newCode(): string {
  const r = new Uint32Array(3); crypto.getRandomValues(r);
  return `${A[r[0] % A.length]}-${B[r[1] % B.length]}-${String(r[2] % 10000).padStart(4, '0')}`;
}
