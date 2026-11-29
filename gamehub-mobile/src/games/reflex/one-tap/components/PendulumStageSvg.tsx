// ============================================================
// Rope Bottle Shot — Spotlight Void & Swinging Rope Bottles
// Renders dramatic dark void spotlight, overhead braided golden
// ropes with hangman knots, swinging glossy ruby glass bottles,
// spinning brass casings, and color-batched shattered glass shards.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Ellipse,
  Line,
  G,
  Text as SvgText,
} from 'react-native-svg';
import { PIVOT_WORLD_Y } from '../levels';
import { GALLERY_THEMES, ROPE_BOTTLE_COLORS } from '../themes';
import type { RopeBlitzState, RopeBottleKind, SwingingBottle } from '../types';

interface PendulumStageSvgProps {
  state: RopeBlitzState;
  width: number;
  height: number;
}

const BOTTLE_KINDS: RopeBottleKind[] = ['crimson', 'gold', 'emerald', 'decoy'];

/**
 * Generates authentic hanging glass bottle silhouette centered at (0, 0)
 * Top neck cap sits at y = -37*s, base heel sits at y = +37*s
 */
function buildHangingBottlePath(scale = 1): string {
  const s = scale;
  const x = (v: number) => (v * s).toFixed(1);
  const y = (v: number) => (v * s).toFixed(1);
  return [
    `M ${x(-5)} ${y(-37)}`,
    `L ${x(5)} ${y(-37)}`,
    `L ${x(5)} ${y(-34)}`,
    `L ${x(4.4)} ${y(-33)}`,
    `L ${x(4.4)} ${y(-24)}`,
    `C ${x(4.8)} ${y(-13)} ${x(11.4)} ${y(-8)} ${x(11.4)} ${y(2)}`,
    `L ${x(11.4)} ${y(34)}`,
    `Q ${x(11.4)} ${y(37)} ${x(8.5)} ${y(37.5)}`,
    `L ${x(-8.5)} ${y(37.5)}`,
    `Q ${x(-11.4)} ${y(37)} ${x(-11.4)} ${y(34)}`,
    `L ${x(-11.4)} ${y(2)}`,
    `C ${x(-11.4)} ${y(-8)} ${x(-4.8)} ${y(-13)} ${x(-4.4)} ${y(-24)}`,
    `L ${x(-4.4)} ${y(-33)}`,
    `L ${x(-5)} ${y(-34)} Z`,
  ].join(' ');
}

