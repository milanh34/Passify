import AsyncStorage from "@react-native-async-storage/async-storage";
import { log } from "./logger";

const PRIVACY_MODE_KEY = "@PM:privacy_mode_settings";

export type PrivacyModeSettings = {
  publicModeEnabled: boolean;
  hidePlatformAccountCounts: boolean;
  hidePlatformNames: boolean;
  hideAccountCardIdentity: boolean;
  maskExpandedDetails: boolean;
  blurAccountCards: boolean;
};

export const DEFAULT_PRIVACY_MODE_SETTINGS: PrivacyModeSettings = {
  publicModeEnabled: false,
  hidePlatformAccountCounts: true,
  hidePlatformNames: false,
  hideAccountCardIdentity: true,
  maskExpandedDetails: false,
  blurAccountCards: false,
};

export async function getPrivacyModeSettings(): Promise<PrivacyModeSettings> {
  try {
    const raw = await AsyncStorage.getItem(PRIVACY_MODE_KEY);
    if (!raw) return DEFAULT_PRIVACY_MODE_SETTINGS;

    return {
      ...DEFAULT_PRIVACY_MODE_SETTINGS,
      ...JSON.parse(raw),
    };
  } catch (error) {
    log.error("Failed to load privacy mode settings:", error);
    return DEFAULT_PRIVACY_MODE_SETTINGS;
  }
}

export async function setPrivacyModeSettings(
  settings: PrivacyModeSettings
): Promise<PrivacyModeSettings> {
  try {
    await AsyncStorage.setItem(PRIVACY_MODE_KEY, JSON.stringify(settings));
  } catch (error) {
    log.error("Failed to save privacy mode settings:", error);
  }
  return settings;
}

export async function updatePrivacyModeSettings(
  patch: Partial<PrivacyModeSettings>
): Promise<PrivacyModeSettings> {
  const current = await getPrivacyModeSettings();
  return setPrivacyModeSettings({ ...current, ...patch });
}

export function isPrivacyEnabled(settings: PrivacyModeSettings): boolean {
  return settings.publicModeEnabled;
}
