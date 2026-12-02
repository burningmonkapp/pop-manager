# Pop Manager

A management game about manufactured pop bands: Theme Hospital and Theme Park running the place, The Sims at home, Football Manager on match day, Perfect Blue underneath.

Slice 0.5, level 1: The Church Hall. One band of four, a terraced house at 14 Elm Terrace, a hired church hall, and a school gym show on Friday.

    npm install
    npm run dev      # play locally
    npm run check    # typecheck game and functions
    npm run sim      # headless bots play level 1

Song demos use Google's Lyria through Netlify Functions. Set GEMINI_API_KEY (secret, Functions scope) in the Netlify site's environment variables. Optional: LYRIA_MODEL (default lyria-3.5), SONG_DAILY_PER_PLAYER (3), SONG_DAILY_SITE (30).

## Recovered 0.4.1

The source for slices 0.1 to 0.4.1 was lost in a workspace reset. The built 0.4.1 was recovered from its Netlify deploy into legacy/0.4.1 and is served at the site root. legacy/0.4.1/readable-game.js is a pretty-printed copy of its game code, the reference for porting its systems (several acts, brands and negotiation, resentment and going solo, contracts, venues and match days, charts) into src/. The church hall slice is served at /hall/.
