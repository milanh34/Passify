<p align="center">
<img src="docs/readme/hero.webp" width="100%" alt="Passify, the password manager that stays on your phone. Save, find, back up, lock, enjoy">
</p>

<p align="center">
<a href="https://github.com/milanh34/Passify"><img height="26" src="https://img.shields.io/github/package-json/v/milanh34/Passify?style=flat-square&label=version&labelColor=13223A&color=B23A26" alt="Current version"></a>
<a href="https://github.com/milanh34/Passify/commits/main"><img height="26" src="https://img.shields.io/github/last-commit/milanh34/Passify?style=flat-square&label=last%20update&labelColor=3A22E0&color=C2185B" alt="When it was last updated"></a>
<a href="https://github.com/milanh34/Passify/commits/main"><img height="26" src="https://img.shields.io/github/commit-activity/t/milanh34/Passify?style=flat-square&label=changes%20so%20far&labelColor=4F3CB0&color=0B8A7A" alt="Number of changes so far"></a>
<a href="LICENSE"><img height="26" src="https://img.shields.io/github/license/milanh34/Passify?style=flat-square&label=licence&labelColor=2145D6&color=D9472F" alt="Licence"></a>
</p>

<p align="center">
<a href="#see-how-it-works"><img src="docs/readme/b-how.webp" width="240" alt="See how it works"></a>
&nbsp;
<a href="#get-it-running"><img src="docs/readme/b-get.webp" width="240" alt="Get it running"></a>
</p>

<br>

<p align="center">
<img src="docs/readme/problem.webp" width="100%" alt="Remember one PIN. Passify keeps the rest. Sticky notes with weak passwords next to a tidy list on a phone">
</p>

<p align="center">
Using the same password everywhere means one leak opens every door.<br>
Passify can make a strong one for every account, and remembers them all for you.
</p>

<br>

<p align="center">
<img src="docs/readme/privacy.webp" width="100%" alt="Yours alone, by design. No account to make, no cloud to trust, no monthly bill">
</p>

<p align="center">
Your passwords are locked inside your own phone. It even works in airplane mode.
</p>

<br>

<h2 align="center">See how it works</h2>

<p align="center">
<picture>
<source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/save-still.webp">
<img src="docs/readme/save.webp" width="100%" alt="Save a login in seconds: type your email, get a strong password, save it">
</picture>
</p>

<p align="center">
Add a login once. You never have to invent a password again.
</p>

<br>

<p align="center">
<picture>
<source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/use-still.webp">
<img src="docs/readme/use.webp" width="100%" alt="Need it? Just copy it: unlock Passify, copy the password, and it clears itself after 30 seconds">
</picture>
</p>

<p align="center">
Unlock with your face, finger or PIN. Copied passwords clear after 30 seconds.
</p>

<br>

<p align="center">
<picture>
<source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/backup-still.webp">
<img src="docs/readme/backup.webp" width="100%" alt="New phone? Bring everything. Accounts are scrambled, hidden inside a normal photo, and opened on the new phone">
</picture>
</p>

<p align="center">
Your whole vault can travel inside an ordinary photo. Only your password opens it.
</p>

<br>

<p align="center">
<img src="docs/readme/connected.webp" width="100%" alt="Changing your email? See all nine places that need the new one">
</p>

<p align="center">
New email or phone number? Passify shows every account still using the old one.
</p>

<br>

<p align="center">
<picture>
<source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/secret-still.webp">
<img src="docs/readme/secret.webp" width="100%" alt="What you see: a readable email, password and PIN. What anyone else sees: scrambled text">
</picture>
</p>

<p align="center">
Every login is scrambled with AES-256, and the key stays on your phone.
</p>

<br>

<p align="center">
<picture>
<source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/looks-still.webp">
<img src="docs/readme/looks.webp" width="100%" alt="Make it calm, loud, playful, bold or cosy. The app changing between five of its eight themes">
</picture>
</p>

<p align="center">
Eight themes, each in light and dark: Midnight, Harbor, Pop, Duelist, Papercut, Cobalt, Dusk and Sharp.<br>
You choose how pages move and which taps make a sound, too.
</p>

<br>

<h2 align="center">The little things</h2>

<p align="center">
<img src="docs/readme/t-strong.webp" width="49%" alt="Strong passwords, made for you">
<img src="docs/readme/t-typo.webp" width="49%" alt="Typed it wrong? Still finds it">
<img src="docs/readme/t-hide.webp" width="49%" alt="Someone looking? Hide it in one tap">
<img src="docs/readme/t-groups.webp" width="49%" alt="Everything in its place: groups such as Work, Family and Bank">
<img src="docs/readme/t-move.webp" width="49%" alt="Bring your list with you: CSV, JSON or YAML">
<img src="docs/readme/t-guess.webp" width="49%" alt="Guessing the PIN gets slower, fast: from 30 seconds up to 24 hours">
</p>

