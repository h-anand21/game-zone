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

export const HelixTowerSvg: React.FC<HelixTowerSvgProps> = ({
  state,
  width,
  height,
}) => {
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

  const renderHalfRings = (isFrontPass: boolean) => {
    const nodes: React.ReactNode[] = [];

    // Checkered Finish Platform at tower bottom
    if (showFinishRing) {
      for (let s = 0; s < SECTORS_PER_RING; s++) {
        const a0 = s * SECTOR_ANGLE_RAD + state.towerAngle;
        const a1 = a0 + SECTOR_ANGLE_RAD;
        const subArcs = splitArcFrontBack(a0, a1);
        for (let k = 0; k < subArcs.length; k++) {
          const seg = subArcs[k];
          if (seg.isFront !== isFrontPass) continue;
          const isGold = s % 2 === 0;
          nodes.push(
            <G key={`fin-${s}-${k}-${isFrontPass}`}>
              <Path
                d={buildWedgeTopPath(cx, finishScreenY, PLATFORM_IN, PLATFORM_OUT, seg.a0, seg.a1)}
                fill={isGold ? '#FACC15' : '#FFFFFF'}
                stroke="#451A03"
                strokeWidth={0.7}
              />
              {isFrontPass && (
                <Path
                  d={buildOuterSkirtPath(cx, finishScreenY, PLATFORM_OUT, seg.a0, seg.a1)}
                  fill={isGold ? '#B45309' : '#CBD5E1'}
                />
              )}
            </G>
          );
        }
      }
    }

    for (const ring of visibleRings) {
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
        const topColor = isDanger ? theme.dangerTop : theme.safeTop;
        const sideColor = isDanger ? theme.dangerSide : theme.safeSide;

        const subArcs = splitArcFrontBack(a0, a1);
        for (let k = 0; k < subArcs.length; k++) {
          const seg = subArcs[k];
          if (seg.isFront !== isFrontPass) continue;
          const midA = (seg.a0 + seg.a1) / 2;

          nodes.push(
            <G key={`r-${ring.index}-${s}-${k}`}>
              {/* Exposed gap edge 3D cross-sections */}
              {isFrontPass && prevEmpty && k === 0 && (
                <Path d={buildRadialCapPath(cx, sy, seg.a0)} fill={sideColor} />
              )}
              {isFrontPass && nextEmpty && k === subArcs.length - 1 && (
                <Path d={buildRadialCapPath(cx, sy, seg.a1)} fill={sideColor} />
              )}

              {/* Outer vertical 3D skirt */}
              {isFrontPass && (
                <Path
                  d={buildOuterSkirtPath(cx, sy, PLATFORM_OUT, seg.a0, seg.a1)}
                  fill={sideColor}
                />
              )}

              {/* Top wedge surface */}
              <Path
                d={buildWedgeTopPath(cx, sy, PLATFORM_IN, PLATFORM_OUT, seg.a0, seg.a1)}
                fill={topColor}
                stroke={theme.safeRim}
                strokeWidth={0.35}
              />

              {/* Watermelon Pith Rim + Seeds on Safe Sectors */}
              {theme.isWatermelon && !isDanger && (
                <G>
                  <Path
                    d={buildWedgeTopPath(
                      cx,
                      sy,
                      PLATFORM_OUT - 9,
                      PLATFORM_OUT,
                      seg.a0,
                      seg.a1
                    )}
                    fill="#F8FAFC"
                  />
                  <Circle
                    cx={cx + 86 * Math.cos(midA)}
                    cy={sy + 86 * TILT_RATIO * Math.sin(midA)}
                    r={1.9}
                    fill="#0F172A"
                  />
                </G>
              )}

              {/* Raised 3D Conical Danger Spikes / Bumps (Screenshots 2 & 3) */}
              {theme.hasDangerSpikes && isDanger && isFrontPass && (
                <Polygon
                  points={`${(cx + 88 * Math.cos(midA)).toFixed(1)},${(
                    sy +
                    88 * TILT_RATIO * Math.sin(midA) -
                    11
                  ).toFixed(1)} ${(cx + 88 * Math.cos(midA) - 6).toFixed(1)},${(
                    sy +
                    88 * TILT_RATIO * Math.sin(midA) +
                    2
                  ).toFixed(1)} ${(cx + 88 * Math.cos(midA) + 6).toFixed(1)},${(
                    sy +
                    88 * TILT_RATIO * Math.sin(midA) +
                    2
                  ).toFixed(1)}`}
                  fill={theme.dangerTop}
                  stroke={theme.dangerSide}
                  strokeWidth={1}
                />
              )}
            </G>
          );
        }
      }

      // Sticky Paint Splatter Decals stuck on front wedges
      if (isFrontPass) {
        for (const dec of ring.decals) {
          const decA = dec.localAngle + totalSpin;
          if (Math.sin(decA) < 0) continue;
          const dr = PLATFORM_IN + (PLATFORM_OUT - PLATFORM_IN) * dec.radialFraction;
          const dx = cx + dr * Math.cos(decA);
          const dy = sy + dr * TILT_RATIO * Math.sin(decA);
          nodes.push(
            <Ellipse
              key={dec.id}
              cx={dx}
              cy={dy}
              rx={dec.size}
              ry={dec.size * 0.44}
              fill={dec.color}
              opacity={0.82}
            />
          );
        }
      }
    }

    return nodes;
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

        {/* PASS 1: Back Halves of Tower Rings (Occluded cleanly behind Cylinder) */}
        {renderHalfRings(false)}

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

        {/* PASS 3: Front Halves + 3D Extruded Skirts + Spikes + Paint Decals */}
        {renderHalfRings(true)}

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

        {/* PASS 5: Hex Confetti Explosion Particles (Screenshot 1) */}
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
};

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
});
