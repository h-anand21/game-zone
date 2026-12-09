// ============================================================
// Rope Bottle Shot — Unified 60fps Pendulum Void, Glass Bottles,
// Dark Concentric Crosshair & First-Person Tactical Pistol SVG
// Single hardware-friendly <Svg> with zero stopOpacity=0 or rgba()
// SVG strokes so Android Skia renders zero artifacts or flicker.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { PIVOT_WORLD_Y } from '../levels';
import { GALLERY_THEMES, PISTOL_SKINS, ROPE_BOTTLE_COLORS } from '../themes';
import type {
  GalleryThemeSpec,
  PistolSkinSpec,
} from '../themes';
import type {
  RopeBlitzState,
  SwingingBottle,
} from '../types';

interface PendulumStageSvgProps {
  state: RopeBlitzState;
  width: number;
  height: number;
}

/**
 * Generates authentic long-neck hanging glass bottle silhouette centered at (0, 0).
 * Top cork cap sits at y = -37*s; bottom glass heel sits at y = +37.5*s.
 */
function buildHangingBottlePath(scale = 1): string {
  const s = scale;
  const x = (v: number) => (v * s).toFixed(1);
  const y = (v: number) => (v * s).toFixed(1);
  return [
    `M ${x(-4.6)} ${y(-37)}`,
    `L ${x(4.6)} ${y(-37)}`,
    `L ${x(4.9)} ${y(-33.5)}`,
    `L ${x(4.3)} ${y(-32.2)}`,
    `L ${x(4.4)} ${y(-21)}`,
    `C ${x(5.1)} ${y(-11.5)} ${x(11.6)} ${y(-7.5)} ${x(11.6)} ${y(2.5)}`,
    `L ${x(11.6)} ${y(34)}`,
    `Q ${x(11.4)} ${y(37.2)} ${x(8.2)} ${y(37.6)}`,
    `L ${x(-8.2)} ${y(37.6)}`,
    `Q ${x(-11.4)} ${y(37.2)} ${x(-11.6)} ${y(34)}`,
    `L ${x(-11.6)} ${y(2.5)}`,
    `C ${x(-11.6)} ${y(-7.5)} ${x(-5.1)} ${y(-11.5)} ${x(-4.4)} ${y(-21)}`,
    `L ${x(-4.3)} ${y(-32.2)}`,
    `L ${x(-4.9)} ${y(-33.5)} Z`,
  ].join(' ');
}

function buildBottleHighlightPath(scale = 1): string {
  const s = scale;
  const x = (v: number) => (v * s).toFixed(1);
  const y = (v: number) => (v * s).toFixed(1);
  return [
    `M ${x(-7.6)} ${y(3.5)}`,
    `C ${x(-7.6)} ${y(-5.5)} ${x(-3.2)} ${y(-10.5)} ${x(-2.8)} ${y(-20)}`,
    `L ${x(-2.8)} ${y(-29.5)}`,
    `L ${x(-1.1)} ${y(-29.5)}`,
    `L ${x(-1.1)} ${y(-19.5)}`,
    `C ${x(-1.4)} ${y(-9.5)} ${x(-4.4)} ${y(-4.5)} ${x(-4.4)} ${y(4.5)}`,
    `L ${x(-4.4)} ${y(31.5)}`,
    `L ${x(-7.6)} ${y(31.5)} Z`,
  ].join(' ');
}

