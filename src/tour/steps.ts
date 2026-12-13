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
    body: "Manage holds every platform you save, and each platform holds its accounts. This is sample data, so tap around freely.",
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
    title: "List or groups",
    body: "Switch between one list and your groups. A platform can sit in as many groups as you like.",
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
    body: "Hides sensitive fields while someone might be looking at your screen.",
    action: "info",
  },
  {
    target: "manage-add",
    route: "/",
    title: "Add a platform",
    body: "Start here with your own data: add Gmail, Netflix or anything else, then add accounts to it.",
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
    body: "Bring accounts in from text or a spreadsheet file, or export them in the same formats.",
    action: "info",
  },
  {
    target: "tab-encoder",
    route: "/transfer",
    title: "Encoder",
    body: "Tap to open the Encoder: it turns your vault into an encrypted backup image.",
    action: "tap",
  },
  {
    target: "encoder-password",
    route: "/encoder",
    title: "Backup password",
    hint: "type",
    body: "The backup is locked with this password. Without it the image is useless, so keep it safe.",
    action: "info",
  },
  {
    target: "encoder-output",
    route: "/encoder",
    title: "Choose how to save it",
    body: "A colour image (split into parts if it's big), an ordinary-looking photo with the backup hidden inside, or a .passify file for any cloud drive.",
    action: "info",
  },
  {
    target: "tab-decoder",
    route: "/encoder",
    title: "Decoder",
    body: "Tap to open the Decoder, which restores a backup image.",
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
    body: "Tap Theme to pick one. Each has its own colours, fonts, tab bar and cards.",
    action: "info",
  },
  {
    target: null,
    route: "/settings",
    title: "You're ready",
    body: "Set a PIN under Settings, in Security. When you finish, the sample data goes away and your own empty vault opens.",
    action: "info",
  },
];
