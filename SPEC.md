# Charted — Specification

> Status: v0.2, turn 1 in progress. Built: the game rules, the turn 1 screens (setup, turn, reveal, winner), the real song list and the sound (the Deezer preview endpoint), covered by automated tests. Main parts still missing in turn 1: the landscape turn screen with the lock button, the two languages, the song counts tab and the saved game, and the manual check on a real phone. Turns 2 and 3 are planned, not started.

## The "done" checks (agreed with the lecturer)
Charted is done when all of these pass. The turn column says which spiral turn delivers each check.

| # | Check | Turn | How it is verified |
|---|---|---|---|
| 1 | Only a logged-in host can open a room. | 3 | Automated test against the database rules, plus manual check |
| 2 | A guest cannot join a room without a valid room code. | 3 | Automated test |
| 3 | A guest with a valid code can join from their own phone, without an account. | 3 | Manual check on real phones, recorded in `docs/verification-log.md` |
| 4 | A host can save a song mix (for example, 80s and Hebrew songs) and find it again after logging out and back in. | 2 | Automated test against the database, plus manual check |
| 5 | A host cannot change another host's saved mixes. | 2 | Automated test against the database rules |
| 6 | A placement is correct only if the song's release year fits between the songs next to it. An equal year counts as correct. | 1 | Unit tests (already exist) |
| 7 | A correct placement adds the song to the player's timeline, and a wrong one does not. | 1 | Unit tests (already exist) |
| 8 | The first player to reach 10 songs wins and the game ends. | 1 | Unit tests (already exist) |
| 9 | Songs are drawn at random from the chosen mix, and no song repeats in the same game. | 1 (random, no repeats), 2 (from the chosen mix) | Unit tests |
| 10 | The song's title, artist and year stay hidden from everyone, including the host, until the player places it. | 1 (game logic), 3 (across phones) | Unit test (already exists), then an automated test that the data sent to phones before placement has no title, artist or year |
| 11 | If a song has no audio preview, the game moves on to another song instead of getting stuck. | 1 | Unit test (already exists for the logic), plus a test of the preview endpoint with an unknown track |

---

## Turn 1: one phone, pass-and-play

### Goal
One phone, passed between players. Players hear 30-second song previews and place each song on their own timeline by release year.

### Users and setting
2 to 8 friends in the same room, one phone (mobile browser). The turn screen is in landscape, with the phone on its side. No accounts and no login in this turn.

### Game rules
1. **Setup:** the host enters 2 to 8 player names (1–20 characters, names must be unique) and taps Start. Names are compared ignoring capitals and outer spaces, so "Dana" and "dana" count as the same name.
2. **Starting card:** each player gets 1 random song face-up (title, artist, year shown) as the first card on their timeline.
3. **Turn:** the current player's name is shown. The song's preview, up to 30 seconds, starts by itself, and the player can replay it until they lock. If the phone blocks the sound, a Play button starts it. If the song cannot be loaded, for example without internet, the screen says so and offers to try again. Title, artist and year stay hidden.
4. **Placement and lock:** the player sees their timeline (cards sorted by year) and puts the hidden card in a slot: before the first card, between any two cards, or after the last card. They can move it as many times as they want. The placement is final only when they tap Lock, and then the song is revealed. Lock is available once the song has started and a slot was chosen; there is no need to wait for the preview to end.
5. **Check:** the placement is correct if `previous card year <= song year <= next card year` (missing neighbours are ignored). Equal years count as correct on either side.
6. **Reveal:** the song's title, artist and year are shown with "Correct" or "Wrong". Correct: the card is added to the timeline. Wrong: the card is discarded.
7. **Next turn** passes to the next player in order.
8. **Win:** the first player with 10 cards on their timeline wins (the target is configurable, 5 to 15; 10 is the default used by check 8). The starting card counts toward the target, so a target of 10 needs 9 correct placements. The win is immediate: the remaining players do not finish the round. A winner screen offers "Play again" with the same players.
9. **No repeats:** a song never appears twice in the same game. A song skipped because it has no preview is used up and does not come back later in that game.
10. **Deck runs out:** if no unused song is left to draw before anyone reaches the target, the game ends and the player with the most cards wins. Players tied for the most cards share the win. The minimum song pool below makes this rare.
11. **Minimum song pool:** a game needs at least 15 songs per player in the pool it draws from (30 for 2 players, 60 for 4, 120 for 8). If the pool is smaller, the app does not start the game and says how many songs the pool has, how many are needed, and that the host can choose fewer players or a bigger pool.

