# GameHub (`game-zone`)

An offline-first, mobile-first gaming platform featuring **36 playable games across 6 categories**, built primarily with React Native & Expo for Android and iOS.

## Architecture

```text
game-zone/
├── gamehub-mobile/      → React Native (0.86) + Expo SDK 57 + TypeScript + Expo Router
├── gamehub-backend/     → Node.js + Express + Drizzle ORM + Neon PostgreSQL
├── gamehub-fps/         → Unity + C# 3D arena client
├── gamehub-fps-server/  → Node.js + TypeScript WebSocket realtime server
├── color_bloom_sort/    → Standalone Flutter prototype (Color Bloom Sort)
├── luma-blocks/         → Standalone Godot prototype
├── shared/              → Shared API contracts, enums, game IDs & protocol
└── docs/                → Architecture, API, database & setup guides
```

## System Overview

```text
                     GAMEHUB
                        |
      +-----------------+------------------+
      |                                    |
  MOBILE APP                          UNITY FPS
  React Native + Expo                 Unity + C#
      |                                    |
      | HTTPS                              | WebSocket
      v                                    v
  EXPRESS BACKEND                   FPS REALTIME SERVER
  Node.js + Express                        |
      |                                    |
      v                                    |
  Drizzle ORM                              |
      |                                    |
      v                                    |
  Neon PostgreSQL <------------------------+
                    Final Match Results
```

## Games Catalog (36 Total)

| Category | Count | Games |
| --- | --- | --- |
| **Brain** | 9 | Mind Lock, Find One, Reverse Mind, Memory Rush, Number Rush, Pattern Break, Pattern Quest, Path Mind, Arrow Kingdom: Slide Escape |
| **Reflex / Skill** | 6 | Bottle Shoot Blitz (`aim-rush`), Rope Bottle Shot (`one-tap`), Fun Race 3D (`dont-tap-wrong`), Hunter Assassin (`reaction-fire`), Stack Master, Helix Jump 3D (`perfect-hit`) |
| **Arcade** | 5 | Worms Zone 3D (`snake`), Wind-Up Hill Climb (`pong`), Race Master 3D (`sky-jump`), Color Bloom Sort (`endless-runner`), Block Puzzle |
| **Classic / Indian** | 6 | Shark Dodge 3D (`ludo`), Bagh-Bakri, Carrom, Mini Chess, Connect 4, Memory Cards |
| **Battle Arena (FPS)** | 5 | Free For All, Team Deathmatch, Gun Game, Capture Point, 1v1 Duel |
| **Party / Social** | 5 | Tic Tac Toe, Rock Paper Scissors, Air Hockey, Quiz Battle, Guess the Drawing |

## Featured 2.5D & 3D Rebuilt Titles (`v2.0.0`)

| Game | Route | Highlights |
| --- | --- | --- |
| **Race Master 3D** | `/games/sky-jump` | True `1/Z` 3D highway projection across 5 biomes, spinning propeller/piston rotors, shattering neon cube walls, jump ramps, 8-car AI pack & Pit Garage |
| **Wind-Up Hill Climb** | `/games/pong` | 2D suspension & flip stunt physics, Golden Key `WOUND UP!` clockwork gauge, red `BRAKE` / teal `GAS` pedals, Bottle Caps & Garage tune-ups |
| **Shark Dodge 3D** | `/games/ludo` | 3D emerald jungle river dodge racer with 1:1 drag steering, twin foam wake trails, `DODGED \| BEST` scoreboard, Boat Dock & Leaderboard |
| **Hunter Assassin** | `/games/reaction-fire` | Top-down 2.5D warehouse stealth, A* pathfinding, wall-occluded flashlight cones, Riot Shield flank mechanics & Diamond loot vaults |
| **Fun Race 3D** | `/games/dont-tap-wrong` | Hold-to-run / release-to-stop 3D parkour races with swinging hammers, sea biomes & podium skin shop |
| **Bottle Shoot Blitz** | `/games/aim-rush` | Desert bottle blitz shooter with interactive sniper scope lens & recoil physics |
| **Rope Bottle Shot** | `/games/one-tap` | One-tap swinging rope bottle target shooter with ammo discipline & multi-stage wave progression |
| **Helix Jump 3D** | `/games/perfect-hit` | Rotating 3D spiral tower jumper with Fireball smash mode & endless vertical stages |
| **Worms Zone 3D** | `/games/snake` | 3D arena worm slither, AI rival cutoffs, loot feasts & unlockable skins |
| **Color Bloom Sort** | `/games/endless-runner` | Glossy ball-sorting puzzle in glass tubes with 500+ stages, undo & hints |
| **Arrow Kingdom: Slide Escape** | `/games/arrow-kingdom` | Grid logic escape puzzle sliding neon bent arrows past blockers |

## Tech Stack

- **Mobile (`gamehub-mobile`)**: React Native `0.86`, Expo SDK `57`, TypeScript, Expo Router, `react-native-svg`, `expo-linear-gradient`, `expo-haptics`, `ExponentAV`-guarded synthesized WAV audio, `AsyncStorage`, `expo-sqlite`, Zustand
- **Backend (`gamehub-backend`)**: Node.js, Express, TypeScript, Drizzle ORM, Neon PostgreSQL, Zod
- **FPS Client & Server**: Unity + C#, Node.js + TypeScript WebSockets
- **Database**: Neon PostgreSQL (cloud sync), SQLite & AsyncStorage (offline persistence)

## Getting Started & Verification

See [docs/development/setup.md](docs/development/setup.md) for full monorepo setup, or run the mobile client & checks directly:

```bash
cd gamehub-mobile
npm install
npx expo start
```

### Quality Checks (`gamehub-mobile`)

```bash
npm run lint
npx tsc --noEmit
npm test
```

Latest verified mobile test suite: **22 test suites passed (185 tests passed)**.

## License

MIT — see [LICENSE](LICENSE).
