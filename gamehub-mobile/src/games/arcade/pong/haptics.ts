// ============================================================
// Wind-Up Hill Climb — Tactile Stunt, Key & Bonk Haptics
// ============================================================

import * as Haptics from 'expo-haptics';

let hapticsEnabled = true;

export const HillHaptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  capCollect: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  },
  woundUp: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  },
  flipLand: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },
  headBonk: () => {
    if (!hapticsEnabled) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },
};
