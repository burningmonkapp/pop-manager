// Content tables for the label game. Ported from slice 0.4.1, plus homes and Sims-style detail.

export type Attr = 'vocals' | 'dance' | 'looks' | 'charisma' | 'stamina' | 'media';
export type Need = 'sleep' | 'food' | 'fun' | 'privacy' | 'family' | 'recognition' | 'control';
export type Role = 'cute' | 'bad' | 'sporty' | 'quiet' | 'clever';
export type Trait = 'sweet' | 'wild' | 'athletic' | 'shy' | 'brainy';
export type Activity = 'free' | 'rehearse' | 'record' | 'press' | 'gig' | 'rest';
export type RoomType = 'vocal' | 'dance' | 'styling' | 'pr' | 'canteen';
export type HouseItem = 'beds' | 'kitchen' | 'console' | 'landline' | 'lock';
export type ContractKind = 'fair' | 'standard' | 'predatory';

export const ATTRS: Attr[] = ['vocals', 'dance', 'looks', 'charisma', 'stamina', 'media'];
export const NEEDS: Need[] = ['sleep', 'food', 'fun', 'privacy', 'family', 'recognition', 'control'];
export const ROLES_LIST: Role[] = ['cute', 'bad', 'sporty', 'quiet', 'clever'];
export const TRAITS_LIST: Trait[] = ['sweet', 'wild', 'athletic', 'shy', 'brainy'];
export const ACTIVITIES: Activity[] = ['free', 'rehearse', 'record', 'press', 'gig', 'rest'];

export const NEED_NAME: Record<Need, string> = { sleep: 'Sleep', food: 'Food', fun: 'Fun', privacy: 'Privacy', family: 'Family', recognition: 'Recognition', control: 'Control' };
export const ATTR_NAME: Record<Attr, string> = { vocals: 'Vocals', dance: 'Dance', looks: 'Looks', charisma: 'Charisma', stamina: 'Stamina', media: 'Media' };

export const ROOMS: Record<RoomType, { name: string; cost: number; w: number; h: number; colour: number; upkeep: number; blurb: string }> = {
  vocal:   { name: 'Vocal booth',  cost: 18000, w: 3, h: 3, colour: 0xe8a33d, upkeep: 400, blurb: 'Recording goes 2.5x faster. Vocals improve faster.' },
  dance:   { name: 'Dance studio', cost: 22000, w: 4, h: 3, colour: 0xd9506a, upkeep: 450, blurb: 'Rehearsal improves dance twice as fast.' },
  styling: { name: 'Styling',      cost: 15000, w: 3, h: 2, colour: 0x9b5de5, upkeep: 600, blurb: 'Looks creep up every week. Cures Frosted Tips.' },
  pr:      { name: 'PR office',    cost: 16000, w: 3, h: 2, colour: 0x4cb782, upkeep: 700, blurb: 'Press slots count 1.5x. Buried stories stay buried.' },
  canteen: { name: 'Canteen',      cost: 9000,  w: 3, h: 2, colour: 0xc7b13a, upkeep: 350, blurb: 'Lunch at work. Hunger drops slower on work days.' },
};
export const ACTIVITY_ROOM: Record<Activity, RoomType | null> = { rehearse: 'dance', record: 'vocal', press: 'pr', gig: null, rest: null, free: null };
export const ACTIVITY_NAME: Record<Activity, string> = { free: 'Free', rehearse: 'Rehearse', record: 'Record', press: 'Press', gig: 'Gig', rest: 'Rest' };
export const ACTIVITY_HINT: Record<Activity, string> = {
  free: 'Free time at home. They do what they want.',
  rehearse: 'Dance and stamina up. Tiring.',
  record: 'Works on the song in the booth. Vocals up.',
  press: 'Fame and media up. Privacy down. The bad one sells more papers.',
  gig: 'Pub gigs: money and fans. Tiring, no privacy.',
  rest: 'Kept at home to recover. Nothing earned.',
};

export const HOUSE_ITEMS: Record<HouseItem, { name: string; cost: number; blurb: string }> = {
  beds:     { name: 'Proper beds',    cost: 2000, blurb: 'Sleep recovers faster than on the mattresses.' },
  kitchen:  { name: 'Kitchen refit',  cost: 2500, blurb: 'Meals fill them up properly.' },
  console:  { name: 'Games console',  cost: 1200, blurb: 'Fun recovers fast. Arguments over the second controller.' },
  landline: { name: 'Landline',       cost: 300,  blurb: 'Calling home is quick and cheap. Family need recovers faster.' },
  lock:     { name: 'Bathroom lock',  cost: 150,  blurb: 'Somewhere nobody can see them. Privacy recovers.' },
};

