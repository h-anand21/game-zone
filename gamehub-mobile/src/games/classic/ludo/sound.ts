// ============================================================
// Shark Dodge 3D — Crash-Safe River & Splash SFX (Zero top-level expo-av)
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

export type RiverSoundKey = 'dodge' | 'coin' | 'shield' | 'crash' | 'start';
type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<RiverSoundKey, SoundInstance>> = {};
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

function synthesizeSample(key: RiverSoundKey): Float32Array {
  const sr = 16000;
  let prng = 5817;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'dodge') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (620 + t * 1400) * t) * Math.exp(-t * 16) * 0.36;
    }
    return out;
  }

  if (key === 'coin') {
    const len = Math.floor(sr * 0.2);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const f = t < 0.07 ? 987.77 : 1318.51;
      out[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 12) * 0.42;
    }
    return out;
  }

  if (key === 'shield') {
    const len = Math.floor(sr * 0.24);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.sin(2 * Math.PI * 520 * t) + Math.sin(2 * Math.PI * 340 * t)) *
        Math.exp(-t * 10) *
        0.38;
    }
    return out;
  }

  if (key === 'start') {
    const len = Math.floor(sr * 0.18);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 15) * 0.35 +
          Math.sin(2 * Math.PI * (180 + t * 700) * t) * Math.exp(-t * 10) * 0.42) *
        0.7;
    }
    return out;
  }

  // Crash splash impact
  const len = Math.floor(sr * 0.28);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    out[i] =
      (noise() * Math.exp(-t * 9) * 0.6 +
        Math.sin(2 * Math.PI * (190 - t * 380) * t) * Math.exp(-t * 11) * 0.55) *
      0.8;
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

      const keys: RiverSoundKey[] = ['dodge', 'coin', 'shield', 'crash', 'start'];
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

export const RiverSound = {
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  preload: () => {
    void ensureInitialized();
  },
  play: async (key: RiverSoundKey) => {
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
