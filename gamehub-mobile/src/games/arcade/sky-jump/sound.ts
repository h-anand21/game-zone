// ============================================================
// Race Master 3D — Crash-Safe Engine, Nitro & Impact SFX
// Guards ExponentAV before touching expo-av on Expo Go SDK 57.
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

export type RaceMasterSoundKey = 'boost' | 'smash' | 'hit' | 'overtake' | 'win';
type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<RaceMasterSoundKey, SoundInstance>> = {};
const lastPlayedAt: Partial<Record<RaceMasterSoundKey, number>> = {};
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

function synthesizeSample(key: RaceMasterSoundKey): Float32Array {
  const sr = 16000;
  let prng = 8191;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'boost') {
    const len = Math.floor(sr * 0.25);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 10) * 0.28 +
          Math.sin(2 * Math.PI * (340 + t * 1850) * t) * Math.exp(-t * 8) * 0.5) *
        0.75;
    }
    return out;
  }

  if (key === 'smash') {
    const len = Math.floor(sr * 0.2);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 18) * 0.55 +
          Math.sin(2 * Math.PI * (840 - t * 2400) * t) * Math.exp(-t * 14) * 0.45) *
        0.8;
    }
    return out;
  }

  if (key === 'hit') {
    const len = Math.floor(sr * 0.24);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 14) * 0.45 +
          Math.sin(2 * Math.PI * (220 - t * 400) * t) * Math.exp(-t * 10) * 0.55) *
        0.8;
    }
    return out;
  }

  if (key === 'overtake') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (540 + t * 1200) * t) * Math.exp(-t * 16) * 0.32;
    }
    return out;
  }

  // Victory Checkered Fanfare
  const len = Math.floor(sr * 0.38);
  const out = new Float32Array(len);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(3, Math.floor(t / 0.09));
    out[i] =
      Math.sin(2 * Math.PI * notes[idx] * t) *
      Math.exp(-(t - idx * 0.09) * 10) *
      0.46;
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

      const keys: RaceMasterSoundKey[] = [
        'boost',
        'smash',
        'hit',
        'overtake',
        'win',
      ];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: 0.54 }
            );
            cachedSounds[k] = sound;
          } catch {}
        })
      );
    } catch {}
  })();

  return initPromise;
}

export const RaceMasterSound = {
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  preload: () => {
    void ensureInitialized();
  },
  play: async (key: RaceMasterSoundKey) => {
    if (!soundEnabled) return;
    const now = Date.now();
    if (now - (lastPlayedAt[key] ?? 0) < 120) return;
    lastPlayedAt[key] = now;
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
