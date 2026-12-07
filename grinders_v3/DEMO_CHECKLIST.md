# Demo checklist (about 8 minutes)

## Before you start
- [ ] Open `index.html` (or the deployed link) in Chrome. Console: `localStorage.clear(); location.reload()`
- [ ] Second browser tab ready on the same page (for the live-update moment)
- [ ] Have these 12 names ready to paste: Team Nova, Byte Wolves, Iron Owls, Pixel Pirates, Night Fury, Zero Lag, Red Comet, Blue Sparks, Apex Squad, Delta Five, Cyber Hawks, Storm Unit
- [ ] Backup: screenshots in the `screenshots/` folder, in case the laptop fails

## Script
| # | Do this | You should see | Say this |
|---|---|---|---|
| 1 | Open the front page | WELCOME GRINDERS, the quote, Sign in with Google | "Front page: welcome, login, role-based cards." |
| 2 | Press **Sign in with Google** with a Host email | Google popup, then chip with your photo, name and HOST, plus Logout | "Google proves who you are; Host is limited to approved emails; every host action re-checks the role." |
| 3 | Click **Host a tournament** | Dashboard opens on Create | "Setup happens inside the app, not on the front page." |
| 4 | Fill name, paste the 12 names, seeding **By order**, press **Generate** | "16-slot bracket ready · 4 byes for seeds 1–4" and the preview | "12 is not a power of 2, so seeds 1–4 get byes." |
| 5 | Swap two teams, then **Publish** | Toast "Tournament published", bracket opens | "Seeding pairs 1v16, 8v9 ... so top seeds meet late." |
| 6 | Click a first-round match, **Start match** | Red LIVE badge | "Start works only when both teams are known." |
| 7 | Enter 13 and 13, Save | Error "No draws" | "Score rules are validated." |
| 8 | Enter 13 and 9, Save | Toast "X advance to the Quarter-finals!", winner appears in the next round | "The winner moves on automatically." |
| 9 | Open the same match, edit so the other team wins | Warning "reset N later match(es)", then Continue | "Editing a result clears every later match it reached." |
| 10 | Open **Live** in the second tab (register as Viewer), follow a team | "Your next match: ..." | "Viewers follow a team; the page updates by itself." |
| 11 | In tab 1 press **Simulate game feed** | Tab 2 updates within seconds; ticker moves | "Live = storage event plus 5 s re-read; a real game feed would call the same saveResult()." |
| 12 | Wait for the final | Champion banner | "Saving the final completes the tournament." |
| 13 | **Matches** tab: filter Round = Final, Export CSV | CSV downloads | "Filters, search, CSV export." |
| 14 | **History**: delete the completed tournament | Confirm box, then it disappears | "Hosts can clean up finished tournaments." |
| 15 | Shrink the window to phone width | Round tabs, stacked match cards | "Responsive: no page-level horizontal scroll at 360 px." |

## Possible viva questions
- **Why localStorage?** The PRD asks for it; no backend needed for the demo. A WebSocket server is the next step for other devices.
- **How are byes decided?** Size = next power of 2; byes = size minus teams; the top seeds get them.
- **What does "Bo1 (final Bo3)" mean?** Every match is one game except the final, which is first to 2 wins.
- **Seeding by order vs random?** Order uses the host's ranking; random shuffles first.
- **What happens when you edit an old result?** The winner is replaced and every later match it reached is cleared, after a confirmation.
- **Is the login secure?** Sign-in is real Google authentication through Firebase. The role is checked in the browser, so real enforcement needs Firestore security rules.
- **Can it connect to real games?** Not in this version. It needs a backend and each game's API; `saveResult()` is the single entry point a feed would use.
- **How did you test the bracket?** `node tests/bracket.test.js` runs 21 checks (4, 5, 8, 12, 16 teams and more).

## Do not claim
- Real security, real game integration, or live updates across different devices.

## Winner effects to show (step 8 and 12)
- Save a result: a lime ring bursts from the winner, a glowing line draws into the next round, and the winner is marked with a crown while the loser turns grey with OUT.
- Badges: FLAWLESS (loser scored 0), CLUTCH (won by one), UPSET (lower seed beat a higher seed).
- Hover a team to light up its whole path. Saving the final shows the CHAMPIONS screen with confetti.

## v3 extras to show
1. Front page: hero featured match, rows of live / upcoming / top matches, prize pool, game cards, teams, Discord.
2. Rewards tab (Host): add a reward and watch the prize pool change on the front page.
3. Teams tab (Player): register a team with a logo and players, then join the open event.
4. Teams tab (Host): approve 4 teams, press "Create bracket from approved", generate, publish. Logos appear in the bracket.
5. My Bracket (Player): your team's path is highlighted.
6. Start a match: the red LIVE banner and an alert appear on every screen.
