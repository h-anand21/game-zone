// ============================================================
// Bottle Shoot Blitz — High-Detail 3D Optical Scope & Rifle
// Matches reference screenshots: recessed 3D scope tube, 4 sculpted
// knurled turret drums, canted laser crosshair, perspective Picatinny
// rail barrel + hooded front sight, and comic-inked shooter hands.
// Static SVG groups are React.memo-isolated for steady 60fps recoil.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Circle,
  Rect,
  Path,
  Line,
  Polygon,
  G,
} from 'react-native-svg';
import { RIFLE_SKINS } from '../themes';
import type { RifleSkinId } from '../types';

interface ScopeReticleLayerProps {
  width: number;
  height: number;
  skinId: RifleSkinId;
  recoil: number;
  muzzleFlashMs: number;
  hitMarkerMs: number;
  hitMarkerCritical: boolean;
}

const TURRET_ANGLES_DEG = [-48, 34, 134, 218];

const StaticRifleAndHands: React.FC<{
  width: number;
  height: number;
  skinId: RifleSkinId;
}> = React.memo(({ width, height, skinId }) => {
  const skin = RIFLE_SKINS[skinId] || RIFLE_SKINS.walnut_crimson;
  const cx = width * 0.5;
  const cy = height * 0.49;
  const rIn = Math.min(width * 0.305, 114);
  const rOut = rIn + 15;
  const railStartY = cy + rOut - 6;

  // Perspective Picatinny rail notches tapering narrower upward toward the scope
  const railTiers = [0, 1, 2, 3, 4, 5, 6];

  return (
    <G>
      {/* Muzzle barrel & front iron sight peeking slightly inside scope bottom (matches screenshots) */}
      <Path
        d={`M ${(cx - 8).toFixed(1)} ${(railStartY + 12).toFixed(1)} L ${(cx - 4.2).toFixed(
          1
        )} ${(cy + rIn - 2).toFixed(1)} L ${(cx - 2.2).toFixed(1)} ${(cy + rIn - 12).toFixed(
          1
        )} L ${(cx + 2.2).toFixed(1)} ${(cy + rIn - 12).toFixed(1)} L ${(cx + 4.2).toFixed(
          1
        )} ${(cy + rIn - 2).toFixed(1)} L ${(cx + 8).toFixed(1)} ${(railStartY + 12).toFixed(1)} Z`}
        fill="url(#sc-barrel)"
        stroke="#09090B"
        strokeWidth={1.5}
      />
      {/* Front sight post vertical blade */}
      <Rect
        x={cx - 1.3}
        y={cy + rIn - 18}
        width={2.6}
        height={8}
        rx={1}
        fill="#18181B"
        stroke="#52525B"
        strokeWidth={0.6}
      />

      {/* Walnut Rifle Forend & Main Stock in 1-point perspective */}
      <Path
        d={`M ${(cx - 44).toFixed(1)} ${(height + 26).toFixed(1)} L ${(cx - 24).toFixed(1)} ${(
          railStartY + 34
        ).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(railStartY + 8).toFixed(1)} L ${(
          cx + 11
        ).toFixed(1)} ${(railStartY + 8).toFixed(1)} L ${(cx + 24).toFixed(1)} ${(
          railStartY + 34
        ).toFixed(1)} L ${(cx + 44).toFixed(1)} ${(height + 26).toFixed(1)} Z`}
        fill="url(#sc-wood)"
        stroke="#271305"
        strokeWidth={2.2}
      />
      {/* Wood grain & top beveled cheek contour */}
      <Path
        d={`M ${(cx - 28).toFixed(1)} ${(height + 20).toFixed(1)} L ${(cx - 16).toFixed(
          1
        )} ${(railStartY + 42).toFixed(1)} M ${(cx + 28).toFixed(1)} ${(height + 20).toFixed(
          1
        )} L ${(cx + 16).toFixed(1)} ${(railStartY + 42).toFixed(1)}`}
        stroke="#78350F"
        strokeWidth={1.6}
        opacity={0.7}
      />

      {/* Dark Fluted Top Scope Rail & Receiver */}
      <Path
        d={`M ${(cx - 19).toFixed(1)} ${(height + 22).toFixed(1)} L ${(cx - 9).toFixed(1)} ${(
          railStartY + 6
        ).toFixed(1)} L ${(cx + 9).toFixed(1)} ${(railStartY + 6).toFixed(1)} L ${(
          cx + 19
        ).toFixed(1)} ${(height + 22).toFixed(1)} Z`}
        fill="url(#sc-barrel)"
        stroke="#09090B"
        strokeWidth={1.8}
      />

      {/* Perspective Picatinny Rail Cross-Slots */}
      {railTiers.map((idx) => {
        const yPos = railStartY + 18 + idx * 17;
        if (yPos > height - 16) return null;
        const halfW = 7 + idx * 1.15;
        return (
          <Rect
            key={`pr-${idx}`}
            x={cx - halfW}
            y={yPos}
            width={halfW * 2}
            height={7.5}
            rx={1.5}
            fill="#09090B"
            stroke="#3F3F46"
            strokeWidth={0.7}
          />
        );
      })}

      {/* Right Shooter Grip Hand wrapping rifle forend */}
      <Path
        d={`M ${(cx + 15).toFixed(1)} ${(railStartY + 38).toFixed(1)} Q ${(cx + 39).toFixed(
          1
        )} ${(railStartY + 34).toFixed(1)} ${(cx + 42).toFixed(1)} ${(railStartY + 68).toFixed(
          1
        )} Q ${(cx + 41).toFixed(1)} ${(railStartY + 96).toFixed(1)} ${(cx + 20).toFixed(
          1
        )} ${(railStartY + 104).toFixed(1)} L ${(cx + 16).toFixed(1)} ${(railStartY + 72).toFixed(
          1
        )} Z`}
        fill="#E0AC69"
        stroke="#3B1E08"
        strokeWidth={2}
      />
      {/* Finger separation lines & shading on right hand */}
      <Path
        d={`M ${(cx + 21).toFixed(1)} ${(railStartY + 56).toFixed(1)} Q ${(cx + 32).toFixed(
          1
        )} ${(railStartY + 54).toFixed(1)} ${(cx + 39).toFixed(1)} ${(railStartY + 58).toFixed(
          1
        )} M ${(cx + 21).toFixed(1)} ${(railStartY + 76).toFixed(1)} Q ${(cx + 31).toFixed(
          1
        )} ${(railStartY + 74).toFixed(1)} ${(cx + 38).toFixed(1)} ${(railStartY + 78).toFixed(1)}`}
        stroke="#8C5828"
        strokeWidth={1.5}
        fill="none"
      />

      {/* Left Support Hand with Thumb Crest & Knuckles */}
      <Path
        d={`M ${(cx - 14).toFixed(1)} ${(railStartY + 30).toFixed(1)} Q ${(cx - 38).toFixed(
          1
        )} ${(railStartY + 28).toFixed(1)} ${(cx - 46).toFixed(1)} ${(railStartY + 58).toFixed(
          1
        )} Q ${(cx - 49).toFixed(1)} ${(railStartY + 86).toFixed(1)} ${(cx - 24).toFixed(
          1
        )} ${(railStartY + 96).toFixed(1)} L ${(cx - 14).toFixed(1)} ${(railStartY + 86).toFixed(
          1
        )} Z`}
        fill="#E8B98A"
        stroke="#3B1E08"
        strokeWidth={2}
      />
      {/* Thumb & Palm Shadow Contour on Left Hand */}
      <Path
        d={`M ${(cx - 17).toFixed(1)} ${(railStartY + 36).toFixed(1)} Q ${(cx - 28).toFixed(
          1
        )} ${(railStartY + 46).toFixed(1)} ${(cx - 25).toFixed(1)} ${(railStartY + 64).toFixed(
          1
        )} M ${(cx - 44).toFixed(1)} ${(railStartY + 62).toFixed(1)} Q ${(cx - 34).toFixed(
          1
        )} ${(railStartY + 62).toFixed(1)} ${(cx - 26).toFixed(1)} ${(railStartY + 68).toFixed(1)}`}
        stroke="#8C5828"
        strokeWidth={1.6}
        fill="none"
      />

      {/* Folded Olive-Drab Jacket Sleeve rising from bottom-left */}
      <Path
        d={`M ${(cx - 108).toFixed(1)} ${(height + 26).toFixed(1)} L ${(cx - 58).toFixed(1)} ${(
          railStartY + 74
        ).toFixed(1)} Q ${(cx - 36).toFixed(1)} ${(railStartY + 88).toFixed(1)} ${(
          cx - 12
        ).toFixed(1)} ${(railStartY + 88).toFixed(1)} L ${(cx - 38).toFixed(1)} ${(
          height + 26
        ).toFixed(1)} Z`}
        fill={skin.sleeveColor}
        stroke="#1A2E05"
        strokeWidth={2.2}
      />
      {/* Sleeve Cuff Shadow Folds */}
      <Path
        d={`M ${(cx - 72).toFixed(1)} ${(railStartY + 104).toFixed(1)} Q ${(cx - 48).toFixed(
          1
        )} ${(railStartY + 112).toFixed(1)} ${(cx - 22).toFixed(1)} ${(
          railStartY + 104
        ).toFixed(1)}`}
        stroke="#142304"
        strokeWidth={2}
        opacity={0.6}
        fill="none"
      />
    </G>
  );
});

