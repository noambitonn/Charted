# CLAUDE.md — Charted

## What this project is
A mobile-web party game: players hear short song previews and place each song on their own timeline by release year. See `FRAMING.md` and `SPEC.md`.

## Hard rules
- Build only what the current spiral turn in `SPEC.md` asks for. Later-turn features need explicit approval.
- Game rules (placement checking, scoring, turn order) are pure, tested functions, separate from the UI.
- Use only song previews from a public catalog API. Never commit API keys or secrets. A hook in `.claude/settings.json` blocks any commit that adds one (see `docs/decisions.md`, decision 8).
- Do not use the name, artwork or visual design of any existing commercial game.

## Workflow
- Work in small steps. Run tests before declaring a task done.
- Do not change `FRAMING.md` or `SPEC.md` without being asked.

## Stop and ask me before
- Changing a game rule, or choosing between two readings of `SPEC.md` when it is unclear or contradicts the code.
- Building anything planned for a later turn or listed as out of scope.
- Adding a dependency, an external service, or anything that costs money or needs an API key.
- Changing the stack, the architecture or a decision in `docs/decisions.md`.
- Deleting, skipping or weakening a test to make the suite pass.
- Changing a song's `year` in `data/songs.json`.
- Pushing, deploying, or rewriting git history.

When you ask, say what the options are and which one you recommend. If you are still stuck after two attempts at the same problem, stop and tell me what you tried.

## Commands
- `npm install`: install dependencies
- `npm run dev`: run the app locally
- `npm test`: run all tests once
- `npm run test:watch`: run tests on every change
- `npm run typecheck`: check types only
- `npm run build`: type check and build to `dist/`
