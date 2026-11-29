// ============================================================
// Bottle Shoot Blitz — Tactical 4-Turret Sniper Scope & Rifle
// Matches reference screenshots: canted red laser reticle,
// 4 angled turret drums, walnut stock + rail barrel + shooter hands
// with spring recoil animation and golden muzzle flash.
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
    const rOut = rIn + 14;

    const kickY = recoil * 15;
    const kickScopeY = recoil * 7;
    const muzzleBottomY = cy + rOut - 2;
    const showFlash = muzzleFlashMs > 0;
    const showHitMarker = hitMarkerMs > 0;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <SvgLinearGradient id="sc-ring" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#3F3F46" />
              <Stop offset="35%" stopColor={skin.scopeOuter} />
              <Stop offset="75%" stopColor="#09090B" />
              <Stop offset="100%" stopColor="#3F3F46" />
            </SvgLinearGradient>

            <SvgLinearGradient id="sc-barrel" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#09090B" />
              <Stop offset="40%" stopColor={skin.barrelRail} />
              <Stop offset="65%" stopColor={skin.barrelColor} />
              <Stop offset="100%" stopColor="#09090B" />
            </SvgLinearGradient>

            <SvgLinearGradient id="sc-wood" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#78350F" />
              <Stop offset="45%" stopColor={skin.stockWood} />
              <Stop offset="100%" stopColor="#78350F" />
            </SvgLinearGradient>

            <RadialGradient id="sc-flash" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="45%" stopColor="#FEF08A" />
              <Stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
            </RadialGradient>
          </Defs>

          {/* 1. FIRST-PERSON SNIPER RIFLE & SHOOTER HANDS (Recoil Animated) */}
          <G transform={`translate(0, ${kickY.toFixed(1)})`}>
            {/* Optional Muzzle Flash at barrel tip under scope */}
            {showFlash && (
              <G transform={`translate(${cx.toFixed(1)}, ${(muzzleBottomY - 6).toFixed(1)})`}>
                <Circle cx={0} cy={0} r={34} fill="url(#sc-flash)" opacity={0.9} />
                <Polygon
                  points="0,-28 6,-8 26,-10 9,4 18,22 0,9 -18,22 -9,4 -26,-10 -6,-8"
                  fill="#FEF9C3"
                  opacity={0.85}
                />
              </G>
            )}

            {/* Wooden Rifle Forend & Main Stock tapering up toward scope */}
            <Path
              d={`M ${(cx - 32).toFixed(1)} ${(height + 24).toFixed(1)} L ${(cx - 18).toFixed(
                1
              )} ${(cy + rOut + 24).toFixed(1)} L ${(cx - 9).toFixed(1)} ${(
                cy +
                rOut +
                6
              ).toFixed(1)} L ${(cx + 9).toFixed(1)} ${(cy + rOut + 6).toFixed(1)} L ${(
                cx + 18
              ).toFixed(1)} ${(cy + rOut + 24).toFixed(1)} L ${(cx + 32).toFixed(1)} ${(
                height + 24
              ).toFixed(1)} Z`}
              fill="url(#sc-wood)"
              stroke="#271305"
              strokeWidth={2}
            />

            {/* Dark Fluted Receiver Barrel & Front Sight */}
            <Path
              d={`M ${(cx - 14).toFixed(1)} ${(height + 20).toFixed(1)} L ${(cx - 7.5).toFixed(
                1
              )} ${(cy + rOut + 4).toFixed(1)} L ${(cx - 4).toFixed(1)} ${(
                muzzleBottomY - 6
              ).toFixed(1)} L ${(cx + 4).toFixed(1)} ${(muzzleBottomY - 6).toFixed(1)} L ${(
                cx + 7.5
              ).toFixed(1)} ${(cy + rOut + 4).toFixed(1)} L ${(cx + 14).toFixed(1)} ${(
                height + 20
              ).toFixed(1)} Z`}
              fill="url(#sc-barrel)"
              stroke="#09090B"
              strokeWidth={1.6}
            />

            {/* Fluted Picatinny Rail Slots along center barrel */}
            {Array.from({ length: 6 }).map((_, idx) => {
              const slotY = cy + rOut + 18 + idx * 18;
              if (slotY > height - 20) return null;
              return (
                <Rect
                  key={`rail-${idx}`}
                  x={cx - 6}
                  y={slotY}
                  width={12}
                  height={6}
                  rx={1.5}
                  fill="#09090B"
                  opacity={0.75}
                />
              );
            })}

            {/* Right Thumb/Hand Supporting Rifle Forend */}
            <Path
              d={`M ${(cx + 12).toFixed(1)} ${(cy + rOut + 36).toFixed(1)} Q ${(cx + 36).toFixed(
                1
              )} ${(cy + rOut + 38).toFixed(1)} ${(cx + 34).toFixed(1)} ${(
                cy +
                rOut +
                78
              ).toFixed(1)} L ${(cx + 14).toFixed(1)} ${(cy + rOut + 88).toFixed(1)} Z`}
              fill="#DFA670"
              stroke="#43230C"
              strokeWidth={1.6}
            />

            {/* Left Support Hand + Olive Jacket Sleeve (matching screenshots) */}
            <Path
              d={`M ${(cx - 12).toFixed(1)} ${(cy + rOut + 32).toFixed(1)} Q ${(cx - 38).toFixed(
                1
              )} ${(cy + rOut + 34).toFixed(1)} ${(cx - 42).toFixed(1)} ${(
                cy +
                rOut +
                76
              ).toFixed(1)} L ${(cx - 14).toFixed(1)} ${(cy + rOut + 84).toFixed(1)} Z`}
              fill="#E5B280"
              stroke="#43230C"
              strokeWidth={1.6}
            />
            <Path
              d={`M ${(cx - 26).toFixed(1)} ${(cy + rOut + 64).toFixed(1)} L ${(cx - 44).toFixed(
                1
              )} ${(cy + rOut + 62).toFixed(1)}`}
              stroke="#8C5828"
              strokeWidth={1.3}
            />
            <Path
              d={`M ${(cx - 102).toFixed(1)} ${(height + 24).toFixed(1)} L ${(cx - 56).toFixed(
                1
              )} ${(cy + rOut + 72).toFixed(1)} L ${(cx - 12).toFixed(1)} ${(
                cy +
                rOut +
                86
              ).toFixed(1)} L ${(cx - 48).toFixed(1)} ${(height + 24).toFixed(1)} Z`}
              fill={skin.sleeveColor}
              stroke="#1A2E05"
              strokeWidth={1.8}
            />
          </G>

          {/* 2. CENTER OPTICAL SNIPER SCOPE RING + 4 TURRET DRUMS */}
          <G transform={`translate(0, ${kickScopeY.toFixed(1)})`}>
            {/* Subtle glass tint & lens rim gleam inside scope */}
            <Circle
              cx={cx}
              cy={cy}
              r={rIn}
              fill="rgba(255, 255, 255, 0.03)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1}
            />
            <Path
              d={`M ${(cx + rIn * 0.55).toFixed(1)} ${(cy - rIn * 0.68).toFixed(
                1
              )} A ${rIn} ${rIn} 0 0 1 ${(cx + rIn * 0.84).toFixed(1)} ${(
                cy -
                rIn * 0.16
              ).toFixed(1)}`}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Angled Canted Fine Crosshairs (~16° lens cant matching screenshots) */}
            <G transform={`rotate(16 ${cx.toFixed(1)} ${cy.toFixed(1)})`}>
              <Line
                x1={cx - rIn + 3}
                y1={cy}
                x2={cx + rIn - 3}
                y2={cy}
                stroke="rgba(15, 23, 42, 0.72)"
                strokeWidth={1.15}
              />
              <Line
                x1={cx}
                y1={cy - rIn + 3}
                x2={cx}
                y2={cy + rIn - 3}
                stroke="rgba(15, 23, 42, 0.72)"
                strokeWidth={1.15}
              />
              {/* Subtle red crosshair accent segments near edge */}
              <Line
                x1={cx - rIn * 0.72}
                y1={cy}
                x2={cx - rIn * 0.45}
                y2={cy}
                stroke={skin.scopeInnerTrim}
                strokeWidth={1.4}
                opacity={0.75}
              />
              <Line
                x1={cx + rIn * 0.45}
                y1={cy}
                x2={cx + rIn * 0.72}
                y2={cy}
                stroke={skin.scopeInnerTrim}
                strokeWidth={1.4}
                opacity={0.75}
              />
              <Line
                x1={cx}
                y1={cy - rIn * 0.72}
                x2={cx}
                y2={cy - rIn * 0.45}
                stroke={skin.scopeInnerTrim}
                strokeWidth={1.4}
                opacity={0.75}
              />
              <Line
                x1={cx}
                y1={cy + rIn * 0.45}
                x2={cx}
                y2={cy + rIn * 0.72}
                stroke={skin.scopeInnerTrim}
                strokeWidth={1.4}
                opacity={0.75}
              />
            </G>

            {/* Glowing Dead-Center Crimson Laser Dot */}
            <Circle cx={cx} cy={cy} r={6.5} fill={skin.laserColor} opacity={0.28} />
            <Circle
              cx={cx}
              cy={cy}
              r={2.9}
              fill={skin.laserColor}
              stroke="#FFFFFF"
              strokeWidth={0.7}
            />

            {/* Crisp Impact Hit Marker "X" */}
            {showHitMarker && (
              <G
                stroke={hitMarkerCritical ? '#FACC15' : '#FFFFFF'}
                strokeWidth={2.4}
                strokeLinecap="round"
              >
                <Line x1={cx - 14} y1={cy - 14} x2={cx - 6} y2={cy - 6} />
                <Line x1={cx + 14} y1={cy - 14} x2={cx + 6} y2={cy - 6} />
                <Line x1={cx - 14} y1={cy + 14} x2={cx - 6} y2={cy + 6} />
                <Line x1={cx + 14} y1={cy + 14} x2={cx + 6} y2={cy + 6} />
              </G>
            )}

            {/* Heavy Metallic Scope Housing Ring */}
            <Circle
              cx={cx}
              cy={cy}
              r={(rIn + rOut) / 2}
              fill="none"
              stroke="url(#sc-ring)"
              strokeWidth={rOut - rIn}
            />
            <Circle
              cx={cx}
              cy={cy}
              r={rIn + 1.5}
              fill="none"
              stroke={skin.scopeInnerTrim}
              strokeWidth={2.2}
            />
            <Circle
              cx={cx}
              cy={cy}
              r={rOut}
              fill="none"
              stroke="#09090B"
              strokeWidth={1.8}
            />

            {/* 4 Cardinal Tiny Crimson Pointer Triangles Inside Bezel */}
            <Polygon
              points={`${cx.toFixed(1)},${(cy - rIn + 7).toFixed(1)} ${(cx - 4).toFixed(1)},${(
                cy -
                rIn +
                1
              ).toFixed(1)} ${(cx + 4).toFixed(1)},${(cy - rIn + 1).toFixed(1)}`}
              fill={skin.scopeInnerTrim}
            />
            <Polygon
              points={`${cx.toFixed(1)},${(cy + rIn - 7).toFixed(1)} ${(cx - 4).toFixed(1)},${(
                cy +
                rIn -
                1
              ).toFixed(1)} ${(cx + 4).toFixed(1)},${(cy + rIn - 1).toFixed(1)}`}
              fill={skin.scopeInnerTrim}
            />

            {/* 4 Angled Knurled Windage & Elevation Turret Knobs */}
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
                  {/* Base neck collar with crimson trim band */}
                  <Rect x={-11} y={-2} width={22} height={9} rx={2} fill="#18181B" stroke="#09090B" strokeWidth={1.2} />
                  <Rect x={-11} y={4} width={22} height={3} fill={skin.scopeInnerTrim} />
                  {/* Knurled outer cap */}
                  <Rect x={-14} y={-11} width={28} height={12} rx={3} fill="#27272A" stroke="#09090B" strokeWidth={1.4} />
                  <Line x1={-8} y1={-10} x2={-8} y2={0} stroke="#52525B" strokeWidth={2} />
                  <Line x1={-2} y1={-10} x2={-2} y2={0} stroke="#52525B" strokeWidth={2} />
                  <Line x1={4} y1={-10} x2={4} y2={0} stroke="#52525B" strokeWidth={2} />
                  <Line x1={10} y1={-10} x2={10} y2={0} stroke="#52525B" strokeWidth={2} />
                </G>
              );
            })}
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
