// ============================================================
// Helix Jump 3D — Cylindrical 3D Tower & Shatter SVG Renderer
// Uses back-to-front Painter's projection around central column:
// Back wedges -> Shaded Central Cylinder -> Front Extruded Wedges
// + Watermelon seeds/rind + Raised 3D Hazard Spikes + Paint Decals
// + Shattered Flying Chunks + Hex Confetti + Squash/Fireball Ball
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Circle,
  Ellipse,
  Path,
  Polygon,
  G,
} from 'react-native-svg';
import { SECTOR_ANGLE_RAD, SECTORS_PER_RING } from '../levels';
import { BALL_RADIUS } from '../logic';
import { BALL_SKINS, HELIX_THEMES } from '../themes';
import type { BallSkinId, HelixGameState, HelixRing, HelixSectorType } from '../types';

function buildCircleSubpath(cx: number, cy: number, r: number): string {
  const xL = (cx - r).toFixed(1);
  const xR = (cx + r).toFixed(1);
  const cyS = cy.toFixed(1);
  const rS = r.toFixed(1);
  return `M ${xL} ${cyS} A ${rS} ${rS} 0 1 0 ${xR} ${cyS} A ${rS} ${rS} 0 1 0 ${xL} ${cyS} Z`;
}

function buildEllipseSubpath(cx: number, cy: number, rx: number, ry: number): string {
  const xL = (cx - rx).toFixed(1);
  const xR = (cx + rx).toFixed(1);
  const cyS = cy.toFixed(1);
  const rxS = rx.toFixed(1);
  const ryS = ry.toFixed(1);
  return `M ${xL} ${cyS} A ${rxS} ${ryS} 0 1 0 ${xR} ${cyS} A ${rxS} ${ryS} 0 1 0 ${xL} ${cyS} Z`;
}

interface HelixTowerSvgProps {
  state: HelixGameState;
  width: number;
  height: number;
}

const COL_RADIUS = 43;
const PLATFORM_IN = 44;
const PLATFORM_OUT = 128;
const TILT_RATIO = 0.34;
const WALL_THICKNESS = 15;

interface ArcSegment {
  a0: number;
  a1: number;
  isFront: boolean;
}

/**
 * Splits angular arc [a0, a1] cleanly at y=0 horizon (PI & 2*PI) into back/front arcs
 */
function splitArcFrontBack(a0: number, a1: number): ArcSegment[] {
  const twoPi = Math.PI * 2;
  const span = a1 - a0;
  const norm0 = ((a0 % twoPi) + twoPi) % twoPi;
  const norm1 = norm0 + span;

  const cuts: number[] = [norm0];
  for (const bound of [Math.PI, twoPi, Math.PI * 3]) {
    if (bound > norm0 + 0.002 && bound < norm1 - 0.002) {
      cuts.push(bound);
    }
  }
  cuts.push(norm1);

  const out: ArcSegment[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const c0 = cuts[i];
    const c1 = cuts[i + 1];
    const mid = (c0 + c1) / 2;
    out.push({
      a0: c0,
      a1: c1,
      isFront: Math.sin(mid) >= 0,
    });
  }
  return out;
}

/**
 * Builds top annular wedge SVG path across [a0, a1]
 */
function buildWedgeTopPath(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  a0: number,
  a1: number
): string {
  const rxIn = rIn;
  const ryIn = rIn * TILT_RATIO;
  const rxOut = rOut;
  const ryOut = rOut * TILT_RATIO;

  const x1 = cx + rxIn * Math.cos(a0);
  const y1 = cy + ryIn * Math.sin(a0);
  const x2 = cx + rxOut * Math.cos(a0);
  const y2 = cy + ryOut * Math.sin(a0);
  const x3 = cx + rxOut * Math.cos(a1);
  const y3 = cy + ryOut * Math.sin(a1);
  const x4 = cx + rxIn * Math.cos(a1);
  const y4 = cy + ryIn * Math.sin(a1);

  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(
    1
  )} A ${rxOut} ${ryOut.toFixed(1)} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(
    1
  )} L ${x4.toFixed(1)} ${y4.toFixed(1)} A ${rxIn} ${ryIn.toFixed(
    1
  )} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
}

/**
 * Builds extruded 3D front rim skirt SVG path for front-facing arcs
 */
