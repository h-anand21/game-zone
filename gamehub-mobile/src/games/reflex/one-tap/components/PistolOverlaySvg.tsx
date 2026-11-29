// ============================================================
// Rope Bottle Shot — Center Tactical Reticle & Dual-Hand Pistol
// Matches screenshots: transparent concentric dark double reticle
// at 36.5% height + gritty thumbs-forward dual-hand 9mm handgun
// with tritium 3-dot rear sights, recoil kick & muzzle flash.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  Circle,
  Rect,
  Path,
  Line,
  Polygon,
  G,
} from 'react-native-svg';
import { PISTOL_SKINS } from '../themes';
import type { PistolSkinId } from '../types';

interface PistolOverlaySvgProps {
  width: number;
  height: number;
  skinId: PistolSkinId;
  recoil: number;
  muzzleFlashMs: number;
  hitMarkerMs: number;
  hitMarkerCritical: boolean;
}

const StaticDualHandPistol: React.FC<{
  width: number;
  height: number;
  skinId: PistolSkinId;
}> = React.memo(({ width, height, skinId }) => {
  const skin = PISTOL_SKINS[skinId] || PISTOL_SKINS.matte_tactical;
  const cx = width * 0.5;
  const gunTopY = height * 0.68;

  return (
    <G>
      {/* Left & Right Gritty Textured Shooter Forearms rising from bottom */}
      <Path
        d={`M ${(cx - 94).toFixed(1)} ${(height + 28).toFixed(1)} L ${(cx - 58).toFixed(1)} ${(
          gunTopY + 72
        ).toFixed(1)} Q ${(cx - 32).toFixed(1)} ${(gunTopY + 54).toFixed(1)} ${(
          cx - 18
        ).toFixed(1)} ${(gunTopY + 58).toFixed(1)} L ${(cx - 8).toFixed(1)} ${(
          height + 28
        ).toFixed(1)} Z`}
        fill="#A47551"
        stroke="#1C1917"
        strokeWidth={2.2}
      />
      <Path
        d={`M ${(cx + 94).toFixed(1)} ${(height + 28).toFixed(1)} L ${(cx + 58).toFixed(1)} ${(
          gunTopY + 72
        ).toFixed(1)} Q ${(cx + 32).toFixed(1)} ${(gunTopY + 54).toFixed(1)} ${(
          cx + 18
        ).toFixed(1)} ${(gunTopY + 58).toFixed(1)} L ${(cx + 8).toFixed(1)} ${(
          height + 28
        ).toFixed(1)} Z`}
        fill="#966844"
        stroke="#1C1917"
        strokeWidth={2.2}
      />

      {/* Overlapping Knuckles & Thumbs-Forward Tactical Grip */}
      <Path
        d={`M ${(cx - 48).toFixed(1)} ${(gunTopY + 86).toFixed(1)} Q ${(cx - 54).toFixed(1)} ${(
          gunTopY + 52
        ).toFixed(1)} ${(cx - 28).toFixed(1)} ${(gunTopY + 38).toFixed(1)} Q ${(
          cx - 12
        ).toFixed(1)} ${(gunTopY + 36).toFixed(1)} ${(cx - 10).toFixed(1)} ${(
          gunTopY + 62
        ).toFixed(1)} L ${(cx - 26).toFixed(1)} ${(gunTopY + 114).toFixed(1)} Z`}
        fill="#C6946E"
        stroke="#1C1917"
        strokeWidth={2}
      />
      <Path
        d={`M ${(cx + 48).toFixed(1)} ${(gunTopY + 86).toFixed(1)} Q ${(cx + 54).toFixed(1)} ${(
          gunTopY + 52
        ).toFixed(1)} ${(cx + 28).toFixed(1)} ${(gunTopY + 38).toFixed(1)} Q ${(
          cx + 12
        ).toFixed(1)} ${(gunTopY + 36).toFixed(1)} ${(cx + 10).toFixed(1)} ${(
          gunTopY + 62
        ).toFixed(1)} L ${(cx + 26).toFixed(1)} ${(gunTopY + 114).toFixed(1)} Z`}
        fill="#B8845E"
        stroke="#1C1917"
        strokeWidth={2}
      />
      {/* Gritty Dirt / Knuckle Shading Contour Lines */}
      <Path
        d={`M ${(cx - 42).toFixed(1)} ${(gunTopY + 64).toFixed(1)} L ${(cx - 24).toFixed(1)} ${(
          gunTopY + 56
        ).toFixed(1)} M ${(cx - 44).toFixed(1)} ${(gunTopY + 78).toFixed(1)} L ${(
          cx - 22
        ).toFixed(1)} ${(gunTopY + 72).toFixed(1)} M ${(cx + 42).toFixed(1)} ${(
          gunTopY + 64
        ).toFixed(1)} L ${(cx + 24).toFixed(1)} ${(gunTopY + 56).toFixed(1)} M ${(
          cx + 44
        ).toFixed(1)} ${(gunTopY + 78).toFixed(1)} L ${(cx + 22).toFixed(1)} ${(
          gunTopY + 72
        ).toFixed(1)}`}
        stroke="#43230C"
        strokeWidth={1.8}
        opacity={0.75}
      />

      {/* Pistol Grip Frame Tang & Backstrap */}
      <Path
        d={`M ${(cx - 19).toFixed(1)} ${(height + 24).toFixed(1)} L ${(cx - 16).toFixed(1)} ${(
          gunTopY + 42
        ).toFixed(1)} L ${(cx + 16).toFixed(1)} ${(gunTopY + 42).toFixed(1)} L ${(
          cx + 19
        ).toFixed(1)} ${(height + 24).toFixed(1)} Z`}
        fill={skin.gripColor}
        stroke="#09090B"
        strokeWidth={1.8}
      />

      {/* Perspective Tapered Handgun Slide Side Bevels */}
      <Path
        d={`M ${(cx - 23).toFixed(1)} ${(gunTopY + 46).toFixed(1)} L ${(cx - 18).toFixed(1)} ${(
          gunTopY + 8
        ).toFixed(1)} L ${(cx - 13).toFixed(1)} ${gunTopY.toFixed(1)} L ${(cx + 13).toFixed(
          1
        )} ${gunTopY.toFixed(1)} L ${(cx + 18).toFixed(1)} ${(gunTopY + 8).toFixed(1)} L ${(
          cx + 23
        ).toFixed(1)} ${(gunTopY + 46).toFixed(1)} Z`}
        fill={skin.slideSide}
        stroke="#09090B"
        strokeWidth={2}
      />

      {/* Top Slide Flat & Front Muzzle Edge */}
      <Path
        d={`M ${(cx - 16).toFixed(1)} ${(gunTopY + 42).toFixed(1)} L ${(cx - 12).toFixed(1)} ${(
          gunTopY + 2
        ).toFixed(1)} L ${(cx + 12).toFixed(1)} ${(gunTopY + 2).toFixed(1)} L ${(
          cx + 16
        ).toFixed(1)} ${(gunTopY + 42).toFixed(1)} Z`}
        fill={skin.slideTop}
        stroke="#09090B"
        strokeWidth={1.3}
      />

      {/* Rear Slide Backplate Cover & Extraction Port Detail */}
      <Rect
        x={cx - 13}
        y={gunTopY + 28}
        width={26}
        height={22}
        rx={2.5}
        fill="#09090B"
        stroke="#3F3F46"
        strokeWidth={1.1}
      />

      {/* Rear Slide Side Grip Serrations */}
      {[0, 1, 2, 3].map((idx) => {
        const yS = gunTopY + 22 + idx * 6;
        return (
          <G key={`ser-${idx}`}>
            <Line x1={cx - 21} y1={yS} x2={cx - 17} y2={yS - 1} stroke="#09090B" strokeWidth={2} />
            <Line x1={cx + 17} y1={yS - 1} x2={cx + 21} y2={yS} stroke="#09090B" strokeWidth={2} />
          </G>
        );
      })}

      {/* Authentic 3-Dot White Tritium Iron Sights */}
      <Rect x={cx - 12} y={gunTopY + 12} width={7} height={7} rx={1.5} fill="#09090B" stroke="#3F3F46" strokeWidth={0.8} />
      <Rect x={cx + 5} y={gunTopY + 12} width={7} height={7} rx={1.5} fill="#09090B" stroke="#3F3F46" strokeWidth={0.8} />
      <Circle cx={cx - 8.5} cy={gunTopY + 15.5} r={1.8} fill={skin.sightGlow} />
      <Circle cx={cx + 8.5} cy={gunTopY + 15.5} r={1.8} fill={skin.sightGlow} />
      {/* Front Sight Post & Dot */}
      <Rect x={cx - 2.2} y={gunTopY - 3} width={4.4} height={8} rx={1} fill="#09090B" />
      <Circle cx={cx} cy={gunTopY + 1} r={1.7} fill={skin.sightGlow} />

      {/* Center Interlocking Thumbs resting forward on grip */}
      <Path
        d={`M ${(cx - 26).toFixed(1)} ${(gunTopY + 62).toFixed(1)} Q ${(cx - 20).toFixed(1)} ${(
          gunTopY + 44
        ).toFixed(1)} ${(cx - 11).toFixed(1)} ${(gunTopY + 46).toFixed(1)} L ${(cx - 11).toFixed(
          1
        )} ${(gunTopY + 74).toFixed(1)} Z`}
        fill="#D4A37E"
        stroke="#1C1917"
        strokeWidth={1.8}
      />
    </G>
  );
});