<br>

<h2 align="center">Good questions</h2>

<details>
<summary><b>Can you see my passwords?</b></summary>
<br>

No. Passify has no server to send them to. The app's own code makes no network requests, and there are no analytics or crash reports.

</details>

<details>
<summary><b>What if I lose my phone?</b></summary>
<br>

Open your backup on a new one with the same backup password. So make a backup early, and keep it somewhere other than your phone.

Nobody can recover a forgotten backup password. If you hid the backup in a photo, keep the original PNG, because apps that shrink pictures destroy it.

</details>

<details>
<summary><b>What if I forget my PIN?</b></summary>
<br>

Your face or fingerprint still opens the app, if you turned it on. A forgotten PIN can't be reset.

After 5 wrong tries in a row you wait 30 seconds, and the wait grows to 24 hours by the 20th. After 30, the vault is erased.

</details>

<details>
<summary><b>How is everything locked?</b></summary>
<br>

Logins are encrypted with AES-256, using a random key kept in the phone's Keychain or Keystore. Backups are encrypted with your backup password. The PIN itself is never saved, only a scrambled version for checking it.

Not encrypted by Passify: photos attached to accounts (backups do encrypt them), group names, the list of hidden accounts, settings and text exports.

Passify has not had an independent security audit.

</details>

<br>

<h2 align="center">Get it running</h2>

<p align="center">
Passify isn't in the app stores yet. For now, you build it yourself with a free Expo account.
</p>

<p align="center">
<a href="https://github.com/milanh34/Passify/blob/main/package.json"><img height="26" src="https://img.shields.io/github/package-json/dependency-version/milanh34/Passify/react-native?style=flat-square&label=React%20Native&labelColor=13223A&color=B23A26" alt="React Native version"></a>
<a href="https://github.com/milanh34/Passify/blob/main/package.json"><img height="26" src="https://img.shields.io/github/package-json/dependency-version/milanh34/Passify/expo?style=flat-square&label=Expo&labelColor=3A22E0&color=C2185B" alt="Expo version"></a>
<a href="https://github.com/milanh34/Passify"><img height="26" src="https://img.shields.io/github/languages/top/milanh34/Passify?style=flat-square&label=TypeScript&labelColor=4F3CB0&color=0B8A7A" alt="Share of TypeScript in the code"></a>
<a href="https://github.com/milanh34/Passify"><img height="26" src="https://img.shields.io/github/languages/code-size/milanh34/Passify?style=flat-square&label=code&labelColor=2145D6&color=D9472F" alt="Size of the code"></a>
</p>

<details>
<summary><b>Show me the steps</b></summary>
<br>

You need [Node.js](https://nodejs.org), [Git](https://git-scm.com) and an [Expo account](https://expo.dev/signup).

**1. Get the code**

```bash
git clone https://github.com/milanh34/Passify.git
cd Passify
npm install
```

**2. Build the app**

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

**3. Install it.** When the build is done, open its link on your phone and install the app. That's all, it runs by itself.

For an iPhone, use `--platform ios`. Apple asks for a paid developer account for this.

<br>

**Want to change the code?** Build with `--profile development` instead, install that, then run:

```bash
npx expo start
```

Expo Go won't open Passify, because it uses native code that Expo Go doesn't include. You need a new build only when a native library changes.

**Want to help?** Fork it, make a branch and open a pull request. Run these before you commit:

```bash
npx tsc --noEmit
npm run lint
npm run format
```

<br>
</details>

<details>
<summary><b>Licence and small print</b></summary>
<br>

[MIT](LICENSE). Do whatever you want, just don't sue me if you forget your password.

The [privacy policy and terms](src/constants/legalContent.ts) are also in the app, under Settings, About. Every sound is CC0, [listed here](assets/sounds/SOURCES.md).

Company names and logos belong to their owners. Passify isn't connected to any of them. The pictures here are made from the app's own screens with made-up accounts, so a phone may look slightly different.

<br>
</details>

<br>

<p align="center">
<img src="docs/readme/end.webp" width="100%" alt="One less thing to remember">
</p>

<br>

<h2 align="center">Built by Milan Haria</h2>

<p align="center">
<a href="https://github.com/milanh34/Passify/graphs/contributors"><img src="https://contrib.rocks/image?repo=milanh34/Passify" height="56" alt="People who have worked on Passify"></a>
</p>

<p align="center">
Clicked "Forgot password?" one time too many, has trust issues with the cloud,<br>
and somehow turned both into an app.
</p>

<p align="center">
<a href="https://linkedin.com/in/milan-haria04"><img src="docs/readme/b-in.webp" width="240" alt="Say hi to Milan on LinkedIn"></a>
</p>
