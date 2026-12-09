// ============================================================
// Bottle Shoot Blitz — Detailed Parallax Canyon & 3D Bottle Range
// Realistic stratified Monument Valley mesas, volumetric clouds,
// desert gravel/cacti/agave, 3D perspective oak table, and cylindrical
// gradient-shaded glass bottles with memoized static SVG paths (60fps).
// ============================================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Rect,
  Path,
  Ellipse,
  G,
  Line,
  Text as SvgText,
} from 'react-native-svg';
import { BOTTLE_PALETTES, RANGE_THEMES } from '../themes';
import type { BlitzGameState, BottleTarget } from '../types';

interface RangeSceneSvgProps {
  state: BlitzGameState;
  width: number;
  height: number;
}

function buildBottleSilhouettePath(scale = 1): string {
  const s = scale;
  const x = (v: number) => (v * s).toFixed(1);
  const y = (v: number) => (v * s).toFixed(1);
  return [
    `M ${x(-11.8)} ${y(0)}`,
    `L ${x(-11.8)} ${y(-35)}`,
    `C ${x(-11.8)} ${y(-45)} ${x(-5.4)} ${y(-49)} ${x(-4.8)} ${y(-61)}`,
    `L ${x(-4.8)} ${y(-69)}`,
    `L ${x(-5.8)} ${y(-70.5)}`,
    `L ${x(-5.8)} ${y(-73)}`,
    `L ${x(5.8)} ${y(-73)}`,
    `L ${x(5.8)} ${y(-70.5)}`,
    `L ${x(4.8)} ${y(-69)}`,
    `L ${x(4.8)} ${y(-61)}`,
    `C ${x(5.4)} ${y(-49)} ${x(11.8)} ${y(-45)} ${x(11.8)} ${y(-35)}`,
    `L ${x(11.8)} ${y(0)}`,
    `Q 0 ${y(3.2)} ${x(-11.8)} ${y(0)} Z`,
  ].join(' ');
}

