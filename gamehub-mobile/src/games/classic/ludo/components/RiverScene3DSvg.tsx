// ============================================================
// Shark Dodge 3D — 60fps 3D Low-Poly Jungle River SVG Renderer
// Recreates the exact turquoise caustic river, faceted emerald
// bush banks, cream-orange speedboat with twin foam wake, and
// swimming great-white/tiger sharks + floating +1 popups.
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { getBoatSkinById, RIVER_THEMES } from '../themes';
import type {
  BoatSkin,
  RiverGameState,
  RiverTheme,
  SharkEntity,
} from '../types';

const BUSH_TILE_H = 180;

const RiverbankTileSet: React.FC<{
  side: 'left' | 'right';
  bankWidth: number;
  screenWidth: number;
  theme: RiverTheme;
}> = React.memo(({ side, bankWidth, screenWidth, theme }) => {
  const isLeft = side === 'left';
  const baseX = isLeft ? 0 : screenWidth - bankWidth;
  const dir = isLeft ? 1 : -1;
  const edge = (frac: number) =>
    isLeft ? bankWidth * frac : screenWidth - bankWidth * frac;

  return (
    <G>
      {/* Solid Foliage Canopy Backing */}
      <Rect
        x={baseX}
        y={0}
        width={bankWidth}
        height={BUSH_TILE_H + 2}
        fill={theme.foliageDark}
      />
      {/* Water-Edge Faceted Shadow Strip */}
      <Polygon
        points={`${edge(0.95)},0 ${edge(1.16)},35 ${edge(1.04)},90 ${edge(1.18)},135 ${edge(0.95)},${BUSH_TILE_H}`}
        fill={theme.bankShadow}
        opacity={0.42}
      />
      {/* Low-Poly 3D Faceted Bush Clusters */}
      <Polygon
        points={`${baseX},0 ${edge(1.06)},12 ${edge(0.96)},48 ${edge(0.45)},54 ${baseX},42`}
        fill={theme.foliageMid}
      />
      <Polygon
        points={`${edge(0.18)},18 ${edge(0.88)},16 ${edge(0.75)},56 ${edge(0.28)},60`}
        fill={theme.foliageLight}
      />
      <Polygon
        points={`${baseX},48 ${edge(1.14)},66 ${edge(1.02)},112 ${edge(0.5)},116 ${baseX},104`}
        fill={theme.foliageDark}
      />
      <Polygon
        points={`${edge(0.12)},58 ${edge(1.02)},68 ${edge(0.84)},108 ${edge(0.25)},102`}
        fill={theme.foliageMid}
      />
      <Polygon
        points={`${baseX},104 ${edge(0.96)},116 ${edge(1.1)},152 ${edge(0.7)},180 ${baseX},180`}
        fill={theme.foliageMid}
      />
      <Polygon
        points={`${edge(0.32)},120 ${edge(0.98)},128 ${edge(0.88)},166 ${edge(0.35)},164`}
        fill={theme.foliageLight}
      />
      {/* Subtle Inner Low-Poly Leaf Facets */}
      <Polygon
        points={`${edge(0.05)},12 ${edge(0.48)},28 ${edge(0.12)},64`}
        fill={theme.foliageLight}
        opacity={0.75}
      />
      <Polygon
        points={`${edge(0.08)},82 ${edge(0.55)},94 ${edge(0.18) + dir * 2},138`}
        fill={theme.foliageLight}
        opacity={0.62}
      />
    </G>
  );
});

RiverbankTileSet.displayName = 'RiverbankTileSet';

