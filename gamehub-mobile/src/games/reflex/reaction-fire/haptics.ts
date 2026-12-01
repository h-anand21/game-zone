// ============================================================
// Hunter Assassin — Tactile Stealth & Combat Haptics
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;

export const HunterHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  tapCommand: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  },
  assassinate: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
  },
  gemVault: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },
  shieldClang: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
  },
  damageTaken: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },
  missionWin: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  },
};
