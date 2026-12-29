# Charted — Specification

> Status: v0.3, turn 1 in progress. Built: the game rules, the song draw by decade, the turn 1 screens in their final look (landscape, with the Lock button), the real song list, the sound (the Deezer preview endpoint), the saved game and the two languages, covered by automated tests. The manual check on a real phone was done in both languages. Turns 2 and 3 are planned, not started.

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
3. **Turn:** the app picks the starting player at random, and from there the turns follow the order in which the names were entered. The current player's name is shown. The song's preview, up to 30 seconds, starts by itself, and the player can stop it and replay it until they lock. If the phone blocks the sound, a Play button starts it. If the song cannot be loaded, for example without internet, the screen says so and offers to try again. Title, artist and year stay hidden.
4. **Placement and lock:** the player sees their timeline (cards sorted by year) and puts the hidden card in a slot: before the first card, between any two cards, or after the last card. They can move it as many times as they want. The placement is final only when they tap Lock, and then the song is revealed. The card starts in the middle of the timeline, and a player who agrees with that slot can lock without moving it. Lock is available once the song has started; there is no need to wait for the preview to end.
5. **Check:** the placement is correct if `previous card year <= song year <= next card year` (missing neighbours are ignored). Equal years count as correct on either side.
6. **Reveal:** the song's title, artist and year are shown with "Correct" or "Wrong". Correct: the card is added to the timeline. Wrong: the card is discarded.
7. **Next turn** passes to the next player in order, with one tap after the reveal. See "Turn change" under Screens.
8. **Win:** the first player with 10 cards on their timeline wins (the target is configurable, 5 to 15; 10 is the default used by check 8). The starting card counts toward the target, so a target of 10 needs 9 correct placements. The win is immediate: the remaining players do not finish the round. After the reveal of the winning card comes the winner screen, with no other step or turn in between. It offers "Play again" with the same players.
9. **Song draw and no repeats:** each song is drawn in two steps. First a decade is chosen by weight: 17.5% each for the 1960s (with anything older), 1970s, 1980s and 1990s, and 10% each for the 2000s, 2010s and 2020s (with anything newer). Then a random song that was not used yet is taken from that decade. If a decade has no unused songs left, its weight is shared between the other decades in proportion to their weights. Starting cards are drawn the same way. The phone remembers the songs of its last 3 games, finished or not, and in each decade takes them only after all the other songs. A song never appears twice in the same game. A song skipped because it has no preview is used up and does not come back later in that game.
10. **Deck runs out:** if no unused song is left to draw before anyone reaches the target, the game ends and the player with the most cards wins. Players tied for the most cards share the win. The minimum song pool below makes this rare.
11. **Minimum song pool:** a game needs at least 15 songs per player in the pool it draws from (30 for 2 players, 60 for 4, 120 for 8). If the pool is smaller, the app does not start the game and says how many songs the pool has, how many are needed, and that the host can choose fewer players or a bigger pool.

### Screens
The look was first tried in a separate sketch, which is not part of this repository.

