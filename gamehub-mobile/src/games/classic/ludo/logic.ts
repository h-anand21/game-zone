// ============================================================
// Shark Dodge 3D — 60fps River Rush Engine & Wave Spawner
// Pure deterministic TypeScript: zero React/RN imports.
// ============================================================

import { getBoatSkinById } from './themes';
import type {
  BoatSkinId,
  RiverCoin,
  RiverGameState,
  RiverThemeId,
  SharkEntity,
  SharkKind,
} from './types';

export type RiverEventType = 'dodge' | 'coin' | 'shieldBreak' | 'crash';

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export function computeBankWidth(screenWidth: number): number {
  return Math.round(Math.max(46, Math.min(76, screenWidth * 0.148)));
}

function clampBoatX(x: number, screenWidth: number, bankWidth: number): number {
  const margin = bankWidth + 24;
  return Math.max(margin, Math.min(screenWidth - margin, x));
}

function nextWaveRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createRiverGameState(
  screenWidth: number,
  screenHeight: number,
  skinId: BoatSkinId = 'coral_cruiser',
  themeId: RiverThemeId = 'emerald_jungle',
  bestScore = 0
): RiverGameState {
  const w = Math.max(300, screenWidth);
  const h = Math.max(500, screenHeight);
  const bankWidth = computeBankWidth(w);
  const skin = getBoatSkinById(skinId);
  const centerX = w * 0.5;
  const boatY = Math.round(h * 0.67);

  // Showcase starter shark hovering ahead (exact 00:00 video match)
  const initialShark: SharkEntity = {
    id: nextUid('shk'),
    kind: 'great_white',
    x: bankWidth + (w - bankWidth * 2) * 0.28,
    y: h * 0.17,
    baseX: bankWidth + (w - bankWidth * 2) * 0.28,
    speedMult: 1.0,
    swayAmp: 4,
    swayFreq: 2.2,
    phase: 0.4,
    scale: 1.0,
    dodged: false,
  };

  return {
    status: 'ready',
    screenWidth: w,
    screenHeight: h,
    bankWidth,
    boat: {
      x: centerX,
      y: boatY,
      targetX: centerX,
      vx: 0,
      tiltRad: 0,
      hasShield: skin.startsWithShield,
      shieldBrokenTimer: 0,
      bobPhase: 0,
    },
    dodged: 0,
    bestScore,
    coinsThisRun: 0,
    scrollDist: 0,
    stageTime: 0,
    riverSpeed: 278,
    spawnTimer: 0.72,
    wakeTimer: 0,
    coinTimer: 3.1,
    waveIndex: 1,
    sharks: [initialShark],
    wakes: [],
    popups: [],
    coins: [],
    splashes: [],
    skinId: skin.id,
    themeId,
    shakeTimer: 0,
  };
}

export function steerBoatByDelta(
  state: RiverGameState,
  deltaX: number
): RiverGameState {
  if (state.status === 'gameover') return state;
  const nextTarget = clampBoatX(
    state.boat.targetX + deltaX,
    state.screenWidth,
    state.bankWidth
  );
  return {
    ...state,
    status: 'playing',
    boat: {
      ...state.boat,
      targetX: nextTarget,
    },
  };
}

function spawnSharkWave(state: RiverGameState): void {
  const { screenWidth, bankWidth, waveIndex, dodged } = state;
  const playableLeft = bankWidth + 28;
  const playableRight = screenWidth - bankWidth - 28;
  const span = Math.max(80, playableRight - playableLeft);

  const r1 = nextWaveRand(waveIndex * 3 + 1);
  const r2 = nextWaveRand(waveIndex * 3 + 2);
  const r3 = nextWaveRand(waveIndex * 3 + 3);

  const pickKind = (): SharkKind => {
    if (dodged >= 15 && r3 > 0.72) return 'tiger';
    return r2 > 0.45 ? 'great_white' : 'reef';
  };

  // Escalate from single sharks -> twin side-by-side channel gates
  const useTwinGate =
    (dodged >= 3 && r1 > 0.42) || (dodged >= 18 && r1 > 0.25);

  if (useTwinGate) {
    // Place two sharks with guaranteed threadable >= 74px horizontal clearance
    const pattern = Math.floor(r2 * 3);
    const lanes =
      pattern === 0
        ? [playableLeft + span * 0.14, playableLeft + span * 0.52]
        : pattern === 1
        ? [playableLeft + span * 0.48, playableLeft + span * 0.86]
        : [playableLeft + span * 0.14, playableLeft + span * 0.86];

    lanes.forEach((lx, idx) => {
      const kind = pickKind();
      state.sharks.push({
        id: nextUid('shk'),
        kind,
        x: lx,
        baseX: lx,
        y: -58 - idx * 8,
        speedMult: kind === 'tiger' ? 1.18 : 1.0,
        swayAmp: dodged >= 10 ? 7 : 3,
        swayFreq: 2.1 + idx * 0.4,
        phase: idx * 1.4,
        scale: kind === 'reef' ? 0.94 : 1.04,
        dodged: false,
      });
    });
  } else {
    const laneX = playableLeft + r2 * span;
    const kind = pickKind();
    state.sharks.push({
      id: nextUid('shk'),
      kind,
      x: laneX,
      baseX: laneX,
      y: -58,
      speedMult: kind === 'tiger' ? 1.24 : 0.98 + r3 * 0.1,
      swayAmp: dodged >= 8 ? 14 : 6,
      swayFreq: 2.4,
      phase: r3 * Math.PI * 2,
      scale: kind === 'tiger' ? 1.06 : 1.0,
      dodged: false,
    });
  }

  state.waveIndex += 1;
}

