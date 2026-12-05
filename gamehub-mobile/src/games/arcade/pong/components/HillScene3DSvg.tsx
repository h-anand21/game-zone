// ============================================================
// Wind-Up Hill Climb — 2.5D Comic-Ink SVG Environment & Vehicle Renderer
// Faithfully recreates mint sky, outlined sun, clouds, parallax hills,
// terracotta speckled slopes, distance signposts, Bottle Caps, Keys,
// and articulated suspension Robot Buggy!
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  Pattern,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { getTerrainHeight } from '../logic';
import { getVehicleSkinById, TRACK_BIOMES } from '../themes';
import type { HillGameState, TrackBiome, VehicleSkin } from '../types';

const WheelSvg: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  spinRad: number;
  hubColor: string;
  inkColor: string;
}> = ({ cx, cy, radius, spinRad, hubColor, inkColor }) => {
  const deg = (spinRad * 180) / Math.PI;
  return (
    <G transform={`translate(${cx}, ${cy}) rotate(${deg})`}>
      <Circle
        cx={0}
        cy={0}
        r={radius}
        fill="#27272A"
        stroke={inkColor}
        strokeWidth={2.2}
      />
      <Circle
        cx={0}
        cy={0}
        r={radius * 0.56}
        fill="#FEF3C7"
        stroke={inkColor}
        strokeWidth={1.6}
      />
      {/* Spoked Cross */}
      {[0, 60, 120].map((a) => (
        <Line
          key={a}
          x1={-radius * 0.5}
          y1={0}
          x2={radius * 0.5}
          y2={0}
          stroke={hubColor}
          strokeWidth={2.5}
          transform={`rotate(${a})`}
        />
      ))}
      <Circle cx={0} cy={0} r={radius * 0.22} fill={inkColor} />
    </G>
  );
};

const BuggyRigSvg: React.FC<{
  state: HillGameState;
  skin: VehicleSkin;
  biome: TrackBiome;
}> = ({ state, skin, biome }) => {
  const v = state.vehicle;
  const deg = (v.angle * 180) / Math.PI;
  const halfBase = skin.wheelBase * 0.5;
  const r = skin.wheelRadius;
  const antennaSway = Math.sin(state.stageTime * 14) * (Math.abs(v.vx) * 0.012);

  return (
    <G transform={`translate(${v.worldX}, ${v.worldY}) rotate(${deg})`}>
      {/* Rear & Front Suspension Struts */}
      <Line
        x1={-halfBase}
        y1={-4}
        x2={-halfBase}
        y2={10 - v.rearCompress}
        stroke={biome.inkColor}
        strokeWidth={3.2}
      />
      <Line
        x1={halfBase}
        y1={-4}
        x2={halfBase}
        y2={10 - v.frontCompress}
        stroke={biome.inkColor}
        strokeWidth={3.2}
      />

      {/* Tailpipe Muffler */}
      <Rect
        x={-halfBase - 14}
        y={-6}
        width={12}
        height={6}
        rx={2}
        fill="#64748B"
        stroke={biome.inkColor}
        strokeWidth={1.6}
      />

      {/* Aero Spoiler on Turbo Rover */}
      {skin.hasSpoiler && (
        <Polygon
          points={`${-halfBase - 8},-24 ${-halfBase + 4},-24 ${-halfBase + 2},-12 ${-halfBase - 4},-12`}
          fill={skin.stripeColor}
          stroke={biome.inkColor}
          strokeWidth={1.6}
        />
      )}

      {/* Robot Driver Inside Open Cockpit */}
      <G transform={`translate(-4, -14)`}>
        {/* Driver Torso & Arm reaching wheel */}
        <Rect
          x={-7}
          y={-8}
          width={14}
          height={14}
          rx={4}
          fill={skin.driverTorso}
          stroke={biome.inkColor}
          strokeWidth={1.8}
        />
        <Line
          x1={2}
          y1={-4}
          x2={14}
          y2={-2}
          stroke="#CBD5E1"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        {/* Cute Square Robot Head (pops off slightly on HEAD BONK!) */}
        <G
          transform={`translate(${antennaSway}, ${v.headDetachY}) rotate(${(v.headDetachAngle * 180) / Math.PI})`}
        >
          {/* Antenna */}
          <Line
            x1={0}
            y1={-25}
            x2={0}
            y2={-33}
            stroke={biome.inkColor}
            strokeWidth={1.8}
          />
          <Circle cx={0} cy={-34} r={2.8} fill="#EF4444" stroke={biome.inkColor} strokeWidth={1.3} />
          {/* Neck */}
          <Rect x={-2} y={-11} width={4} height={4} fill="#94A3B8" />
          {/* Square Metal Robot Head */}
          <Rect
            x={-10}
            y={-26}
            width={20}
            height={17}
            rx={3.5}
            fill="#E2E8F0"
            stroke={biome.inkColor}
            strokeWidth={2}
          />
          {/* Robot Eyes */}
          <Rect x={-6} y={-22} width={14} height={8} rx={2} fill="#1E293B" />
          <Circle cx={-1.5} cy={-18} r={2} fill="#FFFFFF" />
          <Circle cx={4.5} cy={-18} r={2} fill="#FFFFFF" />
        </G>
      </G>

      {/* Windshield Frame */}
      <Line
        x1={10}
        y1={-13}
        x2={17}
        y2={-23}
        stroke={biome.inkColor}
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      {/* Buggy Chassis Hood & Cockpit Tub */}
      <Polygon
        points={`${-halfBase - 6},-12 ${halfBase + 10},-10 ${halfBase + 12},4 ${-halfBase - 4},4`}
        fill={skin.bodyColor}
        stroke={biome.inkColor}
        strokeWidth={2.2}
      />
      {/* Crisp Side Racing Stripe */}
      <Line
        x1={-halfBase - 1}
        y1={-4}
        x2={halfBase + 6}
        y2={-3}
        stroke={skin.stripeColor}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      {/* Chrome Front Bumper & Headlight */}
      <Rect
        x={halfBase + 8}
        y={-9}
        width={6}
        height={6}
        rx={2}
        fill="#FACC15"
        stroke={biome.inkColor}
        strokeWidth={1.4}
      />
      <Rect
        x={halfBase + 6}
        y={-2}
        width={9}
        height={5}
        rx={2}
        fill={skin.bumperColor}
        stroke={biome.inkColor}
        strokeWidth={1.5}
      />

      {/* Dual Suspended Spoked Wheels */}
      <WheelSvg
        cx={-halfBase}
        cy={10 - v.rearCompress}
        radius={r}
        spinRad={v.wheelSpin}
        hubColor={skin.hubColor}
        inkColor={biome.inkColor}
      />
      <WheelSvg
        cx={halfBase}
        cy={10 - v.frontCompress}
        radius={r}
        spinRad={v.wheelSpin}
        hubColor={skin.hubColor}
        inkColor={biome.inkColor}
      />
    </G>
  );
};

