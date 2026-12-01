// ============================================================
// Hunter Assassin — 60fps 2.5D Warehouse & Stealth SVG Renderer
// Features: React.memo StaticWarehouseLayer (hex/cobble/plank floors,
// 2.5D extruded crates & hazard stripes), wall-occluded raycast vision
// cones, golden Tap-to-Kill guide arrows, lock-on chevrons, Riot Shields,
// crimson laser tripwires & cyan Diamond bursts.
// ============================================================

import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Pattern,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { COMPOUND_THEMES, getSkinById, GUARD_ARCHETYPES } from '../themes';
import { isTileWalkable } from '../levels';
import type {
  CompoundTheme,
  GuardEntity,
  HunterGameState,
  TileKind,
  Vec2,
  WarehouseGrid,
} from '../types';

interface StaticLayerProps {
  grid: WarehouseGrid;
  theme: CompoundTheme;
}

const StaticWarehouseLayer: React.FC<StaticLayerProps> = React.memo(
  ({ grid, theme }) => {
    const { cols, rows, tileSize, tiles } = grid;
    const worldW = cols * tileSize;
    const worldH = rows * tileSize;

    const planks: React.ReactElement[] = [];
    const shadows: React.ReactElement[] = [];
    const obstacles: React.ReactElement[] = [];

    const extrude = 9;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const kind: TileKind = tiles[r][c];
        const x = c * tileSize;
        const y = r * tileSize;

        if (kind === 'plank') {
          planks.push(
            <G key={`pl_${r}_${c}`}>
              <Rect
                x={x}
                y={y}
                width={tileSize}
                height={tileSize}
                fill={theme.plankColor}
              />
              <Line
                x1={x}
                y1={y + tileSize * 0.33}
                x2={x + tileSize}
                y2={y + tileSize * 0.33}
                stroke={theme.plankLine}
                strokeWidth={1.1}
                opacity={0.7}
              />
              <Line
                x1={x}
                y1={y + tileSize * 0.67}
                x2={x + tileSize}
                y2={y + tileSize * 0.67}
                stroke={theme.plankLine}
                strokeWidth={1.1}
                opacity={0.7}
              />
              <Line
                x1={x + tileSize * ((r % 2 === 0 ? 0.55 : 0.25))}
                y1={y}
                x2={x + tileSize * ((r % 2 === 0 ? 0.55 : 0.25))}
                y2={y + tileSize}
                stroke={theme.plankLine}
                strokeWidth={1}
                opacity={0.55}
              />
            </G>
          );
          continue;
        }

        if (isTileWalkable(kind)) continue;

        // 2.5D Directional drop shadow on adjacent south/east floor
        shadows.push(
          <Rect
            key={`sh_${r}_${c}`}
            x={x + 6}
            y={y + 8}
            width={tileSize}
            height={tileSize + 4}
            rx={3}
            fill={theme.ambientShadow}
          />
        );

        if (kind === 'wall') {
          obstacles.push(
            <G key={`wl_${r}_${c}`}>
              {/* Extruded dark lower bevel */}
              <Rect
                x={x}
                y={y}
                width={tileSize}
                height={tileSize}
                fill={theme.wallBorder}
              />
              <Rect
                x={x + 2}
                y={y + 2}
                width={tileSize - 4}
                height={tileSize - extrude}
                fill={theme.wallSide}
              />
              {/* Brick / steel top cap */}
              <Rect
                x={x + 6}
                y={y + 4}
                width={tileSize - 12}
                height={tileSize - extrude - 6}
                rx={2}
                fill={theme.wallTop}
                stroke="#18181B"
                strokeWidth={1}
              />
              <Rect
                x={x + 10}
                y={y + 8}
                width={tileSize - 20}
                height={tileSize - extrude - 14}
                fill={theme.wallInset}
                opacity={0.75}
              />
              {/* Corner rivets */}
              <Circle cx={x + 4} cy={y + 4} r={1.6} fill="#64748B" />
              <Circle cx={x + tileSize - 4} cy={y + 4} r={1.6} fill="#64748B" />
            </G>
          );
        } else {
          const isGreen = kind === 'crate_green';
          const isHazard = kind === 'crate_hazard';
          const topCol = isGreen ? theme.crateGreenTop : theme.crateOrangeTop;
          const sideCol = isGreen ? theme.crateGreenSide : theme.crateOrangeSide;

          obstacles.push(
            <G key={`cr_${r}_${c}`}>
              {/* Container body */}
              <Rect
                x={x + 1}
                y={y + 1}
                width={tileSize - 2}
                height={tileSize - 2}
                rx={4}
                fill={sideCol}
                stroke="#18181B"
                strokeWidth={1.6}
              />
              {/* Raised 2.5D top lid */}
              <Rect
                x={x + 3}
                y={y + 2}
                width={tileSize - 6}
                height={tileSize - extrude - 2}
                rx={3}
                fill={topCol}
                stroke="#18181B"
                strokeWidth={1}
              />
              {/* Shipping container corrugated ribs */}
              <Line
                x1={x + tileSize * 0.28}
                y1={y + 6}
                x2={x + tileSize * 0.28}
                y2={y + tileSize - extrude - 5}
                stroke={sideCol}
                strokeWidth={2.5}
              />
              <Line
                x1={x + tileSize * 0.5}
                y1={y + 6}
                x2={x + tileSize * 0.5}
                y2={y + tileSize - extrude - 5}
                stroke={sideCol}
                strokeWidth={2.5}
              />
              <Line
                x1={x + tileSize * 0.72}
                y1={y + 6}
                x2={x + tileSize * 0.72}
                y2={y + tileSize - extrude - 5}
                stroke={sideCol}
                strokeWidth={2.5}
              />
              {/* Specular top rim highlight */}
              <Line
                x1={x + 6}
                y1={y + 4}
                x2={x + tileSize - 6}
                y2={y + 4}
                stroke="#FFFFFF"
                strokeWidth={1.4}
                opacity={0.22}
              />
              {/* Signature yellow-black hazard warning stripe band */}
              {isHazard && (
                <G>
                  <Rect
                    x={x + 4}
                    y={y + tileSize - extrude - 8}
                    width={tileSize - 8}
                    height={7}
                    fill="#FACC15"
                    stroke="#18181B"
                    strokeWidth={0.9}
                  />
                  <Polygon
                    points={`${x + 8},${y + tileSize - extrude - 8} ${x + 15},${y + tileSize - extrude - 8} ${x + 11},${y + tileSize - extrude - 1} ${x + 4},${y + tileSize - extrude - 1}`}
                    fill="#18181B"
                  />
                  <Polygon
                    points={`${x + 22},${y + tileSize - extrude - 8} ${x + 29},${y + tileSize - extrude - 8} ${x + 25},${y + tileSize - extrude - 1} ${x + 18},${y + tileSize - extrude - 1}`}
                    fill="#18181B"
                  />
                  <Polygon
                    points={`${x + 36},${y + tileSize - extrude - 8} ${x + 43},${y + tileSize - extrude - 8} ${x + 39},${y + tileSize - extrude - 1} ${x + 32},${y + tileSize - extrude - 1}`}
                    fill="#18181B"
                  />
                </G>
              )}
            </G>
          );
        }
      }
    }

    return (
      <G>
        {/* Textured Compound Floor */}
        <Rect x={0} y={0} width={worldW} height={worldH} fill="url(#floorPattern)" />
        {/* Wood Plank Corridor Strips (Vault Wing) */}
        {planks}
        {/* Scuff marks & warehouse atmosphere patches */}
        <Circle cx={worldW * 0.34} cy={worldH * 0.28} r={42} fill={theme.ambientShadow} opacity={0.07} />
        <Circle cx={worldW * 0.68} cy={worldH * 0.58} r={54} fill={theme.ambientShadow} opacity={0.06} />
        {/* 2.5D Obstacle Shadows */}
        <G opacity={0.34}>{shadows}</G>
        {/* 2.5D Walls & Shipping Containers */}
        {obstacles}
      </G>
    );
  }
);