const CausticTile: React.FC<{
  width: number;
  height: number;
  theme: RiverTheme;
}> = React.memo(({ width, height, theme }) => (
  <G>
    <Path
      d={`M ${width * 0.14} 0 Q ${width * 0.45} ${height * 0.18} ${width * 0.25} ${height * 0.36} T ${width * 0.72} ${height * 0.72} T ${width * 0.38} ${height}`}
      fill="none"
      stroke={theme.causticColor}
      strokeWidth={3.8}
      opacity={0.18}
    />
    <Path
      d={`M ${width * 0.78} 0 Q ${width * 0.32} ${height * 0.22} ${width * 0.65} ${height * 0.48} T ${width * 0.28} ${height * 0.85} T ${width * 0.62} ${height}`}
      fill="none"
      stroke={theme.causticColor}
      strokeWidth={2.8}
      opacity={0.15}
    />
    <Path
      d={`M ${width * 0.2} ${height * 0.14} Q ${width * 0.55} ${height * 0.28} ${width * 0.84} ${height * 0.2}`}
      fill="none"
      stroke={theme.causticColor}
      strokeWidth={2.4}
      opacity={0.16}
    />
    <Path
      d={`M ${width * 0.16} ${height * 0.58} Q ${width * 0.52} ${height * 0.44} ${width * 0.82} ${height * 0.64}`}
      fill="none"
      stroke={theme.causticColor}
      strokeWidth={2.4}
      opacity={0.14}
    />
    {/* Sunlit Caustic Water Glints */}
    <Circle cx={width * 0.32} cy={height * 0.16} r={2.2} fill={theme.sparkleColor} opacity={0.4} />
    <Circle cx={width * 0.64} cy={height * 0.31} r={2.8} fill={theme.sparkleColor} opacity={0.35} />
    <Circle cx={width * 0.44} cy={height * 0.53} r={2.0} fill={theme.sparkleColor} opacity={0.42} />
    <Circle cx={width * 0.71} cy={height * 0.76} r={2.6} fill={theme.sparkleColor} opacity={0.32} />
    <Circle cx={width * 0.29} cy={height * 0.88} r={2.2} fill={theme.sparkleColor} opacity={0.38} />
  </G>
));

CausticTile.displayName = 'CausticTile';

const SharkRig3DSvg: React.FC<{ shark: SharkEntity }> = ({ shark }) => {
  const isTiger = shark.kind === 'tiger';
  const bodyColor = isTiger ? '#9A5B25' : '#57625D';
  const ridgeColor = isTiger ? '#D97706' : '#73807A';
  const finColor = isTiger ? '#78350F' : '#3F4A45';
  const bellyRim = '#CBD5E1';
  const tailSwingDeg = Math.sin(shark.phase * 2.1) * 15;
  const swimTiltDeg = Math.cos(shark.phase) * shark.swayAmp * 0.35;

  return (
    <G
      transform={`translate(${shark.x}, ${shark.y}) rotate(${swimTiltDeg}) scale(${shark.scale})`}
    >
      {/* Underwater Shadow Silhouette */}
      <Ellipse cx={3} cy={4} rx={12} ry={28} fill="#022C22" opacity={0.28} />

      {/* Articulated Tail Fluke wagging side-to-side */}
      <G transform={`translate(0, -18) rotate(${tailSwingDeg})`}>
        <Polygon points="-3,0 3,0 1,-20 -1,-20" fill={bodyColor} />
        <Polygon points="0,-16 -12,-28 -3,-22 0,-21 3,-22 12,-28" fill={finColor} />
      </G>

      {/* Wide Swept Pectoral Fins */}
      <Polygon points="-6,0 -27,-12 -22,-3 -7,7" fill={finColor} />
      <Polygon points="6,0 27,-12 22,-3 7,7" fill={finColor} />

      {/* Streamlined 3D Shark Torso (swimming snout-down +y) */}
      <Polygon
        points="0,30 8,22 11,8 8,-10 3,-22 -3,-22 -8,-10 -11,8 -8,22"
        fill={bodyColor}
      />

      {/* Pale Snout Edge Highlight (matches screenshot shark noses!) */}
      <Polygon points="0,31 7,23 0,26 -7,23" fill={bellyRim} opacity={0.85} />

      {/* Low-Poly Top Ridge Facet */}
      <Polygon points="0,24 5,8 3,-15 -3,-15 -5,8" fill={ridgeColor} opacity={0.65} />

      {/* Tiger Stripes */}
      {isTiger && (
        <G stroke="#451A03" strokeWidth={2} opacity={0.75}>
          <Path d="M -7 8 L -2 5 M 7 8 L 2 5" />
          <Path d="M -8 -1 L -2 -4 M 8 -1 L 2 -4" />
          <Path d="M -6 -10 L -1 -12 M 6 -10 L 1 -12" />
        </G>
      )}

      {/* Dorsal Fin Center Blade */}
      <Polygon points="0,4 -2.8,-9 0,-13 2.8,-9" fill="#1F2937" />

      {/* Eyes near Snout */}
      <Circle cx={-5.8} cy={20.5} r={1.5} fill="#09090B" />
      <Circle cx={5.8} cy={20.5} r={1.5} fill="#09090B" />
    </G>
  );
};