StaticDualHandPistol.displayName = 'StaticDualHandPistol';

const StaticCenterCrosshair: React.FC<{
  cx: number;
  reticleY: number;
}> = React.memo(({ cx, reticleY }) => (
  <G>
    {/* Dark Metallic Concentric Crosshair Reticle (100% transparent interior) */}
    <Circle
      cx={cx}
      cy={reticleY}
      r={22}
      fill="none"
      stroke="rgba(63, 63, 70, 0.85)"
      strokeWidth={2.5}
    />
    <Circle
      cx={cx}
      cy={reticleY}
      r={12}
      fill="none"
      stroke="rgba(82, 82, 91, 0.82)"
      strokeWidth={1.6}
    />
    <Circle cx={cx} cy={reticleY} r={2.2} fill="#EF4444" opacity={0.85} />

    {/* 4 Cardinal Tactical Crosshair Ticks */}
    <Line
      x1={cx - 28}
      y1={reticleY}
      x2={cx - 15}
      y2={reticleY}
      stroke="#52525B"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    <Line
      x1={cx + 15}
      y1={reticleY}
      x2={cx + 28}
      y2={reticleY}
      stroke="#52525B"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    <Line
      x1={cx}
      y1={reticleY - 28}
      x2={cx}
      y2={reticleY - 15}
      stroke="#52525B"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    <Line
      x1={cx}
      y1={reticleY + 15}
      x2={cx}
      y2={reticleY + 28}
      stroke="#52525B"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </G>
));

