// ============================================================
// Fun Race 3D — Stage Result, Level Browser & Pause Modals
// ============================================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const RaceResultModal: React.FC<{
  visible: boolean;
  won: boolean;
  rank: number;
  stageNumber: number;
  coinsEarned: number;
  gemsEarned: number;
  onNextOrRetry: () => void;
  onReplay: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}> = ({
  visible,
  won,
  rank,
  stageNumber,
  coinsEarned,
  gemsEarned,
  onNextOrRetry,
  onReplay,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={[styles.circleBadge, won ? styles.badgeWin : styles.badgeLose]}>
          <Ionicons
            name={won ? 'trophy' : 'flag-outline'}
            size={30}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.title}>
          {won ? '1ST PLACE VICTORY!' : `FINISHED ${rank === 2 ? '2ND' : rank === 3 ? '3RD' : '4TH'}`}
        </Text>
        <Text style={styles.subtitle}>
          {won
            ? `Stage ${stageNumber} Cleared!`
            : 'Beat the rivals to advance to the next course'}
        </Text>

        <View style={styles.rewardRow}>
          <View style={styles.rewardCol}>
            <Text style={[styles.rewardVal, { color: '#FACC15' }]}>+{coinsEarned}</Text>
            <Text style={styles.rewardLbl}>COINS</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rewardCol}>
            <Text style={[styles.rewardVal, { color: '#F472B6' }]}>+{gemsEarned}</Text>
            <Text style={styles.rewardLbl}>GEMS</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={onNextOrRetry}
        >
          <Ionicons
            name={won ? 'arrow-forward-circle' : 'refresh'}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.primaryBtnText}>
            {won ? `RACE STAGE ${stageNumber + 1}` : 'RETRY RACE'}
          </Text>
        </Pressable>

        <View style={styles.secRow}>
          <Pressable style={styles.secBtn} onPress={onReplay}>
            <Ionicons name="reload" size={16} color="#FFFFFF" />
            <Text style={styles.secText}>Replay</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onOpenShop}>
            <Ionicons name="shirt-outline" size={16} color="#FFFFFF" />
            <Text style={styles.secText}>Skins</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onExit}>
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secText, { color: '#FCA5A5' }]}>Exit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

export const RaceLevelsModal: React.FC<{
  visible: boolean;
  currentStage: number;
  unlockedStage: number;
  onSelectStage: (stage: number) => void;
  onClose: () => void;
}> = ({ visible, currentStage, unlockedStage, onSelectStage, onClose }) => {
  const maxShow = Math.max(16, Math.ceil((unlockedStage + 4) / 4) * 4);
  const list = Array.from({ length: maxShow }, (_, idx) => idx + 1);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheetCard}>
          <View style={styles.sheetHead}>
            <Text style={styles.title}>SELECT COURSE</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.grid}>
            {list.map((st) => {
              const unlocked = st <= unlockedStage;
              const active = st === currentStage;
              return (
                <Pressable
                  key={st}
                  disabled={!unlocked}
                  onPress={() => onSelectStage(st)}
                  style={[
                    styles.tile,
                    active && styles.tileActive,
                    !unlocked && styles.tileLocked,
                  ]}
                >
                  {unlocked ? (
                    <Text style={styles.tileText}>{st}</Text>
                  ) : (
                    <Ionicons name="lock-closed" size={16} color="#64748B" />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export const RacePauseModal: React.FC<{
  visible: boolean;
  stageNumber: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}> = ({
  visible,
  stageNumber,
  soundEnabled,
  hapticsEnabled,
  onToggleSound,
  onToggleHaptics,
  onResume,
  onRestart,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.title}>RACE PAUSED</Text>
        <Text style={styles.subtitle}>Course {stageNumber} • Fun Race 3D</Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLbl}>Sound Effects</Text>
          <Switch value={soundEnabled} onValueChange={onToggleSound} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLbl}>Parkour Haptics</Text>
          <Switch value={hapticsEnabled} onValueChange={onToggleHaptics} />
        </View>

        <Pressable
          style={[styles.primaryBtn, { marginTop: 14 }]}
          onPress={onResume}
        >
          <Ionicons name="play" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>RESUME RACE</Text>
        </Pressable>

        <View style={styles.secRow}>
          <Pressable style={styles.secBtn} onPress={onRestart}>
            <Ionicons name="refresh" size={16} color="#FFFFFF" />
            <Text style={styles.secText}>Restart</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onOpenShop}>
            <Ionicons name="shirt-outline" size={16} color="#FFFFFF" />
            <Text style={styles.secText}>Skins</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onExit}>
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secText, { color: '#FCA5A5' }]}>Quit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#0F2B3B',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#22D3EE',
    padding: 20,
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '76%',
    backgroundColor: '#0F2B3B',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#22D3EE',
    padding: 18,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1E465C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWin: {
    backgroundColor: '#EAB308',
    borderWidth: 2,
    borderColor: '#FEF9C3',
  },
  badgeLose: {
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  subtitle: {
    color: '#CBD5E1',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
    textAlign: 'center',
  },
  rewardRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#163D52',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  rewardCol: { flex: 1, alignItems: 'center' },
  divider: { width: 1, backgroundColor: '#2563EB' },
  rewardVal: { fontSize: 18, fontWeight: '900' },
  rewardLbl: { color: '#94A3B8', fontSize: 10, fontWeight: '800', marginTop: 2 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: '#06B6D4',
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secRow: { flexDirection: 'row', width: '100%', gap: 8, marginTop: 10 },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#1E465C',
    paddingVertical: 10,
    borderRadius: 12,
  },
  secText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 12 },
  tile: {
    width: 68,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#1E465C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  tileActive: { borderColor: '#FACC15', backgroundColor: '#0EA5E9' },
  tileLocked: { opacity: 0.45 },
  tileText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E465C',
  },
  toggleLbl: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