export const ROLES: Record<Role, { name: string; fits: Trait }> = {
  cute: { name: 'The cute one', fits: 'sweet' }, bad: { name: 'The bad one', fits: 'wild' }, sporty: { name: 'The sporty one', fits: 'athletic' },
  quiet: { name: 'The quiet one', fits: 'shy' }, clever: { name: 'The clever one', fits: 'brainy' },
};
export const TRAITS: Record<Trait, string> = {
  sweet: 'Sweet-natured, wants to be liked', wild: 'Restless, hates rules', athletic: 'Competitive, physical',
  shy: 'Private, anxious under attention', brainy: 'Sharp, questions everything',
};
export const DISSONANCE: Record<Trait, Record<Role, number>> = {
  sweet: { cute: 0, bad: 3, sporty: 1, quiet: 1, clever: 1 },
  wild: { cute: 2, bad: 0, sporty: 1, quiet: 3, clever: 2 },
  athletic: { cute: 1, bad: 1, sporty: 0, quiet: 2, clever: 2 },
  shy: { cute: 1, bad: 4, sporty: 2, quiet: 0, clever: 1 },
  brainy: { cute: 2, bad: 1, sporty: 2, quiet: 1, clever: 0 },
};
export const ROLE_TABLOID: Record<Role, number> = { cute: 1, bad: 1.4, sporty: 1, quiet: 0.7, clever: 0.8 };

export const FIRST_NAMES = 'Kai Leon Jamie Ryan Tyler Dom Theo Marcus Liam Callum Jade Kerry Mel Holly Tash Leanne Sasha Nia Becca Shona Amir Ollie Priya Zara Danny Kirsty Femi Rosie Aled Kieran'.split(' ');
export const LAST_NAMES = 'Hart Doyle Okafor Price Walsh Bennett Khan Murray Shaw Fletcher Byrne Hughes Ahmed Lowe Rees Patel Quinn Dunne Marsh Clarke'.split(' ');
export const HOMETOWNS = ['Stockport', 'Merthyr Tydfil', 'Basildon', 'Dundee', 'Wolverhampton', 'Hull', 'Croydon', 'Lisburn', 'Swindon', 'Grimsby', 'Paisley', 'Luton', 'Blackpool', 'Bootle', 'Margate', 'Wrexham'];
export const LIKES = ['football', 'horror films', 'baking', 'skateboarding', 'their nan', 'Formula 1', 'astrology', 'fishing', 'anime', 'charity shops', 'chess', 'gardening', 'karaoke', 'Warhammer', 'poetry', 'boxing'];
export const BACKSTORY = [
  'Was spotted singing in a shopping centre.', 'Came second on a talent show nobody remembers.', 'Left college to do this. Mum is not happy.',
  'Their brother was meant to audition. He was ill.', 'Did panto every Christmas since age six.', 'Was a backing dancer on a cruise ship.',
  'Answered an advert in the back of a magazine.', 'Busked outside a train station for two years.', 'Has a sister in another band. They do not speak.',
];
export const TITLE_A = 'Heart Summer Forever Baby Tonight Crazy Golden Electric Sugar Midnight Paper Neon Rocket Candy Stereo'.split(' ');
export const TITLE_B = 'Love Girl Boy Dream Fire Rush Kiss Party Promise Signal Rain Lights Heartbeat Machine Holiday'.split(' ');
export const ALBUM_TITLES = ['Bigger Than Us', 'Out of Reach', 'Say It Twice', 'The Good Years', 'Everything, Now', 'Still Here', 'Picture This', 'Overnight', 'Four Walls', 'Mirror, Mirror'];
export const GENRES = ['Bubblegum', 'Ballad', 'Dance-pop', 'R&B-lite', 'Pop-punk', 'Eurodance'];
export const WRITERS = ['The Stockholm Room', 'Two Brothers from Croydon', 'A Tired Topliner', 'The Hit Factory', 'An Ex-Member'];
export const ACT_NAMES = ['Westbound', 'Gloss', '4Ever', 'Lightyear', 'Satin Rush', 'Boulevard', 'Kiss Kiss', 'Northern Lights'];
export const RIVALS = [
  { manager: 'Gideon Vale', style: 'Old-school Svengali', act: 'Velvet Hour' },
  { manager: 'Petra Lomax', style: 'Conglomerate executive', act: 'Hyperbloom' },
  { manager: 'Jonno', style: 'Social-first upstart', act: 'NOWNOW' },
];
export const ACT_COLOURS = [0xff5fa2, 0x52d6ff, 0xffd23f, 0x5bff9b];

