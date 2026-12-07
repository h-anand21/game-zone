// ============================================================
// Race Master 3D — True Volumetric 1/Z Perspective 3D Engine
// Renders multi-faceted 3D supercars, taillight road trails, cast shadows,
// 3D extruded curbs, stadium grandstands, cyber neon walls, canyon
// guardrails, forest trees, striped 3D tunnels, jump ramps & spinning blades.
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { CIRCUIT_BIOMES } from '../themes';
import { formatOrdinalRank, getCurveAtZ } from '../logic';
import { SEGMENT_STEP } from '../levels';
import type {
  CircuitBiome,
  RaceGameState,
  RacerEntity,
  TrackHazard,
} from '../types';

const DRAW_SEGMENTS = 36;
const CAMERA_DEPTH = 0.88;
const BASE_HALF_ROAD_WORLD = 122;

interface ProjPoint {
  x: number;
  y: number;
  w: number;
  scale: number;
}

function projectPoint(
  worldX: number,
  worldY: number,
  worldZ: number,
  camX: number,
  camY: number,
  camZ: number,
  horizonScreenY: number,
  screenW: number
): ProjPoint {
  const dz = Math.max(8, worldZ - camZ);
  const scale = (CAMERA_DEPTH * screenW * 0.42) / dz;
  return {
    x: screenW * 0.5 + (worldX - camX) * scale,
    y: horizonScreenY - (worldY - camY) * scale,
    w: BASE_HALF_ROAD_WORLD * scale,
    scale,
  };
}

function getShadeVariant(hex: string): { shade: string; highlight: string } {
  const map: Record<string, { shade: string; highlight: string }> = {
    '#FACC15': { shade: '#CA8A04', highlight: '#FEF08A' },
    '#38BDF8': { shade: '#0284C7', highlight: '#BAE6FD' },
    '#EF4444': { shade: '#B91C1C', highlight: '#FCA5A5' },
    '#1E293B': { shade: '#09090B', highlight: '#475569' },
    '#EC4899': { shade: '#9D174D', highlight: '#F9A8D4' },
    '#06B6D4': { shade: '#0E7490', highlight: '#A5F3FC' },
    '#22C55E': { shade: '#15803D', highlight: '#86EFAC' },
    '#A855F7': { shade: '#6B21A8', highlight: '#E9D5FF' },
    '#F97316': { shade: '#C2410C', highlight: '#FED7AA' },
    '#3B82F6': { shade: '#1D4ED8', highlight: '#93C5FD' },
  };
  return map[hex] ?? { shade: '#334155', highlight: '#CBD5E1' };
}

