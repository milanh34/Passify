// src/constants/legalContent.ts
//
// The legal pages, in the small set of markdown that app/legal.tsx can draw. Keep them true
// to the code: storage, wrong-PIN limits, permissions and the list of dependencies.

const UPDATED = "2026-12-23";

export const PRIVACY_POLICY = {
  lastUpdated: UPDATED,
  version: "2.0",
  content: `
# Privacy Policy

**Last updated: December 23, 2026**

## The short version

Passify keeps your passwords on your phone. There is no Passify account, no Passify server and no tracking of any kind. We never receive your data, so we can't read it, sell it, share it or lose it.

"We" and "us" in this policy mean Milan Haria, the developer of Passify.

## What we collect

Nothing. Passify has no analytics, no advertising, no crash reporting and no sign-up. Its code makes no network requests.

On Android the app lists the internet permission, because the framework it is built with adds it to every app. Passify does not use it.

If you get Passify from an app store, the store may collect its own information, such as download counts, under its own privacy policy.

## What is kept on your phone

### Encrypted

- Your platforms and accounts, with every text field you save in them
- The list of fields each platform uses

These are encrypted with AES-256 and checked for tampering with HMAC-SHA256. The key is made at random on your phone and kept in the iOS Keychain or in storage protected by the Android Keystore.

Your PIN is never saved. Passify keeps a salted hash of it (PBKDF2-HMAC-SHA256, 210,000 rounds), the number of digits it has and the count of wrong attempts in that same protected storage.

### Not encrypted by Passify

- Photos you attach to an account. They sit in Passify's private folder, which other apps can't open, but they are not encrypted the way your passwords are.
- The names of your groups, and which platforms and accounts are in a group or hidden
- Your settings: theme, sounds, animation, date and phone formats, sorting, privacy mode, auto-lock and export formats you made

These stay on your phone too. Your phone's own encryption protects them while it is locked.

## PIN, fingerprint and face unlock

Your phone checks your fingerprint or face. Passify only learns whether it matched, and never sees or stores the fingerprint or face itself.

After 5 wrong PINs in a row Passify makes you wait, and the wait grows with more wrong tries. After 30 wrong PINs in a row it erases the vault, its key, attached photos, groups and hidden account lists. You see a warning from the 25th try. Unlocking correctly starts the count again.

## Backups

A backup holds your accounts and their photos. It is encrypted with the password you choose, using AES-256, HMAC-SHA256 and a key made with 600,000 rounds of PBKDF2-HMAC-SHA256. You can save it as a colour image, hidden inside a photo, or as a .passify file.

You decide where a backup goes. If you share it or put it in a cloud drive, that service's own privacy policy applies to it. A copy of the encrypted backup can stay in the app's temporary storage until your phone clears it.

## Text exports are not encrypted

Exporting in Transfer gives you readable text, with your passwords in it. Anyone who gets that text can read it. Delete it once you have used it, and use the Encoder for backups.

## Clipboard, screenshots and keyboard

- A field you copy is cleared from the clipboard after 30 seconds, and a full export after 60 seconds. If Passify is in the background when the time is up, it clears when you next open the app. Keyboards and other apps with clipboard history may keep their own copy.
- Screenshots and screen recording are blocked unless you allow them in Settings.
- Your keyboard is a separate app with its own privacy policy.

## Permissions

- Fingerprint or face: only if you turn on that kind of unlock
- Photos and files: only the ones you pick, for account photos, platform pictures, imports and backups

Passify does not use your camera, microphone, location or contacts.

## Features that look at your data

Search, connected platforms, password strength and the password generator all work on your phone. Generated passwords are saved only if you save them.

## Phone backups and deleting your data

- On Android, Passify keeps itself out of Google's app backups.
- On an iPhone, a phone backup can include Passify's files. The vault in it can't be opened on another phone, because the key does not leave yours, but attached photos can be read from it.
- You can delete any account, platform or photo inside the app. Uninstalling Passify deletes its data. An iPhone may keep the old key after that, which is of no use without the vault.
- Backups and exports you saved elsewhere are yours to delete.

## Your rights

Privacy laws may give you the right to see, correct, move or delete personal data a company holds about you. We hold none. Everything is on your phone, where you can do all of those things yourself.

## Children

Passify is made for a general audience and collects no information from anyone, children included.

## Changes to this policy

If this policy changes, the new version comes with an app update and the date at the top changes.

## Contact

Questions? Open an issue at https://github.com/milanh34/Passify/issues. Issues there are public, so never include a password or a backup.
`,
};

