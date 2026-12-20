// Paprika: the band you start with. Names, songs and lines from Davo; looks and personalities are a first pass.
import type { Look } from './look';
import type { SongStyle } from './song';

export const BAND = 'Paprika';
export const BAND_COLOUR = 0xe63946;
export interface PaprikaMember { name: string; trait: 'sweet' | 'wild' | 'shy' | 'brainy' | 'athletic'; role: 'cute' | 'bad' | 'quiet' | 'clever' | 'sporty'; colour: number; look: Look }
export const MEMBERS: PaprikaMember[] = [
  { name: 'Alex Hayward Pereira', trait: 'athletic', role: 'sporty', colour: 0xe63946, look: { skin: 0x8d5524, hair: 0x111111, style: 'afro', top: 0xe63946, bottom: 0xf1faee, shoes: 0xffffff, extra: 'earring' } },
  { name: 'Fran Weaver', trait: 'wild', role: 'bad', colour: 0x222222, look: { skin: 0xf0c8a0, hair: 0xff5fa2, style: 'spikes', top: 0x222222, bottom: 0x333333, shoes: 0x111111, extra: 'chain' } },
  { name: 'Sophie Cod', trait: 'shy', role: 'cute', colour: 0xff8fc8, look: { skin: 0xffdfc4, hair: 0xf2e2a0, style: 'pigtails', top: 0xff8fc8, bottom: 0xf1faee, shoes: 0xd62828, extra: 'none' } },
  { name: 'Stephanie Callaghan', trait: 'sweet', role: 'clever', colour: 0x2a9d8f, look: { skin: 0xffdfc4, hair: 0xb33a1c, style: 'long', top: 0x2a9d8f, bottom: 0x1d3557, shoes: 0xffffff, extra: 'headphones' } },
  { name: 'Holly Orgee', trait: 'brainy', role: 'quiet', colour: 0xff9f1c, look: { skin: 0xe0ac69, hair: 0x2b1b0e, style: 'bob', top: 0xff9f1c, bottom: 0x2b2d42, shoes: 0x111111, extra: 'glasses' } },
];
export const SONGS: { title: string; style: SongStyle }[] = [
  { title: 'Kiss Maybe', style: { genre: 'Samba-pop', mood: 'cheeky', era: 'late 90s', voice: 'girl band', bpm: 124, subject: 'a flirty chase across town, half wanting to be caught',
    lyrics: 'Kiss maybe, you drive me crazy, baby\nDon\'t go that way, like yesterday' } },
  { title: 'We Are the Robot Girls from Hell', style: { genre: 'Pop-metal', mood: 'defiant', era: 'early 90s', voice: 'girl band', bpm: 140, subject: 'five robot girls built by a record label who turn on their makers',
    lyrics: 'We are the robot girls from hell\nReady to rip your life in two' } },
  { title: 'Begging You to Leave', style: { genre: 'Rap-pop', mood: 'desperate', era: 'early 90s', voice: 'girl band', bpm: 92, subject: 'being trapped in a deal you cannot get out of',
    lyrics: 'Begging you to leave\nI\'m begging you to let me leave\nYou won\'t let me' } },
];
