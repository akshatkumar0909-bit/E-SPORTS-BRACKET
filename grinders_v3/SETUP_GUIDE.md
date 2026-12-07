# Setup guide: Google sign-in, host emails and Discord

Google sign-in cannot run from a double-clicked file or from a chat preview. It needs a real web address:
**GitHub Pages** (your public demo) or **localhost** (testing on your laptop). Do these steps once.

## 1. Create the Firebase project (free)
1. Go to https://console.firebase.google.com and sign in with a Google account.
2. **Add project**, give it a name (for example `grinders-esports`), and skip Google Analytics.
3. In the left menu open **Build, then Authentication, then Get started**.
4. Open the **Sign-in method** tab, choose **Google**, switch **Enable** on, pick a support email, and **Save**.

## 2. Register the web app and copy its config
1. On the project home page press the **`</>` (Web)** icon, give the app a nickname, and register it (no hosting needed).
2. Firebase shows a `firebaseConfig` block with `apiKey`, `authDomain`, `projectId` and `appId`.
3. Open `js/config.js` and paste those four values into `FIREBASE_CONFIG`.
   These values are not secrets, but they must be your own.

## 3. Allow your website address
1. In Firebase, go to **Authentication, then Settings, then Authorized domains**.
2. `localhost` is already there. Press **Add domain** and add your GitHub Pages domain, for example `your-username.github.io`.

## 4. Choose who can be a Host
Open `js/config.js` and list the Google accounts that may host:
```js
var HOST_EMAILS = ["your.email@gmail.com", "teammate@gmail.com"];
```
Everyone else chooses **Player** or **Viewer** the first time they sign in. A Host email must also be verified by Google.

## 5. Add your Discord link
1. In Discord, open your server menu, then **Invite people**, then **Edit invite link**, set **Expire after: Never**, and copy it.
2. Paste it in `js/config.js`: `var DISCORD_URL = "https://discord.gg/yourcode";`

## 6. Test on your laptop (localhost)
In the project folder run one of these, then open http://localhost:8000
```
python -m http.server 8000
```
Press **Sign in with Google**. A popup opens, you pick your account, and the top bar shows your name, photo and role.

## 7. Publish on GitHub Pages
Push the project to GitHub, then **Settings, Pages, Deploy from a branch, main, / (root)**.
Open `https://<your-username>.github.io/<repo>/` and sign in. If the popup says "unauthorized domain", repeat step 3.

## Developer test login (no Google)
Set `var DEMO_LOGIN = true;` in `js/config.js` to show Host / Player / Viewer test buttons. **Set it back to `false` before the demo and before publishing.**

## Troubleshooting
| Problem | Fix |
|---|---|
| "Google sign-in is not set up yet" | `js/config.js` still has the `PASTE_...` placeholders |
| `auth/unauthorized-domain` | Add your domain in step 3 |
| `auth/popup-blocked` | Allow popups for the site, then try again |
| Button does nothing from a file | Run through localhost or GitHub Pages (step 6 or 7) |
| Host features missing | Your Google email is not in `HOST_EMAILS`, or it is not verified |

## Honest limits (say these in the viva)
- Google proves who the person is. The **role** (Host / Player / Viewer) is still checked in the browser, so a determined user could change it in DevTools. Real enforcement needs Firestore security rules (the next phase).
- Tournament data is still stored in each browser. A shared database (Firestore) is needed for live scores across devices.
