// ============================================================
// Race Master 3D — True 1/Z Perspective 3D Road & Low-Poly Supercar Renderer
// Supports all 5 Screenshot Biomes (Sky Circuit, Sunset Stadium, Cyber
// Neon, Desert Canyon, Turbo Tunnel & Forest), rotating blades/pistons,
// shattering neon cubes, twin plasma afterburners & live 1ST..3RD tags.
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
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

const DRAW_SEGMENTS = 26;
const CAMERA_DEPTH = 0.85;
const BASE_HALF_ROAD_WORLD = 115;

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
  screenW: number,
  screenH: number
): ProjPoint {
  const dz = Math.max(6, worldZ - camZ);
  const scale = (CAMERA_DEPTH * screenW * 0.65) / dz;
  return {
    x: screenW * 0.5 + (worldX - camX) * scale,
    y: screenH * 0.44 - (worldY - camY) * scale,
    w: BASE_HALF_ROAD_WORLD * scale,
    scale,
  };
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
  const carScale = Math.max(0.14, Math.min(2.6, scale * 0.58));
  const spinDeg =
    racer.spinTimer > 0 ? racer.spinTimer * 680 : (racer.rollAngle * 180) / Math.PI;
  const flamePulse = 1 + Math.sin(stageTime * 42) * 0.18;

  return (
    <G transform={`translate(${sx}, ${sy}) scale(${carScale})`}>
      {/* Road Contact Shadow */}
      <Ellipse
        cx={4}
        cy={racer.yOffset * 0.65 + 4}
        rx={34}
        ry={13}
        fill="#000000"
        opacity={0.34}
      />

      <G transform={`translate(0, ${-racer.yOffset}) rotate(${spinDeg})`}>
        {/* Nitro Plasma Jet Flames (Screenshots 1 & 2) */}
        {(flameActive || racer.boostTimer > 0) && (
          <G transform={`scale(1, ${flamePulse})`}>
            <Polygon
              points="-12,10 12,10 0,46"
              fill={racer.flameColor}
              opacity={0.82}
            />
            <Polygon
              points="-6,10 6,10 0,34"
              fill="#FFFFFF"
              opacity={0.94}
            />
          </G>
        )}

        {/* Wheels Left & Right */}
        <Rect x={-32} y={-4} width={9} height={18} rx={3} fill="#09090B" />
        <Rect x={23} y={-4} width={9} height={18} rx={3} fill="#09090B" />

        {/* Low-Poly Sculpted Car Rear & Fenders */}
        <Polygon
          points="-30,4 -24,-22 24,-22 30,4 26,12 -26,12"
          fill={racer.bodyColor}
          stroke="#0F172A"
          strokeWidth={1.6}
        />

        {/* Side Aero Intake Bevels */}
        <Polygon points="-29,3 -25,-12 -18,-10 -22,6" fill="#0F172A" opacity={0.35} />
        <Polygon points="29,3 25,-12 18,-10 22,6" fill="#0F172A" opacity={0.35} />

        {/* Sloped Louvered Rear Engine Bay (Exact Supercar Louvers!) */}
        <Polygon
          points="-13,-18 13,-18 9,0 -9,0"
          fill="#18181B"
        />
        <Line x1={-10} y1={-14} x2={10} y2={-14} stroke="#334155" strokeWidth={2} />
        <Line x1={-9} y1={-9} x2={9} y2={-9} stroke="#334155" strokeWidth={2} />
        <Line x1={-7} y1={-4} x2={7} y2={-4} stroke="#334155" strokeWidth={2} />

        {/* Cockpit Glass Canopy */}
        <Polygon
          points="-14,-18 14,-18 11,-28 -11,-28"
          fill="#0F172A"
          stroke={racer.trimColor}
          strokeWidth={1.2}
        />

        {/* Glowing Crimson Tail Lights */}
        <Polygon points="-26,-2 -17,-3 -18,4 -25,4" fill="#EF4444" />
        <Polygon points="26,-2 17,-3 18,4 25,4" fill="#EF4444" />

        {/* Rear Diffuser Fins */}
        <Polygon points="-11,6 11,6 14,13 -14,13" fill="#0F172A" />

        {/* Optional GT Downforce Wing Spoiler */}
        {racer.hasSpoiler && (
          <G>
            <Rect x={-18} y={-20} width={3} height={8} fill="#0F172A" />
            <Rect x={15} y={-20} width={3} height={8} fill="#0F172A" />
            <Polygon
              points="-29,-24 29,-24 25,-17 -25,-17"
              fill={racer.trimColor}
              stroke="#FFFFFF"
              strokeWidth={0.8}
            />
          </G>
        )}
      </G>

      {/* Rival Position Tag (1ST, 2ND, 3RD) matching Screenshots 2, 4, 5 */}
      {showRankTag && (
        <G transform="translate(0, -48)">
          <Rect
            x={-20}
            y={-15}
            width={40}
            height={18}
            rx={4}
            fill="#0F172A"
            stroke="#94A3B8"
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

const Hazard3DSvg: React.FC<{
  hazard: TrackHazard;
  center: ProjPoint;
  biome: CircuitBiome;
}> = ({ hazard, center }) => {
  const s = Math.max(0.1, Math.min(2.8, center.scale * 0.56));
  const roadW = center.w;

  if (hazard.smashed) return null;

  if (hazard.type === 'boost_pad') {
    const lx = center.x + hazard.x * roadW * 0.86;
    return (
      <G transform={`translate(${lx}, ${center.y}) scale(${s})`}>
        <Polygon points="-24,14 24,14 17,-14 -17,-14" fill="#064E3B" opacity={0.82} />
        <Path
          d="M -11 8 L 0 0 L 11 8 M -9 -2 L 0 -10 L 9 -2"
          fill="none"
          stroke="#4ADE80"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </G>
    );
  }

  if (hazard.type === 'propeller_arch' || hazard.type === 'piston_rotor') {
    const isPiston = hazard.type === 'piston_rotor';
    const archColor = isPiston ? '#EA580C' : '#1E3A8A';
    const bladeColor = isPiston ? '#F97316' : '#EF4444';
    const rotDeg = (hazard.angle * 180) / Math.PI;
    const span = roadW * 1.05;

    return (
      <G transform={`translate(${center.x}, ${center.y})`}>
        {/* Giant Over-Track Arch / Portal */}
        <Path
          d={`M ${-span} 0 A ${span} ${span * 0.92} 0 0 1 ${span} 0`}
          fill="none"
          stroke={archColor}
          strokeWidth={Math.max(4, 18 * s)}
        />
        <Path
          d={`M ${-span * 0.96} 0 A ${span * 0.96} ${span * 0.88} 0 0 1 ${span * 0.96} 0`}
          fill="none"
          stroke={isPiston ? '#9A3412' : '#38BDF8'}
          strokeWidth={Math.max(1.5, 4 * s)}
          opacity={0.75}
        />

        {/* Rotating Hub & 3 Blades */}
        <G transform={`translate(0, ${-span * 0.58}) scale(${s}) rotate(${rotDeg})`}>
          {[0, 120, 240].map((a) => (
            <G key={a} transform={`rotate(${a})`}>
              <Rect
                x={-8}
                y={0}
                width={16}
                height={108}
                rx={4}
                fill={bladeColor}
                stroke="#18181B"
                strokeWidth={2}
              />
              <Rect x={-5} y={76} width={10} height={24} fill="#FACC15" opacity={0.85} />
            </G>
          ))}
          <Circle cx={0} cy={0} r={16} fill="#38BDF8" stroke="#18181B" strokeWidth={2.5} />
          <Circle cx={0} cy={0} r={8} fill={bladeColor} />
        </G>
      </G>
    );
  }

  if (hazard.type === 'tunnel_ring') {
    const r = roadW * 1.1;
    return (
      <G transform={`translate(${center.x}, ${center.y - r * 0.36})`}>
        <Circle
          cx={0}
          cy={0}
          r={r}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth={Math.max(4, 22 * s)}
          opacity={0.86}
        />
        <Circle
          cx={0}
          cy={0}
          r={r * 0.88}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={Math.max(2, 8 * s)}
          opacity={0.9}
        />
      </G>
    );
  }

  if (hazard.type === 'cube_wall') {
    const lx = center.x + hazard.x * roadW * 0.85;
    return (
      <G transform={`translate(${lx}, ${center.y}) scale(${s})`}>
        {/* Stacked Neon Cyan-Edged Cubes (Screenshot 3!) */}
        {[
          [-14, -14],
          [2, -14],
          [-22, -28],
          [-6, -28],
          [10, -28],
          [-6, -42],
        ].map(([cx, cy], idx) => (
          <Rect
            key={idx}
            x={cx}
            y={cy}
            width={15}
            height={15}
            rx={2}
            fill="#0F172A"
            stroke="#22D3EE"
            strokeWidth={2}
          />
        ))}
      </G>
    );
  }

  // Concrete Hazard Barrier
  const bx = center.x + hazard.x * roadW * 0.85;
  return (
    <G transform={`translate(${bx}, ${center.y}) scale(${s})`}>
      <Rect
        x={-24}
        y={-22}
        width={48}
        height={22}
        rx={3}
        fill="#E2E8F0"
        stroke="#0F172A"
        strokeWidth={2}
      />
      <Rect x={-22} y={-20} width={44} height={7} fill="#FACC15" />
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
      state.shakeTimer > 0 ? Math.sin(state.stageTime * 65) * state.shakeTimer * 18 : 0;
    const shakeY =
      state.shakeTimer > 0 ? Math.cos(state.stageTime * 58) * state.shakeTimer * 14 : 0;

    const camZ = player.z - 26;
    const camX = player.x * BASE_HALF_ROAD_WORLD * 0.56;
    const startIdx = Math.max(0, Math.floor(camZ / SEGMENT_STEP));
    const camY = (state.segments[startIdx]?.elevation ?? 0) + 54;

    // 1. Project 3D Curved Road Slices Forward
    const slices: {
      segIdx: number;
      z: number;
      proj: ProjPoint;
      curveOffset: number;
    }[] = [];

    let accumCurve = 0;
    let dxCurve = -getCurveAtZ(state, camZ) * 0.5;
    for (let i = 0; i <= DRAW_SEGMENTS; i++) {
      const idx = Math.min(state.segments.length - 1, startIdx + i);
      const seg = state.segments[idx];
      const z = (startIdx + i) * SEGMENT_STEP;
      dxCurve += seg.curve * 1.45;
      accumCurve += dxCurve;

      const proj = projectPoint(
        accumCurve,
        seg.elevation,
        z,
        camX,
        camY,
        camZ,
        width,
        height
      );
      slices.push({ segIdx: idx, z, proj, curveOffset: accumCurve });
    }

    const horizonY = slices[slices.length - 1]?.proj.y ?? height * 0.42;

    // 2. Depth-Sorted 3D Entities (Hazards, Racers, Finish Banner, Debris)
    type RenderItem = {
      z: number;
      key: string;
      element: React.ReactElement;
    };
    const items: RenderItem[] = [];

    // Helper to interpolate road centerline X & Elevation for any Z within draw range
    const getProjectedAtZ = (z: number, worldLaneX: number, yExtra = 0): ProjPoint | null => {
      if (z <= camZ + 5 || z > camZ + DRAW_SEGMENTS * SEGMENT_STEP) return null;
      const f = (z - slices[0].z) / SEGMENT_STEP;
      const lo = Math.max(0, Math.min(slices.length - 2, Math.floor(f)));
      const t = Math.max(0, Math.min(1, f - lo));
      const cOff =
        slices[lo].curveOffset + (slices[lo + 1].curveOffset - slices[lo].curveOffset) * t;
      const elevA = state.segments[slices[lo].segIdx]?.elevation ?? 0;
      const elevB = state.segments[slices[lo + 1].segIdx]?.elevation ?? 0;
      const elev = elevA + (elevB - elevA) * t + yExtra;
      return projectPoint(
        cOff + worldLaneX * BASE_HALF_ROAD_WORLD,
        elev,
        z,
        camX,
        camY,
        camZ,
        width,
        height
      );
    };

    // Visible Obstacles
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
      const s = Math.max(0.12, Math.min(2.4, finProj.scale * 0.56));
      const span = finProj.w * 1.05;
      items.push({
        z: state.trackLength,
        key: 'finish_gantry',
        element: (
          <G transform={`translate(${finProj.x}, ${finProj.y})`}>
            <Rect
              x={-span}
              y={-95 * s}
              width={10 * s}
              height={95 * s}
              fill="#334155"
            />
            <Rect
              x={span - 10 * s}
              y={-95 * s}
              width={10 * s}
              height={95 * s}
              fill="#334155"
            />
            <Rect
              x={-span - 6 * s}
              y={-110 * s}
              width={span * 2 + 12 * s}
              height={32 * s}
              rx={4 * s}
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth={1.6}
            />
            <SvgText
              x={0}
              y={-88 * s}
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
      const flameOn = r.isPlayer ? state.gasHeld && state.playerKmh > 95 : r.speed > 170;
      const tagVisible = !r.isPlayer && r.rank <= 4 && r.z > player.z - 5;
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

    // Flying Debris & Smash Sparks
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

    // Sort furthest Z -> nearest Z
    items.sort((a, b) => b.z - a.z);

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={biome.skyTop} stopOpacity={1} />
            <Stop offset="100%" stopColor={biome.skyHorizon} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        <G transform={`translate(${shakeX}, ${shakeY})`}>
          {/* Sky & Clouds Horizon */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#skyGrad)" />

          {/* Horizon Clouds / Distant Canyon Mesas / Forest Ridges */}
          <Rect
            x={0}
            y={Math.max(0, horizonY - 2)}
            width={width}
            height={height - horizonY + 10}
            fill={biome.sideColor}
            opacity={0.78}
          />
          {biome.id === 'canyon_piston' && (
            <Polygon
              points={`0,${horizonY} 65,${horizonY - 46} 130,${horizonY - 44} 175,${horizonY} 245,${horizonY - 56} 325,${horizonY - 50} ${width},${horizonY}`}
              fill="#EA580C"
              opacity={0.72}
            />
          )}

          {/* High-Speed Peripheral Air Streaks */}
          {state.playerKmh >= 175 && (
            <G opacity={0.28}>
              <Line x1={18} y1={90} x2={48} y2={195} stroke="#FFFFFF" strokeWidth={2} />
              <Line x1={width - 22} y1={110} x2={width - 54} y2={220} stroke="#FFFFFF" strokeWidth={2} />
              <Line x1={62} y1={55} x2={82} y2={145} stroke="#FFFFFF" strokeWidth={1.5} />
              <Line x1={width - 68} y1={65} x2={width - 88} y2={155} stroke="#FFFFFF" strokeWidth={1.5} />
            </G>
          )}

          {/* 3D Road Slices Drawn Far -> Near */}
          {slices
            .slice(0, -1)
            .reverse()
            .map((_, revIdx) => {
              const idx = slices.length - 2 - revIdx;
              const a = slices[idx];
              const b = slices[idx + 1];
              const stripeBand = Math.floor(a.segIdx / 2) % 2 === 0;
              const roadFill = stripeBand ? biome.roadPrimary : biome.roadAlt;
              const curbFill = stripeBand ? biome.curbA : biome.curbB;

              const aRoadW = a.proj.w;
              const bRoadW = b.proj.w;
              const aCurbW = aRoadW * 1.15;
              const bCurbW = bRoadW * 1.15;

              return (
                <G key={`sl_${a.segIdx}`}>
                  {/* Outer Curb / Formula Shoulder */}
                  <Polygon
                    points={`${(a.proj.x - aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aCurbW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bCurbW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bCurbW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                    fill={curbFill}
                  />
                  {/* Main Asphalt Deck */}
                  <Polygon
                    points={`${(a.proj.x - aRoadW).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aRoadW).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bRoadW).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bRoadW).toFixed(1)},${b.proj.y.toFixed(1)}`}
                    fill={roadFill}
                  />
                  {/* Dashed Center Lane Markings */}
                  {stripeBand && (
                    <Polygon
                      points={`${(a.proj.x - aRoadW * 0.03).toFixed(1)},${a.proj.y.toFixed(1)} ${(a.proj.x + aRoadW * 0.03).toFixed(1)},${a.proj.y.toFixed(1)} ${(b.proj.x + bRoadW * 0.03).toFixed(1)},${b.proj.y.toFixed(1)} ${(b.proj.x - bRoadW * 0.03).toFixed(1)},${b.proj.y.toFixed(1)}`}
                      fill={biome.laneStripe}
                      opacity={0.75}
                    />
                  )}
                </G>
              );
            })}

          {/* Depth-Sorted 3D Racers, Rotors, Neon Cubes & Finish Banner */}
          {items.map((it) => (
            <G key={it.key}>{it.element}</G>
          ))}
        </G>
      </Svg>
    );
  }
);

RaceScene3DSvg.displayName = 'RaceScene3DSvg';
