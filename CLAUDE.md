# CLAUDE.md — Hitline

## What this project is
A mobile-web party game: players hear short song previews and place each song on their own timeline by release year. See `FRAMING.md` and `SPEC.md`.

## Hard rules
- Build only what the current spiral turn in `SPEC.md` asks for. Later-turn features need explicit approval.
- Game rules (placement checking, scoring, turn order) are pure, tested functions, separate from the UI.
- Use only song previews from a public catalog API. Never commit API keys or secrets.
- Do not use the name, artwork or visual design of any existing commercial game.

## Workflow
- Work in small steps. Run tests before declaring a task done.
- Do not change `FRAMING.md` or `SPEC.md` without being asked.

## Commands
(to be filled once the stack is chosen)
