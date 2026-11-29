// ============================================================
// Worms Zone 3D Arena — 60fps Viewport-Culled 3D SVG Renderer
// Draws arena floor grid, hazard wall, gourmet 3D food sprites,
// luminous slain-worm loot auras, overlapping spherical worm skins,
// tracking cartoon eyes, heading chevron & floating gain callouts.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  RadialGradient,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  Rect,
  G,
  Ellipse,
  Polygon,
  Polyline,
  Path,
  Text as SvgText,
} from 'react-native-svg';
import { WORM_SKINS } from '../skins';
import { FoodGlyphNode, SharedFoodDefs } from './FoodSprites';
import type { ArenaState, WormEntity } from '../types';

interface ArenaSvgViewProps {
  state: ArenaState;
  width: number;
  height: number;
  cameraZoom: number;
}

const FLOOR_GRID_STEP = 140;
const MAX_VISIBLE_FOODS = 48;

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

    const worldLeft = camX - width / (2 * cameraZoom) - 65;
    const worldRight = camX + width / (2 * cameraZoom) + 65;
    const worldBottom = camY + height / (2 * cameraZoom) + 65;
    const viewTopBound = camY - height / (2 * cameraZoom) - 65;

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

    // Visible foods: strictly culled & prioritized (slain loot first, capped at 48)
    const lootVisible: ArenaState['foods'] = [];
    const pelletVisible: ArenaState['foods'] = [];
    for (let i = 0; i < state.foods.length; i++) {
      const f = state.foods[i];
      if (!isVisible(f.x, f.y, 30)) continue;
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

    // Order living worms so player renders crisp above/overlapping bots properly
    const wormsToRender: WormEntity[] = [
      ...state.bots.filter(
        (b) => b.alive && b.segments.some((s) => isVisible(s.x, s.y, b.radius + 20))
      ),
      ...(state.player.alive ? [state.player] : []),
    ];

    const translateWorldToScreen = `translate(${(width / 2).toFixed(1)}, ${(height / 2).toFixed(
      1
    )}) scale(${cameraZoom.toFixed(3)}) translate(${(-camX).toFixed(1)}, ${(-camY).toFixed(1)})`;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <SharedFoodDefs />
          <Defs>
            <SvgLinearGradient id="wz-arena-floor" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#1D5EA8" />
              <Stop offset="55%" stopColor="#164B8B" />
              <Stop offset="100%" stopColor="#0E3668" />
            </SvgLinearGradient>

            {Object.values(WORM_SKINS).map((skin) => (
              <RadialGradient key={skin.id} id={`wz-skin-${skin.id}`} cx="35%" cy="28%" r="72%">
                <Stop offset="0%" stopColor={skin.highlight} />
                <Stop offset="48%" stopColor={skin.primary} />
                <Stop offset="100%" stopColor={skin.shadow} />
              </RadialGradient>
            ))}
          </Defs>

          {/* Deep Blue Arena Floor Backdrop */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#wz-arena-floor)" />

          <G transform={translateWorldToScreen}>
            {/* Batched Geometric Arena Grid Lines & Floor Speckles */}
            {gridSegments.length > 0 && (
              <Path
                d={gridSegments.join(' ')}
                stroke="rgba(255, 255, 255, 0.045)"
                strokeWidth={1.5}
                fill="none"
              />
            )}
            {gridDots.length > 0 && (
              <Path d={gridDots.join(' ')} fill="rgba(255, 255, 255, 0.06)" />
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
                fill="rgba(56, 189, 248, 0.07)"
                stroke="#7DD3FC"
                strokeWidth={2.5}
                strokeDasharray="10,10"
                opacity={0.65}
              />
            )}

            {/* 3D Food & Luminous Fallen Worm Loot Items */}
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

            {/* 3D Volumetric Segmented Worms */}
            {wormsToRender.map((worm) => {
              const skin = WORM_SKINS[worm.skinId] || WORM_SKINS.violet;
              const head = worm.segments[0];
              if (!head) return null;

              const isPlayerBoosting =
                worm.isPlayer && (worm.isBoosting || state.boosters.turboMs > 0);
              const cosA = Math.cos(worm.angle);
              const sinA = Math.sin(worm.angle);
              const perpX = -sinA;
              const perpY = cosA;

              const eyeForward = worm.radius * 0.38;
              const eyeSpread = worm.radius * 0.36;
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

              // Draw segments tail-to-head; decimate large worms & batch drop shadow into 1 Polyline
              const segLen = worm.segments.length;
              const stride = segLen > 32 ? 2 : 1;
              const visibleSegIndices: number[] = [];
              const shadowPts: string[] = [];

              for (let i = segLen - 1; i >= 0; i -= stride) {
                const seg = worm.segments[i];
                if (i < segLen - 2) {
                  shadowPts.push(`${(seg.x + 3).toFixed(1)},${(seg.y + 6).toFixed(1)}`);
                }
                if (isVisible(seg.x, seg.y, worm.radius + 16)) {
                  visibleSegIndices.push(i);
                }
              }
              if (stride > 1 && visibleSegIndices[visibleSegIndices.length - 1] !== 0) {
                if (isVisible(head.x, head.y, worm.radius + 16)) {
                  visibleSegIndices.push(0);
                }
                shadowPts.push(`${(head.x + 3).toFixed(1)},${(head.y + 6).toFixed(1)}`);
              }

              return (
                <G key={worm.id}>
                  {/* Single Consolidated Ground Drop Shadow Polyline per Worm */}
                  {shadowPts.length >= 2 && (
                    <Polyline
                      points={shadowPts.join(' ')}
                      fill="none"
                      stroke="rgba(5, 16, 36, 0.32)"
                      strokeWidth={worm.radius * 1.92}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Glowing Turbo / Sprint Boost Aura */}
                  {(worm.isBoosting || isPlayerBoosting) &&
                    visibleSegIndices
                      .filter((_, pos) => pos % 2 === 0)
                      .map((idx) => {
                        const seg = worm.segments[idx];
                        return (
                          <Circle
                            key={`aura-${idx}`}
                            cx={seg.x}
                            cy={seg.y}
                            r={worm.radius * 1.28}
                            fill={
                              isPlayerBoosting
                                ? 'rgba(250, 204, 21, 0.25)'
                                : 'rgba(147, 197, 253, 0.22)'
                            }
                          />
                        );
                      })}

                  {/* Overlapping 3D Spherical Body Segments */}
                  {visibleSegIndices.map((idx, renderPos) => {
                    const seg = worm.segments[idx];
                    const taper =
                      idx > segLen - 6 ? 0.55 + ((segLen - idx) / 6) * 0.45 : 1;
                    const segR = worm.radius * taper;
                    const isStripe = idx > 0 && idx % skin.stripeEvery === 0;

                    return (
                      <G key={`seg-${idx}`}>
                        <Circle
                          cx={seg.x}
                          cy={seg.y}
                          r={segR}
                          fill={isStripe ? skin.stripeColor : `url(#wz-skin-${skin.id})`}
                          stroke={skin.shadow}
                          strokeWidth={0.8}
                        />
                        {renderPos % 2 === 0 && (
                          <Ellipse
                            cx={seg.x - segR * 0.28}
                            cy={seg.y - segR * 0.32}
                            rx={segR * 0.38}
                            ry={segR * 0.18}
                            fill="rgba(255, 255, 255, 0.28)"
                          />
                        )}
                      </G>
                    );
                  })}

                  {/* Expressive 3D Cartoon Head (Mouth + Tracking Dual Eyes) */}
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
    backgroundColor: '#123C73',
  },
});
