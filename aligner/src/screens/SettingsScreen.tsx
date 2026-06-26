import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Animated,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Music, Volume2, Globe, EllipsisVertical, RotateCcw, Trophy, ChevronRight} from 'lucide-react-native';
import {C, F} from '../theme';

type Props = {
  onClose: () => void;
};

const SLIDER_WIDTH = 140;

function Slider({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const panX = useRef(new Animated.Value(value * SLIDER_WIDTH)).current;
  const lastX = useRef(value * SLIDER_WIDTH);
  const displayValue = useRef(value);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        panX.setOffset(lastX.current);
        panX.setValue(0);
      },
      onPanResponderMove: Animated.event([null, {dx: panX}], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, g) => {
        panX.flattenOffset();
        const raw = Math.max(0, Math.min(lastX.current + g.dx, SLIDER_WIDTH));
        panX.setValue(raw);
        lastX.current = raw;
        displayValue.current = raw / SLIDER_WIDTH;
        onChange(raw / SLIDER_WIDTH);
      },
    }),
  ).current;

  const fillWidth = panX.interpolate({
    inputRange: [0, SLIDER_WIDTH],
    outputRange: [0, SLIDER_WIDTH],
    extrapolate: 'clamp',
  });

  const thumbLeft = panX.interpolate({
    inputRange: [0, SLIDER_WIDTH],
    outputRange: [0, SLIDER_WIDTH],
    extrapolate: 'clamp',
  });

  return (
    <View style={slStyles.container}>
      <View style={slStyles.track}>
        <Animated.View style={[slStyles.fill, {width: fillWidth}]} />
        <Animated.View
          {...panResponder.panHandlers}
          style={[slStyles.thumb, {left: thumbLeft}]}
        />
      </View>
    </View>
  );
}

const slStyles = StyleSheet.create({
  container: {
    width: SLIDER_WIDTH,
    paddingVertical: 8,
  },
  track: {
    height: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(67, 64, 58, 0.12)',
    position: 'relative',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: C.teal,
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    top: -6,
    marginLeft: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.creamSurface,
    borderWidth: 2,
    borderColor: C.teal,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
});

function AudioCard({icon, label, defaultValue}: {icon: 'music' | 'sound'; label: string; defaultValue: number}) {
  const [val, setVal] = useState(defaultValue);

  return (
    <View style={styles.audioCard}>
      <View style={styles.audioIconRing}>
        {icon === 'music' ? <Music color={C.teal} size={24} /> : <Volume2 color={C.teal} size={24} />}
      </View>
      <Text style={styles.audioLabel}>{label}</Text>
      <Slider value={val} onChange={setVal} />
    </View>
  );
}

function RowItem({
  icon,
  label,
  value,
  onPress,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.rowItem, danger && styles.rowItemDanger]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={[styles.rowLabel, danger && {color: '#B07A5E'}]}>{label}</Text>
      {value !== undefined && <Text style={styles.rowValue}>{value}</Text>}
      {!danger && <ChevronRight color="#BDB49C" size={16} strokeWidth={1.4}/>}
    </TouchableOpacity>
  );
}

export default function SettingsScreen({onClose}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Close button */}
      <View style={styles.closeRow}>
        <TouchableOpacity style={styles.iconBtn} onPress={onClose}>
          <CloseX />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <View style={styles.titleArea}>
        <Text style={styles.eyebrow}>PREFERENCES</Text>
        <Text style={styles.title}>SETTINGS</Text>
      </View>

      {/* Audio cards */}
      <View style={styles.audioRow}>
        <AudioCard icon="music" label="MUSIC" defaultValue={0.68} />
        <AudioCard icon="sound" label="SOUND" defaultValue={0.88} />
      </View>

      {/* List */}
      <View style={styles.listSection}>
        <RowItem
          icon={<Globe color={C.teal} size={20} strokeWidth={1.4}/>}
          label="LANGUAGE"
          value="English"
        />
        <RowItem icon={<EllipsisVertical color={C.teal} size={20} strokeWidth={1.4}/>} label="CREDITS" />
        <RowItem icon={<RotateCcw color={C.teal} size={20} strokeWidth={1.4}/>} label="RESET PROGRESS" danger />
      </View>

      {/* Achievements button */}
      <TouchableOpacity style={styles.achievementsBtn}>
        <Trophy color={C.white} size={18} strokeWidth={1.4}/>
        <Text style={styles.achievementsBtnText}>ACHIEVEMENTS</Text>
      </TouchableOpacity>

      {/* Version */}
      <View style={[styles.versionArea, {paddingBottom: insets.bottom + 20}]}>
        <Text style={styles.versionText}>ALIGNER&nbsp;&nbsp;·&nbsp;&nbsp;1.0.0</Text>
      </View>

    </View>
  );
}

// ── icon primitives ────────────────────────────────────────────────────────────

function CloseX() {
  return (
    <View style={{width: 20, height: 20, alignItems: 'center', justifyContent: 'center'}}>
      <View style={{position: 'absolute', width: 1.5, height: 14, backgroundColor: C.ink80, borderRadius: 1, transform: [{rotate: '45deg'}]}} />
      <View style={{position: 'absolute', width: 1.5, height: 14, backgroundColor: C.ink80, borderRadius: 1, transform: [{rotate: '-45deg'}]}} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.parchment,
  },
  closeRow: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(67, 64, 58, 0.16)',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 4,
    color: C.inkMuted,
    marginBottom: 8,
    paddingLeft: 4,
  },
  title: {
    fontFamily: F.serif,
    fontSize: 25,
    letterSpacing: 7,
    paddingLeft: 7,
    color: C.ink,
  },
  audioRow: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 30,
    marginBottom: 4,
  },
  audioCard: {
    flex: 1,
    backgroundColor: C.creamSurface,
    borderWidth: 1,
    borderColor: C.borderLight,
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 14,
  },
  audioIconRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.3,
    borderColor: 'rgba(110, 142, 137, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioLabel: {
    fontFamily: F.serif,
    fontSize: 12,
    letterSpacing: 2,
    color: C.ink80,
  },
  listSection: {
    paddingHorizontal: 30,
    marginTop: 22,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 15,
    paddingHorizontal: 2,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(67, 64, 58, 0.09)',
  },
  rowItemDanger: {
    borderBottomColor: 'rgba(67, 64, 58, 0.09)',
  },
  rowIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 2,
    color: C.ink80,
  },
  rowValue: {
    fontSize: 12,
    color: C.inkMuted,
    letterSpacing: 0.5,
  },
  achievementsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    alignSelf: 'center',
    marginTop: 30,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 999,
    backgroundColor: C.teal,
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 6,
  },
  achievementsBtnText: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 2,
    color: '#F6F2E8',
  },
  versionArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 20,
  },
  versionText: {
    fontSize: 11,
    letterSpacing: 2,
    color: 'rgba(67, 64, 58, 0.4)',
  },
});
