// ============================================================
// Worms Zone 3D Arena — Ultra-Smooth 60fps Path-Batched Renderer
// Renders 3D glossy tubular worms via 4-5 rounded <Path> strokes per worm
// (eliminating 800+ per-segment <Circle> RadialGradient nodes), viewport
// culled flat-3D foods, tracking cartoon eyes, chevron & popups.
// ============================================================

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Polygon,
  Text as SvgText,
} from 'react-native-svg';
import { WORM_SKINS } from '../skins';
import { FoodGlyphNode } from './FoodSprites';
import type { ArenaState, WormEntity } from '../types';

interface ArenaSvgViewProps {
  state: ArenaState;
  width: number;
  height: number;
  cameraZoom: number;
}

const FLOOR_GRID_STEP = 140;
const MAX_VISIBLE_FOODS = 32;

function buildSpeckleDotPath(cx: number, cy: number, r: number): string {
  const xL = (cx - r).toFixed(1);
  const xR = (cx + r).toFixed(1);
  const cyS = cy.toFixed(1);
  const rS = r.toFixed(1);
  return `M ${xL} ${cyS} A ${rS} ${rS} 0 1 0 ${xR} ${cyS} A ${rS} ${rS} 0 1 0 ${xL} ${cyS} Z`;
}

export const ArenaSvgView: React.FC<ArenaSvgViewProps> = React.memo(
  ({ state, width, height, cameraZoom }) => {
    const playerHead = state.player.segments[0] || { x: 0, y: 0 };
    const camX = playerHead.x;
    const camY = playerHead.y;

    const halfW = width / (2 * cameraZoom) + 70;
    const halfH = height / (2 * cameraZoom) + 70;
    const worldLeft = camX - halfW;
    const worldRight = camX + halfW;
    const viewTopBound = camY - halfH;
    const worldBottom = camY + halfH;

    const isVisible = (x: number, y: number, margin = 0) =>
      x >= worldLeft - margin &&
      x <= worldRight + margin &&
      y >= viewTopBound - margin &&
      y <= worldBottom + margin;

    // Consolidated floor grid lines & speckles (2 SVG Path nodes total)
    const firstGridX = Math.floor(worldLeft / FLOOR_GRID_STEP) * FLOOR_GRID_STEP;
    const firstGridY = Math.floor(viewTopBound / FLOOR_GRID_STEP) * FLOOR_GRID_STEP;
    const gridLinesX: number[] = [];
    const gridLinesY: number[] = [];
    for (let gx = firstGridX; gx <= worldRight; gx += FLOOR_GRID_STEP) gridLinesX.push(gx);
    for (let gy = firstGridY; gy <= worldBottom; gy += FLOOR_GRID_STEP) gridLinesY.push(gy);

    const gridSegments: string[] = [];
    const gridDots: string[] = [];
    const topStr = viewTopBound.toFixed(1);
    const botStr = worldBottom.toFixed(1);
    const leftStr = worldLeft.toFixed(1);
    const rightStr = worldRight.toFixed(1);

    for (let i = 0; i < gridLinesX.length; i++) {
      gridSegments.push(`M ${gridLinesX[i].toFixed(1)} ${topStr} V ${botStr}`);
    }
    for (let j = 0; j < gridLinesY.length; j++) {
      gridSegments.push(`M ${leftStr} ${gridLinesY[j].toFixed(1)} H ${rightStr}`);
    }
    for (let i = 0; i < gridLinesX.length; i++) {
      for (let j = 0; j < gridLinesY.length; j++) {
        gridDots.push(
          buildSpeckleDotPath(
            gridLinesX[i] + FLOOR_GRID_STEP * 0.5,
            gridLinesY[j] + FLOOR_GRID_STEP * 0.5,
            3
          )
        );
      }
    }

    // Strictly culled & prioritized foods (slain loot first, capped at 32)
    const lootVisible: ArenaState['foods'] = [];
    const pelletVisible: ArenaState['foods'] = [];
    for (let i = 0; i < state.foods.length; i++) {
      const f = state.foods[i];
      if (!isVisible(f.x, f.y, 26)) continue;
      if (f.isLootDrop) {
        if (lootVisible.length < MAX_VISIBLE_FOODS) lootVisible.push(f);
      } else if (lootVisible.length + pelletVisible.length < MAX_VISIBLE_FOODS) {
        pelletVisible.push(f);
      }
    }
    const visibleFoods =
      lootVisible.length >= MAX_VISIBLE_FOODS
        ? lootVisible
        : lootVisible.concat(pelletVisible.slice(0, MAX_VISIBLE_FOODS - lootVisible.length));

    // Only living worms with any spine segment inside viewport
    const wormsToRender: WormEntity[] = [];
    for (let b = 0; b < state.bots.length; b++) {
      const bot = state.bots[b];
      if (!bot.alive) continue;
      const reachMargin = bot.radius + 24;
      for (let s = 0; s < bot.segments.length; s += 2) {
        if (isVisible(bot.segments[s].x, bot.segments[s].y, reachMargin)) {
          wormsToRender.push(bot);
          break;
        }
      }
    }
    if (state.player.alive) {
      wormsToRender.push(state.player);
    }

    const translateWorldToScreen = `translate(${(width / 2).toFixed(1)}, ${(height / 2).toFixed(
      1
    )}) scale(${cameraZoom.toFixed(3)}) translate(${(-camX).toFixed(1)}, ${(-camY).toFixed(1)})`;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <G transform={translateWorldToScreen}>
            {/* Batched Geometric Arena Grid Lines & Floor Speckles */}
            {gridSegments.length > 0 && (
              <Path
                d={gridSegments.join(' ')}
                stroke="#FFFFFF"
                strokeOpacity={0.055}
                strokeWidth={1.5}
                fill="none"
              />
            )}
            {gridDots.length > 0 && (
              <Path d={gridDots.join(' ')} fill="#FFFFFF" fillOpacity={0.07} />
            )}

            {/* Outer Arena Danger Boundary Ring */}
            <Circle
              cx={0}
              cy={0}
              r={state.arenaRadius}
              fill="none"
              stroke="#EF4444"
              strokeWidth={18}
              opacity={0.75}
            />
            <Circle
              cx={0}
              cy={0}
              r={state.arenaRadius + 14}
              fill="none"
              stroke="#7F1D1D"
              strokeWidth={14}
              opacity={0.85}
            />

            {/* Magnet Field Ring Indicator */}
            {state.boosters.magnetMs > 0 && state.player.alive && (
              <Circle
                cx={playerHead.x}
                cy={playerHead.y}
                r={260}
                fill="#38BDF8"
                fillOpacity={0.07}
                stroke="#7DD3FC"
                strokeWidth={2.5}
                strokeDasharray="10,10"
                opacity={0.65}
              />
            )}

            {/* Viewport-Culled Flat-3D Gourmet Food Items */}
            {visibleFoods.map((food) => (
              <FoodGlyphNode
                key={food.id}
                kind={food.kind}
                x={food.x}
                y={food.y}
                scale={food.scale}
                isLootDrop={food.isLootDrop}
              />
            ))}

            {/* Ultra-Smooth Glossy 3D Path-Batched Worms (5 Paths per Worm!) */}
            {wormsToRender.map((worm) => {
              const skin = WORM_SKINS[worm.skinId] || WORM_SKINS.violet;
              const segLen = worm.segments.length;
              const head = worm.segments[0];
              if (!head || segLen === 0) return null;

              const isPlayerBoosting =
                worm.isPlayer && (worm.isBoosting || state.boosters.turboMs > 0);
              const cosA = Math.cos(worm.angle);
              const sinA = Math.sin(worm.angle);
              const perpX = -sinA;
              const perpY = cosA;

              const eyeForward = worm.radius * 0.36;
              const eyeSpread = worm.radius * 0.35;
              const eyeRadius = Math.max(4, worm.radius * 0.28);
              const pupilRadius = eyeRadius * 0.54;
              const pupilShift = eyeRadius * 0.28;

              const leftEyeX = head.x + cosA * eyeForward + perpX * eyeSpread;
              const leftEyeY = head.y + sinA * eyeForward + perpY * eyeSpread;
              const rightEyeX = head.x + cosA * eyeForward - perpX * eyeSpread;
              const rightEyeY = head.y + sinA * eyeForward - perpY * eyeSpread;

              const mouthOpen =
                state.elapsedMs < worm.isEatingUntil || worm.isBoosting || isPlayerBoosting;
              const mouthX = head.x + cosA * worm.radius * 0.68;
              const mouthY = head.y + sinA * worm.radius * 0.68;

              // Build smooth decimated spine path (tail -> head)
              const stride = segLen > 40 ? 2 : 1;
              let spineD = '';
              let shadowD = '';
              let glossD = '';
              const gOffX = -worm.radius * 0.22;
              const gOffY = -worm.radius * 0.26;

              for (let i = segLen - 1; i >= 0; i -= stride) {
                const seg = worm.segments[i];
                const sx = seg.x.toFixed(1);
                const sy = seg.y.toFixed(1);
                const shX = (seg.x + 3.5).toFixed(1);
                const shY = (seg.y + 6.5).toFixed(1);
                const glX = (seg.x + gOffX).toFixed(1);
                const glY = (seg.y + gOffY).toFixed(1);
                if (spineD === '') {
                  spineD = `M${sx},${sy}`;
                  shadowD = `M${shX},${shY}`;
                  glossD = `M${glX},${glY}`;
                } else {
                  spineD += `L${sx},${sy}`;
                  shadowD += `L${shX},${shY}`;
                  glossD += `L${glX},${glY}`;
                }
              }
              if (stride > 1 && (segLen - 1) % stride !== 0) {
                const sx = head.x.toFixed(1);
                const sy = head.y.toFixed(1);
                spineD += `L${sx},${sy}`;
                shadowD += `L${(head.x + 3.5).toFixed(1)},${(head.y + 6.5).toFixed(1)}`;
                glossD += `L${(head.x + gOffX).toFixed(1)},${(head.y + gOffY).toFixed(1)}`;
              }

              const hasStripes = skin.stripeEvery > 0;
              const stripeStep = Math.max(12, worm.radius * 0.85);
              const stripeGap = Math.max(20, worm.radius * (skin.stripeEvery * 0.7));

              return (
                <G key={worm.id}>
                  {/* Optional Turbo / Sprint Outer Neon Glow */}
                  {(worm.isBoosting || isPlayerBoosting) && (
                    <Path
                      d={spineD}
                      fill="none"
                      stroke={isPlayerBoosting ? '#FACC15' : '#93C5FD'}
                      strokeOpacity={0.28}
                      strokeWidth={worm.radius * 2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Batched 3D Ground Drop Shadow */}
                  <Path
                    d={shadowD}
                    fill="none"
                    stroke="#051024"
                    strokeOpacity={0.34}
                    strokeWidth={worm.radius * 2.02}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Deep Outer Shading Rim (3D Volumetric Contour) */}
                  <Path
                    d={spineD}
                    fill="none"
                    stroke={skin.shadow}
                    strokeWidth={worm.radius * 2.08}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Primary Saturated Tube Body */}
                  <Path
                    d={spineD}
                    fill="none"
                    stroke={skin.primary}
                    strokeWidth={worm.radius * 1.88}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Optional Contrasting Skin Stripes (Single Dashed Stroke!) */}
                  {hasStripes && (
                    <Path
                      d={spineD}
                      fill="none"
                      stroke={skin.stripeColor}
                      strokeWidth={worm.radius * 1.84}
                      strokeDasharray={`${stripeStep.toFixed(1)},${stripeGap.toFixed(1)}`}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Top Tubular 3D Specular Gloss Reflection */}
                  <Path
                    d={glossD}
                    fill="none"
                    stroke={skin.highlight}
                    strokeOpacity={0.42}
                    strokeWidth={worm.radius * 0.62}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Distinct Rounded 3D Head Cap */}
                  <Circle
                    cx={head.x}
                    cy={head.y}
                    r={worm.radius * 1.04}
                    fill={skin.primary}
                    stroke={skin.shadow}
                    strokeWidth={1.2}
                  />

                  {/* Expressive Open/Closed Mouth */}
                  <Ellipse
                    cx={mouthX}
                    cy={mouthY}
                    rx={worm.radius * (mouthOpen ? 0.32 : 0.22)}
                    ry={worm.radius * (mouthOpen ? 0.24 : 0.12)}
                    transform={`rotate(${((worm.angle * 180) / Math.PI).toFixed(1)} ${mouthX.toFixed(
                      1
                    )} ${mouthY.toFixed(1)})`}
                    fill={skin.mouthColor}
                    stroke="#450A0A"
                    strokeWidth={1}
                  />

                  {/* Dual Cartoon Sclera + Directional Pupils */}
                  <Circle
                    cx={leftEyeX}
                    cy={leftEyeY}
                    r={eyeRadius}
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth={1}
                  />
                  <Circle
                    cx={rightEyeX}
                    cy={rightEyeY}
                    r={eyeRadius}
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth={1}
                  />
                  <Circle
                    cx={leftEyeX + cosA * pupilShift}
                    cy={leftEyeY + sinA * pupilShift}
                    r={pupilRadius}
                    fill="#0F172A"
                  />
                  <Circle
                    cx={rightEyeX + cosA * pupilShift}
                    cy={rightEyeY + sinA * pupilShift}
                    r={pupilRadius}
                    fill="#0F172A"
                  />
                  <Circle
                    cx={leftEyeX + cosA * pupilShift - pupilRadius * 0.3}
                    cy={leftEyeY + sinA * pupilShift - pupilRadius * 0.35}
                    r={pupilRadius * 0.32}
                    fill="#FFFFFF"
                  />
                  <Circle
                    cx={rightEyeX + cosA * pupilShift - pupilRadius * 0.3}
                    cy={rightEyeY + sinA * pupilShift - pupilRadius * 0.35}
                    r={pupilRadius * 0.32}
                    fill="#FFFFFF"
                  />

                  {/* Player Heading Orange Chevron Indicator */}
                  {worm.isPlayer && (
                    <Polygon
                      points={`${(head.x + cosA * (worm.radius + 26)).toFixed(1)},${(
                        head.y +
                        sinA * (worm.radius + 26)
                      ).toFixed(1)} ${(head.x + cosA * (worm.radius + 14) + perpX * 8).toFixed(1)},${(
                        head.y +
                        sinA * (worm.radius + 14) +
                        perpY * 8
                      ).toFixed(1)} ${(head.x + cosA * (worm.radius + 14) - perpX * 8).toFixed(1)},${(
                        head.y +
                        sinA * (worm.radius + 14) -
                        perpY * 8
                      ).toFixed(1)}`}
                      fill="#F59E0B"
                      stroke="#78350F"
                      strokeWidth={1.2}
                      opacity={0.9}
                    />
                  )}

                  {/* Rival Bot Name Tag */}
                  {!worm.isPlayer && (
                    <SvgText
                      x={head.x}
                      y={head.y - worm.radius - 8}
                      fill="#E2E8F0"
                      stroke="#0F172A"
                      strokeWidth={2}
                      fontSize={11}
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {worm.name}
                    </SvgText>
                  )}
                </G>
              );
            })}

            {/* Floating "+12 / +120 / +1000 KO!" Popups */}
            {state.popups.map((p) => {
              const t = p.ageMs / 750;
              const yOffset = -t * 36;
              const alpha = Math.max(0, 1 - t);
              return (
                <SvgText
                  key={p.id}
                  x={p.x}
                  y={p.y + yOffset}
                  fill={p.color}
                  stroke="#0B192C"
                  strokeWidth={3}
                  fontSize={16}
                  fontWeight="900"
                  textAnchor="middle"
                  opacity={alpha}
                >
                  {p.text}
                </SvgText>
              );
            })}
          </G>
        </Svg>
      </View>
    );
  }
);

ArenaSvgView.displayName = 'ArenaSvgView';

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
});