function buildOuterSkirtPath(
  cx: number,
  cy: number,
  rOut: number,
  a0: number,
  a1: number
): string {
  const rxOut = rOut;
  const ryOut = rOut * TILT_RATIO;
  const x2 = cx + rxOut * Math.cos(a0);
  const y2 = cy + ryOut * Math.sin(a0);
  const x3 = cx + rxOut * Math.cos(a1);
  const y3 = cy + ryOut * Math.sin(a1);

  return `M ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rxOut} ${ryOut.toFixed(
    1
  )} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)} L ${x3.toFixed(1)} ${(y3 + WALL_THICKNESS).toFixed(
    1
  )} A ${rxOut} ${ryOut.toFixed(1)} 0 0 0 ${x2.toFixed(1)} ${(y2 + WALL_THICKNESS).toFixed(
    1
  )} Z`;
}

/**
 * Builds 3D radial cut-edge slab wall exposed alongside a gap
 */
function buildRadialCapPath(cx: number, cy: number, angle: number): string {
  const xIn = cx + PLATFORM_IN * Math.cos(angle);
  const yIn = cy + PLATFORM_IN * TILT_RATIO * Math.sin(angle);
  const xOut = cx + PLATFORM_OUT * Math.cos(angle);
  const yOut = cy + PLATFORM_OUT * TILT_RATIO * Math.sin(angle);
  return `M ${xIn.toFixed(1)} ${yIn.toFixed(1)} L ${xOut.toFixed(1)} ${yOut.toFixed(
    1
  )} L ${xOut.toFixed(1)} ${(yOut + WALL_THICKNESS).toFixed(1)} L ${xIn.toFixed(1)} ${(
    yIn + WALL_THICKNESS
  ).toFixed(1)} Z`;
}

/**
 * Draws the customizable 3D Ball Skin or Blaze Cube
 */
const BallOrbNode: React.FC<{
  cx: number;
  cy: number;
  squash: number;
  skinId: BallSkinId;
  isFireball: boolean;
}> = ({ cx, cy, squash, skinId, isFireball }) => {
  const skin = BALL_SKINS[skinId] || BALL_SKINS.watermelon;
  const sx = 1 + (1 - squash) * 0.45;
  const sy = squash;

  return (
    <G transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`}>
      {isFireball && (
        <Circle cx={0} cy={0} r={BALL_RADIUS + 8} fill="rgba(239, 68, 68, 0.32)" stroke="#FDE047" strokeWidth={1.6} />
      )}

      {skinId === 'crimson_cube' || isFireball ? (
        <G>
          <Rect
            x={-BALL_RADIUS}
            y={-BALL_RADIUS}
            width={BALL_RADIUS * 2}
            height={BALL_RADIUS * 2}
            rx={4.5}
            fill={isFireball ? '#EF4444' : skin.primary}
            stroke={isFireball ? '#FEF08A' : skin.shadow}
            strokeWidth={1.5}
          />
          <Rect
            x={-BALL_RADIUS + 3}
            y={-BALL_RADIUS + 3}
            width={BALL_RADIUS * 1.1}
            height={BALL_RADIUS * 0.65}
            rx={2}
            fill="rgba(255,255,255,0.45)"
          />
        </G>
      ) : (
        <G>
          <Circle
            cx={0}
            cy={0}
            r={BALL_RADIUS}
            fill={`url(#hx-ball-${skinId})`}
            stroke={skin.shadow}
            strokeWidth={1.1}
          />
          {skinId === 'watermelon' && (
            <G opacity={0.75}>
              <Path d="M-7 -9Q-2 0 -7 9M0 -12Q3 0 0 12M7 -9Q3 0 7 9" stroke="#14532D" strokeWidth={2.1} fill="none" />
            </G>
          )}
          {skinId === 'eyeball' && (
            <G>
              <Circle cx={0} cy={1.5} r={5.6} fill="#38BDF8" stroke="#0C4A6E" strokeWidth={0.8} />
              <Circle cx={0} cy={1.5} r={2.8} fill="#0F172A" />
              <Circle cx={-1.5} cy={0} r={1.2} fill="#FFFFFF" />
            </G>
          )}
          {skinId === 'gold_star' && (
            <Polygon
              points="0,-7 1.8,-2.2 6.8,-1.8 2.9,1.3 4.2,6.2 0,3.4 -4.2,6.2 -2.9,1.3 -6.8,-1.8 -1.8,-2.2"
              fill="#FEF9C3"
            />
          )}
          <Ellipse
            cx={-4.5}
            cy={-4.8}
            rx={4.2}
            ry={2.1}
            transform="rotate(-28 -4.5 -4.8)"
            fill="rgba(255,255,255,0.68)"
          />
        </G>
      )}
    </G>
  );
};

