// ============================================================
// Tower War - Tactical Conquest — Crash-Safe Synthesized SFX
// Dynamically loads expo-av only when ExponentAV is present so
// Expo Go / SDK 57 builds never fail at import time, with strict
// per-cue cooldowns to prevent Android AudioTrack stutter.
// ============================================================

import { NativeModules } from 'react-native';
import type { Audio as ExpoAudioNamespace } from 'expo-av';

export type TowerSoundKey =
  | 'connect'
  | 'cut'
  | 'tank'
  | 'clash'
  | 'turret'
  | 'rocket'
  | 'boom'
  | 'upgrade'
  | 'capture'
  | 'lost'
  | 'victory'
  | 'defeat';

type SoundInstance = InstanceType<typeof ExpoAudioNamespace.Sound>;

let soundEnabled = true;
const cachedSounds: Partial<Record<TowerSoundKey, SoundInstance>> = {};
const lastPlayedAt: Partial<Record<TowerSoundKey, number>> = {};
let initPromise: Promise<void> | null = null;

const COOLDOWNS_MS: Record<TowerSoundKey, number> = {
  connect: 60,
  cut: 75,
  tank: 150,
  clash: 115,
  turret: 150,
  rocket: 140,
  boom: 130,
  upgrade: 160,
  capture: 140,
  lost: 200,
  victory: 400,
  defeat: 400,
};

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

function synthesizeSample(key: TowerSoundKey): Float32Array {
  const sr = 16000;
  let prng = 7919;
  const noise = () => {
    prng = (prng * 16807) % 2147483647;
    return prng / 1073741823.5 - 1;
  };

  if (key === 'connect') {
    const len = Math.floor(sr * 0.085);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const f = 520 + t * 2400;
      out[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 36) * 0.46;
    }
    return out;
  }

  if (key === 'cut') {
    const len = Math.floor(sr * 0.09);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const f = 1400 - t * 6500;
      out[i] =
        (Math.sin(2 * Math.PI * f * t) * 0.45 + noise() * 0.4) * Math.exp(-t * 34);
    }
    return out;
  }

  if (key === 'tank') {
    const len = Math.floor(sr * 0.14);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.sin(2 * Math.PI * 115 * t) * 0.55 +
          Math.sin(2 * Math.PI * 420 * t) * 0.2 +
          noise() * 0.25) *
        Math.exp(-t * 22);
    }
    return out;
  }

  if (key === 'clash') {
    const len = Math.floor(sr * 0.065);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = (noise() * 0.55 + Math.sin(2 * Math.PI * 360 * t) * 0.35) * Math.exp(-t * 48);
    }
    return out;
  }

  if (key === 'turret') {
    const len = Math.floor(sr * 0.075);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const f = 980 - t * 4800;
      out[i] = (Math.sin(2 * Math.PI * f * t) * 0.4 + noise() * 0.3) * Math.exp(-t * 40);
    }
    return out;
  }

  if (key === 'rocket') {
    const len = Math.floor(sr * 0.16);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const f = 260 + t * 1400;
      out[i] = (Math.sin(2 * Math.PI * f * t) * 0.32 + noise() * 0.35) * Math.exp(-t * 14);
    }
    return out;
  }

  if (key === 'boom') {
    const len = Math.floor(sr * 0.26);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] =
        (Math.sin(2 * Math.PI * (90 - t * 160) * t) * 0.65 + noise() * 0.6) *
        Math.exp(-t * 12);
    }
    return out;
  }

  if (key === 'upgrade') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    const freqs = [587.33, 739.99, 880];
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const idx = Math.min(2, Math.floor(t / 0.065));
      out[i] = Math.sin(2 * Math.PI * freqs[idx] * t) * Math.exp(-(t - idx * 0.065) * 14) * 0.45;
    }
    return out;
  }

  if (key === 'capture') {
    const len = Math.floor(sr * 0.24);
    const out = new Float32Array(len);
    const freqs = [523.25, 783.99];
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const idx = t < 0.09 ? 0 : 1;
      out[i] = Math.sin(2 * Math.PI * freqs[idx] * t) * Math.exp(-(t - idx * 0.09) * 12) * 0.5;
    }
    return out;
  }

  if (key === 'lost') {
    const len = Math.floor(sr * 0.22);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] = Math.sin(2 * Math.PI * (340 - t * 480) * t) * Math.exp(-t * 11) * 0.45;
    }
    return out;
  }

  if (key === 'defeat') {
    const len = Math.floor(sr * 0.36);
    const out = new Float32Array(len);
    const freqs = [392, 349.23, 293.66];
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const idx = Math.min(2, Math.floor(t / 0.11));
      out[i] = Math.sin(2 * Math.PI * freqs[idx] * t) * Math.exp(-(t - idx * 0.11) * 9) * 0.45;
    }
    return out;
  }

  // Victory March Triad
  const len = Math.floor(sr * 0.38);
  const out = new Float32Array(len);
  const freqs = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(3, Math.floor(t / 0.085));
    out[i] = Math.sin(2 * Math.PI * freqs[idx] * t) * Math.exp(-(t - idx * 0.085) * 10) * 0.45;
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

      const keys = Object.keys(COOLDOWNS_MS) as TowerSoundKey[];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const uri = buildMonoWavDataUri(synthesizeSample(k));
            const { sound } = await AudioMod.Sound.createAsync(
              { uri },
              { volume: k === 'clash' || k === 'turret' ? 0.35 : 0.56 }
            );
            cachedSounds[k] = sound;
          } catch {}
        })
      );
    } catch {}
  })();

  return initPromise;
}

function replay(key: TowerSoundKey): void {
  if (!soundEnabled) return;
  const now = Date.now();
  const prev = lastPlayedAt[key] ?? 0;
  if (now - prev < COOLDOWNS_MS[key]) return;

  const s = cachedSounds[key];
  if (s) {
    lastPlayedAt[key] = now;
    s.setPositionAsync(0)
      .then(() => s.playAsync())
      .catch(() => {});
  }
}

export const TowerSound = {
  init: () => {
    ensureInitialized().catch(() => {});
  },
  setEnabled: (enabled: boolean) => {
    soundEnabled = enabled;
  },
  playConnect: () => replay('connect'),
  playCut: () => replay('cut'),
  playTank: () => replay('tank'),
  playClash: () => replay('clash'),
  playTurret: () => replay('turret'),
  playRocket: () => replay('rocket'),
  playBoom: () => replay('boom'),
  playUpgrade: () => replay('upgrade'),
  playCapture: () => replay('capture'),
  playLost: () => replay('lost'),
  playVictory: () => replay('victory'),
  playDefeat: () => replay('defeat'),
  dispose: () => {
    const keys = Object.keys(cachedSounds) as TowerSoundKey[];
    keys.forEach((k) => {
      cachedSounds[k]?.unloadAsync().catch(() => {});
      delete cachedSounds[k];
    });
    initPromise = null;
  },
};
