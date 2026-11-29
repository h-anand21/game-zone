// ============================================================
// Bottle Shoot Blitz — Parallax Canyon Shooting Range & Bottles
// Multi-depth parallax sky/clouds -> canyon mesas -> desert floor
// -> rustic wooden shooting table -> glossy 3D glass bottles + shards.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Path,
  Ellipse,
  G,
  Text as SvgText,
} from 'react-native-svg';
import { BOTTLE_PALETTES, RANGE_THEMES } from '../themes';
import type { BlitzGameState, BottleTarget } from '../types';

interface RangeSceneSvgProps {
  state: BlitzGameState;
  width: number;
  height: number;
}

/**
 * Generates an authentic glossy glass bottle body path standing at (0, 0) bottom center
 */
function buildBottleSilhouettePath(scale = 1): string {
  const s = scale;
  const x = (v: number) => (v * s).toFixed(1);
  const y = (v: number) => (v * s).toFixed(1);
  return [
    `M ${x(-11)} ${y(-1)}`,
    `L ${x(-11)} ${y(-35)}`,
    `C ${x(-11)} ${y(-44)} ${x(-5)} ${y(-48)} ${x(-4.6)} ${y(-58)}`,
    `L ${x(-4.6)} ${y(-65)}`,
    `L ${x(-5.4)} ${y(-66)}`,
    `L ${x(-5.4)} ${y(-68.5)}`,
    `L ${x(5.4)} ${y(-68.5)}`,
    `L ${x(5.4)} ${y(-66)}`,
    `L ${x(4.6)} ${y(-65)}`,
    `L ${x(4.6)} ${y(-58)}`,
    `C ${x(5)} ${y(-48)} ${x(11)} ${y(-44)} ${x(11)} ${y(-35)}`,
    `L ${x(11)} ${y(-1)}`,
    `Q 0 ${y(2.5)} ${x(-11)} ${y(-1)} Z`,
  ].join(' ');
}

