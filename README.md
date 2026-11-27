# Devil's Gambit

Three games that train your memory, strategy and eye.

- **Flags Around the World** (memory): ten flags flash three times, then find them among 25. Two levels.
- **Either Or** (strategy): ten blind A/B choices against seven rivals, with allies and four mini-games: Count the Cubes, Count the Rectangles, Lay the Grass and Memory Poker.
- **Spot the Difference** (observation): study a scene, survive a 10-second blackout, then mark five changes with five marks.

Also included: a Training ground with adaptive solo drills and step-by-step lessons after every attempt, a "How you play" page that analyses your patterns, a Memoji-style avatar maker, XP, levels, streaks and shareable score cards.

## Run it

No dependencies. Node 18+.

```bash
npm run build
```

Then open `public/index.html` in a browser.

## Project layout

| Path | What it is |
|---|---|
| `src/game.src.html` | Page shell and the three main games |
| `src/social.js` | Profiles, avatars, leaderboards, live races, sharing, invites |
| `src/train.js` | Training drills and the lessons shown after each attempt |
| `src/insights.js` | Attempt log and the "How you play" analysis |
| `src/style.css` | All styles |
| `flags/` | 197 national flags (from [flag-icons](https://github.com/lipis/flag-icons), MIT) |
| `build.mjs` | Inlines everything into one HTML file |
| `public/index.html` | Built web version (what Vercel serves) |

## Two builds

- `npm run build` makes the **web version** in `public/`. Profiles, XP, training and progress are saved in the player's browser. Shared leaderboards and live races need a backend and are not in the web version yet.
- `npm run build:artifact` makes the **claude.ai artifact version** in `dist/`, which uses the artifact platform for shared leaderboards and live races.

## Invite and app-store links

Edit `INVITE` near the top of the invite section in `src/social.js`. The web version automatically invites people to whatever address the site is hosted on. Fill in `ios` and `android` once the apps exist and the "Coming soon" buttons turn into store links.
