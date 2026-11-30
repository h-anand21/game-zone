// ============================================================
// Fun Race 3D — 3D Turquoise Pedestal Character Shop Modal
// Exact match to Screenshot 4: Upper turquoise 3D stage with live
// figurine preview, Coins + Gems badges, category tab strip,
// red close box, and 8 character cards ("Use" / "In Use").
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Rect, Circle, Ellipse, Path, G, Line } from 'react-native-svg';
import { CHARACTER_SKINS, OCEAN_THEMES } from '../themes';
import type { CharacterSkinId, OceanThemeId } from '../types';

interface CharacterShopModalProps {
  visible: boolean;
  coins: number;
  gems: number;
  selectedSkin: CharacterSkinId;
  unlockedSkins: CharacterSkinId[];
  pinnedThemeId: OceanThemeId | 'auto';
  onSelectOrUnlockSkin: (skinId: CharacterSkinId) => void;
  onSelectTheme: (themeId: OceanThemeId | 'auto') => void;
  onClaimBonusCoins: () => void;
  onClose: () => void;
}

const MiniFigurinePreview: React.FC<{ skinId: CharacterSkinId; size?: number }> = ({
  skinId,
  size = 118,
}) => {
  const skin = CHARACTER_SKINS[skinId] || CHARACTER_SKINS.classic_red;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Ground pedestal shadow */}
      <Ellipse cx="50" cy="88" rx="18" ry="5" fill="rgba(9, 9, 11, 0.3)" />

      {/* Legs */}
      <Line x1="44" y1="64" x2="42" y2="86" stroke={skin.bodyColor} strokeWidth="6" strokeLinecap="round" />
      <Line x1="56" y1="64" x2="58" y2="86" stroke={skin.bodyColor} strokeWidth="6" strokeLinecap="round" />

      {/* Arms */}
      <Line x1="38" y1="45" x2="28" y2="62" stroke={skin.headColor} strokeWidth="5.5" strokeLinecap="round" />
      <Line x1="62" y1="45" x2="72" y2="62" stroke={skin.headColor} strokeWidth="5.5" strokeLinecap="round" />

      {/* Torso */}
      <Rect x="39" y="40" width="22" height="26" rx="9" fill={skin.bodyColor} />
      <Rect x="39" y="55" width="22" height="4.5" fill={skin.beltOrTrim} />

      {/* Head */}
      <Circle cx="50" cy="24" r="14.5" fill={skin.headColor} />
      {skin.hasNinjaMask && (
        <Rect x="39.5" y="20" width="21" height="7" rx="3" fill="#F5CBA7" />
      )}
      {skin.hasMummyWraps && (
        <Path
          d="M36.5 23 L63 20 M37 29 L62 27"
          stroke="#16A34A"
          strokeWidth={3}
        />
      )}
      {skin.headTopCap && (
        <Ellipse cx="50" cy="14" rx="10" ry="5" fill={skin.headTopCap} />
      )}
      {skin.hasStar && (
        <Circle cx="50" cy="49" r="3.5" fill="#FEF08A" />
      )}
      <Circle cx="45" cy="18" r="3.5" fill="rgba(255, 255, 255, 0.35)" />
    </Svg>
  );
};

