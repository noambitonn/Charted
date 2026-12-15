# Hitline — Framing (first draft)

> Status: draft v0.1. This framing is provisional and will be revised in each turn of the specification spiral.

## Problem statement
Friends who enjoy guessing-the-year music games at parties are limited by a physical card deck: the song pool is small and fixed, so after about ten games players remember the songs and the game stops being a challenge. It also needs the physical deck to be present, so a group cannot play spontaneously with only their phones.

## Stakeholders
- **Players at a gathering**: want a quick, fair, fun game with songs they don't already remember.
- **The host / phone owner**: sets up the game and the player list.
- **Me (the engineer)**: frames, specifies and verifies the agents' work.
- **The course lecturer**: grades the discipline shown in the repository trail.
- **Music catalog APIs** (e.g. iTunes Search or Deezer): the game depends on their song previews and release years without controlling them.

## Definition of done (testable, turn 1)
1. On one phone (mobile web), a host enters 2 to 8 player names and starts a game.
2. On each turn, the current player hears a song preview of up to 30 seconds and places the song on their own timeline (before, between or after the cards they already have).
3. The game checks the placement against the song's release year. A correct placement keeps the card on the timeline, a wrong one discards it. Verified by automated tests of the placement-checking function.
4. The first player with N cards on their timeline (default 10, including the starting card) wins. If the songs run out first, the player with the most cards wins, and ties are shared.
5. No song repeats within a game. In turn 1, songs are drawn from a curated list of about 120 songs, with previews fetched from an online catalog. Refreshing the song pool from the catalog comes in turn 2.
6. The app runs from the README instructions, and the test suite passes.

## Planned spiral turns (scope grows only after the previous turn is done)
- **Turn 1:** pass-and-play on one phone, one default song pool.
- **Turn 2:** choose a song pool (decade, genre, playlist) that refreshes from the catalog, so repeat players meet new songs. Add tokens: earned by naming the song and artist, spent to challenge another player's placement.
- **Turn 3:** online rooms: each player joins from their own phone, sees their own timeline, and plays on their turn (shared server, for example Supabase Realtime).

## Out of scope
- Copying the name, card art or look of any existing commercial game.
- Full-length song playback or streaming-service accounts (only short previews).
- Native app-store apps (mobile web only).
- User accounts, leaderboards and chat.
- Hard-copy card printing.