// Sims-style wants: a short-term aspiration that pays off when met.
export type WantKey = 'lead' | 'nightout' | 'callhome' | 'haircut' | 'fans' | 'liein' | 'praise' | 'gig' | 'hangout';
export const WANTS: Record<WantKey, string> = {
  lead: 'Wants to sing lead at the next show', nightout: 'Wants a night out', callhome: 'Wants to call home',
  haircut: 'Wants a new look', fans: 'Wants to meet some fans', liein: 'Wants a lie-in',
  praise: 'Wants you to say well done', gig: 'Wants to play a gig', hangout: 'Wants to hang out with a friend',
};

export interface Demand { label: string; value: number; auth: number; ctrl: number; objects?: Trait; sleeve?: boolean }
export const BRANDS: { brand: string; tier: 'edgy' | 'wholesome' | 'reputation'; fee: [number, number]; demands: Demand[] }[] = [
  { brand: 'Fizzwave Energy', tier: 'edgy', fee: [12000, 30000], demands: [
    { label: 'Drink it on stage at every gig', value: 0.35, auth: 4, ctrl: 3 }, { label: 'Logo on the tour backdrop', value: 0.25, auth: 2, ctrl: 1 },
    { label: 'Two sponsored posts a week each', value: 0.4, auth: 3, ctrl: 5, objects: 'shy' }] },
  { brand: 'Sunny Spreads', tier: 'wholesome', fee: [8000, 20000], demands: [
    { label: 'Breakfast TV advert', value: 0.5, auth: 2, ctrl: 2 }, { label: 'No scandals for 12 weeks (morality clause)', value: 0.3, auth: 1, ctrl: 6, objects: 'wild' },
    { label: 'Jingle sung by the band', value: 0.2, auth: 3, ctrl: 2 }] },
  { brand: 'QuikFash', tier: 'edgy', fee: [15000, 35000], demands: [
    { label: 'Wear the drop at every public appearance', value: 0.4, auth: 4, ctrl: 6 }, { label: 'Weekly haul videos', value: 0.35, auth: 4, ctrl: 4, objects: 'brainy' },
    { label: 'Rename the next single after the collection', value: 0.25, auth: 6, ctrl: 4 }] },
  { brand: 'CoinPop Exchange', tier: 'reputation', fee: [40000, 70000], demands: [
    { label: 'Pays extra to be shown favourably in this game', value: 0.4, auth: 8, ctrl: 2 }, { label: "Say 'it's the future' in every interview", value: 0.3, auth: 6, ctrl: 6, objects: 'brainy' },
    { label: 'Fans get a token with the album', value: 0.3, auth: 6, ctrl: 4, sleeve: true }] },
  { brand: 'Bramble Bank', tier: 'wholesome', fee: [10000, 22000], demands: [
    { label: 'Student account campaign', value: 0.5, auth: 2, ctrl: 2 }, { label: 'Branch opening appearances', value: 0.3, auth: 1, ctrl: 3, objects: 'shy' },
    { label: 'Logo on the album sleeve', value: 0.2, auth: 3, ctrl: 1, sleeve: true }] },
  { brand: 'VapeCloud', tier: 'edgy', fee: [20000, 45000], demands: [
    { label: 'Lyric placement in the next single', value: 0.45, auth: 8, ctrl: 6, objects: 'brainy' }, { label: 'Vape on camera backstage', value: 0.35, auth: 5, ctrl: 5, objects: 'athletic' },
    { label: 'Festival tent naming', value: 0.2, auth: 2, ctrl: 1 }] },
];