StaticWarehouseLayer.displayName = 'StaticWarehouseLayer';

const DiamondGemSvg: React.FC<{
  x: number;
  y: number;
  size: number;
  opacity?: number;
}> = ({ x, y, size, opacity = 1 }) => {
  const half = size * 0.5;
  const q = size * 0.26;
  return (
    <G opacity={opacity} transform={`translate(${x}, ${y})`}>
      <Polygon
        points={`0,${-half} ${half},${-q} ${half},${q} 0,${half} ${-half},${q} ${-half},${-q}`}
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth={1.3}
      />
      <Polygon
        points={`0,${-half * 0.62} ${half * 0.62},0 0,${half * 0.62} ${-half * 0.62},0`}
        fill="#A5F3FC"
      />
      <Circle cx={-size * 0.12} cy={-size * 0.14} r={size * 0.12} fill="#FFFFFF" opacity={0.85} />
    </G>
  );
};

const GuardRigSvg: React.FC<{ guard: GuardEntity }> = ({ guard }) => {
  const arch = GUARD_ARCHETYPES[guard.archetype];
  const deg = (guard.angle * 180) / Math.PI;

  if (!guard.alive) {
    return (
      <G opacity={Math.max(0, 1 - guard.deathTimer * 0.72)} transform={`translate(${guard.x}, ${guard.y})`}>
        <Circle cx={0} cy={0} r={14} fill="#0F172A" opacity={0.28} />
        <Line x1={-7} y1={-7} x2={7} y2={7} stroke="#EF4444" strokeWidth={2.8} strokeLinecap="round" />
        <Line x1={7} y1={-7} x2={-7} y2={7} stroke="#EF4444" strokeWidth={2.8} strokeLinecap="round" />
      </G>
    );
  }

  return (
    <G transform={`translate(${guard.x}, ${guard.y})`}>
      {/* Ground drop shadow */}
      <Circle cx={2} cy={4} r={16} fill="#000000" opacity={0.28} />
      <G transform={`rotate(${deg})`}>
        {/* Shoulders & Jacket */}
        <Rect
          x={-11}
          y={-15}
          width={20}
          height={30}
          rx={9}
          fill={arch.jacketColor}
          stroke="#18181B"
          strokeWidth={1.8}
        />
        {/* Sleeves reaching forward */}
        <Rect
          x={-2}
          y={-16}
          width={15}
          height={8}
          rx={4}
          fill={arch.sleeveColor}
          stroke="#18181B"
          strokeWidth={1.5}
        />
        <Rect
          x={-2}
          y={8}
          width={15}
          height={8}
          rx={4}
          fill={arch.sleeveColor}
          stroke="#18181B"
          strokeWidth={1.5}
        />
        {/* Top-down rifle / heavy weapon barrel */}
        <Rect
          x={6}
          y={-3}
          width={20}
          height={6}
          rx={2}
          fill={arch.weaponColor}
          stroke="#18181B"
          strokeWidth={1.4}
        />
        <Rect x={22} y={-1.6} width={7} height={3.2} fill="#18181B" />

        {/* Ballistic Riot Shield (frontal immunity visual cue!) */}
        {arch.hasShield && (
          <G>
            <Path
              d="M 14 -18 Q 22 0 14 18 L 19 19 Q 27 0 19 -19 Z"
              fill="#E2E8F0"
              stroke="#1E293B"
              strokeWidth={2}
            />
            <Rect
              x={15}
              y={-6}
              width={4}
              height={12}
              rx={1}
              fill="#38BDF8"
              opacity={0.75}
            />
          </G>
        )}

        {/* Top-down Knit Cap / Helmet Head */}
        <Circle
          cx={-1}
          cy={0}
          r={9.5}
          fill={arch.capColor}
          stroke="#18181B"
          strokeWidth={1.8}
        />
        {/* Sunglasses / Visor facing forward */}
        <Rect x={5} y={-5.5} width={4.5} height={4.2} rx={1} fill="#020617" />
        <Rect x={5} y={1.3} width={4.5} height={4.2} rx={1} fill="#020617" />
        {/* Cap Highlight */}
        <Circle cx={-3} cy={-2} r={3.5} fill="#FFFFFF" opacity={0.14} />
      </G>

      {/* Alert Exclamation Indicator */}
      {guard.alertState === 'alert' && (
        <G transform="translate(0, -26)">
          <Circle cx={0} cy={0} r={9} fill="#EF4444" stroke="#FFFFFF" strokeWidth={1.5} />
          <SvgText
            x={0}
            y={4.5}
            fontSize="13"
            fontWeight="900"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            !
          </SvgText>
        </G>
      )}
    </G>
  );
};

