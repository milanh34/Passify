// src/components/PINInputModal.tsx

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ActivityIndicator,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../lib/moti";
import { KEY, KEY_INK, KEY_SIDE } from "../themes/cobalt";
import { useAppTheme, type AppThemeValues } from "../themes/hooks/useAppTheme";
import { headingText } from "../themes/layouts";
import BrandMark from "./ui/BrandMark";
import { getStoredPINLength, validatePINFormat, getPINLockoutStatus } from "../utils/pinCode";
import {
  formatRemainingTime,
  getAttemptsUntilNextLockout,
  DATA_WIPE_THRESHOLD,
  DATA_WIPE_WARNING_THRESHOLD,
} from "../utils/pinAttemptTracker";
import { log } from "../utils/logger";

interface PINInputModalProps {
  visible: boolean;
  onSubmit: (pin: string) => Promise<boolean>;
  onCancel?: () => void;
  title?: string;
  subtitle?: string;
  mode?: "unlock" | "setup" | "change";
  minLength?: number;
  maxLength?: number;
}

type LockoutInfo = {
  status: Awaited<ReturnType<typeof getPINLockoutStatus>>;
  /** Attempts left before the next lockout; null while locked out. */
  attemptsRemaining: number | null;
};

async function fetchLockoutInfo(): Promise<LockoutInfo> {
  const status = await getPINLockoutStatus();
  const attemptsRemaining = status.isLockedOut
    ? null
    : (await getAttemptsUntilNextLockout()).attemptsRemaining;
  return { status, attemptsRemaining };
}

