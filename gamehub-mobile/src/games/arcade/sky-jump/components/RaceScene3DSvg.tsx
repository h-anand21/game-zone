// ============================================================
// Race Master 3D — Batched High-60fps Volumetric 1/Z 3D Renderer
// Concatenates all road slices, curbs, bleachers, cyber walls, girder
// sides, fences & center lines into minimal SVG <Path> draw calls (~35 nodes
// total per frame vs ~400+) while keeping rich 3D faceted supercars!
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polygon,
  Rect,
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

const DRAW_SEGMENTS = 22;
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

function quadD(
  x1L: number,
  x1R: number,
  y1: number,
  x2L: number,
  x2R: number,
  y2: number
): string {
  return `M${x1L.toFixed(1)},${y1.toFixed(1)}L${x1R.toFixed(1)},${y1.toFixed(1)}L${x2R.toFixed(1)},${y2.toFixed(1)}L${x2L.toFixed(1)},${y2.toFixed(1)}Z`;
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
  const trailY = racer.speed > 130 ? 44 : 26;

  return (
    <G transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) scale(${carScale.toFixed(3)})`}>
      {/* Consolidated Dual Taillight Road Streaks */}
      <Path
        d={`M-22,6L-16,6L-21,${trailY}L-29,${trailY}ZM22,6L16,6L21,${trailY}L29,${trailY}Z`}
        fill="#EF4444"
        opacity={0.28}
      />

      {/* Directional Cast 3D Ground Shadow */}
      <Polygon
        points="-34,11 26,11 20,25 -40,23"
        fill="#020617"
        opacity={Math.max(0.16, 0.36 - racer.yOffset * 0.004)}
        transform={`translate(${(-racer.yOffset * 0.15).toFixed(1)}, ${(racer.yOffset * 0.35).toFixed(1)})`}
      />

      <G transform={`translate(0, ${(-racer.yOffset).toFixed(1)}) rotate(${spinDeg.toFixed(1)})`}>
        {/* Plasma Afterburner Flame */}
        {(flameActive || racer.boostTimer > 0) && (
          <G transform={`translate(0, 12) scale(1, ${flamePulse.toFixed(2)})`}>
            <Polygon points="-13,0 13,0 0,56" fill={racer.flameColor} opacity={0.8} />
            <Polygon points="-7,0 7,0 0,38" fill="#FFFFFF" opacity={0.94} />
          </G>
        )}

        {/* Wheels + Dark Diffuser Shell batched in 1 Path */}
        <Path
          d="M-34,-2H-24V16H-34ZM24,-2H34V16H24ZM-26,8H26L23,15H-23Z"
          fill="#0F172A"
        />

        {/* Lower Side Fender Skirts (Shaded Facet) */}
        <Path
          d="M-32,5L-28,-16L-21,-12L-25,10ZM32,5L28,-16L21,-12L25,10Z"
          fill={shade}
        />

        {/* Sculpted Supercar Main Shell */}
        <Polygon
          points="-28,-16 -19,-28 19,-28 28,-16 31,4 23,10 -23,10 -31,4"
          fill={racer.bodyColor}
          stroke="#0F172A"
          strokeWidth={1.2}
        />

        {/* Sunlit Specular Upper Haunches */}
        <Path
          d="M-25,-12L-17,-25L-10,-22L-18,-6ZM25,-12L17,-25L10,-22L18,-6Z"
          fill={highlight}
          opacity={0.75}
        />

        {/* Engine Louvers + Glass Canopy batched in 1 dark Path */}
        <Path
          d="M-13,-20H13L9,2H-9ZM-12,-28H12L14,-20H-14Z"
          fill="#18181B"
        />

        {/* Twin Red Diamond LED Taillights batched */}
        <Path
          d="M-27,-3L-18,-5L-17,3L-25,4ZM27,-3L18,-5L17,3L25,4Z"
          fill="#EF4444"
        />

        {/* Optional GT Wing Spoiler */}
        {racer.hasSpoiler && (
          <Polygon
            points="-31,-26 31,-26 27,-19 -27,-19"
            fill={racer.trimColor}
            stroke={highlight}
            strokeWidth={1}
          />
        )}
      </G>

      {/* Rival Position Tag (1ST, 2ND, 3RD) */}
      {showRankTag && (
        <G transform={`translate(0, ${(-52 - racer.yOffset).toFixed(1)})`}>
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
    <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <Polygon
        points={`0,${-s} ${s},${-s} ${s + dx},${-s - dy} ${dx},${-s - dy}`}
        fill="#1E293B"
        stroke="#22D3EE"
        strokeWidth={1.5}
      />
      <Polygon
        points={`${s},${-s} ${s + dx},${-s - dy} ${s + dx},${-dy} ${s},0`}
        fill="#0F172A"
        stroke="#22D3EE"
        strokeWidth={1.5}
      />
      <Rect
        x={0}
        y={-s}
        width={s}
        height={s}
        fill="#020617"
        stroke="#38BDF8"
        strokeWidth={1.7}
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
      <G transform={`translate(${lx.toFixed(1)}, ${center.y.toFixed(1)}) scale(${s.toFixed(2)})`}>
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
      <G transform={`translate(${lx.toFixed(1)}, ${center.y.toFixed(1)}) scale(${s.toFixed(2)})`}>
        <Polygon points="-32,12 -32,-2 -24,-22 24,-22 32,-2 32,12" fill="#334155" stroke="#0F172A" strokeWidth={1.6} />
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
    const rotDeg = (hazard.angle * 180) / Math.PI;
    const span = roadW * 1.06;

    return (
      <G transform={`translate(${center.x.toFixed(1)}, ${center.y.toFixed(1)})`}>
        <Path
          d={`M ${-span.toFixed(1)} 0 A ${span.toFixed(1)} ${(span * 0.92).toFixed(1)} 0 0 1 ${span.toFixed(1)} 0`}
          fill="none"
          stroke={archDark}
          strokeWidth={Math.max(6, 24 * s)}
        />
        <Path
          d={`M ${-span.toFixed(1)} 0 A ${span.toFixed(1)} ${(span * 0.92).toFixed(1)} 0 0 1 ${span.toFixed(1)} 0`}
          fill="none"
          stroke={archLit}
          strokeWidth={Math.max(4, 15 * s)}
        />
        <G transform={`translate(0, ${(-span * 0.56).toFixed(1)}) scale(${s.toFixed(2)}) rotate(${rotDeg.toFixed(1)})`}>
          {[0, 120, 240].map((a) => (
            <Rect
              key={a}
              x={-8}
              y={0}
              width={16}
              height={112}
              rx={4}
              fill={bladeMain}
              stroke="#0F172A"
              strokeWidth={1.8}
              transform={`rotate(${a})`}
            />
          ))}
          <Circle cx={0} cy={0} r={18} fill="#1E293B" stroke={rimAccent} strokeWidth={3} />
        </G>
      </G>
    );
  }

  if (hazard.type === 'tunnel_ring') {
    const r = roadW * 1.12;
    return (
      <G transform={`translate(${center.x.toFixed(1)}, ${(center.y - r * 0.34).toFixed(1)})`}>
        <Circle cx={0} cy={0} r={r} fill="none" stroke="#1E3A8A" strokeWidth={Math.max(6, 24 * s)} opacity={0.9} />
        <Circle cx={0} cy={0} r={r * 0.89} fill="none" stroke="#F59E0B" strokeWidth={Math.max(2.5, 8 * s)} opacity={0.95} />
      </G>
    );
  }

  if (hazard.type === 'cube_wall') {
    const lx = center.x + hazard.x * roadW * 0.85;
    const cubeSz = 16 * s;
    return (
      <G transform={`translate(${lx.toFixed(1)}, ${center.y.toFixed(1)})`}>
        <IsometricCubeSvg x={-cubeSz * 1.4} y={0} size={cubeSz} />
        <IsometricCubeSvg x={-cubeSz * 0.35} y={0} size={cubeSz} />
        <IsometricCubeSvg x={cubeSz * 0.7} y={0} size={cubeSz} />
        <IsometricCubeSvg x={-cubeSz * 0.85} y={-cubeSz} size={cubeSz} />
        <IsometricCubeSvg x={cubeSz * 0.2} y={-cubeSz} size={cubeSz} />
      </G>
    );
  }

  const bx = center.x + hazard.x * roadW * 0.85;
  return (
    <G transform={`translate(${bx.toFixed(1)}, ${center.y.toFixed(1)}) scale(${s.toFixed(2)})`}>
      <Polygon points="-26,2 -21,-22 21,-22 26,2" fill="#CBD5E1" stroke="#0F172A" strokeWidth={2} />
      <Rect x={-21} y={-19} width={42} height={7} fill="#FACC15" />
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
      state.shakeTimer > 0 ? Math.sin(state.stageTime * 68) * state.shakeTimer * 16 : 0;
    const shakeY =
      state.shakeTimer > 0 ? Math.cos(state.stageTime * 56) * state.shakeTimer * 12 : 0;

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

    // 1. Batched Road Geometry Paths (Turns 280+ Polygons into ONLY 7 SVG Paths!)
    let girderLeftD = '';
    let girderRightD = '';
    let stadiumD = '';
    let stadiumGoldD = '';
    let cyberWallsD = '';
    let curbEvenD = '';
    let curbOddD = '';
    let roadEvenD = '';
    let roadOddD = '';
    let laneDashD = '';

    for (let idx = slices.length - 2; idx >= 0; idx--) {
      const a = slices[idx];
      const b = slices[idx + 1];
      const band = Math.floor(a.segIdx / 2) % 2 === 0;
      const aRoadW = a.proj.w;
      const bRoadW = b.proj.w;
      const aCurbW = aRoadW * 1.15;
      const bCurbW = bRoadW * 1.15;
      const aLipY = a.proj.y + Math.max(2, a.proj.scale * 13);
      const bLipY = b.proj.y + Math.max(2, b.proj.scale * 13);

      girderLeftD += `M${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)}L${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}L${(b.proj.x - bCurbW).toFixed(1)},${bLipY.toFixed(1)}L${(a.proj.x - aCurbW).toFixed(1)},${aLipY.toFixed(1)}Z`;
      girderRightD += `M${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)}L${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}L${(b.proj.x + bCurbW).toFixed(1)},${bLipY.toFixed(1)}L${(a.proj.x + aCurbW).toFixed(1)},${aLipY.toFixed(1)}Z`;

      if (biome.id === 'sunset_stadium') {
        stadiumD += quadD(
          a.proj.x - aCurbW * 2.05,
          a.proj.x - aCurbW,
          a.proj.y,
          b.proj.x - bCurbW * 2.05,
          b.proj.x - bCurbW,
          b.proj.y
        );
        stadiumD += quadD(
          a.proj.x + aCurbW,
          a.proj.x + aCurbW * 2.05,
          a.proj.y,
          b.proj.x + bCurbW,
          b.proj.x + bCurbW * 2.05,
          b.proj.y
        );
        if (band) {
          stadiumGoldD += `M${(a.proj.x - aCurbW * 1.8).toFixed(1)},${(a.proj.y - aRoadW * 0.45).toFixed(1)}L${(b.proj.x - bCurbW * 1.8).toFixed(1)},${(b.proj.y - bRoadW * 0.45).toFixed(1)}M${(a.proj.x + aCurbW * 1.8).toFixed(1)},${(a.proj.y - aRoadW * 0.45).toFixed(1)}L${(b.proj.x + bCurbW * 1.8).toFixed(1)},${(b.proj.y - bRoadW * 0.45).toFixed(1)}`;
        }
      } else if (biome.id === 'cyber_neon') {
        cyberWallsD += `M${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)}L${(a.proj.x - aCurbW * 1.4).toFixed(1)},${(a.proj.y - aRoadW * 0.85).toFixed(1)}L${(b.proj.x - bCurbW * 1.4).toFixed(1)},${(b.proj.y - bRoadW * 0.85).toFixed(1)}L${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}ZM${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)}L${(a.proj.x + aCurbW * 1.4).toFixed(1)},${(a.proj.y - aRoadW * 0.85).toFixed(1)}L${(b.proj.x + bCurbW * 1.4).toFixed(1)},${(b.proj.y - bRoadW * 0.85).toFixed(1)}L${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}Z`;
      }

      const curbQuad = quadD(
        a.proj.x - aCurbW,
        a.proj.x + aCurbW,
        a.proj.y,
        b.proj.x - bCurbW,
        b.proj.x + bCurbW,
        b.proj.y
      );
      const roadQuad = quadD(
        a.proj.x - aRoadW,
        a.proj.x + aRoadW,
        a.proj.y,
        b.proj.x - bRoadW,
        b.proj.x + bRoadW,
        b.proj.y
      );

      if (band) {
        curbEvenD += curbQuad;
        roadEvenD += roadQuad;
        laneDashD += quadD(
          a.proj.x - aRoadW * 0.032,
          a.proj.x + aRoadW * 0.032,
          a.proj.y,
          b.proj.x - bRoadW * 0.032,
          b.proj.x + bRoadW * 0.032,
          b.proj.y
        );
      } else {
        curbOddD += curbQuad;
        roadOddD += roadQuad;
      }
    }

    // 2. Depth-Sorted Obstacles, Racers & Finish Banner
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

    if (biome.id === 'turbo_tunnel') {
      for (let i = 3; i < DRAW_SEGMENTS - 2; i += 4) {
        const s = slices[i];
        if (!s || s.proj.scale <= 0.1) continue;
        const sc = Math.min(2.1, s.proj.scale * 0.54);
        const off = s.proj.w * 1.45;
        items.push({
          z: s.z + 0.1,
          key: `tr_${s.segIdx}`,
          element: (
            <G>
              <G transform={`translate(${(s.proj.x - off).toFixed(1)}, ${s.proj.y.toFixed(1)}) scale(${sc.toFixed(2)})`}>
                <Rect x={-5} y={-44} width={10} height={44} fill="#5C3D24" />
                <Circle cx={0} cy={-56} r={22} fill="#15803D" />
              </G>
              <G transform={`translate(${(s.proj.x + off).toFixed(1)}, ${s.proj.y.toFixed(1)}) scale(${sc.toFixed(2)})`}>
                <Rect x={-5} y={-44} width={10} height={44} fill="#5C3D24" />
                <Circle cx={0} cy={-56} r={22} fill="#22C55E" />
              </G>
            </G>
          ),
        });
      }
    }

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

    const finProj = getProjectedAtZ(state.trackLength, 0, 0);
    if (finProj) {
      const s = Math.max(0.14, Math.min(2.4, finProj.scale * 0.56));
      const span = finProj.w * 1.08;
      items.push({
        z: state.trackLength,
        key: 'finish_gantry',
        element: (
          <G transform={`translate(${finProj.x.toFixed(1)}, ${finProj.y.toFixed(1)})`}>
            <Rect x={-span} y={-105 * s} width={9 * s} height={105 * s} fill="#334155" />
            <Rect x={span - 9 * s} y={-105 * s} width={9 * s} height={105 * s} fill="#334155" />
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

    for (const d of state.debris.slice(0, 14)) {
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
            opacity={Math.min(1, d.life * 2.2)}
          />
        ),
      });
    }

    items.sort((a, b) => b.z - a.z);

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <G transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
          {/* Soft Distant Horizon Deck */}
          <Rect
            x={0}
            y={horizonTopY - 2}
            width={width}
            height={height - horizonTopY + 12}
            fill={biome.sideColor}
            opacity={biome.id === 'sky_circuit' ? 0.35 : 0.85}
          />

          {biome.id === 'canyon_piston' && (
            <Polygon
              points={`0,${horizonTopY} 55,${horizonTopY - 58} 125,${horizonTopY - 54} 170,${horizonTopY} 245,${horizonTopY - 68} 325,${horizonTopY - 60} ${width},${horizonTopY}`}
              fill="#EA580C"
              opacity={0.78}
            />
          )}

          {/* Batched Biome Side Walls & Stadium Stands */}
          {stadiumD !== '' && <Path d={stadiumD} fill="#1E3A8A" />}
          {stadiumGoldD !== '' && (
            <Path d={stadiumGoldD} fill="none" stroke="#FACC15" strokeWidth={3} />
          )}
          {cyberWallsD !== '' && (
            <Path d={cyberWallsD} fill="#4C1D95" stroke="#22D3EE" strokeWidth={1.2} />
          )}

          {/* Batched 3D Side Highway Girder Walls */}
          <Path d={girderLeftD} fill="#1E293B" />
          <Path d={girderRightD} fill="#0F172A" />

          {/* Batched Alternating Curbs */}
          <Path d={curbEvenD} fill={biome.curbA} />
          <Path d={curbOddD} fill={biome.curbB} />

          {/* Batched Alternating Shaded Asphalt Highway */}
          <Path d={roadEvenD} fill={biome.roadPrimary} />
          <Path d={roadOddD} fill={biome.roadAlt} />

          {/* Batched Center Lane Stripes */}
          {laneDashD !== '' && (
            <Path d={laneDashD} fill={biome.laneStripe} opacity={0.85} />
          )}

          {/* Peripheral Motion Speed Lines */}
          {state.playerKmh >= 175 && (
            <G opacity={0.3}>
              <Line x1={14} y1={85} x2={52} y2={205} stroke="#FFFFFF" strokeWidth={2} />
              <Line x1={width - 18} y1={95} x2={width - 56} y2={215} stroke="#FFFFFF" strokeWidth={2} />
            </G>
          )}

          {/* Depth-Sorted 3D Supercars, Rotors, Neon Cubes & Finish Gantry */}
          {items.map((it) => (
            <G key={it.key}>{it.element}</G>
          ))}
        </G>
      </Svg>
    );
  }
);

RaceScene3DSvg.displayName = 'RaceScene3DSvg';