const BoatRig3DSvg: React.FC<{
  x: number;
  y: number;
  tiltRad: number;
  bobOffset: number;
  hasShield: boolean;
  shieldFlash: boolean;
  skin: BoatSkin;
}> = ({ x, y, tiltRad, bobOffset, hasShield, shieldFlash, skin }) => {
  const deg = (tiltRad * 180) / Math.PI;
  return (
    <G transform={`translate(${x}, ${y + bobOffset}) rotate(${deg})`}>
      {/* Water Hull Drop Shadow */}
      <Polygon
        points="0,-29 14,-11 16,22 -16,22 -14,-11"
        fill="#022C22"
        opacity={0.3}
        transform="translate(3, 5)"
      />

      {/* Outer 3D Cream-White / Hull Shell */}
      <Polygon
        points="0,-31 14,-12 15,22 -15,22 -14,-12"
        fill={skin.hullColor}
        stroke="#0F172A"
        strokeWidth={1.3}
      />

      {/* Bright Bow Cap & Side Trim Gunwales (Matches Video Orange Bow!) */}
      <Polygon points="0,-31 9,-17 -9,-17" fill={skin.bowColor} />
      <Polygon points="-14,-12 -9,-12 -10,21 -15,22" fill={skin.bowColor} />
      <Polygon points="14,-12 9,-12 10,21 15,22" fill={skin.bowColor} />

      {/* Recessed Cockpit Well */}
      <Polygon
        points="0,-19 9,-10 10,19 -10,19 -9,-10"
        fill={skin.deckShadow}
      />
      <Rect x={-7} y={-8} width={14} height={24} rx={3} fill="#44403C" />

      {/* Captain Steering Console & Orange Bow Stripe */}
      <Polygon points="0,-29 2.8,-17 -2.8,-17" fill={skin.stripeColor} />
      <Rect x={-6.5} y={-7} width={13} height={5} rx={2} fill={skin.hullColor} />

      {/* Seated Boat Pilot in Orange Life Vest */}
      <Rect
        x={-6}
        y={-1}
        width={12}
        height={11}
        rx={4}
        fill={skin.vestColor}
        stroke="#18181B"
        strokeWidth={1.2}
      />
      <Circle cx={0} cy={3} r={4.6} fill="#78350F" stroke="#18181B" strokeWidth={1.2} />
      <Circle cx={-1.2} cy={1.8} r={1.6} fill="#FDE68A" opacity={0.3} />

      {/* Stern Outboard Motor */}
      <Rect
        x={-4.5}
        y={19}
        width={9}
        height={8}
        rx={2.5}
        fill="#18181B"
        stroke={skin.stripeColor}
        strokeWidth={1.2}
      />

      {/* Wave Shield Bubble (Obsidian Jet Perk) */}
      {(hasShield || shieldFlash) && (
        <Ellipse
          cx={0}
          cy={-2}
          rx={22}
          ry={35}
          fill="none"
          stroke="#22D3EE"
          strokeWidth={shieldFlash ? 4 : 2.2}
          opacity={shieldFlash ? 0.9 : 0.72}
        />
      )}
    </G>
  );
};

interface RiverScene3DSvgProps {
  state: RiverGameState;
  width: number;
  height: number;
}