const BottleGlyph: React.FC<{ bottle: BottleTarget }> = React.memo(({ bottle }) => {
  const pal = BOTTLE_PALETTES[bottle.kind] || BOTTLE_PALETTES.crimson;
  const s = bottle.scale;
  const bodyPath = buildBottleSilhouettePath(s);

  return (
    <G transform={`translate(${bottle.x.toFixed(1)}, ${bottle.yBase.toFixed(1)})`}>
      {/* Soft warm caustic shadow + crisp table contact shadow */}
      <Ellipse cx={4 * s} cy={3 * s} rx={16 * s} ry={4.2 * s} fill="#1C0C02" fillOpacity={0.42} />
      <Ellipse cx={1.5 * s} cy={1.8 * s} rx={10.5 * s} ry={2.8 * s} fill="#7F1D1D" fillOpacity={0.35} />

      {/* 3D Layered Glass Bottle (gradient-free for 60fps Android Skia) */}
      <Path
        d={bodyPath}
        fill={pal.dark}
        stroke={pal.dark}
        strokeWidth={1.15}
      />
      <Path
        d={`M ${(-10.5 * s).toFixed(1)} ${(-0.2 * s).toFixed(1)} L ${(-10.5 * s).toFixed(1)} ${(-35 * s).toFixed(1)} C ${(-10.5 * s).toFixed(1)} ${(-44 * s).toFixed(1)} ${(-4.5 * s).toFixed(1)} ${(-49 * s).toFixed(1)} ${(-4.1 * s).toFixed(1)} ${(-61 * s).toFixed(1)} L ${(-4.1 * s).toFixed(1)} ${(-70 * s).toFixed(1)} L ${(2.5 * s).toFixed(1)} ${(-70 * s).toFixed(1)} L ${(2.5 * s).toFixed(1)} ${(-61 * s).toFixed(1)} C ${(2.8 * s).toFixed(1)} ${(-49 * s).toFixed(1)} ${(8.6 * s).toFixed(1)} ${(-44 * s).toFixed(1)} ${(8.6 * s).toFixed(1)} ${(-35 * s).toFixed(1)} L ${(8.6 * s).toFixed(1)} ${(-0.2 * s).toFixed(1)} Q ${(-1 * s).toFixed(1)} ${(2.4 * s).toFixed(1)} ${(-10.5 * s).toFixed(1)} ${(-0.2 * s).toFixed(1)} Z`}
        fill={pal.body}
      />
      <Path
        d={`M ${(-4.8 * s).toFixed(1)} ${(-34 * s).toFixed(1)} L ${(-4.8 * s).toFixed(1)} ${(-3 * s).toFixed(1)} L ${(-1.5 * s).toFixed(1)} ${(-3 * s).toFixed(1)} L ${(-1.5 * s).toFixed(1)} ${(-34 * s).toFixed(1)} Z`}
        fill={pal.highlight}
        opacity={0.42}
      />

      {/* Base thick glass heel refraction */}
      <Path
        d={`M ${(-11 * s).toFixed(1)} ${(-5 * s).toFixed(1)} Q 0 ${(-2.5 * s).toFixed(1)} ${(
          11 * s
        ).toFixed(1)} ${(-5 * s).toFixed(1)} L ${(11.2 * s).toFixed(1)} ${(-0.5 * s).toFixed(
          1
        )} Q 0 ${(2.6 * s).toFixed(1)} ${(-11.2 * s).toFixed(1)} ${(-0.5 * s).toFixed(1)} Z`}
        fill="#FFFFFF"
        fillOpacity={0.16}
      />

      {/* Crisp Left Cylindrical Glass Reflection Bar + Shoulder Curved Specular */}
      <Path
        d={`M ${(-7.6 * s).toFixed(1)} ${(-35 * s).toFixed(1)} L ${(-7.6 * s).toFixed(
          1
        )} ${(-7.5 * s).toFixed(1)} L ${(-4.4 * s).toFixed(1)} ${(-7.5 * s).toFixed(1)} L ${(
          -4.4 * s
        ).toFixed(1)} ${(-35 * s).toFixed(1)} C ${(-4.4 * s).toFixed(1)} ${(-42 * s).toFixed(
          1
        )} ${(-2.3 * s).toFixed(1)} ${(-46 * s).toFixed(1)} ${(-2.2 * s).toFixed(1)} ${(
          -61 * s
        ).toFixed(1)} L ${(-3.5 * s).toFixed(1)} ${(-61 * s).toFixed(1)} C ${(
          -3.6 * s
        ).toFixed(1)} ${(-46 * s).toFixed(1)} ${(-7.6 * s).toFixed(1)} ${(-43 * s).toFixed(
          1
        )} ${(-7.6 * s).toFixed(1)} ${(-35 * s).toFixed(1)} Z`}
        fill="#FFFFFF"
        opacity={0.72}
      />
      <Path
        d={`M ${(6.2 * s).toFixed(1)} ${(-33 * s).toFixed(1)} L ${(6.2 * s).toFixed(1)} ${(
          -9 * s
        ).toFixed(1)} L ${(8.1 * s).toFixed(1)} ${(-9 * s).toFixed(1)} L ${(8.1 * s).toFixed(
          1
        )} ${(-33 * s).toFixed(1)} Z`}
        fill={pal.highlight}
        opacity={0.34}
      />

      {/* Crimped Bottle Rim Lip & Neck Liquid Ring */}
      <Rect
        x={-5.8 * s}
        y={-73.2 * s}
        width={11.6 * s}
        height={3.8 * s}
        rx={1.4}
        fill={pal.cap}
        stroke={pal.dark}
        strokeWidth={0.9}
      />
      <Line
        x1={-4.6 * s}
        y1={-60 * s}
        x2={4.6 * s}
        y2={-60 * s}
        stroke={pal.highlight}
        strokeWidth={1.1}
        opacity={0.55}
      />

      {/* Variant Emblems */}
      {bottle.kind === 'gold' && (
        <Path
          d={`M 0 ${(-35 * s).toFixed(1)} L ${(3.8 * s).toFixed(1)} ${(-26 * s).toFixed(1)} L 0 ${(
            -17 * s
          ).toFixed(1)} L ${(-3.8 * s).toFixed(1)} ${(-26 * s).toFixed(1)} Z`}
          fill="#FEF9C3"
          stroke="#92400E"
          strokeWidth={0.9}
        />
      )}

      {bottle.kind === 'nitro' && (
        <G>
          <Rect
            x={-10.8 * s}
            y={-30 * s}
            width={21.6 * s}
            height={11.5 * s}
            fill="#FACC15"
            opacity={0.94}
          />
          <Path
            d={`M ${(-6.5 * s).toFixed(1)} ${(-29 * s).toFixed(1)} L ${(0.5 * s).toFixed(1)} ${(
              -19.5 * s
            ).toFixed(1)} M ${(1 * s).toFixed(1)} ${(-29 * s).toFixed(1)} L ${(8 * s).toFixed(
              1
            )} ${(-19.5 * s).toFixed(1)}`}
            stroke="#7C2D12"
            strokeWidth={2.4}
          />
        </G>
      )}

      {bottle.kind === 'decoy' && (
        <G>
          <Rect x={-10.6 * s} y={-30 * s} width={21.2 * s} height={12 * s} fill="#DC2626" opacity={0.92} />
          <Path
            d={`M ${(-4.5 * s).toFixed(1)} ${(-27.5 * s).toFixed(1)} L ${(4.5 * s).toFixed(
              1
            )} ${(-20.5 * s).toFixed(1)} M ${(4.5 * s).toFixed(1)} ${(-27.5 * s).toFixed(
              1
            )} L ${(-4.5 * s).toFixed(1)} ${(-20.5 * s).toFixed(1)}`}
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </G>
      )}

      {bottle.cracked && (
        <Path
          d={`M ${(-7.5 * s).toFixed(1)} ${(-39 * s).toFixed(1)} L ${(-0.5 * s).toFixed(1)} ${(
            -28 * s
          ).toFixed(1)} L ${(6.5 * s).toFixed(1)} ${(-33 * s).toFixed(1)} M ${(-0.5 * s).toFixed(
            1
          )} ${(-28 * s).toFixed(1)} L ${(-4.5 * s).toFixed(1)} ${(-14 * s).toFixed(1)} L ${(
            5.5 * s
          ).toFixed(1)} ${(-8 * s).toFixed(1)}`}
          stroke="#F8FAFC"
          strokeWidth={1.7}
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

    const shakeFactor = state.shakeMs > 0 ? Math.min(1, state.shakeMs / 200) : 0;
    const shakeX = shakeFactor > 0 ? Math.sin(state.elapsedMs * 0.25) * 6 * shakeFactor : 0;
    const shakeY = shakeFactor > 0 ? Math.cos(state.elapsedMs * 0.31) * 5 * shakeFactor : 0;

    const horizonY = cy + 6 - effAimY * 0.28 + shakeY * 0.4;

    // Precompute layered volumetric cloud & desert gravel geometry once per viewport size
    const sceneryPaths = useMemo(() => {
      const topCloud = `
        M -120 ${(height * 0.24).toFixed(0)}
        Q -65 ${(height * 0.14).toFixed(0)} -5 ${(height * 0.18).toFixed(0)}
        Q 45 ${(height * 0.11).toFixed(0)} 110 ${(height * 0.16).toFixed(0)}
        Q 155 ${(height * 0.12).toFixed(0)} 200 ${(height * 0.19).toFixed(0)}
        Q 238 ${(height * 0.17).toFixed(0)} 265 ${(height * 0.24).toFixed(0)}
        Z
        M ${(width - 135).toFixed(0)} ${(height * 0.31).toFixed(0)}
        Q ${(width - 90).toFixed(0)} ${(height * 0.18).toFixed(0)} ${(width - 25).toFixed(0)} ${(height * 0.19).toFixed(0)}
        Q ${(width + 25).toFixed(0)} ${(height * 0.10).toFixed(0)} ${(width + 90).toFixed(0)} ${(height * 0.14).toFixed(0)}
        Q ${(width + 150).toFixed(0)} ${(height * 0.12).toFixed(0)} ${(width + 210).toFixed(0)} ${(height * 0.31).toFixed(0)}
        Z
      `;
      const cloudUnderside = `
        M -110 ${(height * 0.24).toFixed(0)}
        Q 70 ${(height * 0.215).toFixed(0)} 255 ${(height * 0.24).toFixed(0)}
        L 265 ${(height * 0.25).toFixed(0)}
        L -120 ${(height * 0.25).toFixed(0)} Z
        M ${(width - 125).toFixed(0)} ${(height * 0.31).toFixed(0)}
        Q ${(width + 40).toFixed(0)} ${(height * 0.275).toFixed(0)} ${(width + 205).toFixed(0)} ${(height * 0.31).toFixed(0)}
        Z
      `;
      return { topCloud, cloudUnderside };
    }, [width, height]);

    // Batch flying glass shards by color (60fps minimal SVG nodes)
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
        {/* Hardware-accelerated native Desert Sky Gradient behind transparent Svg */}
        <LinearGradient
          colors={theme.skyColors}
          style={styles.fillLayer}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        <Svg width={width} height={height} style={styles.fillLayer}>
          {/* LAYER 0: Volumetric Cloud Banks */}
          <G transform={`translate(${skyShiftX.toFixed(1)}, ${(-effAimY * 0.14).toFixed(1)})`}>
            <Path
              d={sceneryPaths.topCloud}
              fill={theme.cloudColor}
              opacity={state.themeId === 'midnight_yard' ? 0.28 : 0.94}
            />
            <Path d={sceneryPaths.cloudUnderside} fill="#CBD5E1" opacity={0.42} />
          </G>

          {/* LAYER 1: Stratified Monument Valley Mesas & Distant Slate Ridges */}
          <G transform={`translate(${(cx + mesaShiftX).toFixed(1)}, ${horizonY.toFixed(1)})`}>
            {/* Distant bluish canyon ridge */}
            <Path
              d="M -420 6 L -310 -34 L -225 -16 L -145 -48 L -55 -22 L 15 -56 L 98 -28 L 185 -46 L 280 -22 L 390 -42 L 470 6 Z"
              fill={theme.farRidgeColor}
              opacity={0.58}
            />

            {/* Left Terracotta Butte with sunlit strata & vertical fissures */}
            <Path
              d="M -440 16 L -405 -98 L -285 -102 L -256 -56 L -198 -48 L -148 16 Z"
              fill={theme.mesaLight}
            />
            <Path
              d="M -405 -98 L -285 -102 L -296 -46 L -342 16 L -440 16 Z"
              fill={theme.mesaMid}
            />
            <Path
              d="M -375 -82 L -292 -84 M -388 -58 L -272 -60 M -365 -32 L -228 -34"
              stroke={theme.mesaDark}
              strokeWidth={2.5}
              opacity={0.55}
            />

            {/* Iconic Towering Right Stratified Red-Rock Canyon Mesa (Matching Screenshots) */}
            <Path
              d="M 118 18 L 154 -36 L 198 -42 L 214 -126 L 284 -132 L 310 -158 L 430 -154 L 460 18 Z"
              fill={theme.mesaLight}
            />
            <Path
              d="M 284 -132 L 310 -158 L 430 -154 L 460 18 L 266 18 L 282 -76 Z"
              fill={theme.mesaMid}
            />
            {/* Deep vertical canyon crevices & sediment bands */}
            <Path
              d="M 228 -118 L 244 -118 L 236 18 L 208 18 Z M 316 -138 L 336 -138 L 322 18 L 298 18 Z"
              fill={theme.mesaDark}
              opacity={0.62}
            />
            <Path
              d="M 218 -96 L 418 -96 M 202 -64 L 428 -64 M 176 -32 L 438 -32"
              stroke={theme.mesaDark}
              strokeWidth={2.8}
              opacity={0.48}
            />
          </G>

          {/* LAYER 2: Textured Desert Sand Floor, Gravel Stones, Agave & Ribbed Saguaro */}
          <Rect
            x={0}
            y={horizonY}
            width={width}
            height={Math.max(160, height - horizonY + 120)}
            fill={theme.groundColors[1]}
          />
          <Rect
            x={0}
            y={horizonY}
            width={width}
            height={36}
            fill={theme.groundColors[0]}
            opacity={0.78}
          />
          <Rect
            x={0}
            y={height - 135}
            width={width}
            height={255}
            fill={theme.groundColors[2]}
            opacity={0.72}
          />
          <G transform={`translate(${(cx + floorShiftX).toFixed(1)}, ${horizonY.toFixed(1)})`}>
            {/* Distant canyon dust haze strip & shaded dune bands */}
            <Rect x={-480} y={-2} width={960} height={14} fill="#FEF3C7" fillOpacity={0.25} />
            <Path
              d="M -460 44 Q -240 24 -30 46 Q 170 64 460 36 L 460 66 Q 150 86 -70 64 Q -280 50 -460 68 Z"
              fill="#92400E"
              fillOpacity={0.22}
            />

            {/* Scattered Canyon Rocks & Desert Gravel Clusters */}
            <Path
              d="M -255 96 L -228 76 L -190 79 L -175 98 Z M -118 58 L -102 48 L -84 51 L -78 60 Z M 132 72 L 154 58 L 178 62 L 188 74 Z M 210 116 L 238 92 L 284 96 L 296 120 Z"
              fill={theme.mesaDark}
            />
            <Path
              d="M -228 76 L -190 79 L -206 96 L -238 96 Z M 238 92 L 284 96 L 266 116 L 230 116 Z"
              fill={theme.mesaMid}
            />

            {/* Foreground Left Spiky Agave Rosette & Scrub */}
            <Path
              d="M -215 144 L -246 108 L -220 124 L -222 92 L -208 118 L -194 88 L -192 122 L -168 106 L -192 144 Z"
              fill={theme.foliageDark}
              stroke="#052E16"
              strokeWidth={1}
            />
            <Path
              d="M -212 142 L -218 96 L -205 124 L -196 94 L -198 142 Z"
              fill={theme.foliageLight}
              opacity={0.45}
            />

            {/* Signature Foreground Right Multi-Arm Saguaro Cactus (Matching Screenshots) */}
            <G transform="translate(212, 18)">
              <Path
                d="M -11 118 L -11 8 A 11 11 0 0 1 11 8 L 11 118 Z M -28 66 L -28 34 A 7 7 0 0 1 -14 34 L -14 55 L -9 55 L -9 71 L -21 71 A 7 7 0 0 1 -28 66 Z M 8 46 L 22 46 L 22 24 A 7 7 0 0 1 36 24 L 36 52 A 7 7 0 0 1 28 60 L 8 60 Z"
                fill={theme.foliageDark}
                stroke="#052E16"
                strokeWidth={1.3}
              />
              {/* Vertical cactus rib highlights */}
              <Path
                d="M -4 115 L -4 10 M 3 115 L 3 10 M -22 64 L -22 36 M 29 50 L 29 26"
                stroke={theme.foliageLight}
                strokeWidth={2.2}
                opacity={0.5}
              />
            </G>

            {/* Distant Small Left Saguaro + Pebble Dots */}
            <Path
              d="M -154 44 L -154 11 A 5 5 0 0 1 -144 11 L -144 44 Z M -162 28 L -162 18 A 3.5 3.5 0 0 1 -155 18 L -155 26 L -152 26 L -152 32 L -159 32 Z"
              fill={theme.foliageDark}
            />
            <Path
              d="M -170 118 L -162 118 L -164 123 Z M -85 112 L -75 111 L -79 117 Z M 55 124 L 66 122 L 62 129 Z M 138 140 L 150 138 L 145 145 Z"
              fill={theme.mesaDark}
              opacity={0.65}
            />
          </G>

          {/* LAYER 3: 3D Perspective Wooden Bench + Bottles + Batched Shatter Shards */}
          <G transform={`translate(${tableOriginX.toFixed(1)}, ${tableOriginY.toFixed(1)})`}>
            {state.shelves.map((shelf) => {
              const halfW = shelf.width / 2;
              const leftX = shelf.xCenter - halfW;
              const rightX = shelf.xCenter + halfW;
              const topBackInset = 14;

              return (
                <G key={shelf.id}>
                  {/* Cast Ground Shadow Beneath Wooden Table */}
                  {shelf.hasLegs && (
                    <Ellipse
                      cx={shelf.xCenter}
                      cy={shelf.yTop + 72}
                      rx={halfW * 0.96}
                      ry={15}
                      fill="#1C0C02"
                      fillOpacity={0.38}
                    />
                  )}

                  {/* Wooden Table Tapered Legs & Crossbeam Frame */}
                  {shelf.hasLegs ? (
                    <G>
                      <Path
                        d={`M ${(leftX + 34).toFixed(1)} ${(shelf.yTop + 14).toFixed(1)} L ${(
                          leftX + 52
                        ).toFixed(1)} ${(shelf.yTop + 14).toFixed(1)} L ${(leftX + 46).toFixed(
                          1
                        )} ${(shelf.yTop + 74).toFixed(1)} L ${(leftX + 28).toFixed(1)} ${(
                          shelf.yTop + 74
                        ).toFixed(1)} Z`}
                        fill={theme.tableLegs}
                      />
                      <Path
                        d={`M ${(rightX - 52).toFixed(1)} ${(shelf.yTop + 14).toFixed(1)} L ${(
                          rightX - 34
                        ).toFixed(1)} ${(shelf.yTop + 14).toFixed(1)} L ${(rightX - 28).toFixed(
                          1
                        )} ${(shelf.yTop + 74).toFixed(1)} L ${(rightX - 46).toFixed(1)} ${(
                          shelf.yTop + 74
                        ).toFixed(1)} Z`}
                        fill={theme.tableLegs}
                      />
                      {/* Cross Apron Under Table Top */}
                      <Rect
                        x={leftX + 34}
                        y={shelf.yTop + 20}
                        width={shelf.width - 68}
                        height={10}
                        fill={theme.tableLegs}
                      />
                    </G>
                  ) : (
                    /* Upper Tiered Wooden Crate Risers */
                    <G>
                      <Rect
                        x={leftX + 24}
                        y={shelf.yTop + 10}
                        width={26}
                        height={82}
                        fill={theme.tableLegs}
                      />
                      <Rect
                        x={rightX - 50}
                        y={shelf.yTop + 10}
                        width={26}
                        height={82}
                        fill={theme.tableLegs}
                      />
                    </G>
                  )}

                  {/* True 3D Foreshortened Trapezoidal Top Plank Surface */}
                  <Path
                    d={`M ${(leftX + topBackInset).toFixed(1)} ${(shelf.yTop - 10).toFixed(
                      1
                    )} L ${(rightX - topBackInset).toFixed(1)} ${(shelf.yTop - 10).toFixed(
                      1
                    )} L ${rightX.toFixed(1)} ${(shelf.yTop + 7).toFixed(1)} L ${leftX.toFixed(
                      1
                    )} ${(shelf.yTop + 7).toFixed(1)} Z`}
                    fill={theme.tableTop}
                    stroke={theme.tableLegs}
                    strokeWidth={1.1}
                  />
                  {/* Wood Plank Seams on Top Surface */}
                  <Line
                    x1={leftX + topBackInset * 0.55}
                    y1={shelf.yTop - 3}
                    x2={rightX - topBackInset * 0.55}
                    y2={shelf.yTop - 3}
                    stroke={theme.tableEdge}
                    strokeWidth={1}
                    opacity={0.55}
                  />
                  {/* Thick Front Edge Fascia */}
                  <Rect
                    x={leftX}
                    y={shelf.yTop + 7}
                    width={shelf.width}
                    height={9}
                    rx={2}
                    fill={theme.tableEdge}
                    stroke={theme.tableLegs}
                    strokeWidth={0.9}
                  />
                </G>
              );
            })}

            {/* Glossy 3D Bottles */}
            {state.bottles.map((b) =>
              b.alive ? <BottleGlyph key={b.id} bottle={b} /> : null
            )}

            {/* Consolidated Color-Batched Glass Shards */}
            {Array.from(shardBuckets.entries()).map(([color, dList]) => (
              <Path key={`sh-${color}`} d={dList.join(' ')} fill={color} opacity={0.94} />
            ))}

            {/* Floating Impact Callouts */}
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
  fillLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
