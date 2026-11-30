// ============================================================
// Fun Race 3D — True 3D Perspective Chase Renderer (60fps SVG)
// Projects low-poly turquoise ocean, elevated yellow-white striped
// parkour decks, all 5 screenshot obstacles (skull spinners, climb
// crushers, trapeze cannons, pink sweepers, bumper turntables &
// lifebuoy rings) + articulated bubblehead runners back-to-front.
// ============================================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Path,
  Polygon,
  Circle,
  Ellipse,
  Line,
  G,
} from 'react-native-svg';
import { sampleCourseAt } from '../levels';
import { CHARACTER_SKINS, OCEAN_THEMES } from '../themes';
import type { FunRaceState, ParkourObstacle, RunnerState } from '../types';

interface TrackScene3DSvgProps {
  state: FunRaceState;
  width: number;
  height: number;
}

interface ProjectedPt {
  sx: number;
  sy: number;
  zCam: number;
  scale: number;
}

interface DrawItem {
  depth: number;
  node: React.ReactNode;
}

export const TrackScene3DSvg: React.FC<TrackScene3DSvgProps> = React.memo(
  ({ state, width, height }) => {
    const theme = OCEAN_THEMES[state.themeId] || OCEAN_THEMES.tropical_cyan;
    const cx = width * 0.5;
    const cy = height * 0.42;
    const fov = Math.min(width, height) * 0.94;

    const cosYaw = Math.cos(state.camYaw);
    const sinYaw = Math.sin(state.camYaw);
    const cosPitch = Math.cos(state.camPitch);
    const sinPitch = Math.sin(state.camPitch);

    const project = (wx: number, wy: number, wz: number): ProjectedPt | null => {
      const dx = wx - state.camX;
      const dy = wy - state.camY;
      const dz = wz - state.camZ;

      const x1 = dx * cosYaw - dz * sinYaw;
      const z1 = dx * sinYaw + dz * cosYaw;
      const y2 = dy * cosPitch + z1 * sinPitch;
      const z2 = z1 * cosPitch - dy * sinPitch;

      if (z2 < 22) return null;
      const scale = fov / z2;
      return {
        sx: cx + x1 * scale,
        sy: cy - y2 * scale,
        zCam: z2,
        scale,
      };
    };

    const horizonScreenY = Math.max(
      height * 0.14,
      Math.min(height * 0.46, cy - (sinPitch / Math.max(0.25, cosPitch)) * fov * 0.55)
    );

    // Precompute faceted low-poly ocean triangles below horizon once per size
    const oceanFacets = useMemo(() => {
      const rows = 5;
      const cols = 6;
      const deepPts: string[] = [];
      const midPts: string[] = [];
      const lightPts: string[] = [];

      const topY = height * 0.16;
      const totalH = height - topY + 60;
      const cellW = (width + 80) / cols;

      for (let r = 0; r < rows; r++) {
        const y0 = topY + (r / rows) * totalH;
        const y1 = topY + ((r + 1) / rows) * totalH;
        for (let c = 0; c < cols; c++) {
          const x0 = -40 + c * cellW + (r % 2) * 18;
          const x1 = x0 + cellW;
          const xm = (x0 + x1) * 0.5 + ((r + c) % 2 === 0 ? 12 : -12);
          const ym = (y0 + y1) * 0.5;

          const triA = `M ${x0.toFixed(0)} ${y0.toFixed(0)} L ${x1.toFixed(0)} ${y0.toFixed(
            0
          )} L ${xm.toFixed(0)} ${ym.toFixed(0)} Z`;
          const triB = `M ${x0.toFixed(0)} ${y0.toFixed(0)} L ${xm.toFixed(0)} ${ym.toFixed(
            0
          )} L ${x0.toFixed(0)} ${y1.toFixed(0)} Z`;

          if ((r + c) % 3 === 0) {
            lightPts.push(triA);
            midPts.push(triB);
          } else if ((r + c) % 3 === 1) {
            midPts.push(triA);
            deepPts.push(triB);
          } else {
            deepPts.push(triA);
            lightPts.push(triB);
          }
        }
      }
      return {
        deepPath: deepPts.join(' '),
        midPath: midPts.join(' '),
        lightPath: lightPts.join(' '),
      };
    }, [width, height]);

    const tSec = state.elapsedMs / 1000;
    const items: DrawItem[] = [];

    // 1. PROJECT VISIBLE 3D TRACK DECK SLICES
    const samples = state.samples;
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];

      const midX = (a.x + b.x) * 0.5;
      const midY = (a.y + b.y) * 0.5;
      const midZ = (a.z + b.z) * 0.5;
      const pMid = project(midX, midY, midZ);
      if (!pMid || pMid.zCam > 1050) continue;

      if (a.mode === 'trapeze') {
        // Overhead trapeze rail beam + green monkey-bar trapeze
        const barPhase = Math.sin(tSec * 2.1 + a.s * 0.01) * 14;
        const pTopA = project(a.x - a.rx * 44, a.y + 82, a.z - a.rz * 44);
        const pTopB = project(a.x + a.rx * 44, a.y + 82, a.z + a.rz * 44);
        const pSwA = project(a.x - a.rx * 24 + a.tx * barPhase, a.y + 38, a.z - a.rz * 24 + a.tz * barPhase);
        const pSwB = project(a.x + a.rx * 24 + a.tx * barPhase, a.y + 38, a.z + a.rz * 24 + a.tz * barPhase);

        if (pTopA && pTopB && i % 4 === 1) {
          items.push({
            depth: pMid.zCam,
            node: (
              <G key={`trap-${i}`}>
                <Line
                  x1={pTopA.sx}
                  y1={pTopA.sy}
                  x2={pTopB.sx}
                  y2={pTopB.sy}
                  stroke="#0F172A"
                  strokeWidth={Math.max(3, 7 * pMid.scale)}
                  strokeLinecap="round"
                />
                {pSwA && pSwB && (
                  <>
                    <Line
                      x1={pTopA.sx * 0.8 + pTopB.sx * 0.2}
                      y1={pTopA.sy * 0.8 + pTopB.sy * 0.2}
                      x2={pSwA.sx}
                      y2={pSwA.sy}
                      stroke="#22C55E"
                      strokeWidth={Math.max(3, 8 * pMid.scale)}
                    />
                    <Line
                      x1={pTopA.sx * 0.2 + pTopB.sx * 0.8}
                      y1={pTopA.sy * 0.2 + pTopB.sy * 0.8}
                      x2={pSwB.sx}
                      y2={pSwB.sy}
                      stroke="#22C55E"
                      strokeWidth={Math.max(3, 8 * pMid.scale)}
                    />
                    <Line
                      x1={pSwA.sx}
                      y1={pSwA.sy}
                      x2={pSwB.sx}
                      y2={pSwB.sy}
                      stroke="#64748B"
                      strokeWidth={Math.max(2, 4 * pMid.scale)}
                      strokeLinecap="round"
                    />
                  </>
                )}
              </G>
            ),
          });
        }
        continue;
      }

      const pAL = project(a.x - a.rx * a.halfWidth, a.y, a.z - a.rz * a.halfWidth);
      const pAR = project(a.x + a.rx * a.halfWidth, a.y, a.z + a.rz * a.halfWidth);
      const pBL = project(b.x - b.rx * b.halfWidth, b.y, b.z - b.rz * b.halfWidth);
      const pBR = project(b.x + b.rx * b.halfWidth, b.y, b.z + b.rz * b.halfWidth);
      if (!pAL || !pAR || !pBL || !pBR) continue;

      const isFinishStrip = a.mode === 'finish' && b.s >= state.totalLength - 38 && a.s <= state.totalLength - 14;
      const topFill = isFinishStrip
        ? '#09090B'
        : a.stripeIndex === 0
        ? theme.deckStripeA
        : theme.deckStripeB;

      // Extruded side depth skirt (3D concrete deck side wall dropping down)
      const dropDepth = a.mode === 'climb' ? 0 : 28;
      const pALBot = dropDepth > 0 ? project(a.x - a.rx * a.halfWidth, a.y - dropDepth, a.z - a.rz * a.halfWidth) : null;
      const pBLBot = dropDepth > 0 ? project(b.x - b.rx * b.halfWidth, b.y - dropDepth, b.z - b.rz * b.halfWidth) : null;
      const pARBot = dropDepth > 0 ? project(a.x + a.rx * a.halfWidth, a.y - dropDepth, a.z + a.rz * a.halfWidth) : null;
      const pBRBot = dropDepth > 0 ? project(b.x + b.rx * b.halfWidth, b.y - dropDepth, b.z + b.rz * b.halfWidth) : null;

      items.push({
        depth: pMid.zCam + 8,
        node: (
          <G key={`seg-${i}`}>
            {pALBot && pBLBot && (
              <Polygon
                points={`${pAL.sx.toFixed(1)},${pAL.sy.toFixed(1)} ${pBL.sx.toFixed(1)},${pBL.sy.toFixed(
                  1
                )} ${pBLBot.sx.toFixed(1)},${pBLBot.sy.toFixed(1)} ${pALBot.sx.toFixed(
                  1
                )},${pALBot.sy.toFixed(1)}`}
                fill="#94A3B8"
              />
            )}
            {pARBot && pBRBot && (
              <Polygon
                points={`${pAR.sx.toFixed(1)},${pAR.sy.toFixed(1)} ${pBR.sx.toFixed(1)},${pBR.sy.toFixed(
                  1
                )} ${pBRBot.sx.toFixed(1)},${pBRBot.sy.toFixed(1)} ${pARBot.sx.toFixed(
                  1
                )},${pARBot.sy.toFixed(1)}`}
                fill={theme.deckSide}
              />
            )}

            {/* Main Deck Quad */}
            <Polygon
              points={`${pAL.sx.toFixed(1)},${pAL.sy.toFixed(1)} ${pAR.sx.toFixed(1)},${pAR.sy.toFixed(
                1
              )} ${pBR.sx.toFixed(1)},${pBR.sy.toFixed(1)} ${pBL.sx.toFixed(1)},${pBL.sy.toFixed(1)}`}
              fill={a.mode === 'climb' ? '#E2E8F0' : a.mode === 'turntable' ? '#0284C7' : topFill}
              stroke="rgba(15, 23, 42, 0.08)"
              strokeWidth={0.5}
            />

            {/* Checkered Finish Line Accent */}
            {isFinishStrip && (
              <Line
                x1={(pAL.sx + pAR.sx) * 0.5}
                y1={pAL.sy}
                x2={(pAL.sx + pAR.sx) * 0.5}
                y2={pBL.sy}
                stroke="#FFFFFF"
                strokeWidth={Math.max(4, 14 * pMid.scale)}
                strokeDasharray="6,6"
              />
            )}

            {/* Vertical Climbing Tower Orange Girders & Golden Rungs (Screenshot 2) */}
            {a.mode === 'climb' && (
              <>
                <Line
                  x1={pAL.sx}
                  y1={pAL.sy}
                  x2={pBL.sx}
                  y2={pBL.sy}
                  stroke={theme.pillarOrange}
                  strokeWidth={Math.max(4, 12 * pMid.scale)}
                />
                <Line
                  x1={pAR.sx}
                  y1={pAR.sy}
                  x2={pBR.sx}
                  y2={pBR.sy}
                  stroke={theme.pillarOrange}
                  strokeWidth={Math.max(4, 12 * pMid.scale)}
                />
                <Line
                  x1={pAL.sx + (pAR.sx - pAL.sx) * 0.14}
                  y1={pAL.sy}
                  x2={pAR.sx - (pAR.sx - pAL.sx) * 0.14}
                  y2={pAR.sy}
                  stroke="#F59E0B"
                  strokeWidth={Math.max(2, 5 * pMid.scale)}
                />
              </>
            )}
          </G>
        ),
      });
    }

    // 2. PROJECT 3D OBSTACLES
    const renderObstacle = (obs: ParkourObstacle) => {
      const samp = sampleCourseAt(samples, obs.sCenter);
      const pBase = project(samp.x, samp.y, samp.z);
      if (!pBase || pBase.zCam > 900) return;

      if (obs.kind === 'skull_spinner') {
        const hubX = samp.x + samp.rx * (obs.sideSign <= 0 ? -48 : 48);
        const hubY = samp.y + 18;
        const hubZ = samp.z + samp.rz * (obs.sideSign <= 0 ? -48 : 48);
        const pHub = project(hubX, hubY, hubZ);
        if (!pHub) return;

        const spin = tSec * obs.speed + obs.phase;
        const arms = [0, 1, 2].map((idx) => {
          const a = spin + (idx * Math.PI * 2) / 3;
          const tipX = hubX + (samp.rx * Math.cos(a) + samp.tx * Math.sin(a)) * 84;
          const tipZ = hubZ + (samp.rz * Math.cos(a) + samp.tz * Math.sin(a)) * 84;
          const pTip = project(tipX, hubY + 2, tipZ);
          return { pTip, idx };
        });

        items.push({
          depth: pHub.zCam - 6,
          node: (
            <G key={obs.id}>
              {/* Support post into ocean */}
              <Line
                x1={pHub.sx}
                y1={pHub.sy}
                x2={pHub.sx}
                y2={pHub.sy + 85 * pHub.scale}
                stroke="#1E293B"
                strokeWidth={Math.max(3, 8 * pHub.scale)}
              />
              {/* 3 Red Cylindrical Propeller Blades */}
              {arms.map(({ pTip, idx }) =>
                pTip ? (
                  <Line
                    key={`arm-${idx}`}
                    x1={pHub.sx}
                    y1={pHub.sy}
                    x2={pTip.sx}
                    y2={pTip.sy}
                    stroke="#DC2626"
                    strokeWidth={Math.max(5, 16 * pHub.scale)}
                    strokeLinecap="round"
                  />
                ) : null
              )}
              {/* Cyan Skull Hub */}
              <Circle
                cx={pHub.sx}
                cy={pHub.sy}
                r={Math.max(8, 22 * pHub.scale)}
                fill="#0EA5E9"
                stroke="#F59E0B"
                strokeWidth={Math.max(1.5, 4 * pHub.scale)}
              />
              <Circle
                cx={pHub.sx}
                cy={pHub.sy - 2 * pHub.scale}
                r={Math.max(3, 8 * pHub.scale)}
                fill="#FFFFFF"
              />
              <Circle
                cx={pHub.sx - 2.5 * pHub.scale}
                cy={pHub.sy - 2.5 * pHub.scale}
                r={Math.max(1, 2 * pHub.scale)}
                fill="#0EA5E9"
              />
              <Circle
                cx={pHub.sx + 2.5 * pHub.scale}
                cy={pHub.sy - 2.5 * pHub.scale}
                r={Math.max(1, 2 * pHub.scale)}
                fill="#0EA5E9"
              />
            </G>
          ),
        });
      } else if (obs.kind === 'climb_crusher') {
        const cubeX = Math.sin(tSec * obs.speed + obs.phase) * 44;
        const pCube = project(
          samp.x + samp.rx * cubeX,
          samp.y,
          samp.z + samp.rz * cubeX - 16
        );
        const pRailL = project(samp.x - samp.rx * 56, samp.y, samp.z - samp.rz * 56 - 16);
        const pRailR = project(samp.x + samp.rx * 56, samp.y, samp.z + samp.rz * 56 - 16);
        if (!pCube) return;
        const bw = 38 * pCube.scale;
        const bh = 28 * pCube.scale;

        items.push({
          depth: pCube.zCam - 8,
          node: (
            <G key={obs.id}>
              {pRailL && pRailR && (
                <Line
                  x1={pRailL.sx}
                  y1={pRailL.sy}
                  x2={pRailR.sx}
                  y2={pRailR.sy}
                  stroke="#0F172A"
                  strokeWidth={Math.max(2, 6 * pCube.scale)}
                />
              )}
              <Rect
                x={pCube.sx - bw * 0.5}
                y={pCube.sy - bh * 0.5}
                width={bw}
                height={bh}
                rx={4}
                fill="#16A34A"
                stroke="#14532D"
                strokeWidth={1.6}
              />
              <Rect
                x={pCube.sx - bw * 0.42}
                y={pCube.sy - bh * 0.42}
                width={bw * 0.84}
                height={bh * 0.3}
                rx={2}
                fill="#4ADE80"
                opacity={0.6}
              />
            </G>
          ),
        });
      } else if (obs.kind === 'trapeze_cannon') {
        const cycle = (((tSec * obs.speed * 0.44 + obs.phase) % 1) + 1) % 1;
        const ballX = -62 + cycle * 124;
        const pCanL = project(samp.x - samp.rx * 66, samp.y + 22, samp.z - samp.rz * 66);
        const pBall = project(samp.x + samp.rx * ballX, samp.y + 16, samp.z + samp.rz * ballX);
        items.push({
          depth: pBase.zCam - 8,
          node: (
            <G key={obs.id}>
              {pCanL && (
                <G>
                  <Ellipse
                    cx={pCanL.sx}
                    cy={pCanL.sy}
                    rx={Math.max(7, 18 * pCanL.scale)}
                    ry={Math.max(5, 13 * pCanL.scale)}
                    fill="#DC2626"
                    stroke="#7F1D1D"
                    strokeWidth={1.5}
                  />
                  <Circle
                    cx={pCanL.sx + 8 * pCanL.scale}
                    cy={pCanL.sy}
                    r={Math.max(5, 12 * pCanL.scale)}
                    fill="#FACC15"
                    stroke="#B45309"
                    strokeWidth={1.5}
                  />
                </G>
              )}
              {pBall && (
                <Circle
                  cx={pBall.sx}
                  cy={pBall.sy}
                  r={Math.max(4, 13 * pBall.scale)}
                  fill="#09090B"
                  stroke="#3F3F46"
                  strokeWidth={1.2}
                />
              )}
            </G>
          ),
        });
      } else if (obs.kind === 'pink_sweeper') {
        const arcAngle = tSec * obs.speed + obs.phase;
        const swingFactor = Math.sin(arcAngle);
        const postX = samp.x + samp.rx * obs.sideSign * 56;
        const postZ = samp.z + samp.rz * obs.sideSign * 56;
        const pPost = project(postX, samp.y + 18, postZ);
        const sweepLat = obs.sideSign * (56 - (swingFactor > 0 ? swingFactor * 64 : 18));
        const pTip = project(
          samp.x + samp.rx * sweepLat,
          samp.y + 16,
          samp.z + samp.rz * sweepLat
        );
        if (!pPost || !pTip) return;

        items.push({
          depth: pBase.zCam - 6,
          node: (
            <G key={obs.id}>
              <Line
                x1={pPost.sx}
                y1={pPost.sy}
                x2={pPost.sx}
                y2={pPost.sy + 75 * pPost.scale}
                stroke="#F59E0B"
                strokeWidth={Math.max(4, 14 * pPost.scale)}
                strokeLinecap="round"
              />
              <Line
                x1={pPost.sx}
                y1={pPost.sy}
                x2={pTip.sx}
                y2={pTip.sy}
                stroke="#DB2777"
                strokeWidth={Math.max(6, 22 * pPost.scale)}
                strokeLinecap="round"
              />
              <Line
                x1={pPost.sx}
                y1={pPost.sy}
                x2={pTip.sx}
                y2={pTip.sy}
                stroke="#F472B6"
                strokeWidth={Math.max(3, 10 * pPost.scale)}
                strokeDasharray="6,6"
              />
            </G>
          ),
        });
      } else if (obs.kind === 'bumper_turntable') {
        const spin = tSec * obs.speed + obs.phase;
        const pillars = [0, 1, 2, 3, 4, 5].map((p) => {
          const a = spin + (p * Math.PI) / 3;
          const ringR = p % 2 === 0 ? 34 : 18;
          const px = samp.x + samp.rx * Math.cos(a) * ringR + samp.tx * Math.sin(a) * ringR;
          const pz = samp.z + samp.rz * Math.cos(a) * ringR + samp.tz * Math.sin(a) * ringR;
          const pBot = project(px, samp.y + 2, pz);
          const pTop = project(px, samp.y + 34, pz);
          return { pBot, pTop, p };
        });

        items.push({
          depth: pBase.zCam - 4,
          node: (
            <G key={obs.id}>
              {pillars.map(({ pBot, pTop, p }) =>
                pBot && pTop ? (
                  <G key={`bp-${p}`}>
                    <Circle
                      cx={pBot.sx}
                      cy={pBot.sy}
                      r={Math.max(4, 11 * pBot.scale)}
                      fill="#F59E0B"
                    />
                    <Line
                      x1={pBot.sx}
                      y1={pBot.sy}
                      x2={pTop.sx}
                      y2={pTop.sy}
                      stroke="#EF4444"
                      strokeWidth={Math.max(5, 13 * pBot.scale)}
                      strokeLinecap="round"
                    />
                  </G>
                ) : null
              )}
            </G>
          ),
        });
      } else if (obs.kind === 'lifebuoy_ring') {
        const swingX = Math.sin(tSec * obs.speed + obs.phase) * 42;
        const pRing = project(
          samp.x + samp.rx * swingX,
          samp.y + 32,
          samp.z + samp.rz * swingX
        );
        const pAnchor = project(samp.x, samp.y + 92, samp.z);
        if (!pRing) return;
        const rr = Math.max(12, 32 * pRing.scale);
        items.push({
          depth: pRing.zCam - 8,
          node: (
            <G key={obs.id}>
              {pAnchor && (
                <Line
                  x1={pAnchor.sx}
                  y1={pAnchor.sy}
                  x2={pRing.sx}
                  y2={pRing.sy - rr}
                  stroke="#0F172A"
                  strokeWidth={Math.max(2, 4 * pRing.scale)}
                />
              )}
              <Circle
                cx={pRing.sx}
                cy={pRing.sy}
                r={rr}
                fill="none"
                stroke="#F97316"
                strokeWidth={Math.max(5, 12 * pRing.scale)}
              />
              <Circle
                cx={pRing.sx}
                cy={pRing.sy}
                r={rr}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={Math.max(5, 12 * pRing.scale)}
                strokeDasharray={`${Math.max(6, 14 * pRing.scale)},${Math.max(
                  6,
                  14 * pRing.scale
                )}`}
              />
            </G>
          ),
        });
      } else if (obs.kind === 'boost_pad') {
        items.push({
          depth: pBase.zCam - 2,
          node: (
            <G key={obs.id}>
              <Rect
                x={pBase.sx - 24 * pBase.scale}
                y={pBase.sy - 8 * pBase.scale}
                width={48 * pBase.scale}
                height={14 * pBase.scale}
                rx={3}
                fill="#16A34A"
                stroke="#FFFFFF"
                strokeWidth={1.2}
              />
              <Polygon
                points={`${(pBase.sx - 12 * pBase.scale).toFixed(1)},${(
                  pBase.sy +
                  2 * pBase.scale
                ).toFixed(1)} ${pBase.sx.toFixed(1)},${(pBase.sy - 5 * pBase.scale).toFixed(
                  1
                )} ${(pBase.sx + 12 * pBase.scale).toFixed(1)},${(
                  pBase.sy +
                  2 * pBase.scale
                ).toFixed(1)}`}
                fill="#F97316"
              />
            </G>
          ),
        });
      }
    };

    for (let i = 0; i < state.obstacles.length; i++) {
      renderObstacle(state.obstacles[i]);
    }

    // 3. PROJECT 3D ARTICULATED RUNNERS
    const renderRunner = (r: RunnerState) => {
      const samp = sampleCourseAt(samples, r.s);
      const wx = samp.x + samp.rx * r.laneOffset + r.knockDispX;
      const wy = samp.y + r.knockDispY;
      const wz = samp.z + samp.rz * r.laneOffset + r.knockDispZ;

      const pFoot = project(wx, wy, wz);
      const pTorso = project(wx, wy + 18, wz);
      const pHead = project(wx, wy + 34, wz);
      if (!pFoot || !pHead || pHead.zCam > 980) return;

      const skin = CHARACTER_SKINS[r.skinId] || CHARACTER_SKINS.classic_red;
      const headR = Math.max(5, 11.5 * pHead.scale);
      const limbSwing = r.speed > 10 ? Math.sin(r.runCycle) * 8 * pHead.scale : 0;
      const shadowAlpha = r.knockedOutTimerMs > 0 ? 0.15 : 0.36;

      items.push({
        depth: pHead.zCam - 12,
        node: (
          <G key={r.id}>
            {/* Contact drop shadow on deck */}
            <Ellipse
              cx={pFoot.sx}
              cy={pFoot.sy}
              rx={Math.max(4, 11 * pFoot.scale)}
              ry={Math.max(2, 4.5 * pFoot.scale)}
              fill="#09090B"
              opacity={shadowAlpha}
            />

            {/* Running Legs */}
            <Line
              x1={pFoot.sx - 3.5 * pHead.scale}
              y1={pTorso ? pTorso.sy + 4 * pHead.scale : pFoot.sy - 12}
              x2={pFoot.sx - 4.5 * pHead.scale - limbSwing * 0.4}
              y2={pFoot.sy - Math.max(0, limbSwing * 0.5)}
              stroke={skin.bodyColor}
              strokeWidth={Math.max(2.2, 5 * pHead.scale)}
              strokeLinecap="round"
            />
            <Line
              x1={pFoot.sx + 3.5 * pHead.scale}
              y1={pTorso ? pTorso.sy + 4 * pHead.scale : pFoot.sy - 12}
              x2={pFoot.sx + 4.5 * pHead.scale + limbSwing * 0.4}
              y2={pFoot.sy - Math.max(0, -limbSwing * 0.5)}
              stroke={skin.bodyColor}
              strokeWidth={Math.max(2.2, 5 * pHead.scale)}
              strokeLinecap="round"
            />

            {/* Capsule Body Torso */}
            {pTorso && (
              <Rect
                x={pTorso.sx - 7 * pHead.scale}
                y={pTorso.sy - 9 * pHead.scale}
                width={14 * pHead.scale}
                height={18 * pHead.scale}
                rx={6 * pHead.scale}
                fill={skin.bodyColor}
              />
            )}
            {pTorso && (
              <Rect
                x={pTorso.sx - 7 * pHead.scale}
                y={pTorso.sy + 2 * pHead.scale}
                width={14 * pHead.scale}
                height={3.2 * pHead.scale}
                fill={skin.beltOrTrim}
              />
            )}

            {/* Swinging Arms */}
            {pTorso && (
              <>
                <Line
                  x1={pTorso.sx - 7 * pHead.scale}
                  y1={pTorso.sy - 4 * pHead.scale}
                  x2={pTorso.sx - 12 * pHead.scale}
                  y2={pTorso.sy + 4 * pHead.scale + limbSwing * 0.6}
                  stroke={skin.headColor}
                  strokeWidth={Math.max(2, 4 * pHead.scale)}
                  strokeLinecap="round"
                />
                <Line
                  x1={pTorso.sx + 7 * pHead.scale}
                  y1={pTorso.sy - 4 * pHead.scale}
                  x2={pTorso.sx + 12 * pHead.scale}
                  y2={pTorso.sy + 4 * pHead.scale - limbSwing * 0.6}
                  stroke={skin.headColor}
                  strokeWidth={Math.max(2, 4 * pHead.scale)}
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Iconic Glossy Bubble Head */}
            <Circle cx={pHead.sx} cy={pHead.sy} r={headR} fill={skin.headColor} />
            {skin.hasNinjaMask && (
              <Rect
                x={pHead.sx - headR * 0.72}
                y={pHead.sy - headR * 0.25}
                width={headR * 1.44}
                height={headR * 0.46}
                rx={headR * 0.2}
                fill="#F5CBA7"
              />
            )}
            {skin.hasMummyWraps && (
              <Line
                x1={pHead.sx - headR * 0.8}
                y1={pHead.sy}
                x2={pHead.sx + headR * 0.8}
                y2={pHead.sy - headR * 0.2}
                stroke="#16A34A"
                strokeWidth={Math.max(1.5, 3 * pHead.scale)}
              />
            )}
            {skin.headTopCap && (
              <Ellipse
                cx={pHead.sx}
                cy={pHead.sy - headR * 0.72}
                rx={headR * 0.72}
                ry={headR * 0.35}
                fill={skin.headTopCap}
              />
            )}
            <Circle
              cx={pHead.sx - headR * 0.32}
              cy={pHead.sy - headR * 0.34}
              r={headR * 0.28}
              fill="rgba(255, 255, 255, 0.38)"
            />

            {/* Player Pointer Indicator Triangle */}
            {r.isPlayer && (
              <Polygon
                points={`${pHead.sx.toFixed(1)},${(pHead.sy - headR - 5).toFixed(1)} ${(
                  pHead.sx - 6
                ).toFixed(1)},${(pHead.sy - headR - 14).toFixed(1)} ${(pHead.sx + 6).toFixed(
                  1
                )},${(pHead.sy - headR - 14).toFixed(1)}`}
                fill="#FACC15"
                stroke="#09090B"
                strokeWidth={1.2}
              />
            )}
          </G>
        ),
      });
    };

    for (let i = 0; i < state.runners.length; i++) {
      renderRunner(state.runners[i]);
    }

    // 4. WATER SPLASH & VICTORY CONFETTI PARTICLES
    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const pProj = project(pt.x, pt.y, pt.z);
      if (!pProj) continue;
      items.push({
        depth: pProj.zCam - 15,
        node: (
          <Circle
            key={pt.id}
            cx={pProj.sx}
            cy={pProj.sy}
            r={Math.max(2, pt.size * pProj.scale)}
            fill={pt.color}
            opacity={Math.max(0, 1 - pt.ageMs / 780)}
          />
        ),
      });
    }

    // Painter's Sort back-to-front (largest depth first)
    items.sort((u, v) => v.depth - u.depth);

    return (
      <View style={[styles.wrap, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <SvgLinearGradient id="fr-sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={theme.skyTop} />
              <Stop offset="100%" stopColor={theme.skyHorizon} />
            </SvgLinearGradient>
          </Defs>

          {/* Warm Horizon Sky */}
          <Rect x={0} y={0} width={width} height={horizonScreenY + 24} fill="url(#fr-sky)" />

          {/* Faceted Low-Poly Turquoise Ocean */}
          <Rect
            x={0}
            y={horizonScreenY}
            width={width}
            height={Math.max(120, height - horizonScreenY + 20)}
            fill={theme.seaMid}
          />
          <Path d={oceanFacets.deepPath} fill={theme.seaDeep} opacity={0.45} />
          <Path d={oceanFacets.lightPath} fill={theme.seaLight} opacity={0.4} />
          <Path d={oceanFacets.midPath} fill={theme.seaMid} opacity={0.35} />

          {/* Painter-Sorted 3D World */}
          {items.map((it) => it.node)}
        </Svg>
      </View>
    );
  }
);

TrackScene3DSvg.displayName = 'TrackScene3DSvg';

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
});
