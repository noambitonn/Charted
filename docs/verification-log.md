# Charted — Verification log

Manual checks, done by a person on a real device. Automated tests are run with `npm test` and are not listed here. Failed checks stay in the log; a repeat after a fix gets a new entry.

## Planned checks

| Check | Turn | Status |
|---|---|---|
| A full 2-player game to the target on a real phone, with a refresh in the middle of a turn | 1 | Done, 2026-12-29 |
| A timeline with at least 9 cards can be read on a real phone | 1 | Done, 2026-12-29 |
| A game in English on a real phone | 1 | Not done |
| The full screen button on an Android phone | 1 | Not done |
| A saved mix is still there after logging out and back in (check 4) | 2 | Not done |
| Only a logged-in host can open a room (check 1) | 3 | Not done |
| A guest joins with a valid code from their own phone, without an account (check 3) | 3 | Not done |

## Entry template

### YYYY-MM-DD: what was checked
- **Turn and check:**
- **Commit:**
- **Device and browser:**
- **Steps:**
- **Expected:**
- **Actual:**
- **Result:** Pass / Fail
- **Follow-up:**

## Entries

### 2026-12-29: buttons after leaving the game and coming back
- **Turn and check:** turn 1, the game opened from an iPhone Home Screen
- **Commit:** 8f3e567, with the changes that were later committed as 3173e98
- **Device and browser:** iPhone, Safari, opened from the Home Screen icon
- **Steps:** leave the game, open it again, and tap the buttons of the opening screen.
- **Expected:** every button responds.
- **Actual:** only the start button responded.
- **Result:** Fail
- **Follow-up:** the status bar style was changed (e99fa68). After the icon was removed and added again, the buttons responded.

### 2026-12-29: a full game on a real phone
- **Turn and check:** turn 1, manual check on a real phone
- **Commit:** e99fa68 or 837f90f (the guide was added during the check)
- **Device and browser:** iPhone, Safari
- **Steps:** play a full game in Hebrew until there is a winner. Leave in the middle and come back. Read the cards when the row is long.
- **Expected:** the game reaches the winner screen, Continue returns to the same game, and every year, title and artist can be read.
- **Actual:** the game reached the end, and Continue was offered and worked. The years could be read in a long row, and a tap on a card enlarged it and showed the title and the artist.
- **Result:** Pass
- **Follow-up:** a game in English was not checked on the phone.