function checkBoatSharkCollision(
  boatX: number,
  boatY: number,
  shark: SharkEntity
): boolean {
  // Fair elliptical torso hitboxes ignoring wake spray and outer fin tips
  const dx = Math.abs(boatX - shark.x);
  const dy = Math.abs(boatY - shark.y);
  const hitHalfW = 14 + 10 * shark.scale;
  const hitHalfH = 22 + 23 * shark.scale;
  if (dx > hitHalfW || dy > hitHalfH) return false;
  const norm = (dx * dx) / (hitHalfW * hitHalfW) + (dy * dy) / (hitHalfH * hitHalfH);
  return norm <= 0.86;
}

export function stepRiverTick(
  prevState: RiverGameState,
  rawDt: number
): { state: RiverGameState; events: RiverEventType[] } {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const events: RiverEventType[] = [];

  if (prevState.status === 'gameover') {
    if (prevState.splashes.length === 0 && prevState.shakeTimer <= 0) {
      return { state: prevState, events };
    }
    const splashes = prevState.splashes
      .map((s) => ({
        ...s,
        x: s.x + s.vx * dt,
        y: s.y + s.vy * dt,
        life: s.life - dt,
      }))
      .filter((s) => s.life > 0);
    return {
      state: {
        ...prevState,
        shakeTimer: Math.max(0, prevState.shakeTimer - dt),
        splashes,
      },
      events,
    };
  }

  // Gentle idle water shimmer before first drag
  if (prevState.status === 'ready') {
    return {
      state: {
        ...prevState,
        stageTime: prevState.stageTime + dt,
        scrollDist: prevState.scrollDist + 95 * dt,
        boat: {
          ...prevState.boat,
          bobPhase: prevState.boat.bobPhase + dt * 3.5,
        },
      },
      events,
    };
  }

  const skin = getBoatSkinById(prevState.skinId);
  const state: RiverGameState = {
    ...prevState,
    stageTime: prevState.stageTime + dt,
    shakeTimer: Math.max(0, prevState.shakeTimer - dt),
    boat: {
      ...prevState.boat,
      shieldBrokenTimer: Math.max(0, prevState.boat.shieldBrokenTimer - dt),
      bobPhase: prevState.boat.bobPhase + dt * 6,
    },
    sharks: prevState.sharks.map((s) => ({ ...s })),
    wakes: prevState.wakes.map((w) => ({ ...w })),
    popups: prevState.popups.map((p) => ({ ...p })),
    coins: prevState.coins.map((c) => ({ ...c })),
    splashes: prevState.splashes.map((sp) => ({ ...sp })),
  };

  // 1. Escalate River Speed Smoothly
  state.riverSpeed = 278 + Math.min(200, state.dodged * 2.9);
  state.scrollDist += state.riverSpeed * dt;

  // 2. Smooth 1:1 Drag Boat Steering & Turn Lean
  const diffX = state.boat.targetX - state.boat.x;
  const stepX = diffX * Math.min(1, dt * 19 * skin.agilityMult);
  state.boat.vx = stepX / dt;
  state.boat.x += stepX;

  const targetTilt = Math.max(-0.34, Math.min(0.34, state.boat.vx * 0.0014));
  state.boat.tiltRad += (targetTilt - state.boat.tiltRad) * Math.min(1, dt * 16);

  // 3. Emit Twin Stern Foamy Wake Droplets
  state.wakeTimer -= dt;
  if (state.wakeTimer <= 0) {
    state.wakeTimer = 0.032;
    const cos = Math.cos(state.boat.tiltRad);
    const sin = Math.sin(state.boat.tiltRad);
    const sternY = 23;
    for (const side of [-8.5, 8.5]) {
      const wx = state.boat.x + side * cos - sternY * sin;
      const wy = state.boat.y + side * sin + sternY * cos;
      state.wakes.push({
        id: nextUid('wk'),
        x: wx,
        y: wy,
        angle: state.boat.tiltRad,
        life: 0.78,
        maxLife: 0.78,
        width: 3.4,
        length: 12,
      });
    }
  }

  for (const w of state.wakes) {
    w.y += state.riverSpeed * 0.94 * dt;
    w.life -= dt;
    w.width += dt * 1.4;
  }
  state.wakes = state.wakes.filter((w) => w.life > 0 && w.y < state.screenHeight + 40);

  // 4. Spawn Shark Formations & Optional River Coins
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnSharkWave(state);
    const interval = Math.max(0.56, 1.18 - state.dodged * 0.011);
    state.spawnTimer = interval;
  }

  state.coinTimer -= dt;
  if (state.coinTimer <= 0) {
    state.coinTimer = 3.4 + nextWaveRand(state.waveIndex + 9) * 2.2;
    const playable = state.screenWidth - state.bankWidth * 2 - 56;
    const coinX =
      state.bankWidth +
      28 +
      nextWaveRand(state.waveIndex * 5 + 3) * Math.max(40, playable);
    const coin: RiverCoin = {
      id: nextUid('cn'),
      x: coinX,
      y: -36,
      phase: 0,
      collected: false,
    };
    state.coins.push(coin);
  }

  // 5. Update Coins
  for (const coin of state.coins) {
    coin.y += state.riverSpeed * 0.92 * dt;
    coin.phase += dt * 6;
    if (
      !coin.collected &&
      Math.hypot(coin.x - state.boat.x, coin.y - state.boat.y) <= 30
    ) {
      coin.collected = true;
      const bonus = Math.round(5 * skin.coinBonusMult);
      state.coinsThisRun += bonus;
      state.popups.push({
        id: nextUid('pop'),
        x: coin.x,
        y: coin.y - 14,
        text: `+${bonus}`,
        color: '#FACC15',
        life: 0.85,
        maxLife: 0.85,
      });
      events.push('coin');
    }
  }
  state.coins = state.coins.filter(
    (c) => !c.collected && c.y < state.screenHeight + 50
  );

  // 6. Update Swimming Sharks, `+1` Dodged Detection & Hull Collisions
  const remainingSharks: SharkEntity[] = [];
  for (const shark of state.sharks) {
    shark.y += state.riverSpeed * shark.speedMult * dt;
    shark.phase += shark.swayFreq * dt;
    const desiredX = shark.baseX + Math.sin(shark.phase) * shark.swayAmp;
    shark.x = Math.max(
      state.bankWidth + 20,
      Math.min(state.screenWidth - state.bankWidth - 20, desiredX)
    );

    // Check Stern Pass -> Increment DODGED + Upper-Center `+1` Popup!
    if (!shark.dodged && shark.y > state.boat.y + 34) {
      shark.dodged = true;
      state.dodged += 1;
      state.bestScore = Math.max(state.bestScore, state.dodged);
      state.coinsThisRun += Math.round(2 * skin.coinBonusMult);
      state.popups.push({
        id: nextUid('pop'),
        x: state.screenWidth * 0.5,
        y: state.screenHeight * 0.31,
        text: '+1',
        color: '#FFFFFF',
        life: 0.68,
        maxLife: 0.68,
      });
      events.push('dodge');
    }

    // Check Hull Collision
    if (checkBoatSharkCollision(state.boat.x, state.boat.y, shark)) {
      if (state.boat.hasShield) {
        state.boat.hasShield = false;
        state.boat.shieldBrokenTimer = 0.55;
        state.shakeTimer = 0.25;
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          state.splashes.push({
            id: nextUid('sp'),
            x: state.boat.x,
            y: state.boat.y,
            vx: Math.cos(ang) * 155,
            vy: Math.sin(ang) * 155,
            life: 0.45,
            size: 6,
            color: '#38BDF8',
          });
        }
        events.push('shieldBreak');
        continue; // Shield shatters shark safely!
      }

      if (state.boat.shieldBrokenTimer <= 0) {
        state.status = 'gameover';
        state.shakeTimer = 0.42;
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2;
          state.splashes.push({
            id: nextUid('sp'),
            x: state.boat.x,
            y: state.boat.y,
            vx: Math.cos(ang) * (110 + (i % 3) * 45),
            vy: Math.sin(ang) * (110 + (i % 3) * 45),
            life: 0.55,
            size: 5 + (i % 3) * 2,
            color: i % 2 === 0 ? '#F8FAFC' : '#FB923C',
          });
        }
        events.push('crash');
      }
    }

    if (shark.y < state.screenHeight + 90) {
      remainingSharks.push(shark);
    }
  }
  state.sharks = remainingSharks;

  // 7. Animate Popups & Splashes
  for (const p of state.popups) {
    p.y -= 34 * dt;
    p.life -= dt;
  }
  state.popups = state.popups.filter((p) => p.life > 0);

  for (const s of state.splashes) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
  }
  state.splashes = state.splashes.filter((s) => s.life > 0);

  return { state, events };
}
