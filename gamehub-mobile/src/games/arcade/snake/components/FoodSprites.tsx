// ============================================================
// Worms Zone 3D Arena — Ultra-Fast Flat-3D Memoized Food Sprites
// Eliminates per-food Skia RadialGradients while preserving rich
// 3D drop shadows, candy specular shines, and slain loot halos.
// ============================================================

import React from 'react';
import { G, Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import type { FoodKind } from '../types';

export const SharedFoodDefs: React.FC = () => null;

interface FoodGlyphProps {
  kind: FoodKind;
  x: number;
  y: number;
  scale: number;
  isLootDrop?: boolean;
}

export const FoodGlyphNode: React.FC<FoodGlyphProps> = React.memo(
  ({ kind, x, y, scale, isLootDrop = false }) => {
    const s = scale * 1.15;

    return (
      <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(2)})`}>
        {/* Solid glow halo under fallen worm loot (Android Skia fast) */}
        {isLootDrop && (
          <Circle cx={0} cy={0} r={20} fill="#7DD3FC" opacity={0.28} />
        )}

        {/* Ground drop shadow */}
        <Ellipse cx={1.5} cy={7.2} rx={9.5} ry={5} fill="#071326" opacity={0.35} />

        {kind === 'coin' && (
          <G>
            <Circle cx={0} cy={1.5} r={11.5} fill="#92400E" />
            <Circle cx={0} cy={0} r={11} fill="#FACC15" stroke="#78350F" strokeWidth={1.2} />
            <Circle cx={0} cy={0} r={7.8} fill="#FEF08A" opacity={0.55} />
            <Circle cx={-2.8} cy={-2} r={1.5} fill="#78350F" />
            <Circle cx={2.8} cy={-2} r={1.5} fill="#78350F" />
            <Path d="M-3.5 3Q0 6 3.5 3" stroke="#78350F" strokeWidth={1.4} strokeLinecap="round" fill="none" />
          </G>
        )}

        {kind === 'apple' && (
          <G>
            <Circle cx={0} cy={0.5} r={10.8} fill="#84CC16" stroke="#3F6212" strokeWidth={1} />
            <Circle cx={-2.5} cy={-2.5} r={5.8} fill="#BEF264" opacity={0.65} />
            <Ellipse cx={-3.5} cy={-4} rx={3.2} ry={1.6} transform="rotate(-30 -3.5 -4)" fill="#FFFFFF" opacity={0.65} />
            <Path d="M0 -8.5Q1.5 -14 4 -13.5" stroke="#78350F" strokeWidth={2} strokeLinecap="round" fill="none" />
            <Path d="M1 -11C4.5 -13.5 7.5 -11.5 6.5 -9.2C4.5 -8.2 2 -9.5 1 -11Z" fill="#22C55E" />
          </G>
        )}

        {kind === 'cherry' && (
          <G>
            <Path d="M-4 -2Q1 -11 2.5 -13M5 0Q3 -10 2.5 -13" stroke="#65A30D" strokeWidth={1.6} strokeLinecap="round" fill="none" />
            <Circle cx={-4.8} cy={2.5} r={6} fill="#EF4444" stroke="#7F1D1D" strokeWidth={0.8} />
            <Circle cx={5.2} cy={4} r={6} fill="#DC2626" stroke="#7F1D1D" strokeWidth={0.8} />
            <Circle cx={-6.4} cy={0.4} r={1.6} fill="#FFFFFF" opacity={0.65} />
            <Circle cx={3.5} cy={1.8} r={1.6} fill="#FFFFFF" opacity={0.65} />
          </G>
        )}

        {kind === 'tomato' && (
          <G>
            <Circle cx={0} cy={1} r={11} fill="#EF4444" stroke="#7F1D1D" strokeWidth={1} />
            <Circle cx={-2.5} cy={-2} r={5.5} fill="#F87171" opacity={0.6} />
            <Ellipse cx={-3.8} cy={-3.4} rx={3.2} ry={1.6} transform="rotate(-25 -3.8 -3.4)" fill="#FFFFFF" opacity={0.6} />
            <Polygon points="0,-12 2.5,-7 7,-8.5 2,-5 3,-1 0,-4 -3,-1 -2,-5 -7,-8.5 -2.5,-7" fill="#16A34A" />
          </G>
        )}

        {kind === 'cheese' && (
          <G>
            <Polygon points="-11,6 10,8 12,-2 -2,-10" fill="#FACC15" stroke="#A16207" strokeWidth={0.9} />
            <Polygon points="-11,6 10,8 10,12 -11,10" fill="#CA8A04" stroke="#854D0E" strokeWidth={0.8} />
            <Circle cx={-2} cy={0.5} r={2.2} fill="#B45309" opacity={0.75} />
            <Circle cx={4.5} cy={3} r={1.7} fill="#B45309" opacity={0.75} />
          </G>
        )}

        {kind === 'pumpkin' && (
          <G>
            <Ellipse cx={-4.2} cy={1} rx={5.8} ry={9.2} fill="#EA580C" stroke="#7C2D12" strokeWidth={0.8} />
            <Ellipse cx={4.2} cy={1} rx={5.8} ry={9.2} fill="#EA580C" stroke="#7C2D12" strokeWidth={0.8} />
            <Ellipse cx={0} cy={1} rx={6} ry={10} fill="#F97316" stroke="#9A3412" strokeWidth={0.8} />
            <Path d="M-1 -8.5Q0 -13 3 -12" stroke="#15803D" strokeWidth={2.4} strokeLinecap="round" fill="none" />
          </G>
        )}

        {kind === 'corn' && (
          <G transform="rotate(-28)">
            <Ellipse cx={0} cy={0} rx={5.5} ry={10.5} fill="#FACC15" stroke="#A16207" strokeWidth={0.8} />
            <Path d="M-5.5 2Q-7 10 0 11.5Q7 10 5.5 2Q1 7 -5.5 2Z" fill="#22C55E" stroke="#14532D" strokeWidth={0.8} />
          </G>
        )}

        {kind === 'broccoli' && (
          <G>
            <Rect x={-2.5} y={2} width={5} height={8} rx={1.5} fill="#4D7C0F" />
            <Circle cx={-4.6} cy={-1.5} r={5.2} fill="#16A34A" />
            <Circle cx={4.6} cy={-1.5} r={5.2} fill="#15803D" />
            <Circle cx={0} cy={-5.2} r={5.8} fill="#22C55E" />
          </G>
        )}

        {kind === 'mushroom' && (
          <G>
            <Rect x={-3.5} y={0} width={7} height={9.5} rx={3} fill="#FEF3C7" stroke="#78350F" strokeWidth={0.8} />
            <Path d="M-10.5 2C-10.5 -6 -5.5 -10 0 -10C5.5 -10 10.5 -6 10.5 2Z" fill="#B45309" stroke="#451A03" strokeWidth={0.9} />
            <Circle cx={-3.5} cy={-4.5} r={1.6} fill="#FEF3C7" opacity={0.8} />
            <Circle cx={4} cy={-3} r={1.2} fill="#FEF3C7" opacity={0.8} />
          </G>
        )}

        {kind === 'kiwi' && (
          <G>
            <Circle cx={0} cy={0} r={10} fill="#84CC16" stroke="#713F12" strokeWidth={2.2} />
            <Circle cx={0} cy={0} r={4.2} fill="#ECFCCB" />
            <Circle cx={-4.8} cy={-2} r={0.9} fill="#1E293B" />
            <Circle cx={4.8} cy={2} r={0.9} fill="#1E293B" />
          </G>
        )}

        {kind === 'cake' && (
          <G>
            <Polygon points="-11,7 11,7 11,-1 -11,-1" fill="#FDE68A" stroke="#9A3412" strokeWidth={0.9} />
            <Rect x={-11} y={1.5} width={22} height={2.5} fill="#EF4444" />
            <Polygon points="-11,-1 11,-1 0,-10" fill="#FFFDF7" stroke="#CBD5E1" strokeWidth={0.8} />
            <Circle cx={0} cy={-7.5} r={3.5} fill="#EF4444" />
          </G>
        )}

        {kind === 'sandwich' && (
          <G>
            <Polygon points="-11,5 0,10 11,5 0,-3" fill="#D97706" stroke="#78350F" strokeWidth={0.9} />
            <Polygon points="-10,2 0,7 10,2 0,-5" fill="#22C55E" />
            <Polygon points="-10,0 0,5 10,0 0,-7" fill="#FACC15" />
            <Polygon points="-11,-2 0,3 11,-2 0,-10" fill="#FDBA74" stroke="#9A3412" strokeWidth={0.9} />
          </G>
        )}
      </G>
    );
  }
);

FoodGlyphNode.displayName = 'FoodGlyphNode';