### Screens
- **Turn screen:** made for landscape. If the phone is upright, the screen asks the player to turn it.
- **Timeline cards:** cards are ordered by year from left to right, in one row while they fit, and in a zigzag (one low, one high) when they do not. The year, title and artist of every card stay visible. A name that is too long for the card is shortened with "…".
- **Choosing a slot:** the player touches the timeline or slides a finger along it. A gap opens at the chosen slot, the face-down card stands above it, and a line of text says where it is, for example "Between 1998 and 2000".
- **Reveal:** after Lock, the card flips and shows the year and the full title and artist. A correct card drops into the timeline, and a wrong one flies off the screen.
- **Look:** the cards look like cassette tapes, and the face-down card is a cassette with two reels. Warm, light background and calm card colors; the exact colors can still change. The reels and the background move only while the preview plays, and stay still if the phone is set to reduce motion.
- **Languages:** every screen and message is available in Hebrew (right to left) and English (left to right). The app opens in Hebrew, a button switches the language at any time, and the phone remembers the choice. Song titles and artists stay in their original language.
- **Song counts:** during a turn, a small tab at the top opens a list of all players and how many cards each has. It is closed by default.
- **Saved game:** the game is saved on the phone after every step. After a refresh or a closed tab, it continues from the same point, with the same hidden song. The preview link is not saved; a new one is fetched. "New players" deletes the saved game.

### Songs
- A curated list `data/songs.json` of 699 songs (283 in Hebrew, 416 in other languages; see "Song pool size"). Every song was checked by ear: the right recording, a full 30-second preview, and enough singing in it to recognise the song. Each song has:
  - `deezerTrackId`, `title`, `artist`.
  - `year`: the year the song first came out, as a single or on an album, whichever was first. It is not taken from the Deezer API. For a cover, it is the year of the version that plays; for a new recording by the same artist, it is the year of the original.
  - `yearSource`: where the year was found.
  - `language`: `"he"` for Hebrew, `"en"` for every other language (needed for mixes in turn 2).
  - `styles`: one or more of `pop`, `rock`, `mizrahi`, `hiphop`, `dance`, `classics`, `eurovision`.
- At play time, the app fetches the preview URL for the track from the Deezer API (`https://api.deezer.com/track/{id}`, field `preview`). Preview URLs expire, so they are never stored.
- The Deezer API does not allow direct browser calls (no CORS), so the call goes through a small server endpoint that returns only `{ preview }`.
- If a track has no preview, the app silently skips to another unused song.

### Verification for turn 1
- Unit tests cover: placement check (start, middle, end, equal years), turn rotation, win detection, deck running out (including shared wins), no-repeat drawing, name validation. (These exist.)
- A unit test for rule 11: a game with fewer than 15 songs per player is refused with the message, and one with exactly enough starts. (Exists.)
- Unit tests for the lock, the saved game and the languages: a card can move between slots before the lock and not after it; Lock is refused before the song has started or without a slot; a saved game continues with the same state; every text exists in both languages. (New.)
- A test proves that the game logic never reads the year of the hidden song before the placement is made. (Exists.)
- A test of the preview endpoint: a known track returns `{ preview }`, an unknown track (Deezer answers HTTP 200 with an `error` object) is treated as "no preview", and a busy or unreachable Deezer is an error, so the song is not skipped. (Exists.)
- `npm test` passes. A README explains how to run the app and the tests.
- Manual check on a real phone: a full 2-player game to the target, a refresh in the middle of a turn, play in each language, and a timeline with at least 9 cards on which every year, title and artist can be read, recorded in `docs/verification-log.md`.

