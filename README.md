# Pop Manager

A management game about manufactured pop bands: Theme Hospital and Theme Park running the place, The Sims at home, Football Manager on match day, Perfect Blue underneath.

Slice 0.6:
- / : title page
- /hall/ : level 1, The Church Hall. One band, one week, a school gym show. Win and the band carries over to the label.
- /label/ : year one, The Label. Up to three acts, each in its own house on Elm Terrace; schedule, needs, wants and moodlets, roles and the public self (Perfect Blue), tension and going solo, contracts, brands with negotiation and a public rate card, match days, singles and album charts, rivals, the Christmas number one, songwriting desk with Lyria demos, albums with generated sleeves.
- /041/ : the recovered slice 0.4.1 build, unchanged apart from pointing its desk at the Lyria functions.

People are drawn as procedural pixel sprites (src/shared/sprites.ts); no image files.

    npm install
    npm run dev      # play locally
    npm run check    # typecheck game and functions
    npm run sim      # headless bots play level 1
    npx tsx scripts/label.ts   # headless bots play a label year

Song demos use Google's Lyria through Netlify Functions. Set GEMINI_API_KEY (secret, Functions scope) in the Netlify site's environment variables. Optional: LYRIA_MODEL (default lyria-3.5), SONG_DAILY_PER_PLAYER (3), SONG_DAILY_SITE (30).

## Recovered 0.4.1

The source for slices 0.1 to 0.4.1 was lost in a workspace reset. The built 0.4.1 was recovered from its Netlify deploy into legacy/0.4.1. legacy/0.4.1/readable-game.js is a pretty-printed copy of its game code; its systems have been ported into src/label/.
