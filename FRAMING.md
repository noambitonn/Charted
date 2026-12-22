# Charted — Framing (first draft)

> Status: draft v0.2. This framing is provisional and will be revised in each turn of the specification spiral. v0.2 aligns the plan with the "done" checks agreed with the course lecturer on 22 Dec 2026.

## Problem statement
Friends who enjoy guessing-the-year music games at parties are limited by a physical card deck: the song pool is small and fixed, so after about ten games players remember the songs and the game stops being a challenge. It also needs the physical deck to be present, so a group cannot play spontaneously with only their phones.

## Stakeholders
- **Players at a gathering**: want a quick, fair, fun game with songs they don't already remember.
- **The host / phone owner**: logs in, saves song mixes, and opens a game or a room for the others.
- **Me (the engineer)**: frames, specifies and verifies the agents' work.
- **The course lecturer**: approved the topic and the "done" checks, and grades the discipline shown in the repository trail.
- **Music catalog APIs** (e.g. iTunes Search or Deezer): the game depends on their song previews and release years without controlling them.
- **Supabase**: hosts the login, the saved mixes and, in turn 3, the rooms. The game depends on it without controlling it.

## Definition of done
The 11 checks in `SPEC.md`, section "The 'done' checks". Each check names the turn that delivers it and how it is verified.

## Planned spiral turns (scope grows only after the previous turn is done)
- **Turn 1:** pass-and-play on one phone, with the curated list of about 160 songs (about 60 in Hebrew) and previews from Deezer.
- **Turn 2:** the host logs in and saves song mixes (decades and languages) in a database; a game draws only from the chosen mix.
- **Turn 3:** online rooms: a logged-in host opens a room, friends join with its code from their own phones, and each plays on their own phone.
- **Later, optional:** tokens, and refreshing the song pool from the catalog.

## Out of scope
- Copying the name, card art or look of any existing commercial game.
- Full-length song playback or streaming-service accounts (only short previews).
- Native app-store apps (mobile web only).
- User accounts for players, leaderboards and chat. (Only the host has an account.)
- Hard-copy card printing.