const HangingBottleNode: React.FC<{
  bottle: SwingingBottle;
  pivotX: number;
  pivotY: number;
  cx: number;
  reticleY: number;
  theme: GalleryThemeSpec;
}> = React.memo(({ bottle, pivotX, pivotY, cx, reticleY, theme }) => {
  const kx = cx + bottle.knotX;
  const ky = reticleY + bottle.knotY;
  const bx = cx + bottle.x;
  const by = reticleY + bottle.y;

  // Compute pendulum angle directly from rope chord (knot -> bottle center)
  const dx = bx - kx;
  const dy = by - ky;
  const dist = Math.hypot(dx, dy) || 1;
  const rotDeg = (Math.atan2(dy, dx) * 180) / Math.PI - 90;

  // Rope attaches cleanly to top of wound hangman coil (-63*s along bottle axis)
  const ux = dx / dist;
  const uy = dy / dist;
  const s = bottle.scale;
  const coilAttachOffset = 25 * s;
  const ropeEndX = kx - ux * coilAttachOffset;
  const ropeEndY = ky - uy * coilAttachOffset;

  if (!bottle.alive) {
    const intactLen = Math.hypot(kx - pivotX, ky - pivotY);
    const lenRatio = Math.max(0.24, 1 - bottle.ropeDropProgress * 0.48);
    const angle = Math.atan2(ky - pivotY, kx - pivotX);
    const sx = pivotX + Math.cos(angle) * intactLen * lenRatio;
    const sy = pivotY + Math.sin(angle) * intactLen * lenRatio;
    const fade = Math.max(0.18, 0.9 - bottle.ropeDropProgress * 0.72);
    return (
      <G opacity={fade}>
        <Line
          x1={pivotX}
          y1={pivotY}
          x2={sx}
          y2={sy}
          stroke={theme.ropeShadow}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <Line
          x1={pivotX}
          y1={pivotY}
          x2={sx}
          y2={sy}
          stroke={theme.ropeMid}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Line
          x1={pivotX}
          y1={pivotY}
          x2={sx}
          y2={sy}
          stroke={theme.ropeLight}
          strokeWidth={1.5}
          strokeDasharray="3.5 3.5"
          strokeLinecap="round"
        />
        <Ellipse cx={sx} cy={sy + 3} rx={3.4} ry={4.6} fill="none" stroke={theme.ropeMid} strokeWidth={2.2} />
      </G>
    );
  }

  const palette = ROPE_BOTTLE_COLORS[bottle.kind];
  const bodyPath = buildHangingBottlePath(s);
  const shinePath = buildBottleHighlightPath(s);

  return (
    <G>
      {/* Overhead Braided Golden Pendulum Rope */}
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={ropeEndX}
        y2={ropeEndY}
        stroke={theme.ropeShadow}
        strokeWidth={4.4}
        strokeLinecap="round"
      />
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={ropeEndX}
        y2={ropeEndY}
        stroke={theme.ropeMid}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={ropeEndX}
        y2={ropeEndY}
        stroke={theme.ropeLight}
        strokeWidth={1.6}
        strokeDasharray="4 3.5"
        strokeLinecap="round"
      />

      {/* Bottle + Wound Hangman Coil + Tight Neck Noose Loop aligned to Swing Vector */}
      <G transform={`translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${rotDeg.toFixed(2)})`}>
        {/* Teardrop Noose Loop behind neck */}
        <Path
          d={`M ${(-2.6 * s).toFixed(1)} ${(-48 * s).toFixed(1)} C ${(-5.6 * s).toFixed(1)} ${(-40 * s).toFixed(1)} ${(-5.8 * s).toFixed(1)} ${(-34 * s).toFixed(1)} 0 ${(-32 * s).toFixed(1)} C ${(5.8 * s).toFixed(1)} ${(-34 * s).toFixed(1)} ${(5.6 * s).toFixed(1)} ${(-40 * s).toFixed(1)} ${(2.6 * s).toFixed(1)} ${(-48 * s).toFixed(1)}`}
          fill="none"
          stroke={theme.ropeShadow}
          strokeWidth={3.4 * s}
          strokeLinecap="round"
        />
        <Path
          d={`M ${(-2.4 * s).toFixed(1)} ${(-48 * s).toFixed(1)} C ${(-5.3 * s).toFixed(1)} ${(-40 * s).toFixed(1)} ${(-5.4 * s).toFixed(1)} ${(-34 * s).toFixed(1)} 0 ${(-32 * s).toFixed(1)} C ${(5.4 * s).toFixed(1)} ${(-34 * s).toFixed(1)} ${(5.3 * s).toFixed(1)} ${(-40 * s).toFixed(1)} ${(2.4 * s).toFixed(1)} ${(-48 * s).toFixed(1)}`}
          fill="none"
          stroke={theme.ropeLight}
          strokeWidth={1.8 * s}
          strokeLinecap="round"
        />

        {/* Hangman Wound Hemp Coil (6 thick braided turns) */}
        <Rect
          x={-4.1 * s}
          y={-66 * s}
          width={8.2 * s}
          height={19 * s}
          rx={2.5 * s}
          fill={theme.ropeShadow}
        />
        {[-64.5, -61.3, -58.1, -54.9, -51.7, -48.5].map((cyOff, idx) => (
          <Rect
            key={idx}
            x={-4.4 * s}
            y={cyOff * s}
            width={8.8 * s}
            height={2.5 * s}
            rx={1.2 * s}
            fill={idx % 2 === 0 ? theme.ropeMid : theme.ropeLight}
            stroke={theme.ropeShadow}
            strokeWidth={0.55 * s}
          />
        ))}

        {/* Deep Drop Rim & Glossy Bottle Glass Body */}
        <Path
          d={bodyPath}
          fill={palette.dark}
          stroke="#09090B"
          strokeWidth={1.2 * s}
        />

        {/* Mid 3D Curved Glass Shell Shifted Left-Center */}
        <Path
          d={`M ${(-4.0 * s).toFixed(1)} ${(-32 * s).toFixed(1)} L ${(2.4 * s).toFixed(1)} ${(-32 * s).toFixed(1)} L ${(2.8 * s).toFixed(1)} ${(-20 * s).toFixed(1)} C ${(3.2 * s).toFixed(1)} ${(-11 * s).toFixed(1)} ${(8.4 * s).toFixed(1)} ${(-6.5 * s).toFixed(1)} ${(8.4 * s).toFixed(1)} ${(3.5 * s).toFixed(1)} L ${(8.4 * s).toFixed(1)} ${(33 * s).toFixed(1)} Q ${(8.0 * s).toFixed(1)} ${(35.6 * s).toFixed(1)} ${(4.8 * s).toFixed(1)} ${(35.8 * s).toFixed(1)} L ${(-7.6 * s).toFixed(1)} ${(35.8 * s).toFixed(1)} Q ${(-10.2 * s).toFixed(1)} ${(35.4 * s).toFixed(1)} ${(-10.4 * s).toFixed(1)} ${(32.5 * s).toFixed(1)} L ${(-10.4 * s).toFixed(1)} ${(2.5 * s).toFixed(1)} C ${(-10.4 * s).toFixed(1)} ${(-7.2 * s).toFixed(1)} ${(-4.5 * s).toFixed(1)} ${(-11.5 * s).toFixed(1)} ${(-4.0 * s).toFixed(1)} ${(-20.5 * s).toFixed(1)} Z`}
          fill={palette.body}
        />

        {/* Glossy Left Reflection Streak & Razor Specular Glint */}
        <Path d={shinePath} fill={palette.highlight} opacity={0.62} />
        <Rect
          x={-9.2 * s}
          y={4 * s}
          width={1.7 * s}
          height={27.5 * s}
          rx={0.85 * s}
          fill="#FFFFFF"
          opacity={0.78}
        />
        <Rect
          x={-3.4 * s}
          y={-28.5 * s}
          width={1.2 * s}
          height={10 * s}
          rx={0.6 * s}
          fill="#FFFFFF"
          opacity={0.68}
        />

        {/* Right Bevel Edge Reflection */}
        <Rect
          x={9.0 * s}
          y={4 * s}
          width={1.3 * s}
          height={28 * s}
          rx={0.65 * s}
          fill={palette.highlight}
          opacity={0.38}
        />

        {/* Bottom Glass Heel Punt Gleam */}
        <Rect
          x={-8.2 * s}
          y={33.6 * s}
          width={16.4 * s}
          height={2.8 * s}
          rx={1.2 * s}
          fill={palette.dark}
          opacity={0.75}
        />
        <Rect
          x={-6.6 * s}
          y={34.4 * s}
          width={11 * s}
          height={1.1 * s}
          rx={0.55 * s}
          fill="#FFFFFF"
          opacity={0.32}
        />

        {/* Foil Cap Seal + Noose Tight Clamp Ring around Neck */}
        <Rect
          x={-4.9 * s}
          y={-37 * s}
          width={9.8 * s}
          height={5.2 * s}
          rx={1.4 * s}
          fill={palette.cap}
          stroke="#09090B"
          strokeWidth={0.7 * s}
        />
        <Line
          x1={-5.3 * s}
          y1={-32.2 * s}
          x2={5.3 * s}
          y2={-32.2 * s}
          stroke={theme.ropeLight}
          strokeWidth={2.5 * s}
          strokeLinecap="round"
        />

        {/* Bonus Gold Star Crest */}
        {bottle.kind === 'gold' && (
          <Polygon
            points={`0,${(-2 * s).toFixed(1)} ${(2.4 * s).toFixed(1)},${(3.8 * s).toFixed(1)} ${(7.4 * s).toFixed(1)},${(4.2 * s).toFixed(1)} ${(3.4 * s).toFixed(1)},${(7.8 * s).toFixed(1)} ${(4.6 * s).toFixed(1)},${(13.2 * s).toFixed(1)} 0,${(10 * s).toFixed(1)} ${(-4.6 * s).toFixed(1)},${(13.2 * s).toFixed(1)} ${(-3.4 * s).toFixed(1)},${(7.8 * s).toFixed(1)} ${(-7.4 * s).toFixed(1)},${(4.2 * s).toFixed(1)} ${(-2.4 * s).toFixed(1)},${(3.8 * s).toFixed(1)}`}
            fill="#FEF08A"
            stroke="#92400E"
            strokeWidth={0.7 * s}
          />
        )}

        {/* Hazard Decoy Band & Red X */}
        {bottle.kind === 'decoy' && (
          <G>
            <Rect
              x={-11.2 * s}
              y={5 * s}
              width={22.4 * s}
              height={14 * s}
              fill="#7F1D1D"
              stroke="#EF4444"
              strokeWidth={1.1 * s}
            />
            <Line
              x1={-5.5 * s}
              y1={8 * s}
              x2={5.5 * s}
              y2={16 * s}
              stroke="#FCA5A5"
              strokeWidth={2.2 * s}
              strokeLinecap="round"
            />
            <Line
              x1={5.5 * s}
              y1={8 * s}
              x2={-5.5 * s}
              y2={16 * s}
              stroke="#FCA5A5"
              strokeWidth={2.2 * s}
              strokeLinecap="round"
            />
          </G>
        )}

        {/* Armored Bottle Damage Cracks */}
        {bottle.cracked && (
          <Path
            d={`M ${(-5.5 * s).toFixed(1)} ${(6 * s).toFixed(1)} L ${(1.8 * s).toFixed(1)} ${(12 * s).toFixed(1)} L ${(-2.8 * s).toFixed(1)} ${(19 * s).toFixed(1)} L ${(4.5 * s).toFixed(1)} ${(25 * s).toFixed(1)} M ${(1.8 * s).toFixed(1)} ${(12 * s).toFixed(1)} L ${(7.2 * s).toFixed(1)} ${(10.5 * s).toFixed(1)}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.6 * s}
            strokeLinecap="round"
            opacity={0.94}
          />
        )}
      </G>
    </G>
  );
});

HangingBottleNode.displayName = 'HangingBottleNode';

const StaticDarkCrosshair: React.FC<{
  cx: number;
  reticleY: number;
}> = React.memo(({ cx, reticleY }) => (
  <G>
    {/* Deep charcoal ring base matching screenshot dark metallic reticle */}
    <Circle
      cx={cx}
      cy={reticleY}
      r={24}
      fill="none"
      stroke="#09090B"
      strokeWidth={4}
      strokeOpacity={0.82}
    />
    <Circle
      cx={cx}
      cy={reticleY}
      r={24}
      fill="none"
      stroke="#3F3F46"
      strokeWidth={1.7}
      strokeOpacity={0.95}
    />
    <Circle
      cx={cx}
      cy={reticleY}
      r={12.5}
      fill="none"
      stroke="#18181B"
      strokeWidth={2.6}
      strokeOpacity={0.95}
    />
    <Circle
      cx={cx}
      cy={reticleY}
      r={12.5}
      fill="none"
      stroke="#71717A"
      strokeWidth={1.0}
      strokeOpacity={0.85}
    />

    {/* 4 Inward Cardinal Sight Lines */}
    <Line x1={cx - 30} y1={reticleY} x2={cx - 10} y2={reticleY} stroke="#18181B" strokeWidth={3.2} strokeLinecap="round" />
    <Line x1={cx - 29} y1={reticleY} x2={cx - 11} y2={reticleY} stroke="#71717A" strokeWidth={1.4} strokeLinecap="round" />
    <Line x1={cx + 10} y1={reticleY} x2={cx + 30} y2={reticleY} stroke="#18181B" strokeWidth={3.2} strokeLinecap="round" />
    <Line x1={cx + 11} y1={reticleY} x2={cx + 29} y2={reticleY} stroke="#71717A" strokeWidth={1.4} strokeLinecap="round" />

    <Line x1={cx} y1={reticleY - 30} x2={cx} y2={reticleY - 10} stroke="#18181B" strokeWidth={3.2} strokeLinecap="round" />
    <Line x1={cx} y1={reticleY - 29} x2={cx} y2={reticleY - 11} stroke="#71717A" strokeWidth={1.4} strokeLinecap="round" />
    <Line x1={cx} y1={reticleY + 10} x2={cx} y2={reticleY + 30} stroke="#18181B" strokeWidth={3.2} strokeLinecap="round" />
    <Line x1={cx} y1={reticleY + 11} x2={cx} y2={reticleY + 29} stroke="#71717A" strokeWidth={1.4} strokeLinecap="round" />

    {/* Center Crimson Precision Bead */}
    <Circle cx={cx} cy={reticleY} r={2.6} fill="#09090B" />
    <Circle cx={cx} cy={reticleY} r={1.8} fill="#EF4444" />
  </G>
));

StaticDarkCrosshair.displayName = 'StaticDarkCrosshair';

const FirstPersonHandgun: React.FC<{
  width: number;
  height: number;
  skin: PistolSkinSpec;
}> = React.memo(({ width, height, skin }) => {
  const cx = width * 0.5;
  const gunTopY = height * 0.675;
  const slideBotY = gunTopY + 76;
  const botY = height + 16;

  return (
    <G>
      {/* 1. Angled Sculpted Forearms & Wrists coming from bottom-left & bottom-right */}
      <Path
        d={`M ${cx - 122} ${botY} Q ${cx - 88} ${slideBotY + 32} ${cx - 46} ${slideBotY - 2} L ${cx - 10} ${slideBotY + 10} L ${cx - 42} ${botY} Z`}
        fill="#6B3F28"
        stroke="#271309"
        strokeWidth={1.4}
      />
      <Path
        d={`M ${cx - 104} ${botY} Q ${cx - 78} ${slideBotY + 36} ${cx - 42} ${slideBotY + 4} L ${cx - 26} ${slideBotY + 16} L ${cx - 56} ${botY} Z`}
        fill="#965E40"
        opacity={0.78}
      />

      <Path
        d={`M ${cx + 122} ${botY} Q ${cx + 88} ${slideBotY + 32} ${cx + 46} ${slideBotY - 2} L ${cx + 10} ${slideBotY + 10} L ${cx + 42} ${botY} Z`}
        fill="#6B3F28"
        stroke="#271309"
        strokeWidth={1.4}
      />
      <Path
        d={`M ${cx + 104} ${botY} Q ${cx + 78} ${slideBotY + 36} ${cx + 42} ${slideBotY + 4} L ${cx + 26} ${slideBotY + 16} L ${cx + 56} ${botY} Z`}
        fill="#965E40"
        opacity={0.78}
      />

      {/* 2. Polymer Lower Receiver / Dust Cover & Picatinny Frame */}
      <Polygon
        points={`${cx - 14},${gunTopY + 16} ${cx + 14},${gunTopY + 16} ${cx + 21},${slideBotY + 12} ${cx - 21},${slideBotY + 12}`}
        fill={skin.gripColor}
        stroke="#020204"
        strokeWidth={1.2}
      />

      {/* 3. Perspective Slide Body (Flared Chamfers + Flat Upper Deck) */}
      {/* Left chamfered slide wall */}
      <Polygon
        points={`${cx - 14},${gunTopY + 5} ${cx - 9},${gunTopY + 2} ${cx - 12},${slideBotY + 2} ${cx - 22},${slideBotY + 4}`}
        fill={skin.slideSide}
        stroke="#09090B"
        strokeWidth={1.1}
      />
      {/* Right chamfered slide wall */}
      <Polygon
        points={`${cx + 9},${gunTopY + 2} ${cx + 14},${gunTopY + 5} ${cx + 22},${slideBotY + 4} ${cx + 12},${slideBotY + 2}`}
        fill={skin.slideSide}
        stroke="#09090B"
        strokeWidth={1.1}
      />
      {/* Machined top slide deck */}
      <Polygon
        points={`${cx - 9},${gunTopY + 2} ${cx + 9},${gunTopY + 2} ${cx + 13},${slideBotY + 3} ${cx - 13},${slideBotY + 3}`}
        fill={skin.slideTop}
        stroke="#52525B"
        strokeWidth={0.9}
      />

      {/* Top slide brushed steel reflection */}
      <Polygon
        points={`${cx - 6},${gunTopY + 14} ${cx + 6},${gunTopY + 14} ${cx + 8.5},${slideBotY - 12} ${cx - 8.5},${slideBotY - 12}`}
        fill="#E4E4E7"
        opacity={0.14}
      />

      {/* Barrel Crown + Deep Dark Rifled Muzzle Bore */}
      <Ellipse cx={cx} cy={gunTopY + 3} rx={6.4} ry={3.4} fill="#18181B" stroke="#71717A" strokeWidth={0.9} />
      <Ellipse cx={cx} cy={gunTopY + 3.2} rx={3.6} ry={1.9} fill="#030305" />

      {/* Front Blade Sight + Glowing Bead */}
      <Rect x={cx - 1.9} y={gunTopY - 3.5} width={3.8} height={6.2} rx={0.9} fill="#09090B" stroke="#52525B" strokeWidth={0.7} />
      <Circle cx={cx} cy={gunTopY - 1.2} r={1.4} fill={skin.sightGlow} />

      {/* Ejection Port Cut & Rear Serrations */}
      <Rect x={cx + 3} y={gunTopY + 20} width={8.5} height={15} rx={1.2} fill="#09090B" stroke="#3F3F46" strokeWidth={0.8} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Line
          key={i}
          x1={cx - 14 - i * 0.9}
          y1={slideBotY - 22 + i * 4.2}
          x2={cx - 19 - i * 0.7}
          y2={slideBotY - 20 + i * 4.2}
          stroke="#030305"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Line
          key={i}
          x1={cx + 14 + i * 0.9}
          y1={slideBotY - 22 + i * 4.2}
          x2={cx + 19 + i * 0.7}
          y2={slideBotY - 20 + i * 4.2}
          stroke="#030305"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}

      {/* Twin Rear Iron Sight U-Notch & 2 Glowing Dots */}
      <Rect x={cx - 12} y={slideBotY - 7} width={8} height={8} rx={1.2} fill="#09090B" stroke="#52525B" strokeWidth={0.8} />
      <Rect x={cx + 4} y={slideBotY - 7} width={8} height={8} rx={1.2} fill="#09090B" stroke="#52525B" strokeWidth={0.8} />
      <Circle cx={cx - 8} cy={slideBotY - 3} r={1.6} fill={skin.sightGlow} />
      <Circle cx={cx + 8} cy={slideBotY - 3} r={1.6} fill={skin.sightGlow} />

      {/* Beavertail Backstrap + Exposed Hammer Spur */}
      <Path
        d={`M ${cx - 14} ${slideBotY + 3} L ${cx + 14} ${slideBotY + 3} L ${cx + 17} ${slideBotY + 36} Q ${cx} ${slideBotY + 46} ${cx - 17} ${slideBotY + 36} Z`}
        fill={skin.gripColor}
        stroke="#27272A"
        strokeWidth={1}
      />
      <Rect x={cx - 2.6} y={slideBotY + 1} width={5.2} height={9.5} rx={1.5} fill="#27272A" stroke="#71717A" strokeWidth={0.7} />

      {/* 4. Cupped Supporting Hands, Interlocked Knuckles & Two Thumbs */}
      {/* Right hand gripping backstrap */}
      <Path
        d={`M ${cx + 14} ${slideBotY + 6} C ${cx + 42} ${slideBotY + 6} ${cx + 50} ${slideBotY + 44} ${cx + 34} ${botY} L ${cx + 4} ${botY} L ${cx + 4} ${slideBotY + 26} Z`}
        fill="#8C583A"
        stroke="#2C160C"
        strokeWidth={1.3}
      />
      {/* Left support hand cupping over right hand & side of slide */}
      <Path
        d={`M ${cx - 14} ${slideBotY + 6} C ${cx - 42} ${slideBotY + 6} ${cx - 50} ${slideBotY + 44} ${cx - 34} ${botY} L ${cx - 2} ${botY} L ${cx - 2} ${slideBotY + 26} Z`}
        fill="#9D6545"
        stroke="#2C160C"
        strokeWidth={1.3}
      />

      {/* Overlapping Knuckle Ridges (center clasp below backstrap) */}
      {[0, 1, 2, 3].map((idx) => {
        const yK = slideBotY + 28 + idx * 14.5;
        return (
          <G key={idx}>
            <Rect
              x={cx - 19}
              y={yK}
              width={21}
              height={11.5}
              rx={5.5}
              fill="#B07754"
              stroke="#3B1D10"
              strokeWidth={1.1}
            />
            <Rect
              x={cx - 2}
              y={yK + 1.5}
              width={21}
              height={11.5}
              rx={5.5}
              fill="#9B6242"
              stroke="#3B1D10"
              strokeWidth={1.1}
            />
            <Line
              x1={cx - 12}
              y1={yK + 3.8}
              x2={cx - 5}
              y2={yK + 3.8}
              stroke="#DFAA86"
              strokeWidth={1.2}
              strokeLinecap="round"
              opacity={0.45}
            />
          </G>
        );
      })}

      {/* Sculpted Thumbs Tucked Along Slide Sides */}
      <Path
        d={`M ${cx - 28} ${slideBotY + 12} Q ${cx - 31} ${slideBotY - 12} ${cx - 17} ${slideBotY - 17} Q ${cx - 12} ${slideBotY - 12} ${cx - 15} ${slideBotY + 15} Z`}
        fill="#AD7350"
        stroke="#3B1D10"
        strokeWidth={1.2}
      />
      <Ellipse
        cx={cx - 19.5}
        cy={slideBotY - 10}
        rx={3.4}
        ry={4.8}
        fill="#D69E7B"
        opacity={0.62}
      />

      <Path
        d={`M ${cx + 28} ${slideBotY + 14} Q ${cx + 31} ${slideBotY - 8} ${cx + 18} ${slideBotY - 14} Q ${cx + 12} ${slideBotY - 8} ${cx + 15} ${slideBotY + 16} Z`}
        fill="#A46B49"
        stroke="#3B1D10"
        strokeWidth={1.2}
      />
      <Ellipse
        cx={cx + 20}
        cy={slideBotY - 8}
        rx={3.2}
        ry={4.5}
        fill="#D69E7B"
        opacity={0.55}
      />
    </G>
  );
});

FirstPersonHandgun.displayName = 'FirstPersonHandgun';

export const PendulumStageSvg: React.FC<PendulumStageSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = GALLERY_THEMES[state.themeId] || GALLERY_THEMES.void_black;
    const skin = PISTOL_SKINS[state.skinId] || PISTOL_SKINS.matte_tactical;

    const cx = width * 0.5;
    const reticleY = height * 0.365;
    const pivotX = cx;
    const pivotY = reticleY + PIVOT_WORLD_Y;
    const gunTopY = height * 0.675;
    const kickY = state.recoil * 15;
    const flashRatio = state.muzzleFlashMs > 0 ? Math.min(1, state.muzzleFlashMs / 85) : 0;

    const shakeFactor = state.shakeMs > 0 ? Math.min(1, state.shakeMs / 220) : 0;
    const shakeX = shakeFactor > 0 ? Math.sin(state.elapsedMs * 0.28) * 5.5 * shakeFactor : 0;
    const shakeY = shakeFactor > 0 ? Math.cos(state.elapsedMs * 0.33) * 4.5 * shakeFactor : 0;

    // Color-batched glass shatter shards
    const shardBuckets = new Map<string, string[]>();
    for (let i = 0; i < state.shards.length; i++) {
      const sh = state.shards[i];
      const cosR = Math.cos(sh.rot);
      const sinR = Math.sin(sh.rot);
      const r = sh.size;
      const x1 = cx + sh.x + cosR * r;
      const y1 = reticleY + sh.y + sinR * r;
      const x2 = cx + sh.x + Math.cos(sh.rot + 2.1) * r * 0.72;
      const y2 = reticleY + sh.y + Math.sin(sh.rot + 2.1) * r * 0.72;
      const x3 = cx + sh.x + Math.cos(sh.rot + 4.2) * r * 0.8;
      const y3 = reticleY + sh.y + Math.sin(sh.rot + 4.2) * r * 0.8;

      let list = shardBuckets.get(sh.color);
      if (!list) {
        list = [];
        shardBuckets.set(sh.color, list);
      }
      list.push(
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(
          1
        )} ${y3.toFixed(1)} Z`
      );
    }

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          {/* 1. Deep Obsidian Studio Void + Smooth Gradient-Free Overhead Wash */}
          <Rect x={0} y={0} width={width} height={height} fill={theme.bgDark} />
          <Ellipse
            cx={cx}
            cy={reticleY - 12}
            rx={width * 0.44}
            ry={height * 0.24}
            fill={theme.spotlightInner}
            opacity={0.34}
          />
          <Ellipse
            cx={cx}
            cy={reticleY - 6}
            rx={width * 0.26}
            ry={height * 0.14}
            fill={theme.spotlightInner}
            opacity={0.28}
          />

          {/* 2. Overhead Fan Ropes, Swinging Bottles, Shards & Popups */}
          <G transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
            {state.bottles.map((bottle) => (
              <HangingBottleNode
                key={bottle.id}
                bottle={bottle}
                pivotX={pivotX}
                pivotY={pivotY}
                cx={cx}
                reticleY={reticleY}
                theme={theme}
              />
            ))}

            {Array.from(shardBuckets.entries()).map(([color, paths]) => (
              <Path key={color} d={paths.join(' ')} fill={color} opacity={0.92} />
            ))}

            {state.casings.map((cs) => {
              const sx = cx + cs.x;
              const sy = reticleY + cs.y;
              const deg = (cs.rot * 180) / Math.PI;
              return (
                <Rect
                  key={cs.id}
                  x={sx - 3}
                  y={sy - 6}
                  width={6}
                  height={12}
                  rx={1.5}
                  fill="#FACC15"
                  stroke="#92400E"
                  strokeWidth={0.9}
                  transform={`rotate(${deg.toFixed(0)} ${sx.toFixed(1)} ${sy.toFixed(1)})`}
                />
              );
            })}

            {state.popups.map((p) => {
              const alpha = Math.max(0, 1 - p.ageMs / 680);
              const px = cx + p.x;
              const py = reticleY + p.y;
              return (
                <G key={p.id} opacity={alpha}>
                  <SvgText
                    x={px + 1}
                    y={py + 1.5}
                    fontSize={16}
                    fontWeight="900"
                    fill="#09090B"
                    textAnchor="middle"
                  >
                    {p.text}
                  </SvgText>
                  <SvgText
                    x={px}
                    y={py}
                    fontSize={16}
                    fontWeight="900"
                    fill={p.color}
                    textAnchor="middle"
                  >
                    {p.text}
                  </SvgText>
                </G>
              );
            })}
          </G>

          {/* 3. Foreground Center Dark Crosshair + Hitmarker Burst */}
          <StaticDarkCrosshair cx={cx} reticleY={reticleY} />
          {state.hitMarkerMs > 0 && (
            <G
              stroke={state.hitMarkerCritical ? '#FACC15' : '#EF4444'}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={Math.min(1, state.hitMarkerMs / 150)}
            >
              <Line x1={cx - 17} y1={reticleY - 17} x2={cx - 7} y2={reticleY - 7} />
              <Line x1={cx + 17} y1={reticleY - 17} x2={cx + 7} y2={reticleY - 7} />
              <Line x1={cx - 17} y1={reticleY + 17} x2={cx - 7} y2={reticleY + 7} />
              <Line x1={cx + 17} y1={reticleY + 17} x2={cx + 7} y2={reticleY + 7} />
            </G>
          )}

          {/* 4. First-Person Tactical Handgun + Cupped Grip with Recoil & Flash */}
          <G transform={`translate(0, ${kickY.toFixed(1)})`}>
            {flashRatio > 0 && (
              <G transform={`translate(${cx.toFixed(1)}, ${(gunTopY - 8).toFixed(1)})`}>
                <Circle cx={0} cy={0} r={34} fill="#F97316" opacity={0.28 * flashRatio} />
                <Circle cx={0} cy={0} r={21} fill="#FACC15" opacity={0.5 * flashRatio} />
                <Polygon
                  points="0,-30 6,-8 25,-12 9,4 17,21 0,9 -17,21 -9,4 -25,-12 -6,-8"
                  fill="#FEF08A"
                  opacity={0.9 * flashRatio}
                />
                <Circle cx={0} cy={0} r={8.5} fill="#FFFFFF" opacity={0.98 * flashRatio} />
              </G>
            )}
            <FirstPersonHandgun width={width} height={height} skin={skin} />
          </G>
        </Svg>
      </View>
    );
  }
);

PendulumStageSvg.displayName = 'PendulumStageSvg';

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
});