const Supercar3DSvg: React.FC<{
  racer: RacerEntity;
  sx: number;
  sy: number;
  scale: number;
  flameActive: boolean;
  showRankTag: boolean;
  stageTime: number;
}> = ({ racer, sx, sy, scale, flameActive, showRankTag, stageTime }) => {
  const carScale = Math.max(0.16, Math.min(2.35, scale * 0.58));
  const spinDeg =
    racer.spinTimer > 0 ? racer.spinTimer * 660 : (racer.rollAngle * 180) / Math.PI;
  const flamePulse = 1 + Math.sin(stageTime * 44) * 0.16;
  const { shade, highlight } = getShadeVariant(racer.bodyColor);
  const trailLen = racer.speed > 130 ? 34 : 18;

  return (
    <G transform={`translate(${sx}, ${sy}) scale(${carScale})`}>
      {/* Dual Motion-Blurred Taillight Road Streaks (Screenshots 1,3,4,5,6!) */}
      <Polygon
        points={`-22,6 -16,6 -21,${10 + trailLen} -29,${10 + trailLen}`}
        fill="#EF4444"
        opacity={0.28}
      />
      <Polygon
        points={`22,6 16,6 21,${10 + trailLen} 29,${10 + trailLen}`}
        fill="#EF4444"
        opacity={0.28}
      />

      {/* Directional Cast 3D Ground Shadow (shifts cleanly downward when airborne!) */}
      <Polygon
        points="-32,8 28,8 22,22 -38,20"
        fill="#020617"
        opacity={Math.max(0.16, 0.38 - racer.yOffset * 0.004)}
        transform={`translate(${-4 - racer.yOffset * 0.15}, ${4 + racer.yOffset * 0.35})`}
      />

      <G transform={`translate(0, ${-racer.yOffset}) rotate(${spinDeg})`}>
        {/* Multi-Stage Plasma Afterburner Exhaust Jet */}
        {(flameActive || racer.boostTimer > 0) && (
          <G transform={`translate(0, 12) scale(1, ${flamePulse})`}>
            <Polygon
              points="-14,0 14,0 0,58"
              fill={racer.flameColor}
              opacity={0.78}
            />
            <Polygon
              points="-8,0 8,0 0,40"
              fill="#FFFFFF"
              opacity={0.95}
            />
          </G>
        )}

        {/* Wide Racing Tires + Gold/Dark Alloy Rims */}
        <Rect x={-34} y={-2} width={10} height={18} rx={3} fill="#09090B" />
        <Rect x={24} y={-2} width={10} height={18} rx={3} fill="#09090B" />
        <Rect x={-32} y={2} width={3} height={9} fill="#EAB308" opacity={0.65} />
        <Rect x={29} y={2} width={3} height={9} fill="#EAB308" opacity={0.65} />

        {/* Lower Diffuser & Quad Aero Fins */}
        <Polygon points="-26,8 26,8 23,15 -23,15" fill="#0F172A" />
        <Line x1={-12} y1={9} x2={-13} y2={16} stroke="#334155" strokeWidth={2} />
        <Line x1={-4} y1={9} x2={-4} y2={16} stroke="#334155" strokeWidth={2} />
        <Line x1={4} y1={9} x2={4} y2={16} stroke="#334155" strokeWidth={2} />
        <Line x1={12} y1={9} x2={13} y2={16} stroke="#334155" strokeWidth={2} />

        {/* Left & Right Shaded Lower Fender Skirt Facets (3D Side Extrusion) */}
        <Polygon points="-32,5 -28,-16 -21,-12 -25,10" fill={shade} />
        <Polygon points="32,5 28,-16 21,-12 25,10" fill={shade} />

        {/* Center Main Sculpted Supercar Body */}
        <Polygon
          points="-28,-16 -19,-28 19,-28 28,-16 31,4 23,10 -23,10 -31,4"
          fill={racer.bodyColor}
          stroke="#0F172A"
          strokeWidth={1.2}
        />

        {/* Sunlit Upper Haunch Specular Facets */}
        <Polygon points="-25,-12 -17,-25 -10,-22 -18,-6" fill={highlight} opacity={0.75} />
        <Polygon points="25,-12 17,-25 10,-22 18,-6" fill={highlight} opacity={0.75} />

        {/* Sculpted Fastback Engine Louver Grille (5 Slats) */}
        <Polygon points="-13,-20 13,-20 9,2 -9,2" fill="#18181B" />
        <Line x1={-11} y1={-16} x2={11} y2={-16} stroke="#334155" strokeWidth={2} />
        <Line x1={-10} y1={-12} x2={10} y2={-12} stroke="#334155" strokeWidth={2} />
        <Line x1={-8} y1={-8} x2={8} y2={-8} stroke="#334155" strokeWidth={2} />
        <Line x1={-7} y1={-4} x2={7} y2={-4} stroke="#334155" strokeWidth={2} />

        {/* 3D Roof Canopy & Rear Specular Glass */}
        <Polygon points="-12,-28 12,-28 14,-20 -14,-20" fill="#1E293B" />
        <Polygon points="-9,-34 9,-34 12,-28 -12,-28" fill={racer.bodyColor} />
        <Line x1={-8} y1={-32} x2={8} y2={-32} stroke={highlight} strokeWidth={1.6} />

        {/* Sculpted Diamond Crimson LED Tail Lamps + Inner White Spark */}
        <Polygon points="-27,-3 -18,-5 -17,3 -25,4" fill="#DC2626" />
        <Polygon points="27,-3 18,-5 17,3 25,4" fill="#DC2626" />
        <Circle cx={-21} cy={0} r={2.2} fill="#FCA5A5" />
        <Circle cx={21} cy={0} r={2.2} fill="#FCA5A5" />

        {/* Center Central Exhaust / Rain Light */}
        <Circle cx={0} cy={7} r={3.2} fill="#18181B" stroke="#475569" strokeWidth={1.2} />

        {/* GT Racing Wing Spoiler (Azure Wing GT / Crimson / Phantom) */}
        {racer.hasSpoiler && (
          <G>
            <Rect x={-16} y={-21} width={3.5} height={10} fill="#0F172A" />
            <Rect x={12.5} y={-21} width={3.5} height={10} fill="#0F172A" />
            <Polygon
              points="-31,-26 31,-26 27,-19 -27,-19"
              fill={racer.trimColor}
              stroke={highlight}
              strokeWidth={1}
            />
          </G>
        )}
      </G>

      {/* Crisp Floating Rival Position Marker (1ST, 2ND, 3RD) */}
      {showRankTag && (
        <G transform={`translate(0, ${-52 - racer.yOffset})`}>
          <Rect
            x={-21}
            y={-15}
            width={42}
            height={19}
            rx={4}
            fill="#0F172A"
            stroke="#CBD5E1"
            strokeWidth={1.2}
          />
          <SvgText
            x={0}
            y={-2}
            fontSize="11"
            fontWeight="900"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            {formatOrdinalRank(racer.rank).toUpperCase()}
          </SvgText>
        </G>
      )}
    </G>
  );
};

