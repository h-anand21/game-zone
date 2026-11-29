// ============================================================
// Helix Jump 3D — Crisp Vector SVG Icons (Zero Emojis)
// ============================================================

import React from 'react';
import Svg, { Path, Circle, Rect, Polygon, Polyline, Line } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export const HelixBackIcon: React.FC<IconProps> = ({ size = 19, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 5L8 12L15 19"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const HelixGearIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M10.3 2.5H13.7L14.3 5.1C14.9 5.3 15.5 5.6 16.0 6.0L18.5 5.0L20.2 8.0L18.2 9.7C18.3 10.4 18.4 11.2 18.2 12.0C18.3 12.5 18.3 13.0 18.2 13.6L20.2 15.4L18.5 18.4L16.0 17.5C15.5 17.9 14.9 18.3 14.3 18.5L13.7 21.1H10.3L9.7 18.5C9.1 18.3 8.5 17.9 8.0 17.5L5.5 18.4L3.8 15.4L5.8 13.7C5.7 13.0 5.6 12.3 5.8 11.6L3.8 8.0L5.5 5.0L8.0 6.0C8.5 5.6 9.1 5.3 9.7 5.1L10.3 2.5Z"
      fill={color}
      stroke="#1E293B"
      strokeWidth={1.1}
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="11.8" r="3.4" fill="#334155" stroke={color} strokeWidth={1.3} />
  </Svg>
);

export const HelixPaletteIcon: React.FC<IconProps> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9.2" fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.6} />
    <Circle cx="9" cy="9.2" r="2.2" fill="#EF4444" />
    <Circle cx="15" cy="9.2" r="2.2" fill="#22C55E" />
    <Circle cx="9.5" cy="15" r="2.2" fill="#F59E0B" />
    <Circle cx="15" cy="14.5" r="2.2" fill="#3B82F6" />
  </Svg>
);

export const HelixCoinIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9.5" fill="#FACC15" stroke="#92400E" strokeWidth={1.6} />
    <Circle cx="12" cy="12" r="6.5" fill="none" stroke="#B45309" strokeWidth={1.1} />
    <Polygon points="12,7.5 13.4,10.5 16.5,11 14.2,13.2 14.8,16.5 12,14.9 9.2,16.5 9.8,13.2 7.5,11 10.6,10.5" fill="#FEF08A" />
  </Svg>
);

export const HelixTrophyIcon: React.FC<IconProps> = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.5 4.5H17.5V9.5C17.5 12.8 15.1 15.2 12 15.2C8.9 15.2 6.5 12.8 6.5 9.5V4.5Z"
      fill="#FACC15"
      stroke="#78350F"
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
    <Path
      d="M6.5 6.2H4C3.5 9.2 4.7 11.1 6.5 11.4M17.5 6.2H20C20.5 9.2 19.3 11.1 17.5 11.4"
      stroke="#78350F"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
    <Rect x="10.4" y="15.2" width="3.2" height="3.2" fill="#F59E0B" stroke="#78350F" strokeWidth={1.4} />
    <Rect x="7.5" y="18.4" width="9" height="2.8" rx="1.2" fill="#D97706" stroke="#78350F" strokeWidth={1.4} />
  </Svg>
);

export const HelixReplayIcon: React.FC<IconProps> = ({ size = 18, color = '#0F172A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.5 12A7.5 7.5 0 1 0 7.4 6.1L4.8 8.4"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Polyline
      points="4.2 4.5 4.6 8.7 8.8 8.3"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const HelixPlayIcon: React.FC<IconProps> = ({ size = 17, color = '#0F172A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon points="6.5,4 19.5,12 6.5,20" fill={color} />
  </Svg>
);

export const HelixLockIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7.5 10.5V7.8C7.5 5.2 9.5 3.3 12 3.3C14.5 3.3 16.5 5.2 16.5 7.8V10.5"
      stroke="#94A3B8"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    <Rect x="5" y="10.2" width="14" height="10.5" rx="2.5" fill="#475569" stroke="#1E293B" strokeWidth={1.6} />
    <Circle cx="12" cy="15.4" r="1.6" fill="#0F172A" />
  </Svg>
);

export const HelixSoundIcon: React.FC<IconProps & { muted?: boolean }> = ({
  size = 18,
  muted = false,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11 5L6.5 8.8H3.5V15.2H6.5L11 19V5Z"
      fill="#F8FAFC"
      stroke="#1E293B"
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
    {!muted ? (
      <Path
        d="M14.8 8.5C16.2 10 16.2 14 14.8 15.5M17.6 6.2C20 9 20 15 17.6 17.8"
        stroke="#F8FAFC"
        strokeWidth={2}
        strokeLinecap="round"
      />
    ) : (
      <Line x1="15" y1="8.5" x2="20" y2="15.5" stroke="#EF4444" strokeWidth={2.4} strokeLinecap="round" />
    )}
  </Svg>
);