export type VenueKey = 'tv' | 'radio' | 'school' | 'festival' | 'arena' | 'xmas';
export interface Venue { name: string; blurb: string; diff: number; day: number; hour: number; minFame: number; fee: number; fame: number; fans: number; demand: Partial<Record<Attr, number>>; beats: string[]; weeks?: [number, number]; inviteOnly?: boolean }
export const VENUES: Record<VenueKey, Venue> = {
  tv: { name: 'Saturday morning TV', blurb: 'Kids, gunge, a live studio audience. Charisma and dance sell it.', diff: 12, day: 5, hour: 10, minFame: 0, fee: 2500, fame: 4, fans: 3000,
    demand: { charisma: 1.3, dance: 1, looks: 1, media: 1, vocals: 0.4 }, beats: ['Walk-on to the presenters', 'First chorus, miming to track', 'The dance break', 'Sofa interview'] },
  radio: { name: 'Radio session', blurb: 'Live vocals in a tiny booth. Nowhere to hide a weak singer.', diff: 12, day: 2, hour: 11, minFame: 0, fee: 800, fame: 2, fans: 800,
    demand: { vocals: 1.7, charisma: 0.6, media: 1 }, beats: ['On-air chat', 'Stripped-back first verse', 'Harmonies', 'Phone-in questions'] },
  school: { name: 'School gym tour', blurb: 'Wall bars, squeaky floor, 400 screaming kids. Stamina matters.', diff: 10.5, day: 3, hour: 14, minFame: 0, fee: 1200, fame: 1.5, fans: 2500,
    demand: { dance: 1, charisma: 1.2, stamina: 0.9, vocals: 0.5 }, beats: ['Assembly walk-on', 'Opening number', 'Dance-along with the kids', 'Q&A with a teacher'] },
  festival: { name: 'Festival field', blurb: 'Mud, sunburn, a crowd that came for someone else. Summer only.', diff: 14, day: 5, hour: 16, minFame: 25, fee: 15000, fame: 5, fans: 8000,
    demand: { stamina: 1.4, charisma: 1.2, vocals: 0.9, dance: 0.8 }, weeks: [24, 36], beats: ['Walk-on in the rain', 'The hit, early', 'Crowd split: half leaving', 'Cover version'] },
  arena: { name: 'Arena show', blurb: 'Pyro, a B-stage, 12,000 fans. Everything has to be right.', diff: 15.5, day: 4, hour: 20, minFame: 45, fee: 45000, fame: 6, fans: 12000,
    demand: { vocals: 1, dance: 1, charisma: 1, stamina: 1.3, looks: 0.8 }, beats: ['Rising platform entrance', 'Opening medley', 'B-stage acoustic', 'Costume change'] },
  xmas: { name: 'Christmas special', blurb: 'Fake snow, a choir, the whole country watching before the number one is announced.', diff: 15, day: 5, hour: 19, minFame: 0, fee: 5000, fame: 8, fans: 10000,
    demand: { vocals: 1.2, charisma: 1.2, looks: 1, media: 0.8 }, inviteOnly: true, beats: ['Choir intro', 'First chorus in the snow', 'Presenter banter', 'The tree lights up'] },
};
export const FINAL_BEATS = ['Key change', 'Finale', 'Bow'];
export const GOOD_LINES = ['nails the key change and the room erupts', 'hits the choreography so hard the camera crew cheer', 'ad-libs a line that will be a meme by tonight', 'finds the camera every time', 'holds the long note while the others breathe'];
export const BAD_LINES = ['misses the harmony and everyone hears it', 'goes the wrong way in the routine', 'forgets the second verse and hums', 'looks straight past the camera, dead-eyed', 'trips on a cable'];

export const CONTRACTS: Record<ContractKind, { label: string; royaltyPct: number; romanceBan: boolean; imageRights: boolean; wage: number; weeksLeft: number }> = {
  fair: { label: 'Fair', royaltyPct: 25, romanceBan: false, imageRights: false, wage: 500, weeksLeft: 104 },
  standard: { label: 'Standard', royaltyPct: 12, romanceBan: true, imageRights: true, wage: 300, weeksLeft: 156 },
  predatory: { label: 'Predatory', royaltyPct: 4, romanceBan: true, imageRights: true, wage: 150, weeksLeft: 260 },
};
export const CARE = {
  talk: 'Talk: −10 stress, −5 resentment, may reveal who they really are',
  treat: 'Treat (£300): +20 food, +15 recognition, +10 fun',
  praise: '+25 recognition, but feeds the ego (+4 solo itch)',
  scold: '+10 stress, +8 resentment, −10 solo itch. Fear works, for a while',
} as const;
export type CareKind = keyof typeof CARE;

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const BLOCKS = [{ name: 'Morning', from: 9, to: 13 }, { name: 'Afternoon', from: 14, to: 18 }, { name: 'Evening', from: 19, to: 23 }];
export const DEFAULT_SCHEDULE: Activity[] = ['rehearse', 'record', 'free', 'rehearse', 'record', 'press', 'rehearse', 'record', 'free', 'record', 'press', 'free', 'rehearse', 'record', 'free', 'free', 'free', 'gig', 'free', 'free', 'free'];
export const PAY_HOUR = 4 * 24 + 17; // Friday 17:00

// Each personality's big moment in front of the TV cameras. The athletic one does a backflip, as Sporty did in the 1998 Spice World game.
export const SPECIAL_MOVES: Record<Trait, { move: string; dez: string }> = {
  athletic: { move: 'the backflip', dez: 'is going for the backflip' },
  wild: { move: 'the mic-stand kick', dez: 'is about to kick the mic stand over' },
  sweet: { move: 'a kiss to camera', dez: 'is going to blow a kiss down the lens' },
  shy: { move: 'a tiny wave', dez: "is about to do a tiny wave. Don't miss it" },
  brainy: { move: 'the robot', dez: 'is starting the robot' },
};