const IsometricCubeSvg: React.FC<{ x: number; y: number; size: number }> = ({
  x,
  y,
  size,
}) => {
  const s = size;
  const dx = s * 0.35;
  const dy = s * 0.28;
  return (
    <G transform={`translate(${x}, ${y})`}>
      {/* Top Facet */}
      <Polygon
        points={`0,${-s} ${s},${-s} ${s + dx},${-s - dy} ${dx},${-s - dy}`}
        fill="#1E293B"
        stroke="#22D3EE"
        strokeWidth={1.6}
      />
      {/* Right Side Facet */}
      <Polygon
        points={`${s},${-s} ${s + dx},${-s - dy} ${s + dx},${-dy} ${s},0`}
        fill="#0F172A"
        stroke="#22D3EE"
        strokeWidth={1.6}
      />
      {/* Front Main Facet */}
      <Rect
        x={0}
        y={-s}
        width={s}
        height={s}
        fill="#020617"
        stroke="#38BDF8"
        strokeWidth={1.8}
      />
    </G>
  );
};

const Hazard3DSvg: React.FC<{
  hazard: TrackHazard;
  center: ProjPoint;
  biome: CircuitBiome;
}> = ({ hazard, center }) => {
  const s = Math.max(0.12, Math.min(2.6, center.scale * 0.56));
  const roadW = center.w;

  if (hazard.smashed) return null;

  if (hazard.type === 'boost_pad') {
    const lx = center.x + hazard.x * roadW * 0.85;
    return (
      <G transform={`translate(${lx}, ${center.y}) scale(${s})`}>
        <Polygon points="-26,14 26,14 18,-16 -18,-16" fill="#064E3B" opacity={0.85} />
        <Path
          d="M -12 8 L 0 -1 L 12 8 M -10 -3 L 0 -12 L 10 -3"
          fill="none"
          stroke="#4ADE80"
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      </G>
    );
  }

  if (hazard.type === 'jump_ramp') {
    const lx = center.x + hazard.x * roadW * 0.8;
    return (
      <G transform={`translate(${lx}, ${center.y}) scale(${s})`}>
        {/* Side shadow steel frame */}
        <Polygon points="-32,12 -32,-2 -24,-22 24,-22 32,-2 32,12" fill="#334155" stroke="#0F172A" strokeWidth={1.6} />
        {/* Inclined Ramp Deck */}
        <Polygon points="-30,10 30,10 22,-22 -22,-22" fill="#64748B" stroke="#FACC15" strokeWidth={2} />
        <Path d="M -12 2 L 0 -10 L 12 2" fill="none" stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
      </G>
    );
  }

  if (hazard.type === 'propeller_arch' || hazard.type === 'piston_rotor') {
    const isPiston = hazard.type === 'piston_rotor';
    const archDark = isPiston ? '#7C2D12' : '#0F172A';
    const archLit = isPiston ? '#EA580C' : '#1D4ED8';
    const rimAccent = isPiston ? '#FACC15' : '#38BDF8';
    const bladeMain = isPiston ? '#F97316' : '#EF4444';
    const bladeShade = isPiston ? '#C2410C' : '#B91C1C';
    const rotDeg = (hazard.angle * 180) / Math.PI;
    const span = roadW * 1.06;

    return (
      <G transform={`translate(${center.x}, ${center.y})`}>
        {/* Extruded 3D Steel Arch Ring */}
        <Path
          d={`M ${-span} 0 A ${span} ${span * 0.92} 0 0 1 ${span} 0`}
          fill="none"
          stroke={archDark}
          strokeWidth={Math.max(6, 26 * s)}
        />
        <Path
          d={`M ${-span} 0 A ${span} ${span * 0.92} 0 0 1 ${span} 0`}
          fill="none"
          stroke={archLit}
          strokeWidth={Math.max(4, 16 * s)}
        />
        <Path
          d={`M ${-span * 0.96} 0 A ${span * 0.96} ${span * 0.88} 0 0 1 ${span * 0.96} 0`}
          fill="none"
          stroke={rimAccent}
          strokeWidth={Math.max(1.5, 4 * s)}
        />

        {/* Rotating 3D Hub & Beveled Rotor Blades */}
        <G transform={`translate(0, ${-span * 0.56}) scale(${s}) rotate(${rotDeg})`}>
          {[0, 120, 240].map((a) => (
            <G key={a} transform={`rotate(${a})`}>
              <Rect x={-9} y={0} width={18} height={114} rx={4} fill={bladeShade} stroke="#0F172A" strokeWidth={1.8} />
              <Rect x={-7} y={0} width={10} height={112} rx={3} fill={bladeMain} />
              <Rect x={-8} y={80} width={16} height={24} fill="#FACC15" opacity={0.85} />
            </G>
          ))}
          <Circle cx={0} cy={0} r={19} fill="#1E293B" stroke={rimAccent} strokeWidth={3} />
          <Circle cx={0} cy={0} r={10} fill={bladeMain} />
        </G>
      </G>
    );
  }

  if (hazard.type === 'tunnel_ring') {
    const r = roadW * 1.12;
    return (
      <G transform={`translate(${center.x}, ${center.y - r * 0.34})`}>
        <Circle
          cx={0}
          cy={0}
          r={r}
          fill="none"
          stroke="#1E3A8A"
          strokeWidth={Math.max(6, 26 * s)}
          opacity={0.9}
        />
        <Circle
          cx={0}
          cy={0}
          r={r * 0.89}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={Math.max(2.5, 9 * s)}
          opacity={0.95}
        />
      </G>
    );
  }

  if (hazard.type === 'cube_wall') {
    const lx = center.x + hazard.x * roadW * 0.85;
    const cubeSz = 16 * s;
    return (
      <G transform={`translate(${lx}, ${center.y})`}>
        <IsometricCubeSvg x={-cubeSz * 1.6} y={0} size={cubeSz} />
        <IsometricCubeSvg x={-cubeSz * 0.5} y={0} size={cubeSz} />
        <IsometricCubeSvg x={cubeSz * 0.6} y={0} size={cubeSz} />
        <IsometricCubeSvg x={-cubeSz * 1.0} y={-cubeSz} size={cubeSz} />
        <IsometricCubeSvg x={cubeSz * 0.1} y={-cubeSz} size={cubeSz} />
        <IsometricCubeSvg x={-cubeSz * 0.45} y={-cubeSz * 2} size={cubeSz} />
      </G>
    );
  }

  // Striped Concrete Construction Barrier
  const bx = center.x + hazard.x * roadW * 0.85;
  return (
    <G transform={`translate(${bx}, ${center.y}) scale(${s})`}>
      <Polygon points="-27,2 -22,-22 22,-22 27,2" fill="#CBD5E1" stroke="#0F172A" strokeWidth={2} />
      <Polygon points="22,-22 29,-26 33,-2 27,2" fill="#64748B" stroke="#0F172A" strokeWidth={1.6} />
      <Rect x={-22} y={-19} width={44} height={7} fill="#FACC15" />
    </G>
  );
};