interface HillScene3DSvgProps {
  state: HillGameState;
  width: number;
  height: number;
}

export const HillScene3DSvg: React.FC<HillScene3DSvgProps> = React.memo(
  ({ state, width, height }) => {
    const biome = TRACK_BIOMES[state.biomeId];
    const skin = getVehicleSkinById(state.skinId);

    const shakeX =
      state.shakeTimer > 0 ? Math.sin(state.stageTime * 64) * state.shakeTimer * 18 : 0;
    const shakeY =
      state.shakeTimer > 0 ? Math.cos(state.stageTime * 52) * state.shakeTimer * 14 : 0;

    // 1. Sample Terrain Curve Path for Visible Viewport + Margin
    const sampleStep = 14;
    const startWorldX = state.cameraX - 24;
    const endWorldX = state.cameraX + width + 24;
    const baseTerrainY = state.cameraY + height + 120;

    let topLineD = '';
    for (let wx = startWorldX; wx <= endWorldX; wx += sampleStep) {
      const hy = getTerrainHeight(wx, state.biomeId);
      topLineD += topLineD === '' ? `M ${wx.toFixed(1)} ${hy.toFixed(1)}` : ` L ${wx.toFixed(1)} ${hy.toFixed(1)}`;
    }
    const endY = getTerrainHeight(endWorldX, state.biomeId);
    topLineD += ` L ${endWorldX.toFixed(1)} ${endY.toFixed(1)}`;
    const fillEarthD = `${topLineD} L ${endWorldX.toFixed(1)} ${baseTerrainY.toFixed(1)} L ${startWorldX.toFixed(1)} ${baseTerrainY.toFixed(1)} Z`;

    // 2. Parallax Distant & Mid Hill Paths
    const buildParallaxHill = (factor: number, baseScreenY: number, amp: number, freq: number) => {
      let d = '';
      const scroll = state.cameraX * factor;
      for (let sx = -20; sx <= width + 24; sx += 22) {
        const py =
          baseScreenY +
          Math.sin((sx + scroll) * freq) * amp +
          Math.cos((sx + scroll) * freq * 0.48) * (amp * 0.55);
        d += d === '' ? `M ${sx} ${py.toFixed(1)}` : ` L ${sx} ${py.toFixed(1)}`;
      }
      return `${d} L ${width + 24} ${height} L -20 ${height} Z`;
    };
    const farHillD = buildParallaxHill(0.14, height * 0.53, 34, 0.0042);
    const midHillD = buildParallaxHill(0.32, height * 0.62, 42, 0.0055);

    // 3. World-Anchored Dirt Pebbles undervisible hilltops
    const pebbles: React.ReactElement[] = [];
    const pebbleColStart = Math.floor(startWorldX / 68);
    const pebbleColEnd = Math.ceil(endWorldX / 68);
    for (let col = pebbleColStart; col <= pebbleColEnd; col++) {
      const px = col * 68 + ((Math.abs(col * 37) % 5) - 2) * 8;
      const groundY = getTerrainHeight(px, state.biomeId);
      for (let row = 0; row < 4; row++) {
        const py = groundY + 26 + row * 48 + ((Math.abs(col * 19 + row * 11) % 7) * 4);
        pebbles.push(
          <Circle
            key={`pb_${col}_${row}`}
            cx={px}
            cy={py}
            r={2.2 + ((col + row) % 2) * 1.1}
            fill={biome.soilSpeckColor}
            opacity={0.62}
          />
        );
      }
    }

    // Parallax Sun & Fluffy Flat-Bottom Clouds
    const cloudDriftA = (((width * 0.35 - state.cameraX * 0.05) % (width + 160)) + width + 160) % (width + 160) - 80;
    const cloudDriftB = (((width * 0.85 - state.cameraX * 0.08) % (width + 180)) + width + 180) % (width + 180) - 90;

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <Pattern id="skyDots" width={14} height={14} patternUnits="userSpaceOnUse">
            <Circle cx={3} cy={3} r={1} fill="#FFFFFF" opacity={0.14} />
          </Pattern>
        </Defs>

        {/* Retro Mint Sky */}
        <Rect x={0} y={0} width={width} height={height} fill={biome.skyColor} />
        <Rect x={0} y={0} width={width} height={height} fill="url(#skyDots)" />

        {/* Golden Sun + Comic Ray Ticks */}
        <G transform={`translate(${width * 0.8}, ${height * 0.26})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <Line
              key={i}
              x1={32}
              y1={0}
              x2={39}
              y2={0}
              stroke={biome.inkColor}
              strokeWidth={1.6}
              transform={`rotate(${i * 30})`}
            />
          ))}
          <Circle
            cx={0}
            cy={0}
            r={26}
            fill={biome.sunColor}
            stroke={biome.inkColor}
            strokeWidth={2}
          />
        </G>

        {/* Fluffy Flat-Bottom Cream Clouds */}
        {[
          { x: cloudDriftA, y: height * 0.33, s: 1.0 },
          { x: cloudDriftB, y: height * 0.28, s: 0.92 },
        ].map((cl, idx) => (
          <G key={idx} transform={`translate(${cl.x}, ${cl.y}) scale(${cl.s})`}>
            <Path
              d="M -38 8 L 36 8 C 44 8 44 -4 34 -6 C 32 -16 18 -18 12 -12 C 6 -24 -16 -22 -20 -8 C -34 -10 -44 0 -38 8 Z"
              fill={biome.cloudColor}
              stroke={biome.inkColor}
              strokeWidth={1.8}
            />
          </G>
        ))}

        {/* Two Layers of Parallax Sage Hills */}
        <Path d={farHillD} fill={biome.farHillColor} stroke={biome.inkColor} strokeWidth={1.5} />
        <Path d={midHillD} fill={biome.midHillColor} stroke={biome.inkColor} strokeWidth={1.5} />

        {/* Camera-Tracked World Space */}
        <G transform={`translate(${-state.cameraX + shakeX}, ${-state.cameraY + shakeY})`}>
          {/* Roadside Signs & Comic Trees */}
          {state.props.map((prop) => {
            const slopeDeg = (prop.slopeAngle * 180) / Math.PI;
            if (prop.kind === 'tree') {
              return (
                <G
                  key={prop.id}
                  transform={`translate(${prop.worldX}, ${prop.worldY}) rotate(${slopeDeg})`}
                >
                  <Rect
                    x={-4}
                    y={-42}
                    width={8}
                    height={44}
                    fill="#5C3D24"
                    stroke={biome.inkColor}
                    strokeWidth={1.8}
                  />
                  <Path
                    d="M -22 -42 C -26 -64 -10 -76 2 -74 C 18 -76 28 -62 22 -42 C 18 -36 -18 -36 -22 -42 Z"
                    fill={biome.treeTopColor}
                    stroke={biome.inkColor}
                    strokeWidth={2}
                  />
                </G>
              );
            }
            return (
              <G
                key={prop.id}
                transform={`translate(${prop.worldX}, ${prop.worldY}) rotate(${slopeDeg})`}
              >
                <Rect
                  x={-2.5}
                  y={-34}
                  width={5}
                  height={36}
                  fill="#6B4423"
                  stroke={biome.inkColor}
                  strokeWidth={1.5}
                />
                <Rect
                  x={-24}
                  y={-52}
                  width={48}
                  height={20}
                  rx={3}
                  fill="#F5EDD6"
                  stroke={biome.inkColor}
                  strokeWidth={1.8}
                />
                <SvgText
                  x={0}
                  y={-38}
                  fontSize="11"
                  fontWeight="900"
                  fill={biome.inkColor}
                  textAnchor="middle"
                >
                  {prop.label}
                </SvgText>
              </G>
            );
          })}

          {/* Terracotta Earth Body */}
          <Path d={fillEarthD} fill={biome.soilColor} />

          {/* Anchored Soil Pebbles */}
          {pebbles}

          {/* Vibrant Grass Turf Surface Ribbon + Comic Outline */}
          <Path
            d={topLineD}
            fill="none"
            stroke={biome.turfColor}
            strokeWidth={12}
            strokeLinejoin="round"
          />
          <Path
            d={topLineD}
            fill="none"
            stroke={biome.inkColor}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />

          {/* Spinning Silver/Gold Bottle Caps & Glowing Wind-Up Keys */}
          {state.collectibles.map((c) => {
            if (c.collected) return null;
            const bob = Math.sin(c.phase) * 4;
            if (c.kind === 'key') {
              return (
                <G key={c.id} transform={`translate(${c.worldX}, ${c.worldY + bob})`}>
                  <Circle cx={0} cy={0} r={23} fill="#FEF08A" opacity={0.34} />
                  <G transform="rotate(-18)">
                    {/* Wind-Up Key Bows */}
                    <Circle
                      cx={-5}
                      cy={-8}
                      r={5.5}
                      fill="#FACC15"
                      stroke={biome.inkColor}
                      strokeWidth={1.8}
                    />
                    <Circle
                      cx={5}
                      cy={-8}
                      r={5.5}
                      fill="#FACC15"
                      stroke={biome.inkColor}
                      strokeWidth={1.8}
                    />
                    {/* Key Shaft & Tooth */}
                    <Rect
                      x={-2.8}
                      y={-4}
                      width={5.6}
                      height={17}
                      rx={2}
                      fill="#FACC15"
                      stroke={biome.inkColor}
                      strokeWidth={1.8}
                    />
                    <Rect
                      x={2}
                      y={6}
                      width={6}
                      height={4.5}
                      rx={1}
                      fill="#FACC15"
                      stroke={biome.inkColor}
                      strokeWidth={1.6}
                    />
                  </G>
                </G>
              );
            }

            const spinX = Math.max(0.28, Math.abs(Math.cos(c.phase * 0.7)));
            const isGold = c.kind === 'cap100';
            return (
              <G
                key={c.id}
                transform={`translate(${c.worldX}, ${c.worldY + bob}) scale(${spinX}, 1)`}
              >
                <Circle
                  cx={0}
                  cy={0}
                  r={12}
                  fill={isGold ? '#FACC15' : '#E7E5E4'}
                  stroke={biome.inkColor}
                  strokeWidth={2}
                />
                <Circle
                  cx={0}
                  cy={0}
                  r={8.5}
                  fill="none"
                  stroke={biome.inkColor}
                  strokeWidth={0.9}
                  strokeDasharray="2 2"
                />
                <SvgText
                  x={0}
                  y={3.5}
                  fontSize={isGold ? '8' : '9'}
                  fontWeight="900"
                  fill={biome.inkColor}
                  textAnchor="middle"
                >
                  {isGold ? '100' : '25'}
                </SvgText>
              </G>
            );
          })}

          {/* Exhaust Smoke Puffs */}
          {state.exhausts.map((e) => (
            <Circle
              key={e.id}
              cx={e.worldX}
              cy={e.worldY}
              r={e.radius}
              fill={e.color}
              stroke={biome.inkColor}
              strokeWidth={1.4}
              opacity={Math.min(1, e.life * 2.5)}
            />
          ))}

          {/* Articulated Buggy & Square-Headed Robot Driver */}
          <BuggyRigSvg state={state} skin={skin} biome={biome} />

          {/* Floating Stunt, +100, and WOUND UP! Outlined Popups */}
          {state.callouts.map((c) => (
            <G key={c.id} opacity={Math.min(1, c.life * 1.4)}>
              <SvgText
                x={c.worldX}
                y={c.worldY}
                fontSize="17"
                fontWeight="900"
                fill={biome.inkColor}
                stroke={biome.inkColor}
                strokeWidth={3.5}
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
              <SvgText
                x={c.worldX}
                y={c.worldY}
                fontSize="17"
                fontWeight="900"
                fill={c.color}
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
            </G>
          ))}
        </G>
      </Svg>
    );
  }
);

HillScene3DSvg.displayName = 'HillScene3DSvg';
