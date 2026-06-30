import React, {useRef, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Animated,
  Easing,
  Modal,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Music, Volume2, Globe, EllipsisVertical, RotateCcw, ChevronRight, Heart} from 'lucide-react-native';
import SoundButton from '../components/SoundButton';
import {C, F} from '../theme';

type Props = {
  onClose: () => void;
  musicOn: boolean;
  musicVolume: number;
  onMusicVolumeChange: (v: number) => void;
  soundOn: boolean;
  soundVolume: number;
  onSoundVolumeChange: (v: number) => void;
  onResetProgress: () => void;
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

  useEffect(() => {
    const newX = value * SLIDER_WIDTH;
    lastX.current = newX;
    Animated.timing(panX, {
      toValue: newX,
      duration: 260,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [value, panX]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        panX.stopAnimation();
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

function MusicCard({
  musicOn,
  musicVolume,
  onMusicVolumeChange,
  onToggle,
}: {
  musicOn: boolean;
  musicVolume: number;
  onMusicVolumeChange: (v: number) => void;
  onToggle: () => void;
}) {
  return (
    <View style={styles.audioCard}>
      <SoundButton style={styles.audioIconRing} onPress={onToggle}>
        <View style={styles.musicIconWrapper}>
          <Music color={C.teal} size={24} strokeWidth={1.5} />
          {!musicOn && <View style={styles.musicStroke} />}
        </View>
      </SoundButton>
      <Text style={styles.audioLabel}>MUSIC</Text>
      <Slider
        value={musicOn ? musicVolume : 0}
        onChange={onMusicVolumeChange}
      />
    </View>
  );
}

function SoundCard({
  soundOn,
  soundVolume,
  onSoundVolumeChange,
  onToggle,
}: {
  soundOn: boolean;
  soundVolume: number;
  onSoundVolumeChange: (v: number) => void;
  onToggle: () => void;
}) {
  return (
    <View style={styles.audioCard}>
      <SoundButton style={styles.audioIconRing} onPress={onToggle} sound="none">
        <View style={styles.musicIconWrapper}>
          <Volume2 color={C.teal} size={24} strokeWidth={1.5} />
          {!soundOn && <View style={styles.musicStroke} />}
        </View>
      </SoundButton>
      <Text style={styles.audioLabel}>SOUND</Text>
      <Slider
        value={soundOn ? soundVolume : 0}
        onChange={onSoundVolumeChange}
      />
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
    <SoundButton
      style={[styles.rowItem, danger && styles.rowItemDanger]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={[styles.rowLabel, danger && {color: '#B07A5E'}]}>{label}</Text>
      {value !== undefined && <Text style={styles.rowValue}>{value}</Text>}
      {!danger && <ChevronRight color="#BDB49C" size={16} strokeWidth={1.4}/>}
    </SoundButton>
  );
}

function ResetConfirmDialog({
  visible,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <View style={dlgStyles.backdrop}>
        <View style={dlgStyles.card}>
          <View style={dlgStyles.iconRing}>
            <RotateCcw color={C.clay} size={22} strokeWidth={1.4} />
          </View>
          <Text style={dlgStyles.title}>RESET PROGRESS</Text>
          <Text style={dlgStyles.body}>
            Are you sure? This will delete all your progress and lock all levels.
          </Text>
          <SoundButton style={dlgStyles.confirmBtn} onPress={onConfirm}>
            <Text style={dlgStyles.confirmBtnText}>YES, RESET</Text>
          </SoundButton>
          <SoundButton style={dlgStyles.cancelBtn} onPress={onCancel}>
            <Text style={dlgStyles.cancelBtnText}>CANCEL</Text>
          </SoundButton>
        </View>
      </View>
    </Modal>
  );
}

function CreditsDialog({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={dlgStyles.backdrop}>
        <View style={[dlgStyles.card, {paddingBottom: 32}]}>
          <View style={creditsStyles.iconRing}>
            <Heart color={C.teal} size={22} strokeWidth={1.4} />
          </View>
          <Text style={creditsStyles.title}>ALIGNER</Text>
          <Text style={dlgStyles.body}>made by</Text>
          <View style={creditsStyles.nameList}>
            <Text style={creditsStyles.name}>Tara Detlefsen</Text>
            <Text style={creditsStyles.name}>Lara Senger</Text>
            <Text style={creditsStyles.name}>Philipp Wisser</Text>
          </View>
          <SoundButton style={creditsStyles.closeBtn} onPress={onClose}>
            <Text style={dlgStyles.confirmBtnText}>CLOSE</Text>
          </SoundButton>
        </View>
      </View>
    </Modal>
  );
}

const creditsStyles = StyleSheet.create({
  iconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.3,
    borderColor: 'rgba(110, 142, 137, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: F.serif,
    fontSize: 22,
    letterSpacing: 6,
    color: C.ink,
    marginBottom: 12,
  },
  nameList: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 28,
  },
  name: {
    fontFamily: F.serif,
    fontSize: 15,
    letterSpacing: 1.5,
    color: C.inkSoft,
    textAlign: 'center',
  },
  closeBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: C.teal,
    alignItems: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 6,
  },
});

const dlgStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(40, 37, 30, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    backgroundColor: C.creamSurface,
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 20},
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 16,
  },
  iconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.3,
    borderColor: 'rgba(176, 122, 94, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: F.serif,
    fontSize: 17,
    letterSpacing: 4,
    color: C.ink,
    marginBottom: 12,
  },
  body: {
    fontSize: 13,
    lineHeight: 21,
    color: C.inkSoft,
    textAlign: 'center',
    marginBottom: 28,
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: C.clay,
    alignItems: 'center',
    shadowColor: C.clay,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 12,
  },
  confirmBtnText: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 3.5,
    color: '#F6F2E8',
  },
  cancelBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2.5,
    color: C.inkMuted,
  },
});

