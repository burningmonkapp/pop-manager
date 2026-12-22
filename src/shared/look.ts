// What a character looks like. Pure data, so the sim can store it and the view can draw it.
export type HairStyle = 'spikes' | 'curtains' | 'bob' | 'bun' | 'buzz' | 'long' | 'quiff' | 'afro' | 'pigtails' | 'cap';
export type Outfit = 'plain' | 'tracksuit' | 'sequins' | 'leather' | 'carnival' | 'hoodie' | 'denim';
export interface Look { skin: number; hair: number; style: HairStyle; top: number; bottom: number; shoes: number; extra: 'none' | 'chain' | 'headphones' | 'glasses' | 'earring'; outfit?: Outfit }

/** The band's wardrobe: their own clothes, or a look the label puts on all of them. */
export type Wardrobe = 'own' | 'matching' | 'glam' | 'street' | 'carnival' | 'metal';
export const WARDROBES: Record<Wardrobe, { name: string; blurb: string }> = {
  own: { name: 'Their own clothes', blurb: 'Whatever they turned up in. Honest. The public self eases off.' },
  matching: { name: 'Matching tracksuits', blurb: 'Same tracksuit, own colour. Safe, sporty, schools love it.' },
  glam: { name: 'Glitter and sequins', blurb: 'Gold and silver. Big on TV and in arenas. Nobody is like this at home.' },
  street: { name: 'Street', blurb: 'Hoodies, baggy jeans, big trainers. Radio and gigs like it.' },
  carnival: { name: 'Carnival', blurb: 'Samba feather headdresses, sequinned tops, carnival colours. Festivals go mad for it.' },
  metal: { name: 'Leather and studs', blurb: 'Black leather, boots. The wild ones love it; the shy ones hate it.' },
};
/** What someone looks like once the wardrobe is applied. `own` keeps their own clothes. */
export function dress(own: Look, w: Wardrobe, colour: number): Look {
  switch (w) {
    case 'own': return own;
    case 'matching': return { ...own, top: colour, bottom: colour, shoes: 0xffffff, outfit: 'tracksuit' };
    case 'glam': return { ...own, top: (colour & 1) ? 0xffd23f : 0xd8d8e8, bottom: 0x222222, shoes: 0xffd23f, outfit: 'sequins' };
    case 'street': return { ...own, top: own.top === 0xffffff ? 0x52d6ff : own.top, bottom: 0x3a5f8a, shoes: 0xffffff, outfit: 'hoodie' };
    case 'carnival': return { ...own, top: own.top === 0x222222 ? colour : own.top, bottom: 0xffd23f, shoes: 0xffd23f, outfit: 'carnival' };
    case 'metal': return { ...own, top: 0x222222, bottom: 0x111111, shoes: 0x111111, outfit: 'leather', extra: own.extra === 'none' ? 'chain' : own.extra };
  }
}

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

// ---- Words for the art department, so painted pictures match the pixel people ----
const NAMED: [number, string][] = [
  [0x111111, 'black'], [0x222222, 'black'], [0x333333, 'charcoal grey'], [0x2b1b0e, 'very dark brown'], [0x4a2c17, 'dark brown'], [0x8b5a2b, 'chestnut brown'],
  [0xd8b45a, 'golden blonde'], [0xf2e2a0, 'pale blonde'], [0xb33a1c, 'copper red'], [0xff5fa2, 'hot pink'], [0xff8fc8, 'bubblegum pink'], [0x52d6ff, 'electric blue'],
  [0xffd23f, 'sunflower yellow'], [0x5bff9b, 'mint green'], [0x9b5de5, 'purple'], [0xff9f1c, 'orange'], [0xffffff, 'white'], [0xf1faee, 'off-white'],
  [0xe63946, 'red'], [0xd62828, 'red'], [0x2a9d8f, 'teal'], [0x1d3557, 'navy'], [0x6b4f3a, 'brown'], [0x4a4e69, 'slate grey'], [0x2b2d42, 'dark navy'],
];
export function colourName(c: number): string {
  const rgb = (n: number) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const [r, g, b] = rgb(c); let best = NAMED[0], d0 = Infinity;
  for (const e of NAMED) { const [r2, g2, b2] = rgb(e[0]); const d = (r - r2) ** 2 * 2 + (g - g2) ** 2 * 4 + (b - b2) ** 2 * 3; if (d < d0) { d0 = d; best = e; } }
  return best[1];
}
const SKIN_WORD = (c: number) => { const l = ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11; return l > 205 ? 'fair' : l > 175 ? 'light' : l > 140 ? 'olive' : l > 105 ? 'light brown' : l > 75 ? 'brown' : 'dark brown'; };
const HAIR_WORD: Record<HairStyle, (c: string) => string> = { spikes: c => `short spiky ${c} hair`, curtains: c => `curtained ${c} hair`, bob: c => `a ${c} bob`, bun: c => `${c} hair tied up in a bun`, buzz: c => `a ${c} buzz cut`, long: c => `long straight ${c} hair`, quiff: c => `a ${c} quiff`, afro: c => `a big rounded ${c} afro`, pigtails: c => `${c} hair in two pigtails`, cap: c => `${c} hair` };
const an = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const EXTRA_WORD = { none: '', chain: 'a silver chain necklace', headphones: 'big headphones round the neck', glasses: 'glasses', earring: 'hoop earrings' } as const;

/** A plain description of a (dressed) look, e.g. "fair skin, short spiky hot pink hair, a black top and charcoal grey trousers, a silver chain necklace". */
export function lookText(l: Look): string {
  const top = colourName(l.top), bot = colourName(l.bottom);
  const clothes: Record<Outfit, string> = {
    plain: `${an(top)} top and ${bot} trousers`, tracksuit: `a matching ${top} tracksuit with white side stripes`, sequins: `a sparkly ${top} sequinned top and ${bot} trousers`,
    leather: `a black studded leather jacket over a ${top} top`, carnival: `a samba carnival feather headdress and a sequinned ${top} top`,
    hoodie: `${an(top)} hoodie and ${bot} trousers`, denim: `a blue denim jacket over a ${top} top`,
  };
  const hair = l.style === 'cap' ? `${an(colourName(l.top))} baseball cap over ${colourName(l.hair)} hair` : HAIR_WORD[l.style](colourName(l.hair));
  return [`${SKIN_WORD(l.skin)} skin`, hair, clothes[l.outfit ?? 'plain'], EXTRA_WORD[l.extra]].filter(Boolean).join(', ');
}

const FEMALE = new Set('Jade Kerry Mel Holly Tash Leanne Sasha Nia Becca Shona Priya Zara Kirsty Rosie Alex Fran Sophie Stephanie'.split(' '));
const MALE = new Set('Kai Leon Ryan Tyler Dom Theo Marcus Liam Callum Amir Ollie Danny Femi Aled Kieran'.split(' '));
/** "a young woman" / "a young man" from the first name, or "a young person" if the name could be either. */
export function personWord(firstName: string, age: number): string {
  const teen = age < 20;
  return FEMALE.has(firstName) ? (teen ? 'a teenage girl' : 'a young woman') : MALE.has(firstName) ? (teen ? 'a teenage boy' : 'a young man') : (teen ? 'a teenager' : 'a young adult');
}
