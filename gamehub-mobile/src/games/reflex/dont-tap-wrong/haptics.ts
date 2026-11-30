// ============================================================
// Fun Race 3D — Tactile Sprint, Boost & Knockout Haptics
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;

export const RaceHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  startGo: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  },
  boostPad: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },
  knockout: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },
  winPodium: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  },
};
