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
import {Music, Volume2, Globe, EllipsisVertical, RotateCcw, ChevronRight, Heart, Check} from 'lucide-react-native';
import SoundButton from '../components/SoundButton';
import {C, F} from '../theme';
import {useT, useLanguage} from '../i18n/LanguageContext';
import type {Language} from '../i18n/translations';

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

const THUMB_SIZE = 16;

function Slider({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const usableWidth = Math.max(trackWidth - THUMB_SIZE, 0);
  const usableWidthRef = useRef(usableWidth);
  usableWidthRef.current = usableWidth;

  const panX = useRef(new Animated.Value(0)).current;
  const lastX = useRef(0);

  useEffect(() => {
    const newX = value * usableWidth;
    lastX.current = newX;
    Animated.timing(panX, {
      toValue: newX,
      duration: 260,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [value, usableWidth, panX]);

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
        const w = usableWidthRef.current;
        const raw = Math.max(0, Math.min(lastX.current + g.dx, w));
        panX.setValue(raw);
        lastX.current = raw;
        onChange(w > 0 ? raw / w : 0);
      },
    }),
  ).current;

  const clampRange = Math.max(usableWidth, 1);

  // Thumb stays within [0, usableWidth] so its 16px box never crosses the
  // track's own edges; the fill extends to the thumb's centre.
  const fillWidth = panX.interpolate({
    inputRange: [0, clampRange],
    outputRange: [THUMB_SIZE / 2, clampRange + THUMB_SIZE / 2],
    extrapolate: 'clamp',
  });

  const thumbLeft = panX.interpolate({
    inputRange: [0, clampRange],
    outputRange: [0, clampRange],
    extrapolate: 'clamp',
  });

  return (
    <View style={slStyles.container}>
      <View
        style={slStyles.track}
        onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}>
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
    width: '100%',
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
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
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
  const t = useT('settings');
  return (
    <View style={styles.audioCard}>
      <SoundButton style={styles.audioIconRing} onPress={onToggle}>
        <View style={styles.musicIconWrapper}>
          <Music color={C.teal} size={24} strokeWidth={1.5} />
          {!musicOn && <View style={styles.musicStroke} />}
        </View>
      </SoundButton>
      <Text style={styles.audioLabel}>{t.music}</Text>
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
  const t = useT('settings');
  return (
    <View style={styles.audioCard}>
      <SoundButton style={styles.audioIconRing} onPress={onToggle} sound="none">
        <View style={styles.musicIconWrapper}>
          <Volume2 color={C.teal} size={24} strokeWidth={1.5} />
          {!soundOn && <View style={styles.musicStroke} />}
        </View>
      </SoundButton>
      <Text style={styles.audioLabel}>{t.sound}</Text>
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
  const t = useT('settings');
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
          <Text style={dlgStyles.title}>{t.resetDialog.title}</Text>
          <Text style={dlgStyles.body}>{t.resetDialog.body}</Text>
          <SoundButton style={dlgStyles.confirmBtn} onPress={onConfirm}>
            <Text style={dlgStyles.confirmBtnText}>{t.resetDialog.confirm}</Text>
          </SoundButton>
          <SoundButton style={dlgStyles.cancelBtn} onPress={onCancel}>
            <Text style={dlgStyles.cancelBtnText}>{t.resetDialog.cancel}</Text>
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
  const t = useT('settings');
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={dlgStyles.backdrop}>
        <View style={[dlgStyles.card, {paddingBottom: 32}]}>
          <View style={creditsStyles.iconRing}>
            <Heart color={C.teal} size={22} strokeWidth={1.4} />
          </View>
          <Text style={creditsStyles.title}>{t.creditsDialog.title}</Text>
          <Text style={dlgStyles.body}>{t.creditsDialog.madeBy}</Text>
          <View style={creditsStyles.nameList}>
            <Text style={creditsStyles.name}>Tara Detlefsen</Text>
            <Text style={creditsStyles.name}>Lara Senger</Text>
            <Text style={creditsStyles.name}>Philipp Wisser</Text>
          </View>
          <SoundButton style={creditsStyles.closeBtn} onPress={onClose}>
            <Text style={dlgStyles.confirmBtnText}>{t.creditsDialog.close}</Text>
          </SoundButton>
        </View>
      </View>
    </Modal>
  );
}

function LanguageDialog({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const t = useT('settings');
  const {language, setLanguage} = useLanguage();

  const OPTIONS: {code: Language; label: string}[] = [
    {code: 'en', label: 'English'},
    {code: 'de', label: 'Deutsch'},
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={dlgStyles.backdrop}>
        <View style={[dlgStyles.card, {paddingBottom: 32}]}>
          <View style={dlgStyles.iconRing}>
            <Globe color={C.teal} size={22} strokeWidth={1.4} />
          </View>
          <Text style={creditsStyles.title}>{t.languageDialog.title}</Text>
          <Text style={dlgStyles.body}>{t.languageDialog.body}</Text>
          <View style={languageStyles.optionList}>
            {OPTIONS.map(opt => {
              const selected = opt.code === language;
              return (
                <SoundButton
                  key={opt.code}
                  style={[languageStyles.optionRow, selected && languageStyles.optionRowSelected]}
                  onPress={() => setLanguage(opt.code)}
                  activeOpacity={0.7}>
                  <Text style={[languageStyles.optionLabel, selected && languageStyles.optionLabelSelected]}>
                    {opt.label}
                  </Text>
                  <View style={[languageStyles.checkRing, selected && languageStyles.checkRingSelected]}>
                    {selected && <Check size={12} color="#F6F2E8" strokeWidth={2.5} />}
                  </View>
                </SoundButton>
              );
            })}
          </View>
          <SoundButton style={creditsStyles.closeBtn} onPress={onClose}>
            <Text style={dlgStyles.confirmBtnText}>{t.languageDialog.close}</Text>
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

const languageStyles = StyleSheet.create({
  optionList: {
    width: '100%',
    gap: 10,
    marginBottom: 24,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.borderLight,
    backgroundColor: C.parchment,
  },
  optionRowSelected: {
    borderColor: 'rgba(110, 142, 137, 0.5)',
    backgroundColor: 'rgba(110, 142, 137, 0.1)',
  },
  optionLabel: {
    fontFamily: F.serif,
    fontSize: 14,
    letterSpacing: 1,
    color: C.ink80,
  },
  optionLabelSelected: {
    color: C.tealDeep,
  },
  checkRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.3,
    borderColor: 'rgba(67, 64, 58, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRingSelected: {
    borderWidth: 0,
    backgroundColor: C.teal,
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
    textAlign: 'center',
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
  const [languageVisible, setLanguageVisible] = useState(false);
  const t = useT('settings');
  const {language} = useLanguage();
  const languageLabel = language === 'de' ? 'Deutsch' : 'English';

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
        <Text style={styles.eyebrow}>{t.eyebrow}</Text>
        <Text style={styles.title}>{t.title}</Text>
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
          label={t.language}
          value={languageLabel}
          onPress={() => setLanguageVisible(true)}
        />
        <RowItem icon={<EllipsisVertical color={C.teal} size={20} strokeWidth={1.4}/>} label={t.credits} onPress={() => setCreditsVisible(true)} />
        <RowItem
          icon={<RotateCcw color={C.teal} size={20} strokeWidth={1.4}/>}
          label={t.resetProgress}
          danger
          onPress={() => setConfirmVisible(true)}
        />
      </View>

      {/* Version */}
      <View style={[styles.versionArea, {paddingBottom: insets.bottom + 20}]}>
        <Text style={styles.versionText}>{t.version}</Text>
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
      <LanguageDialog
        visible={languageVisible}
        onClose={() => setLanguageVisible(false)}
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
