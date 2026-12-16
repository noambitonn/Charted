# Charted — Decisions

## 1. React for the UI
- **Why:** the game is a set of screens that change with the game state (setup, turn, reveal, winner), which fits components. The game rules stay outside React, as pure functions.
- **Alternatives:** plain TypeScript with no framework (fewer dependencies, but manual screen updates), Vue or Svelte (would also fit).
- **Cost:** an extra dependency and a larger download than plain TypeScript.

## 2. TypeScript
- **Why:** types describe the cards, players and game state, so the compiler catches some mistakes in agent-written code before the tests run.
- **Alternative:** JavaScript (no type-checking step, but fewer mistakes caught early).

## 3. Vite for development and build
- **Why:** it needs little setup for React and TypeScript, and it produces static files, which is all the front end needs.
- **Alternative:** Next.js (adds server rendering and routing that a one-phone game does not need).

## 4. Vitest for tests
- **Why:** it shares Vite's configuration and runs TypeScript tests without a separate setup.
- **Alternative:** Jest (widely used, but needs its own TypeScript setup next to Vite).

## 5. Run locally, no public hosting
- **Why:** the game is built for this course and will not be published. The course does not require a hosted version, and running locally needs no account, usage limits or cost.
- **Alternative:** Netlify, the original plan (a public link that works on any phone, but with an account and a monthly usage limit).
- **Cost:** playing needs my computer to be on and the phone to be on the same Wi-Fi. Anyone else runs the game from the README instructions.
- **Revisit:** before turn 3, because online rooms for separate phones were planned with a shared server.