export default function PINInputModal({
  visible,
  onSubmit,
  onCancel,
  title = "Enter PIN",
  subtitle = "Enter your PIN code",
  mode = "unlock",
  minLength = 4,
  maxLength = 6,
}: PINInputModalProps) {
  const theme = useAppTheme();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Unlock mode: the saved PIN's length, so entry submits on the last digit. Null for
  // PINs saved before the length was recorded; those get a ✓ key instead.
  const [expectedLength, setExpectedLength] = useState<number | null>(null);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutRemainingMs, setLockoutRemainingMs] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState(0);

  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Started once when a lockout begins; the tick itself ends the lockout at zero.
    if (isLockedOut) {
      countdownIntervalRef.current = setInterval(() => {
        setLockoutRemainingMs((prev) => {
          const newRemaining = prev - 1000;
          if (newRemaining <= 0) {
            setIsLockedOut(false);
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
            }
            return 0;
          }
          return newRemaining;
        });
      }, 1000);
    }

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [isLockedOut]);

  const applyLockoutStatus = useCallback((info: LockoutInfo) => {
    setIsLockedOut(info.status.isLockedOut);
    setLockoutRemainingMs(info.status.remainingMs);
    setFailedAttempts(info.status.failedAttempts);
    if (info.attemptsRemaining !== null) {
      setAttemptsRemaining(info.attemptsRemaining);
    }
  }, []);

  const checkAndUpdateLockoutStatus = useCallback(async () => {
    try {
      applyLockoutStatus(await fetchLockoutInfo());
    } catch (error) {
      log.error("Failed to check lockout status:", error);
    }
  }, [applyLockoutStatus]);

  useEffect(() => {
    if (visible && mode === "unlock") {
      getStoredPINLength().then(setExpectedLength);
      fetchLockoutInfo()
        .then(applyLockoutStatus)
        .catch((error) => log.error("Failed to check lockout status:", error));
    }

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [visible, mode, applyLockoutStatus]);

  // Clear the previous entry whenever the keypad opens.
  const [wasVisible, setWasVisible] = useState(false);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setPin("");
      setError("");
      setIsLoading(false);
      setIsVerifying(false);
    }
  }

  const handleNumberPress = (num: number) => {
    if (isLockedOut || isLoading || isVerifying) return;

    if (pin.length < maxLength) {
      const newPin = pin + num.toString();
      setPin(newPin);
      setError("");

      if (mode === "unlock" && newPin.length === (expectedLength ?? maxLength)) {
        handleSubmit(newPin);
      }
    }
  };

  const handleBackspace = () => {
    if (isLockedOut || isLoading || isVerifying) return;
    setPin(pin.slice(0, -1));
    setError("");
  };

  const handleSubmit = async (pinToSubmit?: string) => {
    const currentPin = pinToSubmit || pin;

    if (mode === "unlock" && isLockedOut) {
      setError(`Locked out. Wait ${formatRemainingTime(lockoutRemainingMs)}`);
      return;
    }

    if (currentPin.length < minLength) {
      setError(`PIN must be at least ${minLength} digits`);
      return;
    }

    const validation = validatePINFormat(currentPin);
    if (!validation.isValid) {
      setError(`PIN must be ${minLength}-${maxLength} digits`);
      return;
    }

    setIsVerifying(true);
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 50));

    try {
      const success = await onSubmit(currentPin);

      if (!success) {
        if (mode === "unlock") {
          await checkAndUpdateLockoutStatus();

          if (isLockedOut) {
            setError(`Too many attempts. Wait ${formatRemainingTime(lockoutRemainingMs)}`);
          } else {
            const status = await getPINLockoutStatus();
            const nextLockout = await getAttemptsUntilNextLockout();
            const attemptsBeforeWipe = DATA_WIPE_THRESHOLD - status.failedAttempts;
            if (status.failedAttempts >= DATA_WIPE_WARNING_THRESHOLD) {
              setError(
                `Incorrect PIN. ${attemptsBeforeWipe} attempt${
                  attemptsBeforeWipe !== 1 ? "s" : ""
                } left before all data is erased.`
              );
            } else if (nextLockout.attemptsRemaining <= 3) {
              setError(`Incorrect PIN. ${nextLockout.attemptsRemaining} attempts remaining.`);
            } else {
              setError("Incorrect PIN. Try again.");
            }
          }
        } else {
          setError("Failed to set PIN. Try again.");
        }

        setPin("");
        setIsLoading(false);
        setIsVerifying(false);
      }
    } catch (error) {
      log.error("PIN submit error:", error);
      setError("An error occurred. Please try again.");
      setPin("");
      setIsLoading(false);
      setIsVerifying(false);
    }
  };

  const getLoadingText = () => {
    switch (mode) {
      case "setup":
        return "Setting up PIN...";
      case "change":
        return "Updating PIN...";
      default:
        return "Verifying PIN...";
    }
  };

  const renderKeypad = () => {
    const keys = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
      ["", 0, "backspace"],
    ];

    const isDisabled = isLockedOut || isLoading || isVerifying;

    return (
      <View style={{ gap: keyGap(theme) }}>
        {keys.map((row, rowIndex) => (
          <View key={rowIndex} style={[styles.keypadRow, { gap: keyGap(theme) }]}>
            {row.map((key, keyIndex) => {
              if (key === "") {
                if (mode !== "unlock" || expectedLength !== null) {
                  return <View key={keyIndex} style={styles.keyButton} />;
                }
                const canSubmit = pin.length >= minLength && !isDisabled;
                return (
                  <Pressable
                    key={keyIndex}
                    onPress={() => handleSubmit()}
                    disabled={!canSubmit}
                    accessibilityRole="button"
                    accessibilityLabel="Unlock"
                    style={[
                      styles.keyButton,
                      keyLook(theme),
                      canSubmit && { backgroundColor: theme.colors.accent },
                      { opacity: canSubmit ? 1 : 0.4 },
                    ]}
                  >
                    <Ionicons
                      name="checkmark"
                      size={28}
                      color={canSubmit ? theme.colors.onAccent : keyColor(theme, true)}
                    />
                  </Pressable>
                );
              }

              if (key === "backspace") {
                return (
                  <Pressable
                    key={keyIndex}
                    onPress={handleBackspace}
                    disabled={pin.length === 0 || isDisabled}
                    style={[styles.keyButton, keyLook(theme), { opacity: isDisabled ? 0.5 : 1 }]}
                    android_ripple={{ color: theme.colors.accentMuted }}
                  >
                    <Ionicons
                      name="backspace-outline"
                      size={28}
                      color={keyColor(theme, pin.length === 0 || isDisabled)}
                    />
                  </Pressable>
                );
              }

              return (
                <Pressable
                  key={keyIndex}
                  onPress={() => handleNumberPress(key as number)}
                  disabled={
                    pin.length >= (mode === "unlock" ? (expectedLength ?? maxLength) : maxLength) ||
                    isDisabled
                  }
                  style={[styles.keyButton, keyLook(theme), { opacity: isDisabled ? 0.5 : 1 }]}
                  android_ripple={{ color: theme.colors.accentMuted }}
                >
                  <Text
                    style={[
                      styles.keyText,
                      {
                        color: keyColor(theme, isDisabled),
                        fontFamily: theme.typography.fontBold,
                      },
                    ]}
                  >
                    {key}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  const renderPINDots = () => {
    return (
      <View style={styles.pinDotsContainer}>
        {Array.from({
          length: mode === "unlock" ? (expectedLength ?? maxLength) : maxLength,
        }).map((_, index) => (
          <MotiView
            key={index}
            from={{ scale: 0.8, opacity: 0.5 }}
            animate={{
              scale: index < pin.length ? 1 : 0.8,
              opacity: index < pin.length ? 1 : 0.3,
            }}
            transition={{ type: "timing", duration: 150 }}
            style={[
              styles.pinDot,
              {
                backgroundColor: index < pin.length ? theme.colors.accent : theme.colors.textMuted,
                borderRadius:
                  theme.look.surface === "notched" || theme.look.surface === "cut" ? 0 : 8,
              },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderLockoutOverlay = () => {
    if (!isLockedOut || mode !== "unlock") return null;

    return (
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: theme.animations.durationNormal }}
        style={styles.lockoutOverlay}
      >
        <View
          style={[
            styles.lockoutCard,
            {
              ...theme.surfaces.card,
              borderColor: theme.colors.errorOnPage,
              borderRadius: theme.components.modal.radius,
            },
          ]}
        >
          <Ionicons name="lock-closed" size={48} color={theme.colors.errorOnPage} />
          <Text
            style={[
              styles.lockoutTitle,
              {
                color: theme.colors.errorOnPage,
                fontFamily: theme.typography.fontBold,
              },
            ]}
          >
            Too Many Attempts
          </Text>
          <Text
            style={[
              styles.lockoutSubtitle,
              {
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            Please wait before trying again
          </Text>

          <View
            style={[
              styles.countdownContainer,
              {
                backgroundColor: theme.colors.errorOnPage + "15",
                borderRadius: theme.shapes.radiusMd,
              },
            ]}
          >
            <Ionicons name="time-outline" size={24} color={theme.colors.errorOnPage} />
            <Text
              style={[
                styles.countdownText,
                {
                  color: theme.colors.errorOnPage,
                  fontFamily: theme.typography.fontBold,
                },
              ]}
            >
              {formatRemainingTime(lockoutRemainingMs)}
            </Text>
          </View>

          <Text
            style={[
              styles.lockoutWarning,
              {
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            {failedAttempts >= 15
              ? `${DATA_WIPE_THRESHOLD - failedAttempts} more failed attempt${
                  DATA_WIPE_THRESHOLD - failedAttempts !== 1 ? "s" : ""
                } will erase all data`
              : `${failedAttempts} failed attempt${failedAttempts !== 1 ? "s" : ""}`}
          </Text>
        </View>
      </MotiView>
    );
  };

  const renderLoadingOverlay = () => {
    if (!isVerifying) return null;

    return (
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: 100 }}
        style={styles.loadingOverlay}
      >
        <View
          style={[
            styles.loadingCard,
            {
              ...theme.surfaces.card,
              borderColor: theme.colors.accent,
              borderRadius: theme.components.modal.radius,
            },
          ]}
        >
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text
            style={[
              styles.loadingText,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            {getLoadingText()}
          </Text>
        </View>
      </MotiView>
    );
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onCancel}>
      <View style={[styles.modalOverlay, theme.surfaces.screen]}>
        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: theme.animations.durationNormal }}
          style={styles.modalContent}
        >
          <View style={styles.header}>
            <BrandMark icon="lock-closed" size={72} />
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                },
              ]}
            >
              {headingText(theme, title)}
            </Text>
            <Text
              style={[
                styles.subtitle,
                {
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            >
              {subtitle}
            </Text>
          </View>

          {renderPINDots()}

          <AnimatePresence>
            {error && !isLockedOut && (
              <MotiView
                from={{ opacity: 0, translateY: -10 }}
                animate={{ opacity: 1, translateY: 0 }}
                exit={{ opacity: 0, translateY: -10 }}
                transition={{ type: "timing", duration: theme.animations.durationNormal }}
                style={styles.errorContainer}
              >
                <Ionicons name="alert-circle" size={16} color={theme.colors.errorOnPage} />
                <Text
                  style={[
                    styles.errorText,
                    {
                      color: theme.colors.errorOnPage,
                      fontFamily: theme.typography.fontRegular,
                    },
                  ]}
                >
                  {error}
                </Text>
              </MotiView>
            )}
          </AnimatePresence>

          {mode === "unlock" &&
            !isLockedOut &&
            attemptsRemaining > 0 &&
            attemptsRemaining <= 3 &&
            failedAttempts > 0 && (
              <View style={styles.attemptsWarning}>
                <Ionicons name="warning-outline" size={14} color={theme.colors.accent} />
                <Text
                  style={[
                    styles.attemptsWarningText,
                    {
                      color: theme.colors.accent,
                      fontFamily: theme.typography.fontRegular,
                    },
                  ]}
                >
                  {attemptsRemaining} attempt{attemptsRemaining !== 1 ? "s" : ""} until lockout
                </Text>
              </View>
            )}

          {renderKeypad()}

          <View style={styles.actions}>
            {mode !== "unlock" && (
              <Pressable
                onPress={() => handleSubmit()}
                disabled={pin.length < minLength || isLoading || isLockedOut}
                style={[
                  styles.submitButton,
                  {
                    backgroundColor:
                      pin.length >= minLength && !isLoading && !isLockedOut
                        ? theme.colors.accent
                        : theme.colors.surfaceBorder,
                    borderRadius: theme.components.button.radius,
                  },
                ]}
                android_ripple={{ color: theme.colors.background }}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color={theme.colors.textInverse} />
                ) : (
                  <Text
                    style={[
                      styles.submitButtonText,
                      {
                        color:
                          pin.length >= minLength && !isLockedOut
                            ? theme.colors.textInverse
                            : theme.colors.textSecondary,
                        fontFamily: theme.typography.fontBold,
                      },
                    ]}
                  >
                    {mode === "setup" ? "Set PIN" : "Update PIN"}
                  </Text>
                )}
              </Pressable>
            )}

            {onCancel && (
              <Pressable onPress={onCancel} disabled={isLoading} style={styles.cancelButton}>
                <Text
                  style={[
                    styles.cancelButtonText,
                    {
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.fontRegular,
                    },
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>
            )}
          </View>

          {renderLockoutOverlay()}
          {renderLoadingOverlay()}
        </MotiView>
      </View>
    </Modal>
  );
}

/** The space between keys; Ledger's share their lines like cells in a table. */
function keyGap(theme: AppThemeValues): number {
  const gaps = {
    editorial: 14,
    ruled: 0,
    flat: 4,
    sticker: 12,
    solid: 14,
    notched: 6,
    dex: 12,
    cut: 8,
    paper: 14,
    keys: 16,
    tonal: 14,
  };
  return gaps[theme.look.surface];
}

/** A number on its key. */
function keyColor(theme: AppThemeValues, quiet: boolean): string {
  if (theme.look.surface === "keys") return KEY_INK;
  return quiet ? theme.colors.textSecondary : theme.colors.textPrimary;
}

function keyLook(theme: AppThemeValues): ViewStyle {
  const { colors, surfaces } = theme;
  const round = 37;
  switch (theme.look.surface) {
    case "editorial":
      return { borderRadius: round, borderWidth: 1, borderColor: colors.textMuted };
    case "ruled":
      return {
        width: 88,
        height: 68,
        borderWidth: 1,
        borderColor: colors.surfaceBorder,
        marginLeft: -1,
        marginTop: -1,
      };
    case "flat":
      return { borderRadius: round };
    case "sticker":
      return { ...surfaces.control, borderRadius: 20, borderColor: colors.surfaceBorder };
    case "dex":
      // A window per key, as on a handheld's number entry screen.
      return {
        ...surfaces.control,
        width: 86,
        height: 64,
        borderRadius: 8,
        borderColor: colors.surfaceBorder,
      };
    case "paper":
      return { ...surfaces.control, borderRadius: round };
    case "tonal":
      return { borderRadius: round, backgroundColor: colors.buttonSecondary };
    case "keys":
      return {
        width: 88,
        height: 62,
        borderRadius: 16,
        backgroundColor: KEY,
        boxShadow: `0 4px 0 ${KEY_SIDE}`,
      };
    case "cut":
      return { width: 88, height: 64, ...surfaces.control };
    case "solid":
      return { borderRadius: round, backgroundColor: colors.surface };
    case "notched":
      return {
        width: 88,
        height: 64,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderBottomWidth: 3,
        borderColor: colors.surfaceBorder,
      };
  }
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    gap: 24,
    position: "relative",
  },
  header: {
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  pinDotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    paddingVertical: 16,
  },
  pinDot: {
    width: 16,
    height: 16,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 14,
  },
  attemptsWarning: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  attemptsWarningText: {
    fontSize: 12,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  keyButton: {
    width: 74,
    height: 74,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  keyText: {
    fontSize: 28,
  },
  actions: {
    gap: 12,
  },
  submitButton: {
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  submitButtonText: {
    fontSize: 16,
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
  },
  lockoutOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  lockoutCard: {
    padding: 32,
    borderWidth: 2,
    alignItems: "center",
    gap: 12,
    maxWidth: 300,
  },
  lockoutTitle: {
    fontSize: 20,
    textAlign: "center",
  },
  lockoutSubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  countdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  countdownText: {
    fontSize: 24,
  },
  lockoutWarning: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingCard: {
    padding: 32,
    borderWidth: 2,
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
});