- **Look:** a cream panel with a thin burgundy and blue frame and a small gold star in each corner, on a background of cream, light blue (`#b9c8d4`) and thin burgundy stripes. Titles and main buttons are burgundy (`#7b1b1c`), and titles have a soft beige shadow. Titles and names are in tall, narrow letters (Karantina; Suez One for Hebrew), years and other numbers in titles are in Bebas Neue, where 0 and 8 are easy to tell apart, and other text is in Rubik. The cards look like cassette tapes, with one color per decade and the year, title and artist on the label. The face-down card is a burgundy cassette with a question mark. If the phone is set to reduce motion, moving parts stay still.
- **Orientation:** made for landscape. On a big screen the whole design is enlarged and keeps its wide shape, with plain cream around it. If the phone is upright, the screen suggests turning it.
- **Opening screen:** the name CHARTED as a sign with small bulbs that light up in waves, and a raised hand holding a walkman with headphones. The reels of the walkman turn, and music notes rise from the headphones. It fills the screen, without the frame. Two buttons in the style of the sign (a burgundy frame and a thick burgundy shadow): start a game, and "How to play", which explains the rules of this turn in a few lines. When there is a saved game, the start button says "New game" and a lighter "Continue" button is added next to it.
- **Setup screen:** the player names (2 to 8), and the number of cards needed to win, shown also as a row of small cassettes. A short note says how the song is heard. "How to play" is here too.
- **First turn:** on the table screen, the mark jumps between the players, slows down, and stops on the one who was picked to start. Then the view comes closer to them, with one button: "מוכנים, להתחיל" ("Ready, let's go").
- **Turn screen, top:** the player's name, the play button (play, stop, play again), a short text with the chosen place, for example "Between 1984 and 1991", and the Lock button ("נעול"). Lock keeps its full color before the song starts; a press then only shakes the play button. Above them, a thin strip shows how many cards each player has out of the target.
- **Timeline cards:** ordered by year from left to right, whatever the language. Up to 6 cards, including the face-down one, stand in one straight row; more than that stand in a zigzag. In the zigzag a tight dark brown tape runs behind the cards, from the right reel of each card to the left reel of the next one. There are no arrows, no card covers another, and there is no hint line under the row. The year is always fully visible. A title or artist that is too long is shortened with "…", and holding a finger on a card for about half a second shows it large with the full names. A tap closes it.
- **Choosing a slot:** the player slides a finger along the row, or taps the place. A short tap on a card moves the face-down card next to it and never enlarges a card. At the start of a turn the face-down card is held above the middle of the row and swings, to show that it can be moved. It can also be locked right there. Once it is moved, it stands in the chosen slot, inside a burgundy frame, and the other cards make room for it.
- **Reveal:** after Lock, a correct card turns over in its place. A wrong card cracks in two, and two thin strands of tape stay attached to both halves: one sags into a loop and the other stays almost straight. Then the year, title and artist are shown with "Correct" or "Wrong" and one button to the next player's turn, or to the winner screen after the winning card.
- **Turn change:** the screen shows the players around a table with a checked cloth, seen from above, each with their cards and name on a mat in front of them. The view moves from the last player to the next one. A numbered list of the turn order stays at the side, and its highlight moves on. The next player's name and a short "Starting now" text stay for a moment, and then the turn starts by itself. The number of songs left is not shown.
- **Winner screen:** the winner's name, the players ranked by number of cards, and the winner's cards as a mixtape in a light blue frame (`#b9c8d4`). In the bottom left corner a hand holds a disco ball, with two spotlights on it and spots of light that move slowly behind the results. Small paper strips and stars fall behind the results, and not around the ball. Buttons: "Play again" with the same players, and "New players".
- **Keyboard, on a computer only:** Enter or Space press the button on screens that have a single action (start, Lock, next turn or winner screen), and a small "Enter" hint is shown on that button. The left and right arrow keys move the slot. Phones use touch only and show no hint.
- **Room for tokens:** the layout leaves space for tokens, but nothing about them is shown in this turn. See "Later round: tokens".
- **Languages:** every screen and message is available in Hebrew (right to left) and English (left to right). The app opens in Hebrew, a small button in the top corner of the opening screen switches the language, and the phone remembers the choice. Song titles and artists stay in their original language.
- **Back:** the setup screen has a small back arrow, on the left side in both languages, to the opening screen, for example to change the language. The names and the target that were filled in stay. There is no back button during the game.
- **Full screen:** on a phone, the opening screen has a small "Full screen" button in the other top corner. An iPhone does not let a page hide the browser's bars, so there the button opens a short guide in three steps: tap Share, choose "Add to Home Screen", and open the game from its icon. On other touch devices the button fills the screen right away. It is not shown on a computer, or when the bars are already hidden.
- **Saved game:** the game is saved on the phone after every step. After a refresh or a closed tab, the opening screen offers "New game" as the main button, and next to it "Continue", together with "How to play". A game that has a winner, or that was not touched for 12 hours, is deleted and not offered. Continue returns to the same point, with the same hidden song. New game opens the setup screen, and the saved game is replaced only when the new one starts. The preview link is not saved; a new one is fetched after the tap on Continue, which also lets the browser play sound. If the browser refuses to save, the game still works, without saving.

