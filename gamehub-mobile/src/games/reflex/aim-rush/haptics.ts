// ============================================================
// Bottle Shoot Blitz — Sniper Recoil & Glass Shatter Haptics
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;

export const BlitzHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },

  shotRecoil: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },

  glassShatter: (critical: boolean) => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(
        critical
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Light
      );
    } catch {}
  },

  nitroBlast: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
  },

  trapPenalty: () => {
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
