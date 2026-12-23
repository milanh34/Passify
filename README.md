<p align="center">
<img src="docs/readme/hero.webp" width="100%" alt="Passify, shown on five phones, each in a different theme: the account list, an open account, making a backup, the PIN screen and settings">
</p>

<h3 align="center">Your passwords stay on your phone.</h3>

<p align="center">
No account. No server. No subscription.<br>
Passify is a free, open source password manager that works in airplane mode.
</p>

<br>

<p align="center">
<img src="docs/readme/vault.webp" width="100%" alt="Everything in one quiet place. An open account with its email, hidden password and PIN">
</p>

<p align="center">
Logins, PINs, recovery phones, photos. Sort them into groups, and find them even with a typo.
</p>

<br>

<p align="center">
<img src="docs/readme/connected.webp" width="100%" alt="One email. Nine places. Now you know. A list of every platform that uses the same email">
</p>

<p align="center">
Changing your email or phone number? Passify shows every account that uses it.
</p>

<br>

<p align="center">
<img src="docs/readme/backup.webp" width="100%" alt="Back up to a picture. The screen that brings accounts back from a backup">
</p>

<p align="center">
Your whole vault, encrypted into a colour image, an ordinary photo or a plain file.
</p>

<br>

<p align="center">
<img src="docs/readme/lock.webp" width="100%" alt="Your face, your finger or a PIN. The settings for PIN, fingerprint and auto-lock">
</p>

<p align="center">
It can lock the moment you leave, blocks screenshots, and clears copied passwords after 30 seconds.
</p>

<br>

<p align="center">
<img src="docs/readme/yours.webp" width="100%" alt="It moves the way you like. The settings for speed and page animations">
</p>

<p align="center">
Eight themes, light and dark. Pick how pages move and how taps sound, or turn it all off.
</p>

<br>

<h3 align="center">The details</h3>

<details>
<summary><b>Everything it does</b></summary>
<br>

- **Passwords:** makes them for you, 8 to 64 characters, or as phrases of 3 to 8 words
- **Privacy mode:** hides names and counts on demand, and chosen accounts can disappear completely
- **Import and export:** Passify's own format, JSON, CSV, YAML, or one you design
- **Groups:** a platform can be in several, and each group can be backed up by itself
- **Icons:** more than 270, picked from the platform's name, or use your own picture
- **Themes:** Midnight, Harbor, Pop, Duelist, Papercut, Cobalt, Dusk and Sharp

</details>

<details>
<summary><b>How your data is kept</b></summary>
<br>

| What | How |
| :-- | :-- |
| Platforms and accounts | AES-256-CTR with HMAC-SHA256. The key is random and lives in the phone's Keychain or Keystore |
| PIN | Never saved, only a salted PBKDF2 hash (210,000 rounds) |
| Backups | AES-256-CTR with HMAC-SHA256, locked with your password (PBKDF2, 600,000 rounds) |
| Attached photos | In the app's private folder, **not encrypted by Passify**. Encrypted inside backups |
| Group names, hidden list, settings | In the app's private storage, not encrypted by Passify |
| Text exports | **Plain text**, so use a backup when it needs to be safe |

The PIN and fingerprint lock the app. The vault's key does not depend on them.

The app's code makes no network requests and has no analytics or crash reporting. It has not had an independent security audit.

</details>

<details>
<summary><b>How a backup works</b></summary>
<br>

1. Choose a password. It is mixed with random salt to make the keys.
2. Your accounts, photos and groups are packed together and encrypted.
3. Save the result as a colour image, inside a photo, or as a `.passify` file.
4. To restore, open it on any phone with Passify and type the password.

Nobody can recover a forgotten backup password. A photo with a backup inside must stay a PNG: editing it, or sending it through an app that compresses pictures, destroys the backup.

</details>

<details>
<summary><b>What happens after wrong PINs</b></summary>
<br>

| Wrong tries in a row | Result |
| :-- | :-- |
| 5 | Wait 30 seconds |
| 8 | Wait 2 minutes |
| 10 | Wait 5 minutes |
| 12 | Wait 15 minutes |
| 15 | Wait 1 hour |
| 20 | Wait 24 hours |
| 25 | A warning that the vault will be erased |
| 30 | The vault is erased, with its key, photos and groups |

A correct unlock starts the count again.

</details>

<details>
<summary><b>Build it yourself</b></summary>
<br>

Passify uses native code that Expo Go doesn't include, so it needs its own development build.

```bash
git clone https://github.com/milanh34/Passify.git
cd Passify
npm install

# Once, and again whenever a native library changes
npm install -g eas-cli
eas login
eas build --platform android --profile development

# Every time after that
npx expo start
```

For a release, use `--profile production`, with `android` or `ios`.

Made with React Native, Expo, TypeScript and Reanimated. Encryption runs on react-native-quick-crypto.

</details>

<details>
<summary><b>Contribute</b></summary>
<br>

Fork it, make a branch, open a pull request. Before you commit:

```bash
npx tsc --noEmit
npm run lint
npm run format
```

</details>

<details>
<summary><b>Licence and legal</b></summary>
<br>

[MIT](LICENSE). Do whatever you want, just don't sue me if you forget your password.

The [privacy policy and terms](src/constants/legalContent.ts) are also in the app, under Settings, About. Every sound is CC0, [listed here](assets/sounds/SOURCES.md).

Company names and logos belong to their owners. Passify isn't connected to any of them. The pictures above are drawn from the app's own code with made-up accounts, so a phone may look slightly different.

</details>

<br>

<p align="center">
Made by <a href="https://github.com/milanh34">Milan Haria</a>, who wanted a password manager that doesn't phone home.<br>
<a href="https://linkedin.com/in/milan-haria04">LinkedIn</a>
</p>