### Songs
- A curated list `data/songs.json` of 773 songs (302 in Hebrew, 471 in other languages; see "Song pool size"). Every song was checked by ear: the right recording, a full 30-second preview, and enough singing in it to recognise the song. Each song has:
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
- Unit tests for the lock, the saved game and the languages: a card can move between slots before the lock and not after it; Lock is refused before the song has started; a card that was not moved is locked in the middle; a saved game continues with the same state; every text exists in both languages. (New.)
- Unit tests for the song draw: with a fixed random source each decade is chosen by its weight, the weight of an empty decade moves to the others, no song repeats, and songs from the last 3 games are taken last. (Exists.)
- Tests for the screens: the turn order list marks the right player, the winner screen follows the winning card, Enter and Space act only on single-action screens, the arrow keys move the slot, and nothing about tokens appears. (New.)
- A test proves that once the songs are drawn at the start of the game, the game logic never reads the year of the hidden song before the placement is made. Only the draw by decade reads the years earlier. (Exists.)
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

## Later round: tokens (not in turn 1, not started)
These rules are written down so that the layout leaves room for them. Nothing here is built or shown in turn 1.

- Everyone starts with 0 tokens and can hold up to 5. The rules are shown once, before the first turn.
- **Earning:** when locking, the player says the song's name and singer aloud. If the placement is correct, the app asks whether both were right. The player gets a token only if both were. After the winning card the question is not asked.
- **Another song:** the current player can pay a token to replace the song with another one.
- **Challenge:** after Lock and before the reveal, another player can pay a token and pick a different slot in the same timeline. If the challenger is right and the current player is wrong, the challenger gets the card. Otherwise the token is lost.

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
- **Autoplay is blocked on phones.** Mobile browsers usually refuse to play sound without a tap, so the tap that begins the turn has to unlock the sound, even though the song starts a few seconds later, after the turn change. A Play button appears if the phone still blocks it. Check this on a real phone, not only on a computer.
- **Database rules, not only app checks.** A rule like "a host cannot change another host's mix" must hold even if someone calls the database directly, so it lives in row-level security and is tested there.
- **Secrets.** The Supabase service key never goes into the front end or into git. Only the public key is used in the browser.
- **Free projects pause.** A free Supabase project is paused after about a week with little database activity. Open the project in the Supabase dashboard (or play a game) a day before any demo or grading.
- **Hidden only on screen is not hidden.** Anything sent to a phone can be read in the browser's developer tools. The hidden song must never reach a phone before the placement, not even inside data the screen does not show.

## Out of scope
- Choosing songs from the live catalog or refreshing the pool from Deezer (the pool is always `data/songs.json`).
- Tokens in turn 1. Their rules are written under "Later round: tokens".
- Accounts for players, leaderboards, chat, sound effects, animations beyond those described under Screens.
- Getting release years automatically from the API (known issue: re-releases show the wrong year).

## Ideas for later (not planned for the course)
- **Year cross-check:** check each year with the MusicBrainz first-release date, and keep a song only if the two sources agree (otherwise flag it for review).

## Open questions
- How many songs are enough before players start recognising them?

## Song pool size (why 15 songs per player)
- Every game uses: one starting card per player, one song per placement (right or wrong), and one song per skip (no preview). No song is used twice (check 9).
- If every placement were correct, the most songs a game can use is when the winner has 10 cards and everyone else has 9: for 4 players that is 10 + 9 + 9 + 9 = 37 songs. Wrong placements and skips add more.
- A simulation (4,000 games per case, songs drawn from `data/songs.json` by decade as in rule 9, each player guessing the year with a typical error of 10 years, 5% of songs skipped) gave these song counts:

| Players | Typical game | 9 games in 10 use at most | Rule 11 minimum |
|---|---|---|---|
| 2 | 28 | 35 | 30 |
| 4 | 51 | 61 | 60 |
| 6 | 74 | 86 | 90 |
| 8 | 95 | 109 | 120 |

- Drawing songs evenly from the list, without the decades, gives almost the same counts (a difference of 1 song at most), so the minimum of 15 songs per player stays.
- With weaker guessers (an error of 15 years) a 4-player game needs up to about 72 songs 9 times in 10. In those rare long games the deck runs out and rule 10 decides the winner.
- **What this means for the list:** the full list must hold at least 120 playable songs (8 players). Songs without a Deezer preview do not count. For the mix in the email example ("80s and Hebrew songs") to be playable by 4 players, and a Hebrew-only mix by 4 players, the list needs about 60 Hebrew songs. The list has 773 songs, 302 of them in Hebrew, so both are covered, and a group can play several games before songs start to repeat often.