export const HelixTowerSvg: React.FC<HelixTowerSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = HELIX_THEMES[state.themeId] || HELIX_THEMES.watermelon;
    const cx = width / 2;
    const ballScreenY = height * 0.36;
    const worldToScreenY = (yWorld: number) => ballScreenY + (yWorld - state.cameraY);

    // Build visible rings plus final checkered Finish Platform
    const visibleRings: HelixRing[] = [];
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      if (r.shattered) continue;
      const sy = worldToScreenY(r.yWorld);
      if (sy > -85 && sy < height + 90) {
        visibleRings.push(r);
      }
    }
    const finishScreenY = worldToScreenY(state.finishY);
    const showFinishRing = finishScreenY > -70 && finishScreenY < height + 85;

    // Consolidated compound path buckets (drops ~330 SVG nodes per frame -> ~14 Paths)
    const renderHalfRingsBatched = (isFrontPass: boolean) => {
      const finGoldTop: string[] = [];
      const finWhiteTop: string[] = [];
      const finGoldSkirt: string[] = [];
      const finWhiteSkirt: string[] = [];

      if (showFinishRing) {
        for (let s = 0; s < SECTORS_PER_RING; s++) {
          const a0 = s * SECTOR_ANGLE_RAD + state.towerAngle;
          const a1 = a0 + SECTOR_ANGLE_RAD;
          const subArcs = splitArcFrontBack(a0, a1);
          const isGold = s % 2 === 0;
          for (let k = 0; k < subArcs.length; k++) {
            const seg = subArcs[k];
            if (seg.isFront !== isFrontPass) continue;
            const topD = buildWedgeTopPath(cx, finishScreenY, PLATFORM_IN, PLATFORM_OUT, seg.a0, seg.a1);
            if (isGold) {
              finGoldTop.push(topD);
            } else {
              finWhiteTop.push(topD);
            }
            if (isFrontPass) {
              const skirtD = buildOuterSkirtPath(cx, finishScreenY, PLATFORM_OUT, seg.a0, seg.a1);
              if (isGold) {
                finGoldSkirt.push(skirtD);
              } else {
                finWhiteSkirt.push(skirtD);
              }
            }
          }
        }
      }

      const radialSafe: string[] = [];
      const radialDanger: string[] = [];
      const skirtSafe: string[] = [];
      const skirtDanger: string[] = [];
      const topSafe: string[] = [];
      const topDanger: string[] = [];
      const watermelonRim: string[] = [];
      const watermelonSeeds: string[] = [];
      const dangerSpikes: string[] = [];
      const decalBuckets = new Map<string, string[]>();

      for (let ri = 0; ri < visibleRings.length; ri++) {
        const ring = visibleRings[ri];
        const sy = worldToScreenY(ring.yWorld);
        const totalSpin = state.towerAngle + ring.spinOffset;

        for (let s = 0; s < SECTORS_PER_RING; s++) {
          const sType: HelixSectorType = ring.sectors[s];
          if (sType === 'empty') continue;

          const a0 = s * SECTOR_ANGLE_RAD + totalSpin;
          const a1 = a0 + SECTOR_ANGLE_RAD;
          const prevEmpty = ring.sectors[(s - 1 + SECTORS_PER_RING) % SECTORS_PER_RING] === 'empty';
          const nextEmpty = ring.sectors[(s + 1) % SECTORS_PER_RING] === 'empty';
          const isDanger = sType === 'danger';

          const subArcs = splitArcFrontBack(a0, a1);
          for (let k = 0; k < subArcs.length; k++) {
            const seg = subArcs[k];
            if (seg.isFront !== isFrontPass) continue;
            const midA = (seg.a0 + seg.a1) / 2;

            if (isFrontPass) {
              if (prevEmpty && k === 0) {
                (isDanger ? radialDanger : radialSafe).push(buildRadialCapPath(cx, sy, seg.a0));
              }
              if (nextEmpty && k === subArcs.length - 1) {
                (isDanger ? radialDanger : radialSafe).push(buildRadialCapPath(cx, sy, seg.a1));
              }
              (isDanger ? skirtDanger : skirtSafe).push(buildOuterSkirtPath(cx, sy, PLATFORM_OUT, seg.a0, seg.a1));
            }

            (isDanger ? topDanger : topSafe).push(
              buildWedgeTopPath(cx, sy, PLATFORM_IN, PLATFORM_OUT, seg.a0, seg.a1)
            );

            if (theme.isWatermelon && !isDanger) {
              watermelonRim.push(
                buildWedgeTopPath(cx, sy, PLATFORM_OUT - 9, PLATFORM_OUT, seg.a0, seg.a1)
              );
              watermelonSeeds.push(
                buildCircleSubpath(
                  cx + 86 * Math.cos(midA),
                  sy + 86 * TILT_RATIO * Math.sin(midA),
                  1.9
                )
              );
            }

            if (theme.hasDangerSpikes && isDanger && isFrontPass) {
              const sx = cx + 88 * Math.cos(midA);
              const syMid = sy + 88 * TILT_RATIO * Math.sin(midA);
              dangerSpikes.push(
                `M ${sx.toFixed(1)} ${(syMid - 11).toFixed(1)} L ${(sx - 6).toFixed(1)} ${(
                  syMid + 2
                ).toFixed(1)} L ${(sx + 6).toFixed(1)} ${(syMid + 2).toFixed(1)} Z`
              );
            }
          }
        }

        if (isFrontPass && ring.decals.length > 0) {
          for (let di = 0; di < ring.decals.length; di++) {
            const dec = ring.decals[di];
            const decA = dec.localAngle + totalSpin;
            if (Math.sin(decA) < 0) continue;
            const dr = PLATFORM_IN + (PLATFORM_OUT - PLATFORM_IN) * dec.radialFraction;
            const dx = cx + dr * Math.cos(decA);
            const dy = sy + dr * TILT_RATIO * Math.sin(decA);
            let bucket = decalBuckets.get(dec.color);
            if (!bucket) {
              bucket = [];
              decalBuckets.set(dec.color, bucket);
            }
            bucket.push(buildEllipseSubpath(dx, dy, dec.size, dec.size * 0.44));
          }
        }
      }

      const passKey = isFrontPass ? 'front' : 'back';
      return (
        <G key={`pass-${passKey}`}>
          {radialSafe.length > 0 && <Path d={radialSafe.join(' ')} fill={theme.safeSide} />}
          {radialDanger.length > 0 && <Path d={radialDanger.join(' ')} fill={theme.dangerSide} />}
          {finGoldSkirt.length > 0 && <Path d={finGoldSkirt.join(' ')} fill="#B45309" />}
          {finWhiteSkirt.length > 0 && <Path d={finWhiteSkirt.join(' ')} fill="#CBD5E1" />}
          {finGoldTop.length > 0 && (
            <Path d={finGoldTop.join(' ')} fill="#FACC15" stroke="#451A03" strokeWidth={0.7} />
          )}
          {finWhiteTop.length > 0 && (
            <Path d={finWhiteTop.join(' ')} fill="#FFFFFF" stroke="#451A03" strokeWidth={0.7} />
          )}
          {skirtSafe.length > 0 && <Path d={skirtSafe.join(' ')} fill={theme.safeSide} />}
          {skirtDanger.length > 0 && <Path d={skirtDanger.join(' ')} fill={theme.dangerSide} />}
          {topSafe.length > 0 && (
            <Path d={topSafe.join(' ')} fill={theme.safeTop} stroke={theme.safeRim} strokeWidth={0.35} />
          )}
          {topDanger.length > 0 && (
            <Path d={topDanger.join(' ')} fill={theme.dangerTop} stroke={theme.safeRim} strokeWidth={0.35} />
          )}
          {watermelonRim.length > 0 && <Path d={watermelonRim.join(' ')} fill="#F8FAFC" />}
          {watermelonSeeds.length > 0 && <Path d={watermelonSeeds.join(' ')} fill="#0F172A" />}
          {dangerSpikes.length > 0 && (
            <Path d={dangerSpikes.join(' ')} fill={theme.dangerTop} stroke={theme.dangerSide} strokeWidth={1} />
          )}
          {Array.from(decalBuckets.entries()).map(([color, paths]) => (
            <Path key={`dec-${color}`} d={paths.join(' ')} fill={color} opacity={0.82} />
          ))}
        </G>
      );
    };

    const ballScreenPos = worldToScreenY(state.ballY);

    return (
      <View style={[styles.root, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <SvgLinearGradient id="hx-bg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={theme.bgGradient[0]} />
              <Stop offset="100%" stopColor={theme.bgGradient[1]} />
            </SvgLinearGradient>

            <SvgLinearGradient id="hx-col" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={theme.columnLight} />
              <Stop offset="55%" stopColor={theme.columnMid} />
              <Stop offset="100%" stopColor={theme.columnDark} />
            </SvgLinearGradient>

            {Object.values(BALL_SKINS).map((sk) => (
              <RadialGradient key={sk.id} id={`hx-ball-${sk.id}`} cx="34%" cy="28%" r="72%">
                <Stop offset="0%" stopColor={sk.highlight} />
                <Stop offset="55%" stopColor={sk.primary} />
                <Stop offset="100%" stopColor={sk.shadow} />
              </RadialGradient>
            ))}
          </Defs>

          {/* Backdrop */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#hx-bg)" />

          {/* PASS 1: Batched Back Halves of Tower Rings */}
          {renderHalfRingsBatched(false)}

          {/* PASS 2: Central Vertical 3D Shaded Helix Column */}
          <Rect
            x={cx - COL_RADIUS}
            y={0}
            width={COL_RADIUS * 2}
            height={height}
            fill="url(#hx-col)"
          />
          <Rect
            x={cx - COL_RADIUS + 4}
            y={0}
            width={8}
            height={height}
            fill="rgba(255,255,255,0.22)"
          />

          {/* PASS 3: Batched Front Halves + Skirts + Spikes + Paint Decals */}
          {renderHalfRingsBatched(true)}

          {/* Rising Paint / Fireball Trail behind Falling Ball */}
          {state.trailDots.map((td) => {
            const alpha = Math.max(0, (1 - td.ageMs / 360) * 0.65);
            const ty = worldToScreenY(td.yWorld);
            return (
              <Ellipse
                key={td.id}
                cx={cx + td.dx}
                cy={ty}
                rx={td.radius * (state.isFireball ? 1.45 : 1)}
                ry={td.radius * 0.55}
                fill={state.isFireball ? '#EF4444' : theme.splashColor}
                opacity={alpha}
              />
            );
          })}

          {/* Bouncing Ball + Squash & Stretch + Fireball Glow */}
          <BallOrbNode
            cx={cx}
            cy={ballScreenPos}
            squash={state.squash}
            skinId={state.skinId}
            isFireball={state.isFireball}
          />

          {/* PASS 4: Flying Shattered 3D Wedge Fragments */}
          {state.shatteredWedges.map((w) => {
            const wy = worldToScreenY(w.y);
            const alpha = Math.max(0, 1 - w.ageMs / 720);
            return (
              <G
                key={w.id}
                opacity={alpha}
                transform={`translate(${(cx + w.x).toFixed(1)}, ${wy.toFixed(1)}) rotate(${(
                  (w.rot * 180) /
                  Math.PI
                ).toFixed(1)})`}
              >
                <Rect x={-16} y={-6} width={32} height={11} rx={3} fill={w.sideColor} />
                <Rect x={-16} y={-10} width={32} height={9} rx={3} fill={w.topColor} />
              </G>
            );
          })}

          {/* PASS 5: Hex Confetti Explosion Particles */}
          {state.confetti.map((c) => {
            const cy = worldToScreenY(c.y);
            const alpha = Math.max(0, 1 - c.ageMs / 700);
            return (
              <Circle
                key={c.id}
                cx={cx + c.x}
                cy={cy}
                r={c.size}
                fill={c.color}
                opacity={alpha}
              />
            );
          })}
        </Svg>
      </View>
    );
  }
);

HelixTowerSvg.displayName = 'HelixTowerSvg';

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
});