export const TERMS_OF_SERVICE = {
  lastUpdated: UPDATED,
  version: "2.0",
  content: `
# Terms of Service

**Last updated: December 23, 2026**

## Agreement

These terms are between you and Milan Haria, the developer of Passify ("we" and "us"). By using the app you agree to them. If you don't agree, please don't use it.

## What Passify is

Passify is a free password manager that works offline. It lets you:

- Save accounts in an encrypted vault on your phone
- Lock the app with a PIN, fingerprint or face
- Make encrypted backups and restore them
- Import and export accounts as text
- Generate passwords and passphrases
- Sort platforms into groups, hide accounts and find accounts that share an email or phone number
- Change the theme, sounds, animation and formats

There is no account with us, no subscription and no online service behind the app.

## Your data is in your hands

We never have your data, so we can't restore it, reset your PIN or open a backup for you. You are responsible for:

- Making backups and keeping them somewhere safe
- Remembering your PIN and your backup passwords
- Keeping your phone secure and up to date
- Looking after text exports, which are not encrypted

You will lose your saved data for good if you have no backup and you:

- Uninstall the app, clear its data, or lose or reset your phone
- Forget your PIN and have no other way to unlock the app
- Enter 30 wrong PINs in a row, which erases the vault to protect it

A backup can't be opened without its password. A hidden photo backup is destroyed if the photo is edited, or sent through an app that compresses photos. A backup split into parts needs every part.

## Using the app fairly

Use Passify only for accounts and information you have the right to keep, and don't use it to break the law.

## Security

Passify uses well-known encryption, described in the Privacy Policy. No app can promise perfect security. It can't protect you on a phone that is infected, rooted or jailbroken, or from someone who knows your PIN. The app has not been through an independent security audit.

## Licence and copyright

Passify is copyright (c) 2026 Milan Haria. Its source code is open source under the MIT License, which lets you use, copy, change and share it as long as you keep the copyright and licence notice. Nothing in these terms takes away what the MIT License gives you.

Please don't present a changed version as the official Passify.

Libraries, fonts, sounds and icons made by others stay under their own licences, listed in Settings under Open source licenses.

## Names and logos of other companies

Platform names and logos are there only so you can recognise your accounts. They belong to their owners. Passify is not connected to or endorsed by any of them.

## No warranty

The app is provided "as is" and "as available", without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement. We don't promise that it will be free of errors, always available or suited to your needs.

## Limit of liability

As far as the law allows, we are not liable for any indirect, incidental, special or consequential damage, or for lost data, passwords, profits or access to accounts, that comes from using the app or not being able to use it.

Some places don't allow limits like these. Where that is so, they apply only as far as your local law permits, and your rights as a consumer are not affected.

## Changes

We may update the app, change these terms or stop working on Passify. New terms come with an app update and a new date at the top. If you keep using the app after that, the new terms apply. The app works offline, so a version you have installed is not switched off if we stop.

## Ending

You can stop at any time by uninstalling the app. Make a backup first if you want to keep your data.

## Other rules

If you got Passify from an app store, the store's own terms apply as well. If part of these terms can't be enforced, the rest still applies.

## Contact

Questions? Open an issue at https://github.com/milanh34/Passify/issues. Issues there are public, so never include a password or a backup.
`,
};

export const OPEN_SOURCE_LICENSES = {
  lastUpdated: UPDATED,
  content: `
# Open Source Licenses

**Last updated: December 23, 2026**

Passify is built on the work of many people. Thank you to all of them.

## Passify

Passify itself is open source under the MIT License.

Copyright (c) 2026 Milan Haria

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## App framework (MIT)

- React and React Native, with the Hermes engine
- Expo and Expo Router
- React Navigation (native, bottom-tabs, elements)
- React Native for Web

## Screens and motion (MIT)

- React Native Reanimated and Worklets
- React Native Gesture Handler
- React Native Screens
- React Native Safe Area Context
- React Native SVG
- React Native Skia
- React Native QRCode SVG
- Moti
- @react-native-community/slider

## Security and storage (MIT)

- react-native-quick-crypto, react-native-quick-base64 and react-native-nitro-modules
- @noble/hashes
- aes-js
- @react-native-async-storage/async-storage
- fflate

## Expo modules (MIT)

- asset, audio, blur, clipboard, constants, crypto, dev-client, document-picker
- file-system, font, image-manipulator, image-picker, linear-gradient, linking
- local-authentication, navigation-bar, screen-capture, secure-store, sharing
- splash-screen, status-bar, symbols, system-ui, web-browser

## Other licences

- lottie-react-native: Apache License 2.0
- OpenSSL, used by react-native-quick-crypto: Apache License 2.0
- Skia graphics library, used by React Native Skia: BSD 3-Clause License

The Apache License 2.0 is at https://www.apache.org/licenses/LICENSE-2.0

## Icons

- @expo/vector-icons: MIT License
- Ionicons, Feather and Ant Design: MIT License
- Entypo by Daniel Bruce: CC BY-SA 4.0
- Material Icons and Material Community Icons: Apache License 2.0
- Font Awesome Free: icons under CC BY 4.0, fonts under the SIL Open Font License 1.1

Company logos in these sets are trademarks of their owners.

## Word list

Passphrases use the EFF Large Wordlist by the Electronic Frontier Foundation, under CC BY 3.0 US. See https://www.eff.org/dice

## Sounds

The sounds are in the public domain (CC0). They were trimmed and softened from:

- Interface Sounds by Kenney
- Pop sounds by cogitollc

## Fonts

These fonts are under the SIL Open Font License 1.1, which is printed below.

- Aleo: Copyright 2018 The Aleo Project Authors
- Barlow Semi Condensed: Copyright 2017 The Barlow Project Authors
- Bricolage Grotesque: Copyright 2022 The Bricolage Grotesque Project Authors
- Chakra Petch: Copyright 2018 The Chakra Petch Project Authors
- Figtree: Copyright 2022 The Figtree Project Authors
- Geist: Copyright 2024 The Geist Project Authors
- Karla: Copyright 2019 The Karla Project Authors
- Londrina Solid: Copyright 2011 The Londrina Solid Authors, with Reserved Font Name "Londrina Solid"
- Nunito: Copyright 2014 The Nunito Project Authors
- Rubik: Copyright 2015 The Rubik Project Authors

## SIL Open Font License 1.1

### Preamble

The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership with others.

The OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.

### Definitions

"Font Software" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the copyright statement(s).

"Original Version" refers to the collection of Font Software components as distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.

"Author" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.

### Permission & conditions

Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:

1. Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.

2. Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.

3. No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users.

4. The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written permission.

5. The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.

### Termination

This license becomes null and void if any of the above conditions are not met.

### Disclaimer

THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE.
`,
};