const HangingBottleNode: React.FC<{
  bottle: SwingingBottle;
  cx: number;
  reticleY: number;
  ropeLight: string;
  ropeMid: string;
  ropeShadow: string;
}> = React.memo(({ bottle, cx, reticleY, ropeLight, ropeMid, ropeShadow }) => {
  const pivotX = cx;
  const pivotY = reticleY + PIVOT_WORLD_Y;
  const rotDeg = (-bottle.angle * 180) / Math.PI;
  const pal = ROPE_BOTTLE_COLORS[bottle.kind] || ROPE_BOTTLE_COLORS.crimson;
  const s = bottle.scale;

  // Severed rope recoils sharply upward once bottle breaks
  if (!bottle.alive) {
    if (bottle.ropeDropProgress >= 1) return null;
    const snapFactor = 1 - bottle.ropeDropProgress * 0.85;
    const endX = cx + (bottle.knotX - 0) * snapFactor;
    const endY = pivotY + (reticleY + bottle.knotY - pivotY) * snapFactor;
    return (
      <G opacity={1 - bottle.ropeDropProgress}>
        <Line x1={pivotX} y1={pivotY} x2={endX} y2={endY} stroke={ropeShadow} strokeWidth={5.2} />
        <Line x1={pivotX} y1={pivotY} x2={endX} y2={endY} stroke={ropeMid} strokeWidth={3.4} />
        <Line
          x1={pivotX}
          y1={pivotY}
          x2={endX}
          y2={endY}
          stroke={ropeLight}
          strokeWidth={1.8}
          strokeDasharray="4,5"
        />
      </G>
    );
  }

  const knotScreenX = cx + bottle.knotX;
  const knotScreenY = reticleY + bottle.knotY;
  const bottleScreenX = cx + bottle.x;
  const bottleScreenY = reticleY + bottle.y;

  return (
    <G>
      {/* Braided Golden Hemp Rope from Overhead Anchor down to Knot */}
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={knotScreenX}
        y2={knotScreenY - 12 * s}
        stroke={ropeShadow}
        strokeWidth={5.6}
        strokeLinecap="round"
      />
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={knotScreenX}
        y2={knotScreenY - 12 * s}
        stroke={ropeMid}
        strokeWidth={3.8}
        strokeLinecap="round"
      />
      <Line
        x1={pivotX}
        y1={pivotY}
        x2={knotScreenX}
        y2={knotScreenY - 12 * s}
        stroke={ropeLight}
        strokeWidth={2}
        strokeDasharray="4,5"
      />

      {/* Hanging Glossy Bottle + Coiled Noose Knot (Rotated along Rope Angle) */}
      <G
        transform={`translate(${bottleScreenX.toFixed(1)}, ${bottleScreenY.toFixed(
          1
        )}) rotate(${rotDeg.toFixed(2)})`}
      >
        {/* Coiled Rope Knot & Noose Loop Wrapping Bottle Neck */}
        <Ellipse
          cx={0}
          cy={-39 * s}
          rx={4.8 * s}
          ry={9.5 * s}
          fill="none"
          stroke={ropeShadow}
          strokeWidth={4.2}
        />
        <Ellipse
          cx={0}
          cy={-39 * s}
          rx={4.8 * s}
          ry={9.5 * s}
          fill="none"
          stroke={ropeMid}
          strokeWidth={2.6}
        />
        {/* 4 Coiled Knot Wraps */}
        {[-54, -50.5, -47, -43.5].map((ky, idx) => (
          <Rect
            key={`coil-${idx}`}
            x={-4.6 * s}
            y={ky * s}
            width={9.2 * s}
            height={3.2 * s}
            rx={1.4}
            fill={idx % 2 === 0 ? ropeMid : ropeLight}
            stroke={ropeShadow}
            strokeWidth={0.9}
          />
        ))}

        {/* Glossy Glass Bottle Body */}
        <Path
          d={buildHangingBottlePath(s)}
          fill={`url(#rb-grad-${bottle.kind})`}
          stroke={pal.dark}
          strokeWidth={1.15}
        />

        {/* Bright Vertical Glass Specular Reflection Bar */}
        <Path
          d={`M ${(-7.6 * s).toFixed(1)} ${(3 * s).toFixed(1)} L ${(-7.6 * s).toFixed(1)} ${(
            31 * s
          ).toFixed(1)} L ${(-4.4 * s).toFixed(1)} ${(31 * s).toFixed(1)} L ${(-4.4 * s).toFixed(
            1
          )} ${(3 * s).toFixed(1)} C ${(-4.4 * s).toFixed(1)} ${(-4 * s).toFixed(1)} ${(
            -2.4 * s
          ).toFixed(1)} ${(-10 * s).toFixed(1)} ${(-2.3 * s).toFixed(1)} ${(-24 * s).toFixed(
            1
          )} L ${(-3.5 * s).toFixed(1)} ${(-24 * s).toFixed(1)} C ${(-3.6 * s).toFixed(1)} ${(
            -10 * s
          ).toFixed(1)} ${(-7.6 * s).toFixed(1)} ${(-5 * s).toFixed(1)} ${(-7.6 * s).toFixed(
            1
          )} ${(3 * s).toFixed(1)} Z`}
          fill="#FFFFFF"
          opacity={0.76}
        />

        {/* Secondary Right Rim Highlight */}
        <Path
          d={`M ${(6.8 * s).toFixed(1)} ${(5 * s).toFixed(1)} L ${(6.8 * s).toFixed(1)} ${(
            29 * s
          ).toFixed(1)} L ${(8.6 * s).toFixed(1)} ${(29 * s).toFixed(1)} L ${(8.6 * s).toFixed(
            1
          )} ${(5 * s).toFixed(1)} Z`}
          fill={pal.highlight}
          opacity={0.35}
        />

        {/* Cap Rim */}
        <Rect
          x={-5.2 * s}
          y={-37 * s}
          width={10.4 * s}
          height={3.6 * s}
          rx={1.2}
          fill={pal.cap}
          stroke={pal.dark}
          strokeWidth={0.9}
        />

        {/* Variant Visual Badges */}
        {bottle.kind === 'gold' && (
          <Path
            d={`M 0 ${(2 * s).toFixed(1)} L ${(4 * s).toFixed(1)} ${(11 * s).toFixed(1)} L 0 ${(
              20 * s
            ).toFixed(1)} L ${(-4 * s).toFixed(1)} ${(11 * s).toFixed(1)} Z`}
            fill="#FEF9C3"
            stroke="#92400E"
            strokeWidth={0.9}
          />
        )}

        {bottle.kind === 'decoy' && (
          <G>
            <Rect x={-10.5 * s} y={7 * s} width={21 * s} height={12 * s} fill="#DC2626" />
            <Path
              d={`M ${(-4.5 * s).toFixed(1)} ${(9.5 * s).toFixed(1)} L ${(4.5 * s).toFixed(
                1
              )} ${(16.5 * s).toFixed(1)} M ${(4.5 * s).toFixed(1)} ${(9.5 * s).toFixed(1)} L ${(
                -4.5 * s
              ).toFixed(1)} ${(16.5 * s).toFixed(1)}`}
              stroke="#FFFFFF"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </G>
        )}

        {bottle.cracked && (
          <Path
            d={`M ${(-7 * s).toFixed(1)} ${(-1 * s).toFixed(1)} L ${(0.5 * s).toFixed(1)} ${(
              10 * s
            ).toFixed(1)} L ${(6.5 * s).toFixed(1)} ${(5 * s).toFixed(1)} M ${(0.5 * s).toFixed(
              1
            )} ${(10 * s).toFixed(1)} L ${(-4 * s).toFixed(1)} ${(24 * s).toFixed(1)} L ${(
              5 * s
            ).toFixed(1)} ${(29 * s).toFixed(1)}`}
            stroke="#F8FAFC"
            strokeWidth={1.7}
            strokeLinecap="round"
            fill="none"
          />
        )}
      </G>
    </G>
  );
});