export const RiverScene3DSvg: React.FC<RiverScene3DSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = RIVER_THEMES[state.themeId];
    const skin = getBoatSkinById(state.skinId);
    const { boat, sharks, wakes, popups, coins, splashes, bankWidth } = state;

    const causticOffset = (state.scrollDist * 0.68) % height;
    const bushOffset = state.scrollDist % BUSH_TILE_H;
    const bushRepeatCount = Math.ceil(height / BUSH_TILE_H) + 2;

    const shakeX =
      state.shakeTimer > 0 ? Math.sin(state.stageTime * 68) * state.shakeTimer * 16 : 0;
    const shakeY =
      state.shakeTimer > 0 ? Math.cos(state.stageTime * 54) * state.shakeTimer * 12 : 0;

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="riverBgGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.waterTop} stopOpacity={1} />
            <Stop offset="55%" stopColor={theme.waterMid} stopOpacity={1} />
            <Stop offset="100%" stopColor={theme.waterBot} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        <G transform={`translate(${shakeX}, ${shakeY})`}>
          {/* Deep Turquoise River Base */}
          <Rect x={0} y={0} width={width} height={height} fill="url(#riverBgGrad)" />

          {/* Continuously Scrolling Sunlit Water Caustics */}
          <G transform={`translate(0, ${causticOffset - height})`}>
            <CausticTile width={width} height={height} theme={theme} />
          </G>
          <G transform={`translate(0, ${causticOffset})`}>
            <CausticTile width={width} height={height} theme={theme} />
          </G>

          {/* Twin Curved Foamy Boat Wake Trails */}
          {wakes.map((w) => {
            const alpha = Math.max(0, (w.life / w.maxLife) * 0.72);
            const deg = (w.angle * 180) / Math.PI;
            return (
              <Ellipse
                key={w.id}
                cx={w.x}
                cy={w.y}
                rx={w.width}
                ry={w.length * 0.55}
                fill="#FFFFFF"
                opacity={alpha}
                transform={`rotate(${deg} ${w.x} ${w.y})`}
              />
            );
          })}

          {/* Bonus Golden Lifebuoy River Coins */}
          {coins.map((c) => {
            const bobScale = 0.88 + Math.sin(c.phase) * 0.14;
            return (
              <G key={c.id} transform={`translate(${c.x}, ${c.y}) scale(${bobScale})`}>
                <Circle cx={0} cy={0} r={13} fill="#FACC15" stroke="#B45309" strokeWidth={2} />
                <Circle cx={0} cy={0} r={7.5} fill="#FEF08A" />
                <SvgText
                  x={0}
                  y={4}
                  fontSize="11"
                  fontWeight="900"
                  fill="#92400E"
                  textAnchor="middle"
                >
                  $
                </SvgText>
              </G>
            );
          })}

          {/* Swimming 3D Sharks */}
          {sharks.map((shark) => (
            <SharkRig3DSvg key={shark.id} shark={shark} />
          ))}

          {/* Player Low-Poly 3D Speedboat */}
          <BoatRig3DSvg
            x={boat.x}
            y={boat.y}
            tiltRad={boat.tiltRad}
            bobOffset={Math.sin(boat.bobPhase) * 2.2}
            hasShield={boat.hasShield}
            shieldFlash={boat.shieldBrokenTimer > 0}
            skin={skin}
          />

          {/* Splash Impact Foam Bursts */}
          {splashes.map((s) => (
            <Circle
              key={s.id}
              cx={s.x}
              cy={s.y}
              r={s.size}
              fill={s.color}
              opacity={Math.min(1, s.life * 2.2)}
            />
          ))}

          {/* Scrolling Left & Right Emerald 3D Jungle Riverbanks */}
          {Array.from({ length: bushRepeatCount }, (_, i) => {
            const tileY = (i - 1) * BUSH_TILE_H + bushOffset;
            return (
              <G key={`bk_${i}`} transform={`translate(0, ${tileY})`}>
                <RiverbankTileSet
                  side="left"
                  bankWidth={bankWidth}
                  screenWidth={width}
                  theme={theme}
                />
                <RiverbankTileSet
                  side="right"
                  bankWidth={bankWidth}
                  screenWidth={width}
                  theme={theme}
                />
              </G>
            );
          })}

          {/* Floating +1 Dodged Popups (Upper Center Water!) */}
          {popups.map((p) => (
            <G key={p.id} opacity={Math.min(1, (p.life / p.maxLife) * 1.45)}>
              <SvgText
                x={p.x}
                y={p.y}
                fontSize="26"
                fontWeight="900"
                fill="#022C22"
                stroke="#022C22"
                strokeWidth={3.2}
                opacity={0.45}
                textAnchor="middle"
              >
                {p.text}
              </SvgText>
              <SvgText
                x={p.x}
                y={p.y}
                fontSize="26"
                fontWeight="900"
                fill={p.color}
                textAnchor="middle"
              >
                {p.text}
              </SvgText>
            </G>
          ))}
        </G>
      </Svg>
    );
  }
);

RiverScene3DSvg.displayName = 'RiverScene3DSvg';