export default function SettingsScreen({
  onClose,
  musicOn,
  musicVolume,
  onMusicVolumeChange,
  soundOn,
  soundVolume,
  onSoundVolumeChange,
  onResetProgress,
}: Props) {
  const insets = useSafeAreaInsets();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [creditsVisible, setCreditsVisible] = useState(false);

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Close button */}
      <View style={styles.closeRow}>
        <SoundButton style={styles.iconBtn} onPress={onClose}>
          <CloseX />
        </SoundButton>
      </View>

      {/* Title */}
      <View style={styles.titleArea}>
        <Text style={styles.eyebrow}>PREFERENCES</Text>
        <Text style={styles.title}>SETTINGS</Text>
      </View>

      {/* Audio cards */}
      <View style={styles.audioRow}>
        <MusicCard
          musicOn={musicOn}
          musicVolume={musicVolume}
          onMusicVolumeChange={onMusicVolumeChange}
          onToggle={() => onMusicVolumeChange(musicOn ? 0 : musicVolume)}
        />
        <SoundCard
          soundOn={soundOn}
          soundVolume={soundVolume}
          onSoundVolumeChange={onSoundVolumeChange}
          onToggle={() => onSoundVolumeChange(soundOn ? 0 : soundVolume)}
        />
      </View>

      {/* List */}
      <View style={styles.listSection}>
        <RowItem
          icon={<Globe color={C.teal} size={20} strokeWidth={1.4}/>}
          label="LANGUAGE"
          value="English"
        />
        <RowItem icon={<EllipsisVertical color={C.teal} size={20} strokeWidth={1.4}/>} label="CREDITS" onPress={() => setCreditsVisible(true)} />
        <RowItem
          icon={<RotateCcw color={C.teal} size={20} strokeWidth={1.4}/>}
          label="RESET PROGRESS"
          danger
          onPress={() => setConfirmVisible(true)}
        />
      </View>

      {/* Version */}
      <View style={[styles.versionArea, {paddingBottom: insets.bottom + 20}]}>
        <Text style={styles.versionText}>ALIGNER&nbsp;&nbsp;·&nbsp;&nbsp;1.0.0</Text>
      </View>

      <ResetConfirmDialog
        visible={confirmVisible}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={() => {
          setConfirmVisible(false);
          onResetProgress();
        }}
      />
      <CreditsDialog
        visible={creditsVisible}
        onClose={() => setCreditsVisible(false)}
      />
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
  musicIconWrapper: {
    width: 24,
    height: 24,
  },
  musicStroke: {
    position: 'absolute',
    width: 1.5,
    height: 34,
    backgroundColor: C.teal,
    borderRadius: 1,
    top: -5,
    left: 11,
    transform: [{rotate: '-45deg'}],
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
