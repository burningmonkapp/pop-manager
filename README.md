# Pop Manager

A management game about manufactured pop bands: Theme Hospital and Theme Park running the place, The Sims at home, Football Manager on match day, Perfect Blue underneath.

Slice 0.5, level 1: The Church Hall. One band of four, a terraced house at 14 Elm Terrace, a hired church hall, and a school gym show on Friday.

    npm install
    npm run dev      # play locally
    npm run check    # typecheck game and functions
    npm run sim      # headless bots play level 1

Song demos use Google's Lyria through Netlify Functions. Set GEMINI_API_KEY (secret, Functions scope) in the Netlify site's environment variables. Optional: LYRIA_MODEL (default lyria-3.5), SONG_DAILY_PER_PLAYER (3), SONG_DAILY_SITE (30).
