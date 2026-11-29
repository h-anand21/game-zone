// ============================================================
// Helix Jump 3D — Musical Scale Drop & Smash Audio Interface
// ============================================================

let soundEnabled = true;

export const HelixSound = {
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },

  /**
   * Escalating C-major drop chime frequencies for streak combos
   */
  dropNotes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],

  getComboNote: (combo: number): number => {
    const idx = Math.max(0, Math.min(combo - 1, HelixSound.dropNotes.length - 1));
    return HelixSound.dropNotes[idx];
  },

  playBounce: () => {
    if (!soundEnabled) return;
  },

  playPassRing: (combo: number) => {
    if (!soundEnabled) return;
    void HelixSound.getComboNote(combo);
  },

  playSmash: () => {
    if (!soundEnabled) return;
  },

  playLevelWin: () => {
    if (!soundEnabled) return;
  },

  playSplat: () => {
    if (!soundEnabled) return;
  },
};
