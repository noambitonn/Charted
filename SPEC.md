# Charted — Specification, turn 1

> Status: v0.1 (spiral turn 1). Derived from `FRAMING.md`. Each later turn updates this file; the git history shows how it changed.

## Goal of turn 1
One phone, passed between players. Players hear 30-second song previews and place each song on their own timeline by release year.

## Users and setting
2 to 8 friends in the same room, one phone (mobile browser, portrait). No accounts, no login.

## Game rules
1. **Setup:** the host enters 2 to 8 player names (1–20 characters, names must be unique) and taps Start. Names are compared ignoring capitals and outer spaces, so "Dana" and "dana" count as the same name.
2. **Starting card:** each player gets 1 random song face-up (title, artist, year shown) as the first card on their timeline.
3. **Turn:** the current player's name is shown. They tap Play and hear a preview of up to 30 seconds. Title, artist and year stay hidden.
4. **Placement:** the player sees their timeline (cards sorted by year) and chooses a slot: before the first card, between any two cards, or after the last card.
5. **Check:** the placement is correct if `previous card year <= song year <= next card year` (missing neighbours are ignored). Equal years count as correct on either side.
6. **Reveal:** the song's title, artist and year are shown with "Correct" or "Wrong". Correct: the card is added to the timeline. Wrong: the card is discarded.
7. **Next turn** passes to the next player in order.
8. **Win:** the first player with 10 cards on their timeline wins (the target is configurable, 5 to 15). The starting card counts toward the target, so a target of 10 needs 9 correct placements. The win is immediate: the remaining players do not finish the round. A winner screen offers "Play again" with the same players.
9. **No repeats:** a song never appears twice in the same game. A song skipped because it has no preview is used up and does not come back later in that game.
10. **Deck runs out:** if no unused song is left to draw before anyone reaches the target, the game ends and the player with the most cards wins. Players tied for the most cards share the win.

## Songs (turn 1)
- A curated list `data/songs.json` of about 120 songs, each with: `deezerTrackId`, `title`, `artist`, `year` (original release year, checked by hand, not taken from the API).
- At play time, the app fetches the preview URL for the track from the Deezer API (`https://api.deezer.com/track/{id}`, field `preview`). Preview URLs expire, so they are never stored.
- The Deezer API does not allow direct browser calls (no CORS), so the call goes through a small local server endpoint, running on the same computer as the app, that returns only `{ preview }`.
- If a track has no preview, the app silently skips to another unused song.

## Architecture
- Front end: a static web app (TypeScript; a framework is optional).
- Game logic (setup, turn order, placement check, scoring, win check, song drawing) lives in a separate module of pure functions with no UI or network code.
- One local server endpoint for the preview lookup.
- Running: locally, from the README instructions. A phone on the same Wi-Fi opens the app from the computer. Public hosting is not planned.

## Known pitfalls
- **Preview URLs expire.** Deezer preview links are signed and stop working after about 15 minutes. Fetch one just before playing a song, and never store it in `data/songs.json` or keep it for a later turn.
- **Wrong years.** For re-releases, remasters and compilations, the API's release date can be later than the original release. The game uses only the hand-checked `year` in `data/songs.json`.
- **No direct browser calls.** Deezer sends no `Access-Control-Allow-Origin` header, so a fetch from the page fails even though the same URL works in a browser tab or in `curl`. Every lookup goes through the local server endpoint.
- **Errors that look like success.** Deezer answers an unknown track with HTTP 200 and an `error` object. Check the response body, not only the status code, and treat an error like a missing preview (skip the song).
- **Autoplay is blocked on phones.** Mobile browsers usually refuse to play sound without a tap, so playback starts from a Play button. Check this on a real phone, not only on a computer.

## Verification (definition of done for turn 1)
- Unit tests cover: placement check (start, middle, end, equal years), turn rotation, win detection, deck running out (including shared wins), no-repeat drawing, name validation.
- A test proves that the game logic never reads the year of the hidden song before the placement is made.
- `npm test` passes. A README explains how to run the app and the tests.
- Manual check on a real phone: a full 2-player game to the target, recorded in `docs/verification-log.md`.

## Planned for turn 2: tokens
Not part of turn 1.
- **Earning a token:** after the reveal, the players vote with one tap on whether the current player also named the song and artist. If so, the current player earns a token. Nobody types anything.
- **Challenging:** before the reveal, another player can spend a token to challenge the placement and pick a different slot on the current player's timeline. If the challenger is right, they take the card. The token is spent either way.

## Out of scope for turn 1
- Choosing playlists or decades, and refreshing song pools from the catalog (turn 2).
- Each player on their own phone, online rooms (turn 3).
- Accounts, leaderboards, sound effects, animations beyond the basics.
- Getting release years automatically from the API (known issue: re-releases show the wrong year).

## Open questions
- Token details to settle before turn 2 (stealing a card is now planned as a token challenge, see "Planned for turn 2: tokens"):
  - Who gets the card if the current player and the challenger are both right (possible with equal years)?
  - Can several players challenge the same placement, and who goes first?
  - Do players start with any tokens, and is there a maximum?
  - Does the vote need a majority, and does the current player vote?
- How many songs are enough before players start recognising them?
- Release years from Deezer can be wrong (re-releases and compilations). Idea for turn 2: cross-check each year with the MusicBrainz first-release-date, and keep a song only if the two sources agree (otherwise flag it for review).