StaticRifleAndHands.displayName = 'StaticRifleAndHands';

const StaticScopeHousing: React.FC<{
  cx: number;
  cy: number;
  rIn: number;
  rOut: number;
  skinId: RifleSkinId;
}> = React.memo(({ cx, cy, rIn, rOut, skinId }) => {
  const skin = RIFLE_SKINS[skinId] || RIFLE_SKINS.walnut_crimson;

  return (
    <G>
      {/* Pure Clear Transparent Scope Interior — Only Subtle Rim Shadow Ring & Glint */}
      <Circle
        cx={cx}
        cy={cy}
        r={rIn - 1.5}
        fill="none"
        stroke="rgba(9, 9, 11, 0.28)"
        strokeWidth={4}
      />
      <Path
        d={`M ${(cx + rIn * 0.52).toFixed(1)} ${(cy - rIn * 0.72).toFixed(
          1
        )} A ${rIn} ${rIn} 0 0 1 ${(cx + rIn * 0.86).toFixed(1)} ${(cy - rIn * 0.14).toFixed(1)}`}
        fill="none"
        stroke="rgba(255, 255, 255, 0.48)"
        strokeWidth={3.4}
        strokeLinecap="round"
      />

      {/* Precision Canted Crosshair Wires (~17 deg tactical cant matching screenshots) */}
      <G transform={`rotate(17 ${cx.toFixed(1)} ${cy.toFixed(1)})`}>
        <Line
          x1={cx - rIn + 2}
          y1={cy}
          x2={cx + rIn - 2}
          y2={cy}
          stroke="rgba(15, 23, 42, 0.78)"
          strokeWidth={1.1}
        />
        <Line
          x1={cx}
          y1={cy - rIn + 2}
          x2={cx}
          y2={cy + rIn - 2}
          stroke="rgba(15, 23, 42, 0.78)"
          strokeWidth={1.1}
        />
        {/* Outer Heavy Black Post Accents & Crimson Tips */}
        <Line
          x1={cx - rIn + 2}
          y1={cy}
          x2={cx - rIn * 0.56}
          y2={cy}
          stroke={skin.scopeInnerTrim}
          strokeWidth={2}
        />
        <Line
          x1={cx + rIn * 0.56}
          y1={cy}
          x2={cx + rIn - 2}
          y2={cy}
          stroke={skin.scopeInnerTrim}
          strokeWidth={2}
        />
        <Line
          x1={cx}
          y1={cy - rIn + 2}
          x2={cx}
          y2={cy - rIn * 0.56}
          stroke={skin.scopeInnerTrim}
          strokeWidth={2}
        />
        <Line
          x1={cx}
          y1={cy + rIn * 0.56}
          x2={cx}
          y2={cy + rIn - 2}
          stroke={skin.scopeInnerTrim}
          strokeWidth={2}
        />
      </G>

      {/* Center Red Laser Aiming Dot */}
      <Circle cx={cx} cy={cy} r={6} fill={skin.laserColor} opacity={0.28} />
      <Circle
        cx={cx}
        cy={cy}
        r={2.9}
        fill={skin.laserColor}
        stroke="#FFFFFF"
        strokeWidth={0.7}
      />

      {/* Deep 3D Recessed Inner Gunmetal Tube Bezel */}
      <Circle
        cx={cx}
        cy={cy}
        r={rIn + 2}
        fill="none"
        stroke="#09090B"
        strokeWidth={4.5}
      />
      {/* Main Brushed Metal Outer Ring */}
      <Circle
        cx={cx}
        cy={cy}
        r={(rIn + rOut) / 2}
        fill="none"
        stroke={skin.scopeOuter}
        strokeWidth={rOut - rIn - 2}
      />
      <Circle
        cx={cx}
        cy={cy}
        r={(rIn + rOut) / 2 + 1}
        fill="none"
        stroke="#3F3F46"
        strokeWidth={2.5}
        opacity={0.7}
      />
      {/* Anodized Crimson Chamfer Trim */}
      <Circle
        cx={cx}
        cy={cy}
        r={rIn + 3.8}
        fill="none"
        stroke={skin.scopeInnerTrim}
        strokeWidth={2.2}
      />
      <Circle
        cx={cx}
        cy={cy}
        r={rOut - 0.5}
        fill="none"
        stroke="#09090B"
        strokeWidth={2}
      />
      {/* Metallic Outer Rim Specular Sheen */}
      <Path
        d={`M ${(cx - rOut * 0.65).toFixed(1)} ${(cy - rOut * 0.68).toFixed(
          1
        )} A ${rOut} ${rOut} 0 0 1 ${(cx + rOut * 0.28).toFixed(1)} ${(
          cy -
          rOut * 0.92
        ).toFixed(1)}`}
        fill="none"
        stroke="rgba(255, 255, 255, 0.42)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* 4 Inner Cardinal Red Rangefinder Triangles */}
      <Polygon
        points={`${cx.toFixed(1)},${(cy - rIn + 7).toFixed(1)} ${(cx - 4).toFixed(1)},${(
          cy -
          rIn +
          0.5
        ).toFixed(1)} ${(cx + 4).toFixed(1)},${(cy - rIn + 0.5).toFixed(1)}`}
        fill={skin.scopeInnerTrim}
      />
      <Polygon
        points={`${cx.toFixed(1)},${(cy + rIn - 7).toFixed(1)} ${(cx - 4).toFixed(1)},${(
          cy +
          rIn -
          0.5
        ).toFixed(1)} ${(cx + 4).toFixed(1)},${(cy + rIn - 0.5).toFixed(1)}`}
        fill={skin.scopeInnerTrim}
      />

      {/* 4 Sculpted 3D Cylindrical Knurled Turret Knobs */}
      {TURRET_ANGLES_DEG.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const dist = rOut + 5;
        const tx = cx + Math.cos(rad) * dist;
        const ty = cy + Math.sin(rad) * dist;
        return (
          <G
            key={`tur-${deg}`}
            transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${(
              deg + 90
            ).toFixed(1)})`}
          >
            {/* Base flange & crimson anodized collar */}
            <Rect x={-13} y={0} width={26} height={8} rx={2} fill="#18181B" stroke="#09090B" strokeWidth={1.3} />
            <Rect x={-13} y={2} width={26} height={3} fill={skin.scopeInnerTrim} />
            {/* Main knurled cylindrical dial drum */}
            <Rect x={-16} y={-13} width={32} height={14} rx={3.5} fill="#27272A" stroke="#09090B" strokeWidth={1.6} />
            <Rect x={-14} y={-12} width={8} height={12} rx={1.5} fill="rgba(255,255,255,0.14)" />
            {/* Knurled grip ribs */}
            <Line x1={-11} y1={-12} x2={-11} y2={0} stroke="#09090B" strokeWidth={1.8} />
            <Line x1={-5.5} y1={-12} x2={-5.5} y2={0} stroke="#52525B" strokeWidth={1.8} />
            <Line x1={0} y1={-12} x2={0} y2={0} stroke="#09090B" strokeWidth={1.8} />
            <Line x1={5.5} y1={-12} x2={5.5} y2={0} stroke="#52525B" strokeWidth={1.8} />
            <Line x1={11} y1={-12} x2={11} y2={0} stroke="#09090B" strokeWidth={1.8} />
            {/* Dial Top Bevel Cap */}
            <Rect x={-13.5} y={-15.5} width={27} height={3.5} rx={1.5} fill="#3F3F46" stroke="#09090B" strokeWidth={1} />
          </G>
        );
      })}
    </G>
  );
});

StaticScopeHousing.displayName = 'StaticScopeHousing';

export const ScopeReticleLayer: React.FC<ScopeReticleLayerProps> = React.memo(
  ({
    width,
    height,
    skinId,
    recoil,
    muzzleFlashMs,
    hitMarkerMs,
    hitMarkerCritical,
  }) => {
    const skin = RIFLE_SKINS[skinId] || RIFLE_SKINS.walnut_crimson;
    const cx = width * 0.5;
    const cy = height * 0.49;
    const rIn = Math.min(width * 0.305, 114);
    const rOut = rIn + 15;

    const kickY = recoil * 15;
    const kickScopeY = recoil * 7;
    const muzzleTipY = cy + rIn - 8;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <SvgLinearGradient id="sc-ring" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#52525B" />
              <Stop offset="32%" stopColor={skin.scopeOuter} />
              <Stop offset="70%" stopColor="#09090B" />
              <Stop offset="100%" stopColor="#3F3F46" />
            </SvgLinearGradient>

            <SvgLinearGradient id="sc-barrel" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#09090B" />
              <Stop offset="38%" stopColor={skin.barrelRail} />
              <Stop offset="66%" stopColor={skin.barrelColor} />
              <Stop offset="100%" stopColor="#09090B" />
            </SvgLinearGradient>

            <SvgLinearGradient id="sc-wood" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#6B3410" />
              <Stop offset="42%" stopColor={skin.stockWood} />
              <Stop offset="100%" stopColor="#5C2D0C" />
            </SvgLinearGradient>

            <RadialGradient id="sc-flash" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="45%" stopColor="#FEF08A" stopOpacity={0.9} />
              <Stop offset="100%" stopColor="#F97316" stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {/* 1. First-Person Perspective Sniper Rifle & Shooter Hands */}
          <G transform={`translate(0, ${kickY.toFixed(1)})`}>
            {muzzleFlashMs > 0 && (
              <G transform={`translate(${cx.toFixed(1)}, ${muzzleTipY.toFixed(1)})`}>
                <Circle cx={0} cy={0} r={34} fill="url(#sc-flash)" opacity={0.92} />
                <Polygon
                  points="0,-28 6,-8 26,-10 9,4 18,22 0,9 -18,22 -9,4 -26,-10 -6,-8"
                  fill="#FEF9C3"
                  opacity={0.86}
                />
              </G>
            )}
            <StaticRifleAndHands width={width} height={height} skinId={skinId} />
          </G>

          {/* 2. Center 3D Tactile Sniper Scope Housing & Hit Marker */}
          <G transform={`translate(0, ${kickScopeY.toFixed(1)})`}>
            <StaticScopeHousing
              cx={cx}
              cy={cy}
              rIn={rIn}
              rOut={rOut}
              skinId={skinId}
            />
            {hitMarkerMs > 0 && (
              <G
                stroke={hitMarkerCritical ? '#FACC15' : '#FFFFFF'}
                strokeWidth={2.5}
                strokeLinecap="round"
              >
                <Line x1={cx - 14} y1={cy - 14} x2={cx - 6} y2={cy - 6} />
                <Line x1={cx + 14} y1={cy - 14} x2={cx + 6} y2={cy - 6} />
                <Line x1={cx - 14} y1={cy + 14} x2={cx - 6} y2={cy + 6} />
                <Line x1={cx + 14} y1={cy + 14} x2={cx + 6} y2={cy + 6} />
              </G>
            )}
          </G>
        </Svg>
      </View>
    );
  }
);

ScopeReticleLayer.displayName = 'ScopeReticleLayer';

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
});
