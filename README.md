# Charted

A party game for 2 to 8 players on one phone. Players take turns hearing a short song preview and placing the song on their own timeline by release year. A correct placement adds the song to the timeline. The first player to reach the target (10 songs by default) wins.

**Current state:** turn 1 is in progress. A full game can be played with the real song list and sound. The final design is not built yet. The songs are played from Deezer, so the game needs an internet connection.

## Run the game
You need [Node.js](https://nodejs.org) 22, 24 or 26 (22.12 or newer).

```bash
git clone https://github.com/noambitonn/Charted.git
cd Charted
npm install
npm run dev
```

Open the "Local" address shown in the terminal, usually http://localhost:5173.

To play on a phone on the same Wi-Fi, run `npm run dev -- --host` and open the "Network" address on the phone.

## Run the tests
```bash
npm test
npm run typecheck
```

## Project documents
- [FRAMING.md](FRAMING.md): the problem, the stakeholders and the scope
- [SPEC.md](SPEC.md): the game rules, the "done" checks and the plan for each turn
- [docs/decisions.md](docs/decisions.md): the technical decisions and their alternatives
- [CLAUDE.md](CLAUDE.md): the working rules for the AI agent
