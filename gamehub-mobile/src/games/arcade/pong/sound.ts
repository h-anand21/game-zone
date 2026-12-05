// ============================================================
// Wind-Up Hill Climb — Crash-Safe Retro Engine & Chime SFX
// Guards ExponentAV before touching expo-av on Expo Go SDK 57.
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

export type HillSoundKey = 'cap' | 'key' | 'flip' | 'milestone' | 'bonk' | 'rev';
type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<HillSoundKey, SoundInstance>> = {};
let initPromise: Promise<void> | null = null;

function isExponentAvAvailable(): boolean {
  try {
    const expoModules = (
      globalThis as { expo?: { modules?: Record<string, unknown> } }
    ).expo?.modules;
    return Boolean(expoModules?.ExponentAV || NativeModules?.ExponentAV);
  } catch {
    return false;
  }
}

function encodeBase64Bytes(bytes: Uint8Array): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triplet = (a << 16) | (b << 8) | c;
    out += chars[(triplet >> 18) & 63];
    out += chars[(triplet >> 12) & 63];
    out += i + 1 < bytes.length ? chars[(triplet >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? chars[triplet & 63] : '=';
  }
  return out;
}

function buildMonoWavDataUri(samples: Float32Array, sampleRate = 16000): string {
  const byteLength = 44 + samples.length * 2;
  const buf = new ArrayBuffer(byteLength);
  const view = new DataView(buf);
  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeAscii(0, 'RIFF');
  view.setUint32(4, byteLength - 8, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, clamped * 32767, true);
  }
  return `data:audio/wav;base64,${encodeBase64Bytes(new Uint8Array(buf))}`;
}

function synthesizeSample(key: HillSoundKey): Float32Array {
  const sr = 16000;
  let prng = 3137;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'cap') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (t < 0.05 ? 1046.5 : 1568) * t) * Math.exp(-t * 14) * 0.42;
    }
    return out;
  }

  if (key === 'key') {
    // Crisp clockwork spring winding ratchet!
    const len = Math.floor(sr * 0.28);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const tickEnv = Math.pow(Math.abs(Math.sin(Math.PI * t * 28)), 4);
      out[i] =
        (Math.sin(2 * Math.PI * (520 + t * 1400) * t) * 0.45 * tickEnv +
          Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 8) * 0.25);
    }
    return out;
  }

  if (key === 'flip') {
    const len = Math.floor(sr * 0.3);
    const out = new Float32Array(len);
    const notes = [587.33, 739.99, 880, 1174.66];
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const idx = Math.min(3, Math.floor(t / 0.072));
      out[i] = Math.sin(2 * Math.PI * notes[idx] * t) * Math.exp(-(t - idx * 0.072) * 10) * 0.45;
    }
    return out;
  }

  if (key === 'milestone') {
    const len = Math.floor(sr * 0.26);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.sin(2 * Math.PI * 659.25 * t) + Math.sin(2 * Math.PI * 987.77 * t)) *
        Math.exp(-t * 9) *
        0.3;
    }
    return out;
  }

  if (key === 'rev') {
    const len = Math.floor(sr * 0.12);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (120 + t * 320) * t) * Math.exp(-t * 14) * 0.35;
    }
    return out;
  }

  // Comic HEAD BONK metallic clonk
  const len = Math.floor(sr * 0.32);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    out[i] =
      (noise() * Math.exp(-t * 18) * 0.45 +
        Math.sin(2 * Math.PI * (340 - t * 620) * t) * Math.exp(-t * 9) * 0.55) *
      0.82;
  }
  return out;
}

async function ensureInitialized(): Promise<void> {
  if (!isExponentAvAvailable()) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const expoAv = require('expo-av') as { Audio?: typeof ExpoAudioNamespace };
      const AudioMod = expoAv?.Audio;
      if (!AudioMod) return;

      await AudioMod.setAudioModeAsync({
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      const keys: HillSoundKey[] = ['cap', 'key', 'flip', 'milestone', 'bonk', 'rev'];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: 0.55 }
            );
            cachedSounds[k] = sound;
          } catch {}
        })
      );
    } catch {}
  })();

  return initPromise;
}

export const HillSound = {
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  preload: () => {
    void ensureInitialized();
  },
  play: async (key: HillSoundKey) => {
    if (!soundEnabled) return;
    await ensureInitialized();
    const snd = cachedSounds[key];
    if (!snd) return;
    try {
      await snd.setPositionAsync(0);
      await snd.playAsync();
    } catch {}
  },
  dispose: async () => {
    for (const s of Object.values(cachedSounds)) {
      try {
        await s?.unloadAsync();
      } catch {}
    }
  },
};
