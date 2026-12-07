# GRINDERS // EsportsBracket

Tournament bracket generator and live match result dashboard for esports events (PRD PST_PD_041, 4-week OJT demo).
A host creates a single-elimination bracket (4 to 16 teams), enters scores, and the winner moves to the next round
automatically. Viewers follow their team and watch results update live.

**Stack:** HTML5, CSS3 (flexbox + grid), vanilla JavaScript, localStorage. No build step, no server.

## Run it

1. Download or clone the repo.
2. Open `index.html` in a browser (an internet connection is only needed for the Google Fonts). Google sign-in needs `localhost` or GitHub Pages, not a double-clicked file.
3. Sign in with Google (first set up `js/config.js`, see **SETUP_GUIDE.md**). For quick tests without Google set `DEMO_LOGIN = true` in `js/config.js`.
4. Hosts are the Google accounts listed in `HOST_EMAILS`; everyone else picks **Player** or **Viewer** on first sign-in.

To reset the demo data: open DevTools, Console, run `localStorage.clear(); location.reload()`.

## Deploy (GitHub Pages)

1. Push the repo to GitHub.
2. Settings, Pages, Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)`.
3. The demo is live at `https://<your-username>.github.io/<repo-name>/`.

(Vercel also works: import the repo, framework preset "Other", no build command.)

## Screens

| PRD screen | Where | What it does |
|---|---|---|
| Front page | `index.html` | Welcome, Sign in with Google, roles, cards for Host, Watch live, Tournaments, Discord link |
| S1 Tournaments | Tournaments tab | Cards with status, search and status filter, host-only delete, derived stats |
| S2 Create | Create tab (host) | Form, team-name validation, seeding (order / random), bracket preview, swap, publish |
| S3 Bracket | Bracket tab | Rounds as columns with connectors; round tabs on phone; winners, BYE, LIVE |
| S4 Match panel | Click a match (host) | Start, score steppers, save, edit with reset warning, simulated game feed |
| S5 Live | Live tab | Follow a team, your next match, live now, up next, results, champion banner, projector mode |
| S6 Matches | Matches tab | Round / status filters, team search, show byes, CSV export, stacked cards on phone |
| History | History tab (host) | Completed tournaments with delete |

## Requirements coverage

| Requirement | Status |
|---|---|
| FR-01 to FR-06 create, validate, generate, seed, swap, publish | Done |
| FR-07 to FR-11 start, score rules, advance, edit + reset, champion | Done |
| FR-12 to FR-14 follow team, live updates, projector mode | Done |
| FR-15 localStorage + sample data | Done |
| FR-16 role re-check on every host action | Done |
| FR-17 filters, search, CSV export | Done |

Beyond the PRD: Google sign-in (Firebase Authentication) with Host / Player / Viewer roles, Discord community link, winner and loser effects (victory burst, glowing path, badges UPSET / FLAWLESS / CLUTCH, follow-the-path, champion overlay), delete tournaments, History tab, simulated game feed (demo only).

## Project structure

```
index.html            page shell (front page + dashboard sections)
css/style.css         theme (front page scoped to #front, dashboard to #app)
js/sample-data.js     seeded sample tournaments
js/bracket.js         pure bracket logic: seeding, byes, advance, score rules, reset
js/store.js           localStorage save / delete helpers
js/ui.js              components: match box, bracket columns, cards, match panel, live, matches table
js/live.js            live updates: storage event + 5 s re-read, refresh visible screen
js/config.js          YOUR settings: Firebase keys, host emails, Discord link, demo-login switch
js/auth.js            Google sign-in (Firebase) and roles
js/effects.js         winner effects: burst, glowing path, follow-the-path, champion overlay
js/app.js             wiring: front page, navigation, create screen, history, simulated feed
tests/bracket.test.js unit tests for the bracket rules (node tests/bracket.test.js)
screenshots/          laptop and phone screenshots of every screen
```

## Data

localStorage keys: `eb_roles` (role chosen per Google account), `eb_session` (user, email, photo, role, followedTeamId),
`eb_state` (all tournaments), `eb_lastUpdate` (timestamp that tells other tabs to re-render), `eb_deleted`.

A match is stored as `[teamA, teamB, scoreA, scoreB, 'live'?, endedAt?, startedAt?]`.
The next match is worked out from position (match *j* feeds match *j / 2* of the next round, slot A if *j* is even, else B),
so `nextMatchId` and `nextSlot` are derived, not stored.

## Rules implemented

