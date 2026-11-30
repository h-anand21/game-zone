// ============================================================
// Fun Race 3D — Crash-Safe Parkour Audio (Zero top-level expo-av)
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

type RaceSoundKey = 'go' | 'boost' | 'knock' | 'win' | 'step';
type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<RaceSoundKey, SoundInstance>> = {};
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

function synthesizeSample(key: RaceSoundKey): Float32Array {
  const sr = 16000;
  let prng = 7913;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'go') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * 660 * t) * Math.exp(-t * 11) * 0.48;
    }
    return out;
  }

  if (key === 'boost') {
    const len = Math.floor(sr * 0.2);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (420 + t * 1800) * t) * Math.exp(-t * 10) * 0.45;
    }
    return out;
  }

  if (key === 'knock') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (noise() * Math.exp(-t * 14) * 0.4 +
          Math.sin(2 * Math.PI * (220 - t * 380) * t) * Math.exp(-t * 12) * 0.55) *
        0.8;
    }
    return out;
  }

  if (key === 'step') {
    const len = Math.floor(sr * 0.08);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 36) * 0.3;
    }
    return out;
  }

  // Victory Triad
  const len = Math.floor(sr * 0.36);
  const out = new Float32Array(len);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(3, Math.floor(t / 0.085));
    out[i] =
      Math.sin(2 * Math.PI * notes[idx] * t) * Math.exp(-(t - idx * 0.085) * 11) * 0.45;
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

      const keys: RaceSoundKey[] = ['go', 'boost', 'knock', 'win', 'step'];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: 0.58 }
            );
            cachedSounds[k] = sound;
          } catch {}
        })
      );
    } catch {}
  })();

  return initPromise;
}

function replay(key: RaceSoundKey): void {
  if (!soundEnabled) return;
  const s = cachedSounds[key];
  if (s) {
    s.setPositionAsync(0)
      .then(() => s.playAsync())
      .catch(() => {});
  }
}

export const RaceSound = {
  init: () => {
    ensureInitialized().catch(() => {});
  },
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  playGo: () => replay('go'),
  playBoost: () => replay('boost'),
  playKnockout: () => replay('knock'),
  playWin: () => replay('win'),
  playStep: () => replay('step'),
  dispose: () => {
    const keys = Object.keys(cachedSounds) as RaceSoundKey[];
    keys.forEach((k) => {
      cachedSounds[k]?.unloadAsync().catch(() => {});
      delete cachedSounds[k];
    });
    initPromise = null;
  },
};