const BottleGlyph: React.FC<{ bottle: BottleTarget }> = React.memo(({ bottle }) => {
  const pal = BOTTLE_PALETTES[bottle.kind] || BOTTLE_PALETTES.crimson;
  const s = bottle.scale;
  const bodyPath = buildBottleSilhouettePath(s);

  return (
    <G transform={`translate(${bottle.x.toFixed(1)}, ${bottle.yBase.toFixed(1)})`}>
      {/* Contact shadow on wooden shelf */}
      <Ellipse cx={0} cy={1.5 * s} rx={12.5 * s} ry={3.4 * s} fill="rgba(15, 8, 2, 0.45)" />

      {/* Outer glass silhouette */}
      <Path d={bodyPath} fill={pal.body} stroke={pal.dark} strokeWidth={1.3} />

      {/* Right-side cylindrical glass shadow shading */}
      <Path
        d={`M ${(3.5 * s).toFixed(1)} ${(-64 * s).toFixed(1)} L ${(3.8 * s).toFixed(1)} ${(-56 * s).toFixed(1)} C ${(4.4 * s).toFixed(1)} ${(-47 * s).toFixed(1)} ${(9.8 * s).toFixed(1)} ${(-42 * s).toFixed(1)} ${(9.8 * s).toFixed(1)} ${(-34 * s).toFixed(1)} L ${(9.8 * s).toFixed(1)} ${(-2 * s).toFixed(1)} L ${(3.6 * s).toFixed(1)} ${(-1.5 * s).toFixed(1)} Z`}
        fill={pal.dark}
        opacity={0.42}
      />

      {/* Tall crisp glass specular highlight strip (left side) */}
      <Path
        d={`M ${(-7.5 * s).toFixed(1)} ${(-34 * s).toFixed(1)} L ${(-7.5 * s).toFixed(1)} ${(-7 * s).toFixed(1)} L ${(-4.5 * s).toFixed(1)} ${(-7 * s).toFixed(1)} L ${(-4.5 * s).toFixed(1)} ${(-34 * s).toFixed(1)} C ${(-4.5 * s).toFixed(1)} ${(-40 * s).toFixed(1)} ${(-2.6 * s).toFixed(1)} ${(-44 * s).toFixed(1)} ${(-2.6 * s).toFixed(1)} ${(-58 * s).toFixed(1)} L ${(-3.6 * s).toFixed(1)} ${(-58 * s).toFixed(1)} C ${(-3.6 * s).toFixed(1)} ${(-44 * s).toFixed(1)} ${(-7.5 * s).toFixed(1)} ${(-41 * s).toFixed(1)} ${(-7.5 * s).toFixed(1)} ${(-34 * s).toFixed(1)} Z`}
        fill={pal.highlight}
        opacity={0.68}
      />

      {/* Bottle lip cap */}
      <Rect
        x={-5.4 * s}
        y={-68.8 * s}
        width={10.8 * s}
        height={3.6 * s}
        rx={1.2}
        fill={pal.cap}
        stroke={pal.dark}
        strokeWidth={0.9}
      />

      {/* Kind-specific visual badge */}
      {bottle.kind === 'gold' && (
        <Path
          d={`M 0 ${(-33 * s).toFixed(1)} L ${(3.2 * s).toFixed(1)} ${(-25 * s).toFixed(1)} L 0 ${(-17 * s).toFixed(1)} L ${(-3.2 * s).toFixed(1)} ${(-25 * s).toFixed(1)} Z`}
          fill="#FEF9C3"
          stroke="#92400E"
          strokeWidth={0.8}
        />
      )}

      {bottle.kind === 'nitro' && (
        <G>
          <Rect
            x={-10.2 * s}
            y={-28 * s}
            width={20.4 * s}
            height={11 * s}
            fill="#FACC15"
            opacity={0.92}
          />
          <Path
            d={`M ${(-6 * s).toFixed(1)} ${(-27 * s).toFixed(1)} L ${(1 * s).toFixed(1)} ${(-18 * s).toFixed(1)} M ${(1 * s).toFixed(1)} ${(-27 * s).toFixed(1)} L ${(8 * s).toFixed(1)} ${(-18 * s).toFixed(1)}`}
            stroke="#7C2D12"
            strokeWidth={2.2}
          />
        </G>
      )}

      {bottle.kind === 'decoy' && (
        <G>
          <Rect x={-10 * s} y={-29 * s} width={20} height={12 * s} fill="#DC2626" opacity={0.9} />
          <Path
            d={`M ${(-4.5 * s).toFixed(1)} ${(-26.5 * s).toFixed(1)} L ${(4.5 * s).toFixed(1)} ${(-19.5 * s).toFixed(1)} M ${(4.5 * s).toFixed(1)} ${(-26.5 * s).toFixed(1)} L ${(-4.5 * s).toFixed(1)} ${(-19.5 * s).toFixed(1)}`}
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </G>
      )}

      {bottle.cracked && (
        <Path
          d={`M ${(-7 * s).toFixed(1)} ${(-37 * s).toFixed(1)} L ${(-1 * s).toFixed(1)} ${(-28 * s).toFixed(1)} L ${(6 * s).toFixed(1)} ${(-32 * s).toFixed(1)} M ${(-1 * s).toFixed(1)} ${(-28 * s).toFixed(1)} L ${(-4 * s).toFixed(1)} ${(-15 * s).toFixed(1)} L ${(5 * s).toFixed(1)} ${(-9 * s).toFixed(1)}`}
          stroke="#F8FAFC"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </G>
  );
});

BottleGlyph.displayName = 'BottleGlyph';

export const RangeSceneSvg: React.FC<RangeSceneSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = RANGE_THEMES[state.themeId] || RANGE_THEMES.canyon;
    const cx = width * 0.5;
    const cy = height * 0.49;

    const effAimX = state.aimX + state.swayX;
    const effAimY = state.aimY + state.swayY;

    // Subtle impact shake on blast/decoy hit
    const shakeFactor = state.shakeMs > 0 ? Math.min(1, state.shakeMs / 200) : 0;
    const shakeX = shakeFactor > 0 ? Math.sin(state.elapsedMs * 0.25) * 6 * shakeFactor : 0;
    const shakeY = shakeFactor > 0 ? Math.cos(state.elapsedMs * 0.31) * 5 * shakeFactor : 0;

    const horizonY = cy + 6 - effAimY * 0.28 + shakeY * 0.4;

    // Batch flying glass shards by color into consolidated SVG paths
    const shardBuckets = new Map<string, string[]>();
    for (let i = 0; i < state.shards.length; i++) {
      const sh = state.shards[i];
      const cosR = Math.cos(sh.rot);
      const sinR = Math.sin(sh.rot);
      const r = sh.size;
      const x1 = sh.x + cosR * r;
      const y1 = sh.y + sinR * r;
      const x2 = sh.x + Math.cos(sh.rot + 2.1) * r * 0.72;
      const y2 = sh.y + Math.sin(sh.rot + 2.1) * r * 0.72;
      const x3 = sh.x + Math.cos(sh.rot + 4.2) * r * 0.8;
      const y3 = sh.y + Math.sin(sh.rot + 4.2) * r * 0.8;

      let arr = shardBuckets.get(sh.color);
      if (!arr) {
        arr = [];
        shardBuckets.set(sh.color, arr);
      }
      arr.push(
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(
          1
        )} ${y3.toFixed(1)} Z`
      );
    }

    const skyShiftX = -effAimX * 0.22 + shakeX * 0.2;
    const mesaShiftX = -effAimX * 0.48 + shakeX * 0.45;
    const floorShiftX = -effAimX * 0.82 + shakeX * 0.75;
    const tableOriginX = cx - effAimX + shakeX;
    const tableOriginY = cy - effAimY + shakeY;

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <SvgLinearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={theme.skyColors[0]} />
              <Stop offset="62%" stopColor={theme.skyColors[1]} />
              <Stop offset="100%" stopColor={theme.skyColors[2]} />
            </SvgLinearGradient>

            <SvgLinearGradient id="bs-ground" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={theme.groundColors[0]} />
              <Stop offset="45%" stopColor={theme.groundColors[1]} />
              <Stop offset="100%" stopColor={theme.groundColors[2]} />
            </SvgLinearGradient>
          </Defs>

          {/* LAYER 0: Desert Sky Gradient + Sunlit Clouds (0.22x Parallax) */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#bs-sky)" />
          <G transform={`translate(${skyShiftX.toFixed(1)}, ${(-effAimY * 0.14).toFixed(1)})`}>
            <Path
              d={`M -80 ${(height * 0.22).toFixed(0)} Q -20 ${(height * 0.14).toFixed(0)} 50 ${(
                height * 0.2
              ).toFixed(0)} Q 110 ${(height * 0.12).toFixed(0)} 180 ${(height * 0.19).toFixed(
                0
              )} Q 230 ${(height * 0.16).toFixed(0)} 270 ${(height * 0.23).toFixed(0)} L -90 ${(
                height * 0.24
              ).toFixed(0)} Z M ${(width - 140).toFixed(0)} ${(height * 0.27).toFixed(
                0
              )} Q ${(width - 70).toFixed(0)} ${(height * 0.14).toFixed(0)} ${(
                width + 20
              ).toFixed(0)} ${(height * 0.18).toFixed(0)} Q ${(width + 95).toFixed(0)} ${(
                height * 0.12
              ).toFixed(0)} ${(width + 160).toFixed(0)} ${(height * 0.27).toFixed(0)} Z`}
              fill={theme.cloudColor}
              opacity={0.9}
            />
          </G>

          {/* LAYER 1: Distant Mountain Ridge & Southwest Red-Rock Mesas (0.48x Parallax) */}
          <G transform={`translate(${mesaShiftX.toFixed(1)}, ${horizonY.toFixed(1)})`}>
            {/* Distant pale mountain ridge */}
            <Path
              d={`M -340 4 L -230 -38 L -115 -18 L -15 -56 L 90 -24 L 210 -46 L 340 -14 L 460 4 Z`}
              fill={theme.farRidgeColor}
              opacity={0.62}
            />

            {/* Left Canyon Flat-Topped Mesa */}
            <Path
              d={`M -390 12 L -355 -95 L -265 -98 L -240 -52 L -195 -46 L -162 12 Z`}
              fill={theme.mesaMid}
            />
            <Path
              d={`M -355 -95 L -265 -98 L -252 -74 L -312 -74 L -326 12 L -390 12 Z`}
              fill={theme.mesaDark}
              opacity={0.7}
            />

            {/* Iconic Towering Right Red-Rock Canyon Butte (Matching Screenshots) */}
            <Path
              d={`M 140 14 L 166 -42 L 212 -46 L 228 -118 L 288 -124 L 315 -148 L 415 -146 L 440 14 Z`}
              fill={theme.mesaLight}
            />
            <Path
              d={`M 288 -124 L 315 -148 L 415 -146 L 440 14 L 270 14 L 285 -68 Z`}
              fill={theme.mesaMid}
            />
            <Path
              d={`M 235 -112 L 265 -115 L 254 14 L 195 14 L 218 -54 Z`}
              fill={theme.mesaDark}
              opacity={0.58}
            />
          </G>

          {/* LAYER 2: Desert Floor, Saguaro Cacti & Canyon Rocks (0.82x Parallax) */}
          <Rect
            x={0}
            y={horizonY}
            width={width}
            height={Math.max(120, height - horizonY + 80)}
            fill="url(#bs-ground)"
          />
          <G transform={`translate(${(cx + floorShiftX).toFixed(1)}, ${horizonY.toFixed(1)})`}>
            {/* Subtle canyon sand ripples & rock shadows */}
            <Ellipse cx={-120} cy={38} rx={110} ry={12} fill="rgba(120, 53, 15, 0.22)" />
            <Ellipse cx={145} cy={52} rx={130} ry={14} fill="rgba(120, 53, 15, 0.22)" />

            {/* Left desert agave & canyon boulder */}
            <Path
              d="M -230 92 L -206 72 L -175 74 L -162 94 Z M 192 86 L 215 68 L 245 72 L 255 92 Z"
              fill={theme.mesaDark}
            />
            <Path
              d="M -205 110 L -222 86 L -208 98 L -204 78 L -196 96 L -182 86 L -196 110 Z"
              fill={theme.foliageDark}
            />

            {/* Signature Saguaro Cactus on Right Canyon Flank */}
            <Path
              d="M 190 120 L 190 22 A 9 9 0 0 1 208 22 L 208 120 Z M 176 74 L 176 46 A 6 6 0 0 1 188 46 L 188 64 L 194 64 L 194 78 L 180 78 A 6 6 0 0 1 176 74 Z M 204 54 L 216 54 L 216 36 A 6 6 0 0 1 228 36 L 228 60 A 6 6 0 0 1 220 66 L 204 66 Z"
              fill={theme.foliageDark}
              stroke="#052E16"
              strokeWidth={1}
            />
            <Path
              d="M 195 118 L 195 24 L 200 24 L 200 118 Z"
              fill={theme.foliageLight}
              opacity={0.45}
            />

            {/* Distant Small Left Saguaro */}
            <Path
              d="M -155 46 L -155 12 A 5 5 0 0 1 -145 12 L -145 46 Z M -163 30 L -163 20 A 3.5 3.5 0 0 1 -156 20 L -156 28 L -152 28 L -152 34 L -160 34 Z"
              fill={theme.foliageDark}
            />
          </G>

          {/* LAYER 3: 1.0x Wooden Shooting Tables + Glossy Bottles + Shatter Shards */}
          <G transform={`translate(${tableOriginX.toFixed(1)}, ${tableOriginY.toFixed(1)})`}>
            {state.shelves.map((shelf) => {
              const leftX = shelf.xCenter - shelf.width / 2;
              return (
                <G key={shelf.id}>
                  {/* Cast ground shadow under wooden table */}
                  {shelf.hasLegs && (
                    <Ellipse
                      cx={shelf.xCenter}
                      cy={shelf.yTop + 62}
                      rx={shelf.width * 0.48}
                      ry={12}
                      fill="rgba(28, 12, 2, 0.36)"
                    />
                  )}

                  {/* Wooden Table Legs & Crossbeam */}
                  {shelf.hasLegs ? (
                    <G>
                      <Rect
                        x={leftX + 28}
                        y={shelf.yTop + 12}
                        width={14}
                        height={52}
                        fill={theme.tableLegs}
                      />
                      <Rect
                        x={leftX + shelf.width - 42}
                        y={shelf.yTop + 12}
                        width={14}
                        height={52}
                        fill={theme.tableLegs}
                      />
                      <Rect
                        x={leftX + 36}
                        y={shelf.yTop + 26}
                        width={shelf.width - 72}
                        height={8}
                        fill={theme.tableEdge}
                      />
                    </G>
                  ) : (
                    /* Upper Tiered Crate Supports */
                    <G>
                      <Rect
                        x={leftX + 26}
                        y={shelf.yTop + 10}
                        width={26}
                        height={82}
                        fill={theme.tableLegs}
                      />
                      <Rect
                        x={leftX + shelf.width - 52}
                        y={shelf.yTop + 10}
                        width={26}
                        height={82}
                        fill={theme.tableLegs}
                      />
                    </G>
                  )}

                  {/* Sunlit Top Plank & Dark Chamfer Front Apron */}
                  <Rect
                    x={leftX}
                    y={shelf.yTop - 3}
                    width={shelf.width}
                    height={11}
                    rx={3}
                    fill={theme.tableTop}
                    stroke={theme.tableLegs}
                    strokeWidth={1}
                  />
                  <Rect
                    x={leftX + 2}
                    y={shelf.yTop + 5}
                    width={shelf.width - 4}
                    height={9}
                    rx={2}
                    fill={theme.tableEdge}
                  />
                </G>
              );
            })}

            {/* Glossy Standing Bottles */}
            {state.bottles.map((b) =>
              b.alive ? <BottleGlyph key={b.id} bottle={b} /> : null
            )}

            {/* Batched Flying Glass Shards */}
            {Array.from(shardBuckets.entries()).map(([color, dList]) => (
              <Path key={`sh-${color}`} d={dList.join(' ')} fill={color} opacity={0.92} />
            ))}

            {/* Floating Score / Bullseye / Trap Popups */}
            {state.popups.map((p) => {
              const t = p.ageMs / 700;
              const yOff = -t * 36;
              const alpha = Math.max(0, 1 - t);
              return (
                <SvgText
                  key={p.id}
                  x={p.x}
                  y={p.y + yOff}
                  fill={p.color}
                  stroke="#09090B"
                  strokeWidth={3}
                  fontSize={14}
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

RangeSceneSvg.displayName = 'RangeSceneSvg';

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
});