---

## Turn 2: host login and saved song mixes (planned, not started)

### Goal
A host can log in, build a song mix from the curated list, save it, and start a one-phone game with that mix.

### Login
- Only the host has an account. Login by email (Supabase Auth). Players still have no accounts.
- Playing a one-phone game with the default mix still works without logging in.

### Song mixes
- A mix is a saved choice of song groups from `data/songs.json`: a name plus one or more groups, where a group is a decade (for example the 1980s) or a language (for example Hebrew). A song is in the mix if it belongs to at least one chosen group. So the mix "80s and Hebrew songs" holds every song from the 1980s and every Hebrew song.
- The songs and their hand-checked years stay in `data/songs.json` in git. The database stores only the mixes, not the songs.
- A host can create, rename and delete their own mixes, and see them again after logging out and back in (check 4).
- A host cannot read, change or delete another host's mixes (check 5). This is enforced by database rules (row-level security), not only by the app.
- A game started with a mix draws only from the songs in that mix (check 9).
- **Mix size:** a mix must hold at least 30 songs to be saved (enough for 2 players). While the host builds a mix, the app shows how many songs it holds and for how many players it is enough (15 songs per player, rule 11 of turn 1). Starting a game with a mix that is too small for the number of players is refused with the same message as rule 11.

### Data (sketch)
- `mixes`: `id`, `owner_id` (the logged-in host), `name`, `decades` (list of numbers, for example 1980), `languages` (list of `"he"`/`"en"`), `created_at`. At least one decade or language must be chosen.
- Rule: a row can be read, created, changed or deleted only when `owner_id` is the logged-in user.

### Verification for turn 2
- Automated tests against a Supabase test project (or a local Supabase, if Docker is available) with two test host accounts: a host sees their mix after logging in again; a second host cannot read, change or delete it.
- Unit test: drawing from a mix uses only songs that belong to at least one of its groups.

---

## Turn 3: online rooms (planned, not started)

### Goal
The logged-in host opens a room; friends join from their own phones with the room code; each player plays on their own phone.

