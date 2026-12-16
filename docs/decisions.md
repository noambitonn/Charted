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

## 5. Netlify for hosting
- **Why:** it hosts the static app and the one serverless function for the Deezer preview lookup in the same place.
- **Alternatives:** Vercel (a similar offer), GitHub Pages (static files only, so the function would need another host).
- **Status:** planned in `SPEC.md`, not set up yet.