HangingBottleNode.displayName = 'HangingBottleNode';

export const PendulumStageSvg: React.FC<PendulumStageSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = GALLERY_THEMES[state.themeId] || GALLERY_THEMES.void_black;
    const cx = width * 0.5;
    const reticleY = height * 0.365;

    const shakeFactor = state.shakeMs > 0 ? Math.min(1, state.shakeMs / 220) : 0;
    const shakeX = shakeFactor > 0 ? Math.sin(state.elapsedMs * 0.28) * 6 * shakeFactor : 0;
    const shakeY = shakeFactor > 0 ? Math.cos(state.elapsedMs * 0.33) * 5 * shakeFactor : 0;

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
          <Defs>
            <RadialGradient id="rb-spot" cx="50%" cy="32%" r="60%">
              <Stop offset="0%" stopColor={theme.spotlightInner} stopOpacity={1} />
              <Stop offset="70%" stopColor={theme.bgDark} stopOpacity={1} />
              <Stop offset="100%" stopColor={theme.bgDark} stopOpacity={1} />
            </RadialGradient>

            {BOTTLE_KINDS.map((kind) => {
              const p = ROPE_BOTTLE_COLORS[kind];
              return (
                <SvgLinearGradient key={kind} id={`rb-grad-${kind}`} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor={p.dark} />
                  <Stop offset="26%" stopColor={p.body} />
                  <Stop offset="48%" stopColor={p.highlight} />
                  <Stop offset="66%" stopColor={p.body} />
                  <Stop offset="100%" stopColor={p.dark} />
                </SvgLinearGradient>
              );
            })}
          </Defs>

          {/* Dramatic Pitch-Black Spotlight Void Backdrop */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#rb-spot)" />

          <G transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
            {/* Swinging Braided Golden Ropes & Hanging Bottles */}
            {state.bottles.map((b) => (
              <HangingBottleNode
                key={b.id}
                bottle={b}
                cx={cx}
                reticleY={reticleY}
                ropeLight={theme.ropeLight}
                ropeMid={theme.ropeMid}
                ropeShadow={theme.ropeShadow}
              />
            ))}

            {/* Consolidated Batched Glass Shatter Shards */}
            {Array.from(shardBuckets.entries()).map(([color, dList]) => (
              <Path key={`rsh-${color}`} d={dList.join(' ')} fill={color} opacity={0.95} />
            ))}

            {/* Spinning Brass Ejected Shell Casings */}
            {state.casings.map((c) => {
              const sx = cx + c.x;
              const sy = height * 0.72 + c.y - 120;
              return (
                <Rect
                  key={c.id}
                  x={sx - 3.5}
                  y={sy - 8}
                  width={7}
                  height={16}
                  rx={1.5}
                  fill="#F59E0B"
                  stroke="#78350F"
                  strokeWidth={1}
                  transform={`rotate(${((c.rot * 180) / Math.PI).toFixed(1)} ${sx.toFixed(
                    1
                  )} ${sy.toFixed(1)})`}
                />
              );
            })}

            {/* Floating Deadshot / Collateral / Trap Callouts */}
            {state.popups.map((p) => {
              const t = p.ageMs / 700;
              const yOff = -t * 36;
              const alpha = Math.max(0, 1 - t);
              return (
                <SvgText
                  key={p.id}
                  x={cx + p.x}
                  y={reticleY + p.y + yOff}
                  fill={p.color}
                  stroke="#030305"
                  strokeWidth={3}
                  fontSize={15}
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

PendulumStageSvg.displayName = 'PendulumStageSvg';

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
});