### Rules (first sketch, may change after the lecturer's feedback)
- Only a logged-in host can open a room (check 1). The room uses one of the host's mixes or the default mix.
- Opening a room creates a short random room code. A guest joins by entering the code and a player name, with no account (check 3). A wrong code is refused (check 2).
- Guests get a temporary anonymous session (Supabase anonymous sign-in), so the database rules know which phone is which player. The guest never creates an account or gives an email.
- Joining goes through one database function that checks the code. Guests cannot list rooms or read a room they have not joined.
- The game rules of turn 1 stay the same. Each phone shows its own player's timeline, and the current player places the song on their own phone.
- The song being played is chosen and checked on the server (a Supabase Edge Function that reuses the pure game functions). The hidden song is kept in a table that no phone can read. Before the placement, phones (the host's too) receive only the preview URL, never the title, artist, year or Deezer track id, because the track id is enough to look the song up (check 10).
- Phones follow the game through Realtime updates of the public room state (whose turn it is, each player's timeline), which never holds the hidden song.

### Open questions for turn 3
- How long a room code is.
- Whether the preview plays on every phone or only on the current player's phone.
- What happens when a player's phone disconnects mid-game.

---

## Architecture
- Front end: a static web app (React, TypeScript, Vite).
- Game logic (setup, turn order, placement check, scoring, win check, song drawing) lives in a separate module of pure functions with no UI or network code. In turn 3 the same functions run on the server.
- One server endpoint for the preview lookup (turn 1). Supabase for login and mixes (turn 2) and for rooms (turn 3). See `docs/decisions.md`.
- Running: locally, from the README instructions, until the hosting decision is revisited before turn 3.

## Known pitfalls
- **Preview URLs expire.** Deezer preview links are signed and stop working after about 15 minutes. Fetch one just before playing a song, and never store it in `data/songs.json` or keep it for a later turn.
- **Wrong years.** For re-releases, remasters and compilations, the API's release date can be later than the original release. The game uses only the hand-checked `year` in `data/songs.json`.
- **No direct browser calls.** Deezer sends no `Access-Control-Allow-Origin` header, so a fetch from the page fails even though the same URL works in a browser tab or in `curl`. Every lookup goes through the server endpoint.
- **Errors that look like success.** Deezer answers an unknown track with HTTP 200 and an `error` object. Check the response body, not only the status code, and treat an error like a missing preview (skip the song).
- **Autoplay is blocked on phones.** Mobile browsers usually refuse to play sound without a tap, so each song starts from the tap that begins the turn (Start, Next or Play again), and a Play button appears if the phone still blocks it. Check this on a real phone, not only on a computer.
- **Database rules, not only app checks.** A rule like "a host cannot change another host's mix" must hold even if someone calls the database directly, so it lives in row-level security and is tested there.
- **Secrets.** The Supabase service key never goes into the front end or into git. Only the public key is used in the browser.
- **Free projects pause.** A free Supabase project is paused after about a week with little database activity. Open the project in the Supabase dashboard (or play a game) a day before any demo or grading.
- **Hidden only on screen is not hidden.** Anything sent to a phone can be read in the browser's developer tools. The hidden song must never reach a phone before the placement, not even inside data the screen does not show.

## Out of scope
- Choosing songs from the live catalog or refreshing the pool from Deezer (the pool is always `data/songs.json`).
- Tokens (naming the song, challenging a placement): moved to "later, optional". See "Ideas for later".
- Accounts for players, leaderboards, chat, sound effects, animations beyond the basics.
- Getting release years automatically from the API (known issue: re-releases show the wrong year).

## Ideas for later (not planned for the course)
- **Tokens:** after the reveal, the players vote with one tap on whether the current player also named the song and artist; if so, they earn a token. Before the reveal, another player can spend a token to challenge the placement and pick a different slot; if the challenger is right, they take the card.
- **Year cross-check:** check each year with the MusicBrainz first-release date, and keep a song only if the two sources agree (otherwise flag it for review).

## Open questions
- How many songs are enough before players start recognising them?

## Song pool size (why 15 songs per player)
- Every game uses: one starting card per player, one song per placement (right or wrong), and one song per skip (no preview). No song is used twice (check 9).
- If every placement were correct, the most songs a game can use is when the winner has 10 cards and everyone else has 9: for 4 players that is 10 + 9 + 9 + 9 = 37 songs. Wrong placements and skips add more.
- A simulation (4,000 games per case, years drawn from the draft song list, each player guessing the year with a typical error of 10 years, 5% of songs skipped) gave these song counts:

| Players | Typical game | 9 games in 10 use at most | Rule 11 minimum |
|---|---|---|---|
| 2 | 28 | 35 | 30 |
| 4 | 51 | 61 | 60 |
| 6 | 73 | 85 | 90 |
| 8 | 94 | 108 | 120 |

- With weaker guessers (an error of 15 years) a 4-player game needs about 74 songs 9 times in 10. In those rare long games the deck runs out and rule 10 decides the winner.
- **What this means for the list:** the full list must hold at least 120 playable songs (8 players). Songs without a Deezer preview do not count. For the mix in the email example ("80s and Hebrew songs") to be playable by 4 players, and a Hebrew-only mix by 4 players, the list needs about 60 Hebrew songs. The list has 699 songs, 283 of them in Hebrew, so both are covered, and a group can play several games before songs start to repeat often.
