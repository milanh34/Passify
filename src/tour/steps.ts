// src/tour/steps.ts
//
// The guided tour, in order. Each step points at one TourTarget by id. A "tap" step
// moves on when the person taps the highlighted control (or presses Next, which does
// the same thing for them); an "info" step only moves on with Next.

/** The looping animation on the spotlight: press it, look at it, or type into it. */
export type TourHintKind = "tap" | "point" | "type";

export type TourStep = {
  /** TourTarget id to spotlight; null shows the card centred with no spotlight. */
  target: string | null;
  /** The screen the target lives on, as usePathname reports it. */
  route: string;
  title: string;
  body: string;
  action: "info" | "tap";
  /** Defaults to "tap" for tap steps and "point" for the rest. */
  hint?: TourHintKind;
};

export const TOUR_STEPS: TourStep[] = [
  {
    target: "tab-index",
    route: "/",
    title: "Your vault",
    body: "Manage holds every platform you save, and each platform holds its accounts. These ones are made up, so tap around freely.",
    action: "info",
  },
  {
    target: "manage-search",
    route: "/",
    title: "Search everything",
    hint: "type",
    body: "Find a platform, or any account inside one, by name, email or username.",
    action: "info",
  },
  {
    target: "manage-view",
    route: "/",
    title: "Change the view",
    body: "Switch between one long list and platforms sorted under headings.",
    action: "info",
  },
  {
    target: "manage-groups",
    route: "/",
    title: "Your own groups",
    body: "Make groups such as Work or Family, then tap one to see only that. A platform can be in several, and you can back up a single group.",
    action: "info",
  },
  {
    target: "manage-sort",
    route: "/",
    title: "Sort",
    body: "Order platforms by name, date added or number of accounts.",
    action: "info",
  },
  {
    target: "manage-privacy",
    route: "/",
    title: "Privacy mode",
    body: "Tap this when someone might see your screen. It hides account names and counts, and Settings lets you choose what else.",
    action: "info",
  },
  {
    target: "manage-add",
    route: "/",
    title: "Add a platform",
    body: "Start here with your own data: add Gmail, Netflix or anything else, then put accounts in it.",
    action: "info",
  },
  {
    target: "manage-platform",
    route: "/",
    title: "Open a platform",
    body: "Tap this platform to see the accounts saved in it.",
    action: "tap",
  },
  {
    target: "accounts-card",
    route: "/accounts",
    title: "An account",
    body: "Tap a card to open it. Inside you can reveal, copy and edit each field.",
    action: "tap",
  },
  {
    target: "accounts-fields",
    route: "/accounts",
    title: "Choose the fields",
    body: "Decide which fields this platform's accounts have: email, password, recovery codes, notes and more.",
    action: "info",
  },
  {
    target: "accounts-add",
    route: "/accounts",
    title: "Add an account",
    body: "Saves a new account to this platform.",
    action: "info",
  },
  {
    target: "accounts-back",
    route: "/accounts",
    title: "Back to the vault",
    body: "Tap to go back to all your platforms.",
    action: "tap",
  },
  {
    target: "tab-transfer",
    route: "/",
    title: "Transfer",
    body: "Tap to see how accounts move in and out of the app.",
    action: "tap",
  },
  {
    target: "transfer-switch",
    route: "/transfer",
    title: "Import or export",
    body: "Paste accounts in as text, or export them. Exported text isn't encrypted, so use the Encoder for backups.",
    action: "info",
  },
  {
    target: "tab-encoder",
    route: "/transfer",
    title: "Encoder",
    body: "Tap to open the Encoder, which turns your vault into an encrypted backup.",
    action: "tap",
  },
  {
    target: "encoder-password",
    route: "/encoder",
    title: "Backup password",
    hint: "type",
    body: "This password locks the backup. Nobody can open the backup without it, not even us, so keep it safe.",
    action: "info",
  },
  {
    target: "encoder-output",
    route: "/encoder",
    title: "Choose how to save it",
    body: "Save a colour image, an ordinary photo with the backup hidden inside, or a .passify file. All three are encrypted.",
    action: "info",
  },
  {
    target: "tab-decoder",
    route: "/encoder",
    title: "Decoder",
    body: "Tap to open the Decoder, which brings a backup back.",
    action: "tap",
  },
  {
    target: "decoder-pick",
    route: "/decoder",
    title: "Pick the backup",
    body: "Select the backup image, photo or .passify file (or every part of a split backup), then enter its password.",
    action: "info",
  },
  {
    target: "tab-index",
    route: "/decoder",
    title: "Back to Manage",
    body: "Tap to return to your vault.",
    action: "tap",
  },
  {
    target: "manage-settings",
    route: "/",
    title: "Settings",
    body: "Tap to open Settings.",
    action: "tap",
  },
  {
    target: "settings-appearance",
    route: "/settings",
    title: "Make it yours",
    body: "Pick from eight themes, each with a light and a dark version. Sounds and screen animation are here too.",
    action: "info",
  },
  {
    target: "settings-security",
    route: "/settings",
    title: "Lock the app",
    body: "Set a PIN, turn on fingerprint or face unlock, and choose how soon Passify locks itself.",
    action: "info",
  },
  {
    target: "settings-privacy",
    route: "/settings",
    title: "Keep it private",
    body: "Screenshots are blocked unless you allow them. You can also hide chosen accounts completely.",
    action: "info",
  },
  {
    target: null,
    route: "/settings",
    title: "You're ready",
    body: "Set a PIN first, then make a backup once you've added some accounts. When you finish, the sample data goes away and your own vault opens.",
    action: "info",
  },
];