StaticCenterCrosshair.displayName = 'StaticCenterCrosshair';

export const PistolOverlaySvg: React.FC<PistolOverlaySvgProps> = React.memo(
  ({
    width,
    height,
    skinId,
    recoil,
    muzzleFlashMs,
    hitMarkerMs,
    hitMarkerCritical,
  }) => {
    const cx = width * 0.5;
    const reticleY = height * 0.365;
    const gunTopY = height * 0.68;
    const kickY = recoil * 18;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient id="po-flash" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="45%" stopColor="#FACC15" stopOpacity={0.9} />
              <Stop offset="100%" stopColor="#F97316" stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {/* 1. Center Tactical Reticle + Brief Hit Marker */}
          <StaticCenterCrosshair cx={cx} reticleY={reticleY} />
          {hitMarkerMs > 0 && (
            <G
              stroke={hitMarkerCritical ? '#FACC15' : '#EF4444'}
              strokeWidth={2.8}
              strokeLinecap="round"
            >
              <Line x1={cx - 16} y1={reticleY - 16} x2={cx - 6} y2={reticleY - 6} />
              <Line x1={cx + 16} y1={reticleY - 16} x2={cx + 6} y2={reticleY - 6} />
              <Line x1={cx - 16} y1={reticleY + 16} x2={cx - 6} y2={reticleY + 6} />
              <Line x1={cx + 16} y1={reticleY + 16} x2={cx + 6} y2={reticleY + 6} />
            </G>
          )}

          {/* 2. Dual-Hand First-Person Tactical Pistol Viewmodel with Recoil & Flash */}
          <G transform={`translate(0, ${kickY.toFixed(1)})`}>
            {muzzleFlashMs > 0 && (
              <G transform={`translate(${cx.toFixed(1)}, ${(gunTopY - 12).toFixed(1)})`}>
                <Circle cx={0} cy={0} r={32} fill="url(#po-flash)" opacity={0.92} />
                <Polygon
                  points="0,-28 6,-7 24,-10 9,4 16,20 0,8 -16,20 -9,4 -24,-10 -6,-7"
                  fill="#FEF9C3"
                  opacity={0.86}
                />
              </G>
            )}
            <StaticDualHandPistol width={width} height={height} skinId={skinId} />
          </G>
        </Svg>
      </View>
    );
  }
);

PistolOverlaySvg.displayName = 'PistolOverlaySvg';

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
});