interface WarehouseSceneSvgProps {
  state: HunterGameState;
  width: number;
  height: number;
}

export const WarehouseSceneSvg: React.FC<WarehouseSceneSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = COMPOUND_THEMES[state.themeId];
    const skin = getSkinById(state.skinId);
    const { player, guards, lasers, gemVaults, bullets, gemParticles, slashes, callouts } = state;

    const playerDeg = (player.angle * 180) / Math.PI;
    const knifeSwing = player.slashAnim > 0 ? Math.sin(player.slashAnim * 24) * 48 : 0;
    const pulseWave = Math.sin(state.stageTime * 9) * 3.5;

    // Build Golden Curved Path Arrow from player to destination
    const guidePoints: Vec2[] =
      player.path.length > 0 ? [{ x: player.x, y: player.y }, ...player.path] : [];
    let pathD = '';
    let arrowHeadTransform = '';
    if (guidePoints.length >= 2) {
      pathD = `M ${guidePoints[0].x} ${guidePoints[0].y}`;
      for (let i = 1; i < guidePoints.length; i++) {
        if (i < guidePoints.length - 1) {
          const xc = (guidePoints[i].x + guidePoints[i + 1].x) * 0.5;
          const yc = (guidePoints[i].y + guidePoints[i + 1].y) * 0.5;
          pathD += ` Q ${guidePoints[i].x} ${guidePoints[i].y} ${xc} ${yc}`;
        } else {
          pathD += ` L ${guidePoints[i].x} ${guidePoints[i].y}`;
        }
      }
      const pLast = guidePoints[guidePoints.length - 1];
      const pPrev = guidePoints[guidePoints.length - 2];
      const ang = (Math.atan2(pLast.y - pPrev.y, pLast.x - pPrev.x) * 180) / Math.PI;
      arrowHeadTransform = `translate(${pLast.x}, ${pLast.y}) rotate(${ang})`;
    }

    const lockedTarget = player.targetGuardId
      ? guards.find((g) => g.id === player.targetGuardId && g.alive)
      : null;

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* Procedural Tile Floor Pattern per Compound Biome */}
          <Pattern
            id="floorPattern"
            width={24}
            height={24}
            patternUnits="userSpaceOnUse"
          >
            <Rect width={24} height={24} fill={theme.floorPrimary} />
            {theme.id === 'industrial_alpha' ? (
              <G>
                <Polygon
                  points="12,1 22,6 22,18 12,23 2,18 2,6"
                  fill={theme.floorSecondary}
                  stroke={theme.floorGrout}
                  strokeWidth={1}
                />
              </G>
            ) : theme.id === 'cobble_courtyard' ? (
              <G>
                <Rect x={1} y={1} width={10} height={10} rx={1.5} fill={theme.floorSecondary} stroke={theme.floorGrout} strokeWidth={0.8} />
                <Rect x={13} y={1} width={10} height={10} rx={1.5} fill={theme.floorPrimary} stroke={theme.floorGrout} strokeWidth={0.8} />
                <Rect x={1} y={13} width={10} height={10} rx={1.5} fill={theme.floorPrimary} stroke={theme.floorGrout} strokeWidth={0.8} />
                <Rect x={13} y={13} width={10} height={10} rx={1.5} fill={theme.floorSecondary} stroke={theme.floorGrout} strokeWidth={0.8} />
              </G>
            ) : (
              <G>
                <Rect x={0} y={0} width={12} height={12} fill={theme.floorSecondary} />
                <Rect x={12} y={12} width={12} height={12} fill={theme.floorSecondary} />
              </G>
            )}
          </Pattern>

          {/* Flashlight Cone Gradients (Android Safe: explicit stopOpacity, zero rgba(...,0)) */}
          <LinearGradient id="conePatrol" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#FEF9C3" stopOpacity={0.58} />
            <Stop offset="65%" stopColor="#FDE68A" stopOpacity={0.28} />
            <Stop offset="100%" stopColor="#FEF08A" stopOpacity={0.04} />
          </LinearGradient>
          <LinearGradient id="coneAlert" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#FCA5A5" stopOpacity={0.62} />
            <Stop offset="70%" stopColor="#EF4444" stopOpacity={0.34} />
            <Stop offset="100%" stopColor="#DC2626" stopOpacity={0.05} />
          </LinearGradient>

          <RadialGradient id="diamondGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#A5F3FC" stopOpacity={0.75} />
            <Stop offset="60%" stopColor="#38BDF8" stopOpacity={0.28} />
            <Stop offset="100%" stopColor="#0284C7" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Backdrop behind warehouse border */}
        <Rect x={0} y={0} width={width} height={height} fill="#0F172A" />

        {/* World Camera Transform */}
        <G transform={`translate(${-state.cameraX}, ${-state.cameraY})`}>
          {/* Cached 2.5D Warehouse Floor, Drop Shadows & Extruded Containers */}
          <StaticWarehouseLayer grid={state.grid} theme={theme} />

          {/* Glowing Diamond Pedestal Vaults */}
          {gemVaults.map((v) =>
            v.collected ? (
              <Circle
                key={v.id}
                cx={v.x}
                cy={v.y}
                r={17}
                fill="#1E293B"
                stroke="#475569"
                strokeWidth={2}
                opacity={0.45}
              />
            ) : (
              <G key={v.id}>
                <Circle cx={v.x} cy={v.y} r={26} fill="url(#diamondGlow)" />
                <Circle
                  cx={v.x}
                  cy={v.y}
                  r={18}
                  fill="#0F172A"
                  stroke="#94A3B8"
                  strokeWidth={2.5}
                />
                <Circle
                  cx={v.x}
                  cy={v.y}
                  r={14}
                  fill="#1E293B"
                  stroke="#38BDF8"
                  strokeWidth={1.2}
                />
                <DiamondGemSvg
                  x={v.x}
                  y={v.y}
                  size={18 + Math.sin(state.stageTime * 6) * 1.4}
                />
              </G>
            )
          )}

          {/* Wall-Occluded Raycast Guard Vision Cones */}
          {guards.map((g) => {
            if (!g.alive || g.visionPolygon.length < 3) return null;
            const ptsStr = g.visionPolygon
              .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
              .join(' ');
            return (
              <Polygon
                key={`cone_${g.id}`}
                points={ptsStr}
                fill={g.alertState === 'alert' ? 'url(#coneAlert)' : 'url(#conePatrol)'}
              />
            );
          })}

          {/* Laser Tripwire Corridors & Emitters */}
          {lasers.map((l) => (
            <G key={l.id}>
              {l.state === 'active' && (
                <G>
                  <Line
                    x1={l.origin.x}
                    y1={l.origin.y}
                    x2={l.end.x}
                    y2={l.end.y}
                    stroke="#EF4444"
                    strokeWidth={11}
                    opacity={0.35}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={l.origin.x}
                    y1={l.origin.y}
                    x2={l.end.x}
                    y2={l.end.y}
                    stroke="#F87171"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={l.origin.x}
                    y1={l.origin.y}
                    x2={l.end.x}
                    y2={l.end.y}
                    stroke="#FEE2E2"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </G>
              )}
              {l.state === 'warning' && (
                <Line
                  x1={l.origin.x}
                  y1={l.origin.y}
                  x2={l.end.x}
                  y2={l.end.y}
                  stroke="#FCA5A5"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  opacity={0.75}
                />
              )}
              {/* Left Turret Node */}
              <Rect
                x={l.origin.x - 9}
                y={l.origin.y - 9}
                width={18}
                height={18}
                rx={4}
                fill="#334155"
                stroke="#0F172A"
                strokeWidth={1.8}
              />
              <Rect
                x={l.origin.x - 4}
                y={l.origin.y - 4}
                width={8}
                height={8}
                rx={2}
                fill={l.state === 'off' ? '#64748B' : '#EF4444'}
              />
              {/* Right Receiver Node */}
              <Rect
                x={l.end.x - 7}
                y={l.end.y - 7}
                width={14}
                height={14}
                rx={3}
                fill="#334155"
                stroke="#0F172A"
                strokeWidth={1.6}
              />
            </G>
          ))}

          {/* Golden Curved Tap-to-Kill Path Guide Arrow */}
          {pathD !== '' && (
            <G>
              <Path
                d={pathD}
                fill="none"
                stroke="#78350F"
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.75}
              />
              <Path
                d={pathD}
                fill="none"
                stroke="#FACC15"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <G transform={arrowHeadTransform}>
                <Polygon
                  points="9,0 -7,-8 -4,0 -7,8"
                  fill="#F97316"
                  stroke="#78350F"
                  strokeWidth={1.6}
                />
              </G>
            </G>
          )}

          {/* 4 Orange Lock-On Triangles around Tapped Enemy (Screenshot 1 signature!) */}
          {lockedTarget && (
            <G transform={`translate(${lockedTarget.x}, ${lockedTarget.y})`}>
              {[45, 135, 225, 315].map((aDeg) => {
                const rad = (aDeg * Math.PI) / 180;
                const d = 28 + pulseWave;
                const tx = Math.cos(rad) * d;
                const ty = Math.sin(rad) * d;
                return (
                  <G
                    key={aDeg}
                    transform={`translate(${tx}, ${ty}) rotate(${aDeg + 180})`}
                  >
                    <Polygon
                      points="9,0 -6,-7 -6,7"
                      fill="#F97316"
                      stroke="#7C2D12"
                      strokeWidth={1.6}
                    />
                    <Polygon points="5,0 -3,-3.5 -3,3.5" fill="#FACC15" />
                  </G>
                );
              })}
            </G>
          )}

          {/* Guards */}
          {guards.map((g) => (
            <GuardRigSvg key={g.id} guard={g} />
          ))}

          {/* Expanding Orange Loot Collection Ring (Screenshot 3 signature!) */}
          {state.lootRingTimer > 0 && state.lootRingPos && (
            <Circle
              cx={state.lootRingPos.x}
              cy={state.lootRingPos.y}
              r={26 + (1 - state.lootRingTimer / 0.65) * 38}
              fill="none"
              stroke="#FB7185"
              strokeWidth={4}
              opacity={Math.min(1, state.lootRingTimer * 2)}
            />
          )}

          {/* Top-Down 2.5D Player Assassin */}
          <G
            transform={`translate(${player.x}, ${player.y})`}
            opacity={player.invulnTimer > 0 && Math.floor(state.stageTime * 18) % 2 === 0 ? 0.55 : 1}
          >
            {/* Subtle Stealth Aura & Shadow */}
            <Circle cx={0} cy={0} r={22} fill="#FFFFFF" opacity={0.13} />
            <Circle cx={2} cy={4} r={15} fill="#000000" opacity={0.3} />

            <G transform={`rotate(${playerDeg})`}>
              {/* Arms & Fingerless Gloves gripping Combat Knife */}
              <G transform={`rotate(${knifeSwing})`}>
                <Rect
                  x={1}
                  y={6}
                  width={14}
                  height={7}
                  rx={3.5}
                  fill={skin.hasMask ? skin.suitColor : '#D6A77A'}
                  stroke="#18181B"
                  strokeWidth={1.4}
                />
                {/* Combat Knife Blade */}
                <Polygon
                  points="13,7 28,9 13,12"
                  fill="#E2E8F0"
                  stroke="#18181B"
                  strokeWidth={1.4}
                />
                <Rect x={11} y={7} width={4} height={5} rx={1} fill="#334155" />
              </G>

              {/* Left Fist forward */}
              <Rect
                x={0}
                y={-13}
                width={13}
                height={7}
                rx={3.5}
                fill={skin.hasMask ? skin.suitColor : '#D6A77A'}
                stroke="#18181B"
                strokeWidth={1.4}
              />

              {/* Assassin Hoodie / Tactical Jacket */}
              <Rect
                x={-11}
                y={-13}
                width={20}
                height={26}
                rx={9}
                fill={skin.hoodColor}
                stroke="#18181B"
                strokeWidth={1.8}
              />

              {/* Hooded Head / Hair / White Smiling Mask */}
              <Circle
                cx={-1}
                cy={0}
                r={9.5}
                fill={skin.hasMask ? '#F8FAFC' : skin.hairColor}
                stroke="#18181B"
                strokeWidth={1.8}
              />
              {skin.hasMask ? (
                <G>
                  <Circle cx={4} cy={-3.2} r={1.4} fill="#18181B" />
                  <Circle cx={4} cy={3.2} r={1.4} fill="#18181B" />
                  <Path
                    d="M 1 -3 Q 7 0 1 3"
                    fill="none"
                    stroke="#18181B"
                    strokeWidth={1.2}
                    strokeLinecap="round"
                  />
                </G>
              ) : (
                <Circle cx={-7} cy={0} r={4.2} fill={skin.hoodColor} stroke="#18181B" strokeWidth={1.2} />
              )}
            </G>
          </G>

          {/* Knife Slash Crescent & Shield Clangs */}
          {slashes.map((sl) => (
            <G
              key={sl.id}
              transform={`translate(${sl.x}, ${sl.y}) rotate(${(sl.angle * 180) / Math.PI})`}
              opacity={Math.min(1, sl.life * 3.2)}
            >
              <Path
                d="M -6 -22 Q 22 0 -6 22"
                fill="none"
                stroke={sl.color}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            </G>
          ))}

          {/* Gunfire Bullet Tracers */}
          {bullets.map((b) => (
            <Line
              key={b.id}
              x1={b.prevX}
              y1={b.prevY}
              x2={b.x}
              y2={b.y}
              stroke="#FDE047"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          ))}

          {/* Cyan Diamond Loot Explosions */}
          {gemParticles.map((p) => (
            <DiamondGemSvg
              key={p.id}
              x={p.x}
              y={p.y}
              size={p.size}
              opacity={Math.min(1, p.life / p.maxLife + 0.2)}
            />
          ))}

          {/* Floating +99 & Alert Callouts */}
          {callouts.map((c) => (
            <G key={c.id} opacity={Math.min(1, c.life * 1.4)}>
              <SvgText
                x={c.x}
                y={c.y}
                fontSize="16"
                fontWeight="900"
                fill="#000000"
                stroke="#000000"
                strokeWidth={3}
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
              <SvgText
                x={c.x}
                y={c.y}
                fontSize="16"
                fontWeight="900"
                fill={c.color}
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
            </G>
          ))}
        </G>
      </Svg>
    );
  }
);

WarehouseSceneSvg.displayName = 'WarehouseSceneSvg';