- 4 to 16 teams, names unique (any capitals) and 2 to 24 characters (BR-01).
- Bracket size is the next power of 2; byes = size minus teams, given to the top seeds (BR-02, BR-03).
- A match starts only when both teams are known (BR-06).
- No draws. Best of 3 must end 2-0 or 2-1 (BR-05). Default: Bo1, final Bo3.
- Saving a result moves the winner on; editing a result clears the later matches the old winner reached, after a confirmation (BR-04, BR-07).
- Saving the final completes the tournament and shows the champion (BR-08).
- Live updates: storage event (instant in other tabs) plus a 5-second re-read (BR-09).

## Tests

```
node tests/bracket.test.js
```
21 checks: team counts 4, 5, 6, 7, 8, 9, 12, 13, 16; byes; seed pairs; seeds 1 and 2 in opposite halves; score rules;
winner advance; edit + reset count; champion; viewer blocked.

## Known limitations (be upfront in the demo)

- Google proves **who** signs in, but roles are still checked in the browser (a determined user can change them in DevTools). Real enforcement needs Firestore security rules.
- Live updates work between tabs of the **same browser**. Phones and other devices need a server (WebSocket) as the next step.
- Scores are typed by the host. The "Simulate game feed" button is a labelled simulation; real game APIs are out of scope.
- Sample tournaments are seeded once; "Tournament not found" is not shown because screens are not URL routes.

## Team

- Sanjukta Kalita: `bracket.js`, Create screen (S2), Match panel (S4)
- Akshat Kumar: Bracket view (S3), Live (S5), Tournaments (S1), Matches (S6), `live.js`
- Mentor: Subham Das

(Edit this list to match what each of you actually built.)

## Screenshots

| Screen | Laptop | Phone |
|---|---|---|
| Front page | ![](screenshots/laptop-1-front.png) | ![](screenshots/phone-1-front.png) |
| Cards (logged in) | ![](screenshots/laptop-2-cards.png) | ![](screenshots/phone-2-cards.png) |
| Tournaments | ![](screenshots/laptop-3-tournaments.png) | ![](screenshots/phone-3-tournaments.png) |
| Create | ![](screenshots/laptop-4-create.png) | ![](screenshots/phone-4-create.png) |
| Bracket | ![](screenshots/laptop-5-bracket.png) | ![](screenshots/phone-5-bracket.png) |
| Match panel | ![](screenshots/laptop-6-match-panel.png) | ![](screenshots/phone-6-match-panel.png) |
| Live | ![](screenshots/laptop-7-live.png) | ![](screenshots/phone-7-live.png) |
| Matches | ![](screenshots/laptop-8-matches.png) | ![](screenshots/phone-8-matches.png) |


## What's new in v3 (mentor feedback)

| Request | What was built |
|---|---|
| Real Google sign-in | Firebase Authentication button; Host = approved emails in `js/config.js`; Player / Viewer chosen once. Until Firebase keys are added the page runs in **demo mode** with test-login buttons. |
| Winners look different | Crown + glow + light sweep, ring burst, glowing path into the next round, badges FLAWLESS / CLUTCH / UPSET, OUT tag for losers, hover to light up a team's path, CHAMPIONS screen with confetti |
| Netflix / Valorant Esports / EWC style | Sticky top bar, hero with the featured match, rows of match cards (Live now, Upcoming, Top matches), big prize-pool number, sidebar dashboard |
| Front page showcase | Live banner and browser alerts, prize pool and rewards, four game groups (own generated art, picture cards), teams strip, "Why GRINDERS", Discord card |
| Rewards page | Host adds rewards (position, type, amount, sponsor); prize pool is added up and shown on the front page, bracket header and champion screen |
| Player bracket | Players register a team with logo and players; join events; host approves; "Create bracket from approved"; bracket shows logos and rosters; "My Bracket" highlights the team's path |
| Discord | Discord button in the top bar and on the front page (set `DISCORD_URL`) |

New modules: `js/art.js` (generated game art and team logos), `js/rewards.js`, `js/teams.js`, `js/front.js`, `js/effects.js`, `js/auth.js`, `js/config.js`; styles in `css/v3.css`.
UI smoke test: `python3 tests/ui_smoke.py` (needs playwright). Bracket tests: `node tests/bracket.test.js`.
Game pictures are our own illustrations. Official logos and artwork belong to their publishers.

## v4 polish (professional look)
- Calmer palette, consistent card style, sentence-case labels, clean icons (no emoji or glitch effects).
- Removed the cursor glow, crosshair cursor and scrambling title.
- Sign-in card: Google button first, a quiet note, then "explore the demo" buttons (Host / Player / Viewer) while Firebase keys are not set.
- "Games we host": every game card is clickable and opens a detail window with its tournaments, open events, the prize pool, and (for hosts) a button to host a tournament for that game.
- Section links no longer hide behind the sticky bar.