export const CharacterShopModal: React.FC<CharacterShopModalProps> = ({
  visible,
  coins,
  gems,
  selectedSkin,
  unlockedSkins,
  pinnedThemeId,
  onSelectOrUnlockSkin,
  onSelectTheme,
  onClaimBonusCoins,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'ocean'>('skins');

  return (
    <Modal visible={visible} transparent={false} animationType="slide">
      <View style={styles.root}>
        {/* UPPER 3D SHOWCASE STUDIO AREA */}
        <View style={styles.studioArea}>
          {/* Top-right Coins & Gems Stack (Screenshot 4) */}
          <View style={styles.currencyStack}>
            <View style={styles.currencyPill}>
              <Text style={styles.currencyVal}>{coins}</Text>
              <MaterialCommunityIcons name="circle-multiple" size={16} color="#FACC15" />
            </View>
            <View style={styles.currencyPill}>
              <Text style={styles.currencyVal}>{gems}</Text>
              <MaterialCommunityIcons name="diamond-stone" size={16} color="#EC4899" />
            </View>
          </View>

          {/* Centered Figurine on Turquoise 3D Pedestal */}
          <View style={styles.podiumWrap}>
            <View style={styles.figurineHolder}>
              <MiniFigurinePreview skinId={selectedSkin} size={136} />
            </View>
            <Svg width={270} height={82} viewBox="0 0 270 82">
              {/* Lower curved teal pedestal skirt */}
              <Path
                d="M 15 32 L 15 54 A 120 26 0 0 0 255 54 L 255 32 Z"
                fill="#0891B2"
              />
              {/* Bright Cyan Podium Top Deck */}
              <Ellipse cx="135" cy="32" rx="120" ry="26" fill="#22D3EE" />
              <Ellipse cx="135" cy="30" rx="108" ry="21" fill="#06B6D4" opacity={0.45} />
            </Svg>
          </View>

          {/* Screenshot-Matched "+200 Coins" Bonus Pill */}
          <Pressable
            onPress={onClaimBonusCoins}
            style={({ pressed }) => [styles.bonusCoinBtn, pressed && styles.pressed]}
          >
            <Ionicons name="play-circle" size={18} color="#FFFFFF" />
            <Text style={styles.bonusText}>+200</Text>
            <MaterialCommunityIcons name="circle-multiple" size={16} color="#FACC15" />
          </Pressable>
        </View>

        {/* CATEGORY TAB STRIP + CLOSE BUTTON */}
        <View style={styles.tabStrip}>
          <Pressable
            onPress={() => setActiveTab('skins')}
            style={[styles.tabBtn, activeTab === 'skins' && styles.tabBtnActive]}
          >
            <Ionicons name="shirt" size={20} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('ocean')}
            style={[styles.tabBtn, activeTab === 'ocean' && styles.tabBtnActive]}
          >
            <Ionicons name="water" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={styles.tabSpacer} />
          <Pressable onPress={onClose} style={styles.closeRedBtn}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* LOWER DRAWER GRID */}
        <ScrollView style={styles.drawer} contentContainerStyle={styles.gridWrap}>
          {activeTab === 'skins'
            ? Object.values(CHARACTER_SKINS).map((sk) => {
                const owned = unlockedSkins.includes(sk.id);
                const equipped = selectedSkin === sk.id;
                const affordable = coins >= sk.costCoins;
                return (
                  <Pressable
                    key={sk.id}
                    onPress={() => onSelectOrUnlockSkin(sk.id)}
                    style={({ pressed }) => [
                      styles.skinCard,
                      equipped && styles.skinCardActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.cardAvatar}>
                      <MiniFigurinePreview skinId={sk.id} size={56} />
                    </View>
                    <Text style={styles.cardAction} numberOfLines={1}>
                      {equipped
                        ? 'In Use'
                        : owned
                        ? 'Use'
                        : `${sk.costCoins}`}
                    </Text>
                    {!owned && (
                      <MaterialCommunityIcons
                        name="circle-multiple"
                        size={12}
                        color={affordable ? '#FACC15' : '#64748B'}
                      />
                    )}
                  </Pressable>
                );
              })
            : [
                { id: 'auto' as const, label: 'Auto Sea', color: '#06B6D4' },
                ...Object.values(OCEAN_THEMES).map((t) => ({
                  id: t.id,
                  label: t.label,
                  color: t.seaLight,
                })),
              ].map((th) => {
                const active = pinnedThemeId === th.id;
                return (
                  <Pressable
                    key={th.id}
                    onPress={() => onSelectTheme(th.id)}
                    style={[styles.skinCard, active && styles.skinCardActive]}
                  >
                    <View style={[styles.themeBall, { backgroundColor: th.color }]} />
                    <Text style={styles.cardName} numberOfLines={1}>
                      {th.label}
                    </Text>
                    <Text style={styles.cardAction}>{active ? 'Active' : 'Use'}</Text>
                  </Pressable>
                );
              })}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#13374B',
  },
  studioArea: {
    height: '44%',
    backgroundColor: '#5B626B',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
    paddingTop: 46,
    position: 'relative',
  },
  currencyStack: {
    position: 'absolute',
    top: 46,
    right: 16,
    gap: 6,
    alignItems: 'flex-end',
  },
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currencyVal: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  podiumWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  figurineHolder: {
    marginBottom: -44,
    zIndex: 4,
  },
  bonusCoinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0EA5E9',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 4,
  },
  bonusText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  tabStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F2B3B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  tabBtn: {
    width: 54,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#1E465C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#0EA5E9',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  tabSpacer: {
    flex: 1,
  },
  closeRedBtn: {
    width: 44,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawer: {
    flex: 1,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 14,
    gap: 10,
    justifyContent: 'space-between',
  },
  skinCard: {
    width: '23%',
    minHeight: 102,
    backgroundColor: '#0E2E3F',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  skinCardActive: {
    borderColor: '#FACC15',
    borderWidth: 2.5,
    backgroundColor: '#164661',
  },
  cardAvatar: {
    height: 54,
    justifyContent: 'center',
  },
  cardName: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  cardAction: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 4,
  },
  themeBall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
