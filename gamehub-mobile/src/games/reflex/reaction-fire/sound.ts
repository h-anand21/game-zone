// ============================================================
// Hunter Assassin — Crash-Safe Synthesized Tactical SFX
// Guards Expo Go / native builds lacking ExponentAV before loading expo-av.
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

export type HunterSoundKey =
  | 'slash'
  | 'gem'
  | 'shield'
  | 'alert'
  | 'shot'
  | 'laser'
  | 'win';

type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<HunterSoundKey, SoundInstance>> = {};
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

function synthesizeSample(key: HunterSoundKey): Float32Array {
  const sr = 16000;
  let prng = 4219;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'slash') {
    const len = Math.floor(sr * 0.16);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 22) * 0.55 +
          Math.sin(2 * Math.PI * (900 - t * 3200) * t) * Math.exp(-t * 18) * 0.45) *
        0.75;
    }
    return out;
  }

  if (key === 'gem') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const freq = t < 0.08 ? 880 : 1318.5;
      out[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 11) * 0.45;
    }
    return out;
  }

  if (key === 'shield') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.sin(2 * Math.PI * 310 * t) + Math.sin(2 * Math.PI * 465 * t) * 0.7) *
        Math.exp(-t * 12) *
        0.42;
    }
    return out;
  }

  if (key === 'alert') {
    const len = Math.floor(sr * 0.18);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (640 + t * 900) * t) * Math.exp(-t * 10) * 0.36;
    }
    return out;
  }

  if (key === 'shot') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 26) * 0.65 +
          Math.sin(2 * Math.PI * (190 - t * 600) * t) * Math.exp(-t * 20) * 0.5) *
        0.78;
    }
    return out;
  }

  if (key === 'laser') {
    const len = Math.floor(sr * 0.2);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * 165 * t) * Math.exp(-t * 12) * 0.52;
    }
    return out;
  }

  // Mission Complete triad
  const len = Math.floor(sr * 0.36);
  const out = new Float32Array(len);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(3, Math.floor(t / 0.085));
    out[i] =
      Math.sin(2 * Math.PI * notes[idx] * t) *
      Math.exp(-(t - idx * 0.085) * 11) *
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

      const keys: HunterSoundKey[] = [
        'slash',
        'gem',
        'shield',
        'alert',
        'shot',
        'laser',
        'win',
      ];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: 0.56 }
            );
            cachedSounds[k] = sound;
          } catch {
            // Silently ignore unsupported audio codecs
          }
        })
      );
    } catch {
      // Headless / simulator safe fallback
    }
  })();

  return initPromise;
}

export const HunterSound = {
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  preload: () => {
    void ensureInitialized();
  },
  play: async (key: HunterSoundKey) => {
    if (!soundEnabled) return;
    await ensureInitialized();
    const snd = cachedSounds[key];
    if (!snd) return;
    try {
      await snd.setPositionAsync(0);
      await snd.playAsync();
    } catch {
      // Ignore playback race errors
    }
  },
  dispose: async () => {
    const entries = Object.values(cachedSounds);
    for (const s of entries) {
      try {
        await s?.unloadAsync();
      } catch {}
    }
  },
};
