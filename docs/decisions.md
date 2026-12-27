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
- **Revisit (updated for turn 3):** turn 3 needs a shared server. Supabase runs in the cloud, so the app itself can stay local: phones on the same Wi-Fi open the app from my computer and all talk to the same Supabase project. Public hosting is decided before turn 3, only if friends must join from outside the room's Wi-Fi.

## 6. Supabase for login, saved mixes and rooms
- **Why:** the lecturer's requirements include a database and a host login, and turn 3 needs a shared server for rooms. Supabase gives all three in one service: email login, a Postgres database with row-level security (so "a host cannot change another host's mix" is enforced by the database itself), and Realtime for rooms. It has a free tier and can run locally for tests.
- **Alternatives:** Firebase (login, database and realtime too, but its rules language is less familiar than SQL and it is not Postgres); a small Node server with SQLite and my own login code (full control, but I would have to write and secure login myself).
- **Cost:** an account with Supabase and its free-tier limits; one more external service the game depends on. The service key must never reach the browser or git.
- **When:** from turn 2. Turn 1 does not use it.

## 7. A local preview endpoint
- **Why:** Deezer does not allow calls from a web page, so something outside the page has to ask it for the preview link. A small local endpoint inside the Vite server does it (`server/preview.ts`). It needs no account, no cost and no new dependency.
- **Alternative:** a Supabase Edge Function. It works from any phone and is ready for turn 3, but needs the Supabase account already in turn 1.
- **Cost:** it works only while my computer is on.
- **Revisit in turn 3:** the lookup moves to Supabase, because for check 10 the server, not the phone, has to turn the hidden song into a preview URL.
- **Risk to check early:** whether Deezer answers calls from Supabase's servers. Try one call from an Edge Function before building turn 3. If it fails, the fallback is the iTunes Search API, which also gives 30-second previews (named in `FRAMING.md`).