interface RaceScene3DSvgProps {
  state: RaceGameState;
  width: number;
  height: number;
}

export const RaceScene3DSvg: React.FC<RaceScene3DSvgProps> = React.memo(
  ({ state, width, height }) => {
    const biome = CIRCUIT_BIOMES[state.biomeId];
    const player = state.racers.find((r) => r.isPlayer) ?? state.racers[0];

    const shakeX =
      state.shakeTimer > 0 ? Math.sin(state.stageTime * 68) * state.shakeTimer * 18 : 0;
    const shakeY =
      state.shakeTimer > 0 ? Math.cos(state.stageTime * 56) * state.shakeTimer * 14 : 0;

    // Anchor camera cleanly behind player (dzPlayer = 44 gives crisp lower-third framing!)
    const camZ = player.z - 44;
    const startIdx = Math.max(0, Math.floor(camZ / SEGMENT_STEP));
    const subFrac = (camZ - startIdx * SEGMENT_STEP) / SEGMENT_STEP;

    const elevCurr = state.segments[startIdx]?.elevation ?? 0;
    const elevNext =
      state.segments[Math.min(state.segments.length - 1, startIdx + 1)]?.elevation ??
      elevCurr;
    const smoothCamElev = elevCurr + (elevNext - elevCurr) * subFrac;
    const camY = smoothCamElev + 74;

    const slopeAhead =
      ((state.segments[Math.min(state.segments.length - 1, startIdx + 6)]?.elevation ??
        elevCurr) -
        smoothCamElev) *
      0.55;
    const horizonScreenY = height * 0.42 + slopeAhead;

    // Integrate raw curve first so we can lock road center at player.z smoothly
    const rawCurves: { segIdx: number; z: number; curveOffset: number; elevation: number }[] = [];
    let accumCurve = 0;
    let dxCurve = -(getCurveAtZ(state, camZ) * subFrac * 1.48);
    for (let i = 0; i <= DRAW_SEGMENTS; i++) {
      const idx = Math.min(state.segments.length - 1, startIdx + i);
      const seg = state.segments[idx];
      const z = (startIdx + i) * SEGMENT_STEP;
      const weight = i === 0 ? 1 - subFrac : 1;
      dxCurve += seg.curve * 1.48 * weight;
      accumCurve += dxCurve * weight;
      rawCurves.push({ segIdx: idx, z, curveOffset: accumCurve, elevation: seg.elevation });
    }

    // Interpolate curve offset right at player.z and center camera cleanly on it
    const pSlicePos = Math.max(
      0,
      Math.min(rawCurves.length - 2, (player.z - rawCurves[0].z) / SEGMENT_STEP)
    );
    const pLo = Math.floor(pSlicePos);
    const pT = pSlicePos - pLo;
    const curveAtPlayer =
      rawCurves[pLo].curveOffset +
      (rawCurves[pLo + 1].curveOffset - rawCurves[pLo].curveOffset) * pT;
    const camX = curveAtPlayer + player.x * BASE_HALF_ROAD_WORLD * 0.56;

    const slices = rawCurves.map((rc) => ({
      ...rc,
      proj: projectPoint(
        rc.curveOffset,
        rc.elevation,
        rc.z,
        camX,
        camY,
        camZ,
        horizonScreenY,
        width
      ),
    }));

    const horizonTopY = Math.max(
      height * 0.25,
      Math.min(height * 0.65, slices[slices.length - 1]?.proj.y ?? height * 0.42)
    );

    // 2. Depth-Sorted Trackside Props, Hazards, Racers & Finish Gantry
    type RenderItem = {
      z: number;
      key: string;
      element: React.ReactElement;
    };
    const items: RenderItem[] = [];

    const getProjectedAtZ = (z: number, worldLaneX: number, yExtra = 0): ProjPoint | null => {
      if (z <= camZ + 8 || z > camZ + DRAW_SEGMENTS * SEGMENT_STEP) return null;
      const f = (z - slices[0].z) / SEGMENT_STEP;
      const lo = Math.max(0, Math.min(slices.length - 2, Math.floor(f)));
      const t = Math.max(0, Math.min(1, f - lo));
      const cOff =
        slices[lo].curveOffset + (slices[lo + 1].curveOffset - slices[lo].curveOffset) * t;
      const elev =
        slices[lo].elevation + (slices[lo + 1].elevation - slices[lo].elevation) * t + yExtra;
      return projectPoint(
        cOff + worldLaneX * BASE_HALF_ROAD_WORLD,
        elev,
        z,
        camX,
        camY,
        camZ,
        horizonScreenY,
        width
      );
    };

    // Biome Trackside Scenery (Trees on Forest/Canyon, Stadium Lights on Sunset)
    for (let i = 2; i < DRAW_SEGMENTS - 2; i += 3) {
      const s = slices[i];
      if (!s || s.proj.scale <= 0.08) continue;
      const sc = Math.min(2.2, s.proj.scale * 0.56);
      const offsetOut = s.proj.w * 1.48;
      if (biome.id === 'turbo_tunnel') {
        // Green Roadside Pine/Oak Canopy Trees (Screenshot 6)
        items.push({
          z: s.z + 0.1,
          key: `trL_${s.segIdx}`,
          element: (
            <G transform={`translate(${s.proj.x - offsetOut}, ${s.proj.y}) scale(${sc})`}>
              <Rect x={-5} y={-44} width={10} height={44} fill="#5C3D24" />
              <Circle cx={0} cy={-56} r={24} fill="#15803D" />
              <Circle cx={-6} cy={-62} r={16} fill="#22C55E" />
            </G>
          ),
        });
        items.push({
          z: s.z + 0.1,
          key: `trR_${s.segIdx}`,
          element: (
            <G transform={`translate(${s.proj.x + offsetOut}, ${s.proj.y}) scale(${sc})`}>
              <Rect x={-5} y={-44} width={10} height={44} fill="#5C3D24" />
              <Circle cx={0} cy={-56} r={24} fill="#15803D" />
              <Circle cx={6} cy={-62} r={16} fill="#84CC16" />
            </G>
          ),
        });
      }
    }

    // Hazards
    for (const h of state.hazards) {
      if (h.smashed) continue;
      const p = getProjectedAtZ(h.z, 0, 0);
      if (!p) continue;
      items.push({
        z: h.z,
        key: h.id,
        element: <Hazard3DSvg hazard={h} center={p} biome={biome} />,
      });
    }

    // Crimson Stadium FINISH Gantry (Screenshot 2)
    const finProj = getProjectedAtZ(state.trackLength, 0, 0);
    if (finProj) {
      const s = Math.max(0.14, Math.min(2.4, finProj.scale * 0.56));
      const span = finProj.w * 1.08;
      items.push({
        z: state.trackLength,
        key: 'finish_gantry',
        element: (
          <G transform={`translate(${finProj.x}, ${finProj.y})`}>
            <Polygon points={`${-span},0 ${-span - 14 * s},0 ${-span - 4 * s},${-105 * s} ${-span + 6 * s},${-105 * s}`} fill="#334155" />
            <Polygon points={`${span},0 ${span + 14 * s},0 ${span + 4 * s},${-105 * s} ${span - 6 * s},${-105 * s}`} fill="#334155" />
            <Rect
              x={-span - 8 * s}
              y={-118 * s}
              width={span * 2 + 16 * s}
              height={34 * s}
              rx={4 * s}
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth={1.8}
            />
            <SvgText
              x={0}
              y={-94 * s}
              fontSize={Math.max(8, 22 * s)}
              fontWeight="900"
              fill="#FFFFFF"
              textAnchor="middle"
            >
              FINISH
            </SvgText>
          </G>
        ),
      });
    }

    // 8-Car Pack Projected by Depth
    for (const r of state.racers) {
      const p = getProjectedAtZ(r.z, r.x, 0);
      if (!p) continue;
      const flameOn = r.isPlayer ? state.gasHeld && state.playerKmh > 92 : r.speed > 175;
      const tagVisible = !r.isPlayer && r.rank <= 4 && r.z > player.z - 6;
      items.push({
        z: r.z,
        key: r.id,
        element: (
          <Supercar3DSvg
            racer={r}
            sx={p.x}
            sy={p.y}
            scale={p.scale}
            flameActive={flameOn}
            showRankTag={tagVisible}
            stageTime={state.stageTime}
          />
        ),
      });
    }

    // Debris & Cube Smash Sparks
    for (const d of state.debris) {
      const p = getProjectedAtZ(d.z, d.x, d.y);
      if (!p) continue;
      items.push({
        z: d.z,
        key: d.id,
        element: (
          <Rect
            x={p.x - d.size * 0.5}
            y={p.y - d.size * 0.5}
            width={d.size}
            height={d.size}
            rx={1.5}
            fill={d.color}
            stroke="#0F172A"
            strokeWidth={1}
            opacity={Math.min(1, d.life * 2.2)}
          />
        ),
      });
    }

    items.sort((a, b) => b.z - a.z);

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={biome.skyTop} stopOpacity={1} />
            <Stop offset="100%" stopColor={biome.skyHorizon} stopOpacity={1} />
          </LinearGradient>
          <RadialGradient id="sunBloom" cx="50%" cy="38%" r="46%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.38} />
            <Stop offset="65%" stopColor="#FDE68A" stopOpacity={0.14} />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <G transform={`translate(${shakeX}, ${shakeY})`}>
          {/* Sky & Atmospheric Sun Glow */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#skyGrad)" />
          <Rect x={0} y={0} width={width} height={horizonTopY + 30} fill="url(#sunBloom)" />

          {/* Horizon Clouds / Distant Mountains / Sandstone Mesas */}
          <Path
            d={`M 35 ${horizonTopY * 0.42} Q 75 ${horizonTopY * 0.32} 118 ${horizonTopY * 0.4} Q 152 ${horizonTopY * 0.34} 185 ${horizonTopY * 0.44} Z`}
            fill="#FFFFFF"
            opacity={0.32}
          />
          <Path
            d={`M ${width - 175} ${horizonTopY * 0.36} Q ${width - 125} ${horizonTopY * 0.25} ${width - 70} ${horizonTopY * 0.35} Q ${width - 35} ${horizonTopY * 0.28} ${width} ${horizonTopY * 0.38} Z`}
            fill="#FFFFFF"
            opacity={0.28}
          />

          {/* Ground / Cloud Deck Below Horizon */}
          <Rect
            x={0}
            y={horizonTopY - 2}
            width={width}
            height={height - horizonTopY + 12}
            fill={biome.sideColor}
            opacity={biome.id === 'sky_circuit' ? 0.42 : 0.88}
          />

          {biome.id === 'canyon_piston' && (
            <Polygon
              points={`0,${horizonTopY} 55,${horizonTopY - 58} 125,${horizonTopY - 54} 170,${horizonTopY} 245,${horizonTopY - 68} 325,${horizonTopY - 60} ${width},${horizonTopY}`}
              fill="#EA580C"
              opacity={0.78}
            />
          )}

          {/* High-Speed Peripheral Wind Streaks */}
          {state.playerKmh >= 170 && (
            <G opacity={0.34}>
              <Line x1={14} y1={85} x2={52} y2={205} stroke="#FFFFFF" strokeWidth={2.2} />
              <Line x1={width - 18} y1={95} x2={width - 56} y2={215} stroke="#FFFFFF" strokeWidth={2.2} />
              <Line x1={58} y1={45} x2={82} y2={155} stroke="#FFFFFF" strokeWidth={1.6} />
              <Line x1={width - 62} y1={50} x2={width - 88} y2={160} stroke="#FFFFFF" strokeWidth={1.6} />
            </G>
          )}

          {/* 3D Road Slices Drawn Far -> Near with Extruded Curbs, Grandstands & Cyber Walls */}
          {slices
            .slice(0, -1)
            .reverse()
            .map((_, revIdx) => {
              const idx = slices.length - 2 - revIdx;
              const a = slices[idx];
              const b = slices[idx + 1];
              const band = Math.floor(a.segIdx / 2) % 2 === 0;
              const roadFill = band ? biome.roadPrimary : biome.roadAlt;
              const curbFill = band ? biome.curbA : biome.curbB;

              const aRoadW = a.proj.w;
              const bRoadW = b.proj.w;
              const aCurbW = aRoadW * 1.15;
              const bCurbW = bRoadW * 1.15;
              const aLipY = a.proj.y + Math.max(2, a.proj.scale * 14);
              const bLipY = b.proj.y + Math.max(2, b.proj.scale * 14);

              return (
                <G key={`sl_${a.segIdx}`}>
                  {/* Biome Trackside 3D Walls / Stadium Bleachers / Highway Girder Belly */}
                  {biome.id === 'sunset_stadium' && (
                    <G>
                      <Polygon
                        points={`${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x - aCurbW * 2.1).toFixed(1)},${(a.proj.y - aRoadW * 0.72).toFixed(1)} ${(b.proj.x - bCurbW * 2.1).toFixed(1)},${(b.proj.y - bRoadW * 0.72).toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                        fill={band ? '#1E3A8A' : '#1D4ED8'}
                      />
                      <Polygon
                        points={`${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aCurbW * 2.1).toFixed(1)},${(a.proj.y - aRoadW * 0.72).toFixed(1)} ${(b.proj.x + bCurbW * 2.1).toFixed(1)},${(b.proj.y - bRoadW * 0.72).toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                        fill={band ? '#1E3A8A' : '#1D4ED8'}
                      />
                      {band && (
                        <G>
                          <Line
                            x1={a.proj.x - aCurbW * 1.7}
                            y1={a.proj.y - aRoadW * 0.56}
                            x2={b.proj.x - bCurbW * 1.7}
                            y2={b.proj.y - bRoadW * 0.56}
                            stroke="#FACC15"
                            strokeWidth={Math.max(1.5, a.proj.scale * 4)}
                          />
                          <Line
                            x1={a.proj.x + aCurbW * 1.7}
                            y1={a.proj.y - aRoadW * 0.56}
                            x2={b.proj.x + bCurbW * 1.7}
                            y2={b.proj.y - bRoadW * 0.56}
                            stroke="#FACC15"
                            strokeWidth={Math.max(1.5, a.proj.scale * 4)}
                          />
                        </G>
                      )}
                    </G>
                  )}

                  {biome.id === 'cyber_neon' && (
                    <G>
                      <Polygon
                        points={`${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x - aCurbW * 1.45).toFixed(1)},${(a.proj.y - aRoadW * 0.95).toFixed(1)} ${(b.proj.x - bCurbW * 1.45).toFixed(1)},${(b.proj.y - bRoadW * 0.95).toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                        fill={band ? '#581C87' : '#4C1D95'}
                        stroke="#22D3EE"
                        strokeWidth={band ? 1 : 0}
                      />
                      <Polygon
                        points={`${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aCurbW * 1.45).toFixed(1)},${(a.proj.y - aRoadW * 0.95).toFixed(1)} ${(b.proj.x + bCurbW * 1.45).toFixed(1)},${(b.proj.y - bRoadW * 0.95).toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                        fill={band ? '#581C87' : '#4C1D95'}
                        stroke="#22D3EE"
                        strokeWidth={band ? 1 : 0}
                      />
                    </G>
                  )}

                  {biome.id === 'canyon_piston' && (
                    <G>
                      <Line
                        x1={a.proj.x - aCurbW}
                        y1={a.proj.y - aRoadW * 0.2}
                        x2={b.proj.x - bCurbW}
                        y2={b.proj.y - bRoadW * 0.2}
                        stroke="#CBD5E1"
                        strokeWidth={Math.max(1.2, a.proj.scale * 2.5)}
                      />
                      <Line
                        x1={a.proj.x + aCurbW}
                        y1={a.proj.y - aRoadW * 0.2}
                        x2={b.proj.x + bCurbW}
                        y2={b.proj.y - bRoadW * 0.2}
                        stroke="#CBD5E1"
                        strokeWidth={Math.max(1.2, a.proj.scale * 2.5)}
                      />
                    </G>
                  )}

                  {/* Extruded Left & Right 3D Highway Girder Side Walls */}
                  <Polygon
                    points={`${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${bLipY.toFixed(1)} ${(a.proj.x - aCurbW).toFixed(1)},${aLipY.toFixed(1)}`}
                    fill="#1E293B"
                  />
                  <Polygon
                    points={`${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${bLipY.toFixed(1)} ${(a.proj.x + aCurbW).toFixed(1)},${aLipY.toFixed(1)}`}
                    fill="#0F172A"
                  />

                  {/* Left & Right Formula Curbs */}
                  <Polygon
                    points={`${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                    fill={curbFill}
                  />

                  {/* Main Shaded Asphalt Highway Deck */}
                  <Polygon
                    points={`${(a.proj.x - aRoadW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aRoadW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bRoadW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bRoadW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                    fill={roadFill}
                  />

                  {/* Subtle Asphalt Center Racing Grip Groove */}
                  <Polygon
                    points={`${(a.proj.x - aRoadW * 0.56).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aRoadW * 0.56).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bRoadW * 0.56).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bRoadW * 0.56).toFixed(1)},${b.proj.y.toFixed(1)}`}
                    fill="#000000"
                    opacity={0.07}
                  />

                  {/* Dashed / Double Center Lane Lines */}
                  {band && (
                    <Polygon
                      points={`${(a.proj.x - aRoadW * 0.032).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aRoadW * 0.032).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bRoadW * 0.032).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bRoadW * 0.032).toFixed(1)},${b.proj.y.toFixed(1)}`}
                      fill={biome.laneStripe}
                      opacity={0.85}
                    />
                  )}
                </G>
              );
            })}

          {/* Depth-Sorted 3D Supercars, Taillight Trails, Propellers, Cubes & Finish Banner */}
          {items.map((it) => (
            <G key={it.key}>{it.element}</G>
          ))}
        </G>
      </Svg>
    );
  }
);

RaceScene3DSvg.displayName = 'RaceScene3DSvg';
