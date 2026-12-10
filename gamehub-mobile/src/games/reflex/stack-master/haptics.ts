// ============================================================
// Tower War - Tactical Conquest — Crash-Safe Haptic Cues
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;
let lastClashHapticMs = 0;

export const TowerHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  laneConnect: () => {
    if (!hapticsEnabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  laneCut: () => {
    if (!hapticsEnabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  clashBump: () => {
    if (!hapticsEnabled) return;
    const now = Date.now();
    if (now - lastClashHapticMs < 180) return;
    lastClashHapticMs = now;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  towerCapture: () => {
    if (!hapticsEnabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  explosion: () => {
    if (!hapticsEnabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  },
  defeat: () => {
    if (!hapticsEnabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  },
};
