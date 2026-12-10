// ============================================================
// Tower War - Tactical Conquest — 2.5D Diorama Battlefield SVG
// Renders biome cliffs/diorama props, jet flyby shadows, colored
// tactical lanes, 4 extruded 3D military building types, infantry &
// tracked mini-tanks, parabolic rockets, and voxel clash bursts.
// Uses hardware LinearGradient backdrop + strict hex SVG colors
// (zero stopOpacity=0 or rgba() SVG attributes for Android Skia).
// ============================================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { WORLD_H, WORLD_W } from '../levels';
import { ARMORY_SKINS, BIOME_PALETTES, FACTION_PALETTES } from '../themes';
import type { ArmorySkinSpec, BiomePalette } from '../themes';
import type {
  ActiveLane,
  MapObstacle,
  MarchingUnit,
  RocketProjectile,
  TowerNode,
  TowerWarState,
} from '../types';

export interface ArenaTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function computeArenaTransform(
  width: number,
  height: number,
  insetsTop: number,
  insetsBottom: number
): ArenaTransform {
  const topBand = Math.max(106, insetsTop + 74);
  const bottomBand = Math.max(82, insetsBottom + 68);
  const availW = Math.max(240, width - 14);
  const availH = Math.max(280, height - topBand - bottomBand);
  const scale = Math.min(availW / WORLD_W, availH / WORLD_H);
  const offsetX = (width - WORLD_W * scale) * 0.5;
  const offsetY = topBand + (availH - WORLD_H * scale) * 0.5;
  return { scale, offsetX, offsetY };
}

interface BattlefieldSvgProps {
  state: TowerWarState;
  width: number;
  height: number;
  transform: ArenaTransform;
}

