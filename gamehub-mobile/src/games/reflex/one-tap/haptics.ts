// ============================================================
// Rope Bottle Shot — Tactile Handgun Recoil & Shatter Haptics
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;

export const RopeHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  pistolKick: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },
  bottleBreak: (critical: boolean) => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(
        critical
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Light
      );
    } catch {}
  },
  trapError: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },
  stageWin: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  },
};
