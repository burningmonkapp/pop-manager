// What a character looks like. Pure data, so the sim can store it and the view can draw it.
export type HairStyle = 'spikes' | 'curtains' | 'bob' | 'bun' | 'buzz' | 'long' | 'quiff' | 'afro' | 'pigtails' | 'cap';
export interface Look { skin: number; hair: number; style: HairStyle; top: number; bottom: number; shoes: number; extra: 'none' | 'chain' | 'headphones' | 'glasses' | 'earring' }

export const SKINS = [0xffdfc4, 0xf0c8a0, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3a1e];
export const HAIRS = [0x2b1b0e, 0x4a2c17, 0x8b5a2b, 0xd8b45a, 0xf2e2a0, 0xb33a1c, 0x111111, 0xff5fa2, 0x52d6ff];
export const STYLES: HairStyle[] = ['spikes', 'curtains', 'bob', 'bun', 'buzz', 'long', 'quiff', 'afro', 'pigtails', 'cap'];
export const TOPS = [0xff5fa2, 0x52d6ff, 0xffd23f, 0x5bff9b, 0x9b5de5, 0xff9f1c, 0xffffff, 0x222222, 0xe63946, 0x2a9d8f];
export const BOTTOMS = [0x1d3557, 0x333333, 0xf1faee, 0x6b4f3a, 0x4a4e69, 0x2b2d42];
export const EXTRAS: Look['extra'][] = ['none', 'none', 'none', 'chain', 'headphones', 'glasses', 'earring'];

export function randomLook(r: () => number): Look {
  const p = <T>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  return { skin: p(SKINS), hair: p(HAIRS.slice(0, 7)), style: p(STYLES), top: p(TOPS), bottom: p(BOTTOMS), shoes: p([0xffffff, 0x111111, 0xd62828]), extra: p(EXTRAS) };
}