const DioramaHeaderProps: React.FC<{ biome: BiomePalette }> = React.memo(({ biome }) => {
  if (biome.id === 'forest') {
    return (
      <G>
        {/* Sandy Cliff Shelf & Roadside Tires, Barrels & Pine Trees */}
        <Rect x={-40} y={-88} width={WORLD_W + 80} height={92} fill={biome.dioramaGround} />
        <Rect x={-40} y={-2} width={WORLD_W + 80} height={8} fill={biome.dioramaRim} />
        {/* Crates & Tires */}
        <Circle cx={102} cy={-26} r={14} fill="#1E293B" stroke="#0F172A" strokeWidth={2} />
        <Circle cx={102} cy={-26} r={6} fill="#475569" />
        <Rect x={86} y={-20} width={11} height={15} rx={2} fill="#64748B" stroke="#1E293B" strokeWidth={1.2} />
        <Rect x={112} y={-18} width={11} height={14} rx={2} fill="#94A3B8" stroke="#1E293B" strokeWidth={1.2} />
        <Rect x={208} y={-26} width={18} height={18} rx={2} fill="#B45309" stroke="#78350F" strokeWidth={1.3} />
        <Rect x={242} y={-26} width={18} height={18} rx={2} fill="#D97706" stroke="#78350F" strokeWidth={1.3} />
        {/* Top Rim Conical Pines */}
        {[22, 52, 166, 294, 326, 348].map((px, idx) => (
          <G key={idx} transform={`translate(${px}, -18)`}>
            <Polygon points="0,-24 -11,4 11,4" fill="#15803D" />
            <Polygon points="0,-32 -8,-8 8,-8" fill="#22C55E" />
          </G>
        ))}
        {/* Sandbag Pile */}
        <Rect x={294} y={-14} width={28} height={10} rx={4} fill="#D97706" stroke="#92400E" strokeWidth={1} />
        <Rect x={312} y={-22} width={26} height={10} rx={4} fill="#F59E0B" stroke="#92400E" strokeWidth={1} />
      </G>
    );
  }

  if (biome.id === 'desert') {
    return (
      <G>
        {/* Top Railroad & Minecart Quarry Bluff */}
        <Rect x={-40} y={-88} width={WORLD_W + 80} height={88} fill={biome.dioramaGround} />
        <Line x1={-30} y1={-8} x2={WORLD_W + 30} y2={-8} stroke="#475569" strokeWidth={2.5} />
        <Line x1={-30} y1={-16} x2={WORLD_W + 30} y2={-16} stroke="#475569" strokeWidth={2.5} />
        {Array.from({ length: 24 }, (_, idx) => (
          <Rect key={idx} x={idx * 17 - 12} y={-19} width={5} height={15} fill="#78350F" />
        ))}
        {/* Minecart + Blue Gems & TNT Crate */}
        <Rect x={166} y={-36} width={34} height={18} rx={3} fill="#334155" stroke="#0F172A" strokeWidth={1.4} />
        <Polygon points="170,-36 178,-44 188,-38 196,-44 198,-36" fill="#38BDF8" />
        <Circle cx={174} cy={-17} r={4} fill="#0F172A" />
        <Circle cx={192} cy={-17} r={4} fill="#0F172A" />
        <Rect x={76} y={-36} width={16} height={16} rx={2} fill="#DC2626" stroke="#7F1D1D" strokeWidth={1.2} />
      </G>
    );
  }

  if (biome.id === 'snow') {
    return (
      <G>
        {/* Frost Bank + Snowy Pines & Cheerful Snowman */}
        <Rect x={-40} y={-88} width={WORLD_W + 80} height={90} fill={biome.dioramaGround} />
        <Path
          d={`M -30 0 Q 90 12 180 2 Q 270 10 ${WORLD_W + 30} 0 L ${WORLD_W + 30} -10 L -30 -10 Z`}
          fill="#FFFFFF"
        />
        {[24, 62, 146, 214, 330].map((px, idx) => (
          <G key={idx} transform={`translate(${px}, -18)`}>
            <Polygon points="0,-24 -12,4 12,4" fill="#15803D" />
            <Polygon points="0,-32 -8,-10 8,-10" fill="#FFFFFF" />
          </G>
        ))}
        {/* Stylized 3D Snowman */}
        <G transform="translate(278, -16)">
          <Circle cx={0} cy={0} r={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
          <Circle cx={0} cy={-12} r={7.5} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
          <Rect x={-6} y={-22} width={12} height={3} fill="#1E293B" />
          <Rect x={-4} y={-28} width={8} height={7} fill="#0F172A" />
          <Polygon points="0,-12 7,-10 0,-9" fill="#F97316" />
        </G>
      </G>
    );
  }

  // Crystal Cavern Diorama
  return (
    <G>
      <Rect x={-40} y={-88} width={WORLD_W + 80} height={90} fill={biome.dioramaGround} />
      <Line x1={-30} y1={-6} x2={WORLD_W + 30} y2={-6} stroke="#64748B" strokeWidth={2.5} />
      <Line x1={-30} y1={-13} x2={WORLD_W + 30} y2={-13} stroke="#64748B" strokeWidth={2.5} />
      {Array.from({ length: 24 }, (_, idx) => (
        <Rect key={idx} x={idx * 17 - 12} y={-15} width={5} height={12} fill="#78350F" />
      ))}
      {/* Glowing Amethyst Crystals */}
      {[42, 136, 224, 312].map((cx, idx) => (
        <G key={idx} transform={`translate(${cx}, -24)`}>
          <Polygon points="-9,6 -3,-16 4,6" fill="#A855F7" stroke="#581C87" strokeWidth={1} />
          <Polygon points="0,8 8,-20 15,8" fill="#C084FC" stroke="#6B21A8" strokeWidth={1} />
          <Polygon points="6,6 10,-10 13,6" fill="#E9D5FF" opacity={0.7} />
        </G>
      ))}
    </G>
  );
});

DioramaHeaderProps.displayName = 'DioramaHeaderProps';

const ObstacleSprite: React.FC<{ obs: MapObstacle }> = React.memo(({ obs }) => {
  if (!obs.alive) return null;

  if (obs.kind === 'trees') {
    return (
      <G transform={`translate(${obs.x.toFixed(1)}, ${obs.y.toFixed(1)})`}>
        <Ellipse cx={4} cy={8} rx={13} ry={5} fill="#0F172A" opacity={0.2} />
        <Rect x={-3} y={0} width={6} height={8} fill="#78350F" />
        <Polygon points="0,-16 -13,4 13,4" fill="#166534" stroke="#14532D" strokeWidth={0.8} />
        <Polygon points="0,-24 -10,-4 10,-4" fill="#16A34A" />
        <Polygon points="0,-29 -7,-13 7,-13" fill="#22C55E" />
      </G>
    );
  }

  if (obs.kind === 'crates') {
    return (
      <G transform={`translate(${obs.x.toFixed(1)}, ${obs.y.toFixed(1)})`}>
        <Ellipse cx={4} cy={11} rx={14} ry={5} fill="#0F172A" opacity={0.22} />
        {/* 3D Isometric Supply Crate */}
        <Polygon points="-12,-8 0,-14 12,-8 0,-2" fill="#F59E0B" stroke="#78350F" strokeWidth={1} />
        <Polygon points="-12,-8 0,-2 0,11 -12,5" fill="#B45309" stroke="#78350F" strokeWidth={1} />
        <Polygon points="0,-2 12,-8 12,5 0,11" fill="#D97706" stroke="#78350F" strokeWidth={1} />
        <Line x1={-10} y1={-6} x2={-2} y2={8} stroke="#78350F" strokeWidth={1.3} />
        <Line x1={2} y1={8} x2={10} y2={-6} stroke="#78350F" strokeWidth={1.3} />
      </G>
    );
  }

  if (obs.kind === 'ice') {
    return (
      <G transform={`translate(${obs.x.toFixed(1)}, ${obs.y.toFixed(1)})`}>
        <Ellipse cx={3} cy={10} rx={13} ry={5} fill="#0284C7" opacity={0.22} />
        <Polygon points="-11,-7 0,-13 11,-7 0,-1" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={1.1} />
        <Polygon points="-11,-7 0,-1 0,10 -11,4" fill="#7DD3FC" stroke="#0284C7" strokeWidth={1} />
        <Polygon points="0,-1 11,-7 11,4 0,10" fill="#38BDF8" stroke="#0284C7" strokeWidth={1} />
      </G>
    );
  }

  // Gold Bullion Pile (destructible bonus treasure!)
  return (
    <G transform={`translate(${obs.x.toFixed(1)}, ${obs.y.toFixed(1)})`}>
      <Ellipse cx={3} cy={12} rx={18} ry={6} fill="#78350F" opacity={0.28} />
      {[-8, 0, 8].map((bx, idx) => (
        <Rect
          key={idx}
          x={bx - 5}
          y={0}
          width={10}
          height={8}
          rx={1.5}
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth={0.9}
        />
      ))}
      {[-4, 4].map((bx, idx) => (
        <Rect
          key={idx}
          x={bx - 5}
          y={-6}
          width={10}
          height={7}
          rx={1.5}
          fill="#FACC15"
          stroke="#78350F"
          strokeWidth={0.9}
        />
      ))}
      <Rect x={-5} y={-11} width={10} height={6} rx={1.5} fill="#FEF08A" stroke="#78350F" strokeWidth={0.9} />
      <SvgText x={0} y={-15} fontSize={10.5} fontWeight="900" fill="#0F172A" textAnchor="middle">
        {obs.hp}
      </SvgText>
      <SvgText x={-0.6} y={-15.6} fontSize={10.5} fontWeight="900" fill="#FEF08A" textAnchor="middle">
        {obs.hp}
      </SvgText>
    </G>
  );
});

ObstacleSprite.displayName = 'ObstacleSprite';

const TowerSprite: React.FC<{
  tower: TowerNode;
  skin: ArmorySkinSpec;
  isSelected: boolean;
  isDragTarget: boolean;
  isBlocked: boolean;
}> = React.memo(({ tower, skin, isSelected, isDragTarget, isBlocked }) => {
  const pal = FACTION_PALETTES[tower.faction];
  const stories = tower.tier;
  const displayTroops = tower.troops >= tower.maxTroops - 2 && tower.tier === 3
    ? 'Max'
    : String(tower.troops);

  const labelY =
    tower.kind === 'watchtower'
      ? -34
      : tower.kind === 'factory'
        ? -24
        : tower.kind === 'artillery'
          ? -24
          : -14 - stories * 8;

  return (
    <G transform={`translate(${tower.x.toFixed(1)}, ${tower.y.toFixed(1)})`}>
      {/* Watchtower / Artillery Circular Range Aura */}
      {tower.rangeRadius > 0 && (
        <Circle
          cx={0}
          cy={2}
          r={tower.rangeRadius}
          fill={tower.faction === 'neutral' ? '#FFFFFF' : pal.roofTop}
          fillOpacity={tower.faction === 'neutral' ? 0.14 : 0.11}
          stroke="#FFFFFF"
          strokeOpacity={0.58}
          strokeWidth={1.6}
          strokeDasharray={tower.kind === 'artillery' ? '6 5' : undefined}
        />
      )}

      {/* Selection / Drag Lock Halo */}
      {(isSelected || isDragTarget) && (
        <Circle
          cx={0}
          cy={4}
          r={31}
          fill="none"
          stroke={isBlocked ? '#EF4444' : isSelected ? '#FACC15' : '#FFFFFF'}
          strokeWidth={2.8}
          strokeDasharray="6 4"
        />
      )}

      {/* Ground Contact Shadow */}
      <Ellipse cx={5} cy={12} rx={22} ry={9.5} fill="#0F172A" opacity={0.24} />

      {/* 1. WATCHTOWER (4 Legs + Pyramid Roof) */}
      {tower.kind === 'watchtower' && (
        <G>
          <Line x1={-12} y1={10} x2={-8} y2={-16} stroke={pal.bodyWall} strokeWidth={3.2} />
          <Line x1={12} y1={10} x2={8} y2={-16} stroke={pal.bodyShadow} strokeWidth={3.2} />
          <Line x1={-5} y1={12} x2={-4} y2={-14} stroke={skin.stoneTint} strokeWidth={2.8} />
          <Line x1={5} y1={12} x2={4} y2={-14} stroke={pal.bodyShadow} strokeWidth={2.8} />
          <Rect x={-12} y={-2} width={24} height={3} fill={pal.bodyShadow} />
          {/* Guard Platform & Pyramid Roof */}
          <Rect x={-13} y={-19} width={26} height={7} rx={1.5} fill={skin.stoneTint} stroke="#334155" strokeWidth={0.9} />
          <Polygon points="0,-38 -17,-18 17,-18" fill={pal.roofTop} stroke="#1E293B" strokeWidth={1} />
          <Polygon points="0,-38 0,-18 17,-18" fill={pal.roofSide} opacity={0.65} />
        </G>
      )}

      {/* 2. TANK FACTORY (Industrial Garage + Twin Smokestacks) */}
      {tower.kind === 'factory' && (
        <G>
          {/* Twin Industrial Smokestacks */}
          <Rect x={2} y={-34} width={5} height={18} rx={1} fill="#334155" stroke="#0F172A" strokeWidth={0.8} />
          <Rect x={10} y={-30} width={5} height={16} rx={1} fill="#475569" stroke="#0F172A" strokeWidth={0.8} />
          {/* Industrial Bunker Block */}
          <Polygon
            points="-22,6 -22,-11 0,-18 22,-11 22,6 0,13"
            fill={skin.stoneTint}
            stroke="#1E293B"
            strokeWidth={1.1}
          />
          <Polygon points="0,-18 22,-11 22,6 0,13" fill={pal.bodyShadow} opacity={0.48} />
          {/* Armored Garage Door */}
          <Rect x={-10} y={-3} width={15} height={11} rx={1.5} fill="#0F172A" />
          <Line x1={-8} y1={1} x2={3} y2={1} stroke="#475569" strokeWidth={1} />
          <Line x1={-8} y1={4} x2={3} y2={4} stroke="#475569" strokeWidth={1} />
          {/* Colored Angled Factory Roof */}
          <Polygon points="-24,-10 0,-21 24,-10 0,-2" fill={pal.roofTop} stroke="#0F172A" strokeWidth={1.1} />
          <Polygon points="0,-21 24,-10 0,-2" fill={pal.roofSide} opacity={0.55} />
        </G>
      )}

      {/* 3. ROCKET ARTILLERY BATTERY (Twin Quad Rocket Pods) */}
      {tower.kind === 'artillery' && (
        <G>
          <Polygon points="-20,6 -16,-6 16,-6 20,6 0,13" fill={skin.stoneTint} stroke="#1E293B" strokeWidth={1.1} />
          <Polygon points="0,-6 16,-6 20,6 0,13" fill={pal.bodyShadow} opacity={0.5} />
          {/* Left & Right Quad Missile Pods */}
          <G transform="translate(-10, -13) rotate(-18)">
            <Rect x={-7} y={-7} width={14} height={13} rx={2} fill={pal.roofTop} stroke="#0F172A" strokeWidth={1} />
            <Circle cx={-3} cy={-2} r={2} fill="#0F172A" />
            <Circle cx={3} cy={-2} r={2} fill="#0F172A" />
            <Circle cx={-3} cy={3} r={2} fill="#0F172A" />
            <Circle cx={3} cy={3} r={2} fill="#0F172A" />
          </G>
          <G transform="translate(10, -13) rotate(18)">
            <Rect x={-7} y={-7} width={14} height={13} rx={2} fill={pal.roofSide} stroke="#0F172A" strokeWidth={1} />
            <Circle cx={-3} cy={-2} r={2} fill="#0F172A" />
            <Circle cx={3} cy={-2} r={2} fill="#0F172A" />
            <Circle cx={-3} cy={3} r={2} fill="#0F172A" />
            <Circle cx={3} cy={3} r={2} fill="#0F172A" />
          </G>
          <Circle cx={0} cy={-12} r={7.5} fill={pal.roofHighlight} stroke="#0F172A" strokeWidth={1} />
        </G>
      )}

      {/* 4. EXTRUDED BARRACKS TOWER (1–3 Stories Based on Tier) */}
      {tower.kind === 'tower' && (
        <G>
          {Array.from({ length: stories }, (_, sIdx) => {
            const yBase = 6 - sIdx * 9;
            const shrink = sIdx * 1.4;
            const w = 18 - shrink;
            return (
              <G key={sIdx}>
                <Rect
                  x={-w}
                  y={yBase - 9}
                  width={w * 2}
                  height={10}
                  rx={3}
                  fill={skin.stoneTint}
                  stroke="#334155"
                  strokeWidth={0.9}
                />
                <Rect x={2} y={yBase - 8.5} width={w - 2.5} height={9} rx={2} fill={pal.bodyShadow} opacity={0.42} />
                {/* Dark Gun Slit Window */}
                <Rect x={-w + 4} y={yBase - 6} width={w * 2 - 8} height={2.3} rx={1} fill="#1E293B" />
              </G>
            );
          })}
          {/* Base Recessed Arch Doorway */}
          <Rect x={-4.5} y={1} width={9} height={6} rx={1.2} fill="#0F172A" />
          {/* Thick Rounded Colored Roof Slab */}
          <Rect
            x={-(19 - stories)}
            y={-5 - stories * 9}
            width={(19 - stories) * 2}
            height={11}
            rx={4.5}
            fill={pal.roofTop}
            stroke={pal.roofSide}
            strokeWidth={1.1}
          />
          <Rect
            x={-(16 - stories)}
            y={-4 - stories * 9}
            width={(16 - stories) * 2}
            height={3.2}
            rx={1.5}
            fill={pal.roofHighlight}
            opacity={0.6}
          />
        </G>
      )}

      {/* Dome Energy Shield Effect */}
      {tower.shieldMs > 0 && (
        <G>
          <Circle
            cx={0}
            cy={-4}
            r={30}
            fill="#38BDF8"
            fillOpacity={0.22}
            stroke="#E0F2FE"
            strokeWidth={2}
          />
          <Circle cx={0} cy={-4} r={24} fill="none" stroke="#38BDF8" strokeWidth={1.1} strokeDasharray="5 4" />
        </G>
      )}

      {/* Capture Celebration Ring */}
      {tower.captureFlashMs > 0 && (
        <Circle
          cx={0}
          cy={2}
          r={24 + (1 - tower.captureFlashMs / 380) * 18}
          fill="none"
          stroke={pal.roofHighlight}
          strokeWidth={3}
          opacity={Math.min(1, tower.captureFlashMs / 220)}
        />
      )}

      {/* Bold Troop Counter & Tier Pips (● ● ●) */}
      <SvgText
        x={0.8}
        y={labelY + 1}
        fontSize={12.5}
        fontWeight="900"
        fill="#0F172A"
        textAnchor="middle"
      >
        {displayTroops}
      </SvgText>
      <SvgText
        x={0}
        y={labelY}
        fontSize={12.5}
        fontWeight="900"
        fill="#FFFFFF"
        textAnchor="middle"
      >
        {displayTroops}
      </SvgText>

      {/* Tier Upgrade Pips directly below troop counter */}
      <G transform={`translate(0, ${(labelY + 5.5).toFixed(1)})`}>
        {Array.from({ length: tower.tier }, (_, idx) => {
          const px = (idx - (tower.tier - 1) * 0.5) * 6.5;
          return (
            <Circle
              key={idx}
              cx={px}
              cy={0}
              r={2.1}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={0.6}
            />
          );
        })}
      </G>
    </G>
  );
});

TowerSprite.displayName = 'TowerSprite';

const UnitSprite: React.FC<{ unit: MarchingUnit; towersMap: Map<string, TowerNode> }> = React.memo(
  ({ unit, towersMap }) => {
    const pal = FACTION_PALETTES[unit.faction];
    const from = towersMap.get(unit.fromId);
    const to = towersMap.get(unit.toId);
    const rotDeg =
      from && to
        ? (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI
        : 0;

    if (unit.kind === 'tank') {
      return (
        <G transform={`translate(${unit.x.toFixed(1)}, ${unit.y.toFixed(1)}) rotate(${rotDeg.toFixed(0)})`}>
          <Ellipse cx={1} cy={3} rx={11} ry={7.5} fill="#0F172A" opacity={0.28} />
          {/* Dual Armored Treads */}
          <Rect x={-9} y={-7.5} width={18} height={3.5} rx={1} fill="#1E293B" />
          <Rect x={-9} y={4} width={18} height={3.5} rx={1} fill="#1E293B" />
          {/* Tank Hull & Rotating Turret */}
          <Rect x={-8} y={-5.5} width={16} height={11} rx={2.5} fill={pal.unitArmor} stroke="#0F172A" strokeWidth={0.9} />
          <Rect x={-4.5} y={-4} width={9} height={8} rx={2} fill={pal.roofHighlight} stroke={pal.unitDark} strokeWidth={0.7} />
          {/* Steel Forward Cannon Barrel */}
          <Rect x={3} y={-1.3} width={11} height={2.6} rx={0.9} fill="#E2E8F0" stroke="#0F172A" strokeWidth={0.6} />
        </G>
      );
    }

    const bob = Math.sin(unit.walkPhase) * 1.4;
    return (
      <G transform={`translate(${unit.x.toFixed(1)}, ${(unit.y + bob).toFixed(1)}) rotate(${rotDeg.toFixed(0)})`}>
        <Ellipse cx={0} cy={3} rx={5.5} ry={3.8} fill="#0F172A" opacity={0.25} />
        <Circle cx={0} cy={0} r={4.8} fill={pal.unitArmor} stroke="#0F172A" strokeWidth={0.8} />
        <Circle cx={-1} cy={-1} r={2.2} fill={pal.unitCap} />
        <Line x1={2} y1={1.2} x2={7} y2={1.2} stroke="#0F172A" strokeWidth={1.6} strokeLinecap="round" />
      </G>
    );
  }
);

UnitSprite.displayName = 'UnitSprite';

export const BattlefieldSvg: React.FC<BattlefieldSvgProps> = React.memo(
  ({ state, width, height, transform }) => {
    const biome = BIOME_PALETTES[state.biome] || BIOME_PALETTES.forest;
    const skin = ARMORY_SKINS[state.skinId] || ARMORY_SKINS.classic_steel;
    const towerMap = useMemo(
      () => new Map(state.towers.map((t) => [t.id, t])),
      [state.towers]
    );

    const { scale, offsetX, offsetY } = transform;
    const shakeFactor = state.shakeMs > 0 ? Math.min(1, state.shakeMs / 160) : 0;
    const shakeX = shakeFactor > 0 ? Math.sin(state.elapsedMs * 0.35) * 4 * shakeFactor : 0;
    const shakeY = shakeFactor > 0 ? Math.cos(state.elapsedMs * 0.42) * 3.5 * shakeFactor : 0;

    // Sweeping Jet / Plane Shadow diagonal across battlefield
    const planeX = -90 + state.planeShadowProgress * (WORLD_W + 200);
    const planeY = WORLD_H - 90 - state.planeShadowProgress * (WORLD_H + 140);

    // Live Drag Aim Preview Beam
    const dragSrc = state.dragFromTowerId ? towerMap.get(state.dragFromTowerId) : null;
    const dragDst = state.dragTargetTowerId ? towerMap.get(state.dragTargetTowerId) : null;
    const previewEnd = dragDst || state.dragCursor;

    // Color-batched voxel debris buckets
    const particleBuckets = new Map<string, string[]>();
    for (const pt of state.particles) {
      const r = pt.size * Math.max(0.25, 1 - pt.ageMs / 460);
      const x1 = (pt.x - r).toFixed(1);
      const y1 = (pt.y - r).toFixed(1);
      const x2 = (pt.x + r).toFixed(1);
      const y2 = (pt.y + r).toFixed(1);
      let bucket = particleBuckets.get(pt.color);
      if (!bucket) {
        bucket = [];
        particleBuckets.set(pt.color, bucket);
      }
      bucket.push(`M ${x1} ${y1} L ${x2} ${y1} L ${x2} ${y2} L ${x1} ${y2} Z`);
    }

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        {/* Hardware-accelerated Biome Turf / Cliff Gradient Backdrop */}
        <LinearGradient
          colors={[biome.skyTop, biome.fieldTop, biome.fieldBottom]}
          locations={[0, 0.24, 1]}
          style={styles.fillLayer}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />

        <Svg width={width} height={height} style={styles.fillLayer}>
          <G
            transform={`translate(${(offsetX + shakeX).toFixed(1)}, ${(offsetY + shakeY).toFixed(
              1
            )}) scale(${scale.toFixed(4)})`}
          >
            {/* 1. Diorama Upper Rim & Props */}
            <DioramaHeaderProps biome={biome} />

            {/* 2. Arena Terrain Bands & Field Highlights */}
            <Rect x={-40} y={0} width={WORLD_W + 80} height={WORLD_H + 120} fill={biome.fieldMid} />
            <Rect x={-40} y={0} width={WORLD_W + 80} height={150} fill={biome.fieldTop} />
            <Rect x={-40} y={WORLD_H - 130} width={WORLD_W + 80} height={240} fill={biome.fieldBottom} />
            <Ellipse
              cx={WORLD_W * 0.5}
              cy={WORLD_H * 0.5}
              rx={165}
              ry={180}
              fill={biome.fieldAccent}
              opacity={0.28}
            />

            {/* 3. Sweeping Stealth Jet Shadow (Forest / Snow Biomes) */}
            {biome.hasPlaneShadow && (
              <G transform={`translate(${planeX.toFixed(1)}, ${planeY.toFixed(1)}) rotate(-38)`} opacity={0.14}>
                <Polygon
                  points="0,-42 8,-10 56,14 56,24 8,14 6,34 22,46 22,52 0,46 -22,52 -22,46 -6,34 -8,14 -56,24 -56,14 -8,-10"
                  fill="#09090B"
                />
              </G>
            )}

            {/* 4. Colored Troop Conveyor Lanes & Pulsing Directional Chevrons */}
            {state.lanes.map((lane: ActiveLane) => {
              const from = towerMap.get(lane.fromId);
              const to = towerMap.get(lane.toId);
              if (!from || !to) return null;
              const pal = FACTION_PALETTES[lane.faction];
              return (
                <G key={lane.id}>
                  <Line
                    x1={from.x}
                    y1={from.y + 4}
                    x2={to.x}
                    y2={to.y + 4}
                    stroke={pal.laneBorder}
                    strokeWidth={11}
                    strokeOpacity={0.34}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={from.x}
                    y1={from.y + 4}
                    x2={to.x}
                    y2={to.y + 4}
                    stroke={pal.laneFill}
                    strokeWidth={7}
                    strokeOpacity={0.58}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={from.x}
                    y1={from.y + 4}
                    x2={to.x}
                    y2={to.y + 4}
                    stroke="#FFFFFF"
                    strokeWidth={2.4}
                    strokeOpacity={0.62}
                    strokeDasharray="6 14"
                    strokeDashoffset={-lane.pulsePhase * 40}
                    strokeLinecap="round"
                  />
                </G>
              );
            })}

            {/* 5. Live Swipe Connect Preview Line */}
            {dragSrc && previewEnd && (
              <G>
                <Line
                  x1={dragSrc.x}
                  y1={dragSrc.y + 4}
                  x2={previewEnd.x}
                  y2={previewEnd.y + 4}
                  stroke={state.dragBlocked ? '#EF4444' : '#FACC15'}
                  strokeWidth={6}
                  strokeOpacity={0.78}
                  strokeDasharray="8 6"
                  strokeLinecap="round"
                />
                {!dragDst && (
                  <Circle
                    cx={previewEnd.x}
                    cy={previewEnd.y}
                    r={12}
                    fill="none"
                    stroke={state.dragBlocked ? '#EF4444' : '#FFFFFF'}
                    strokeWidth={2}
                  />
                )}
              </G>
            )}

            {/* 6. Map Obstacles (Trees, Crates, Ice Walls, Gold Piles) */}
            {state.obstacles.map((obs) => (
              <ObstacleSprite key={obs.id} obs={obs} />
            ))}

            {/* 7. Marching Soldiers & Armored Mini-Tanks */}
            {state.units.map((unit) => (
              <UnitSprite key={unit.id} unit={unit} towersMap={towerMap} />
            ))}

            {/* 8. Extruded 3D Military Buildings (Depth-Sorted by Y) */}
            {state.towers.map((tower) => (
              <TowerSprite
                key={tower.id}
                tower={tower}
                skin={skin}
                isSelected={state.dragFromTowerId === tower.id}
                isDragTarget={state.dragTargetTowerId === tower.id}
                isBlocked={state.dragTargetTowerId === tower.id && state.dragBlocked}
              />
            ))}

            {/* 9. Watchtower Tracer Rounds */}
            {state.tracers.map((tr) => {
              const alpha = Math.max(0, 1 - tr.ageMs / tr.durationMs);
              const pal = FACTION_PALETTES[tr.faction];
              return (
                <Line
                  key={tr.id}
                  x1={tr.fromX}
                  y1={tr.fromY}
                  x2={tr.toX}
                  y2={tr.toY}
                  stroke={pal.roofHighlight}
                  strokeWidth={2.6}
                  strokeOpacity={alpha}
                  strokeLinecap="round"
                />
              );
            })}

            {/* 10. Parabolic Rockets & Dashed Target Arc */}
            {state.rockets.map((rkt: RocketProjectile) => {
              const t = rkt.progress;
              const rx = rkt.fromX + (rkt.toX - rkt.fromX) * t;
              const arcLift = Math.sin(t * Math.PI) * 56;
              const ry = rkt.fromY + (rkt.toY - rkt.fromY) * t - arcLift;
              const ctrlX = (rkt.fromX + rkt.toX) * 0.5;
              const ctrlY = Math.min(rkt.fromY, rkt.toY) - 68;
              return (
                <G key={rkt.id}>
                  <Path
                    d={`M ${rkt.fromX.toFixed(1)} ${rkt.fromY.toFixed(1)} Q ${ctrlX.toFixed(
                      1
                    )} ${ctrlY.toFixed(1)} ${rkt.toX.toFixed(1)} ${rkt.toY.toFixed(1)}`}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    strokeOpacity={0.75}
                  />
                  {/* Ground Target Crosshair */}
                  <Circle
                    cx={rkt.toX}
                    cy={rkt.toY}
                    r={14}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={1.8}
                    strokeOpacity={0.8}
                  />
                  <Circle cx={rkt.toX} cy={rkt.toY} r={4} fill="#EF4444" />
                  {/* Rocket Body & Exhaust */}
                  <Circle cx={rx} cy={ry} r={5.5} fill="#F97316" />
                  <Circle cx={rx} cy={ry} r={3.2} fill="#FEF08A" />
                </G>
              );
            })}

            {/* 11. Factory Chimney Smoke Puffs */}
            {state.smokePuffs.map((s) => {
              const alpha = Math.max(0, 0.72 * (1 - s.ageMs / 900));
              return (
                <Circle
                  key={s.id}
                  cx={s.x}
                  cy={s.y}
                  r={s.radius}
                  fill="#F8FAFC"
                  opacity={alpha}
                />
              );
            })}

            {/* 12. Color-Batched Voxel Confetti Debris */}
            {Array.from(particleBuckets.entries()).map(([color, paths]) => (
              <Path key={color} d={paths.join(' ')} fill={color} opacity={0.94} />
            ))}

            {/* 13. Swipe-to-Cut Lane Scissor Flash */}
            {state.cutSlashes.map((c) => {
              const alpha = Math.max(0, 1 - c.ageMs / 240);
              return (
                <Line
                  key={c.id}
                  x1={c.x1}
                  y1={c.y1}
                  x2={c.x2}
                  y2={c.y2}
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeOpacity={alpha}
                  strokeLinecap="round"
                />
              );
            })}

            {/* 14. Floating Tactical Callouts */}
            {state.callouts.map((c) => {
              const alpha = Math.max(0, 1 - c.ageMs / 820);
              return (
                <G key={c.id} opacity={alpha}>
                  <SvgText
                    x={c.x + 1}
                    y={c.y + 1.2}
                    fontSize={12}
                    fontWeight="900"
                    fill="#0F172A"
                    textAnchor="middle"
                  >
                    {c.text}
                  </SvgText>
                  <SvgText
                    x={c.x}
                    y={c.y}
                    fontSize={12}
                    fontWeight="900"
                    fill={c.color}
                    textAnchor="middle"
                  >
                    {c.text}
                  </SvgText>
                </G>
              );
            })}
          </G>
        </Svg>
      </View>
    );
  }
);

BattlefieldSvg.displayName = 'BattlefieldSvg';

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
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
