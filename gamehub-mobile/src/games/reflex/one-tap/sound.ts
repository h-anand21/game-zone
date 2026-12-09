// ============================================================
// Rope Bottle Shot — Crash-Safe Synthesized Pistol Audio
// Avoids top-level expo-av import so SDK 57 Expo Go builds
// without ExponentAV never throw during module load.
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

type RopeSoundKey = 'shot' | 'shatter' | 'armor' | 'trap' | 'win' | 'empty';
type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<RopeSoundKey, SoundInstance>> = {};
const lastPlayedAt: Partial<Record<RopeSoundKey, number>> = {};
const ROPE_SOUND_COOLDOWN_MS: Record<RopeSoundKey, number> = {
  shot: 75,
  shatter: 75,
  armor: 95,
  trap: 110,
  empty: 120,
  win: 220,
};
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

function synthesizeSample(key: RopeSoundKey): Float32Array {
  const sr = 16000;
  let prng = 5113;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'shot') {
    const len = Math.floor(sr * 0.13);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.exp(-t * 48) * noise() * 0.78 +
          Math.sin(2 * Math.PI * (160 - t * 720) * t) * Math.exp(-t * 32) * 0.55) *
        0.85;
    }
    return out;
  }

  if (key === 'shatter') {
    const len = Math.floor(sr * 0.18);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const ring =
        (Math.sin(2 * Math.PI * 2100 * t) + 0.65 * Math.sin(2 * Math.PI * 3150 * t)) *
        Math.exp(-t * 24);
      out[i] = (ring * 0.28 + noise() * Math.exp(-t * 30) * 0.32) * 0.9;
    }
    return out;
  }

  if (key === 'armor') {
    const len = Math.floor(sr * 0.12);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * 1120 * t) * Math.exp(-t * 28) * 0.48;
    }
    return out;
  }

  if (key === 'empty' || key === 'trap') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        Math.sin(2 * Math.PI * (key === 'empty' ? 420 : 210) * t) *
        Math.exp(-t * 22) *
        0.45;
    }
    return out;
  }

  // Stage Clear
  const len = Math.floor(sr * 0.34);
  const out = new Float32Array(len);
  const notes = [523.25, 659.25, 783.99];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(2, Math.floor(t / 0.095));
    out[i] =
      Math.sin(2 * Math.PI * notes[idx] * t) * Math.exp(-(t - idx * 0.095) * 10) * 0.45;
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

      const keys: RopeSoundKey[] = ['shot', 'shatter', 'armor', 'trap', 'win', 'empty'];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: k === 'shot' ? 0.55 : 0.62 }
            );
            cachedSounds[k] = sound;
          } catch {}
        })
      );
    } catch {}
  })();

  return initPromise;
}

function replay(key: RopeSoundKey): void {
  if (!soundEnabled) return;
  const now = Date.now();
  const last = lastPlayedAt[key] ?? 0;
  if (now - last < ROPE_SOUND_COOLDOWN_MS[key]) return;
  const s = cachedSounds[key];
  if (s) {
    lastPlayedAt[key] = now;
    s.setPositionAsync(0)
      .then(() => s.playAsync())
      .catch(() => {});
  }
}

export const RopeSound = {
  init: () => {
    ensureInitialized().catch(() => {});
  },
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  playShot: () => replay('shot'),
  playShatter: () => replay('shatter'),
  playArmor: () => replay('armor'),
  playTrap: () => replay('trap'),
  playWin: () => replay('win'),
  playEmpty: () => replay('empty'),
  dispose: () => {
    const keys = Object.keys(cachedSounds) as RopeSoundKey[];
    keys.forEach((k) => {
      cachedSounds[k]?.unloadAsync().catch(() => {});
      delete cachedSounds[k];
    });
    initPromise = null;
  },
};
