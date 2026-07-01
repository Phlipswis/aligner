import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Music, Bolt} from 'lucide-react-native';
import MonumentMotif from '../components/MonumentMotif';
import SoundButton from '../components/SoundButton';
import {C, F} from '../theme';
import {useT} from '../i18n/LanguageContext';

type Props = {
  onBegin: (center: {x: number; y: number}) => void;
  onSettings: () => void;
  musicOn: boolean;
  onMusicToggle: () => void;
};

const {width} = Dimensions.get('window');

// ── Pulse ring config ────────────────────────────────────────────────────────
const RING = {
  count:        2,
  durationMs:   4000,                         // time for one ring to fully expand
  maxScale:     1.40,                          // how large each ring grows (× button size)
  peakOpacity:  0.45,                         // opacity at the start of each ring
  borderWidth:  1.2,
  borderColor:  'rgba(67, 64, 58, 0.55)',     // matches button border
  buttonSize:   118,                          // must match beginButton width/height
} as const;
// ─────────────────────────────────────────────────────────────────────────────

function PulseRings() {
  const anims = useRef(
    Array.from({length: RING.count}, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    const composite = Animated.parallel(
      anims.map((anim, i) =>
        Animated.sequence([
          // Stagger: each ring waits before starting its first cycle
          Animated.delay((i / RING.count) * RING.durationMs),
          Animated.loop(
            Animated.timing(anim, {
              toValue: 1,
              duration: RING.durationMs,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ),
        ]),
      ),
    );

    composite.start();
    return () => composite.stop();
  }, [anims]);

  return (
    <>
      {anims.map((anim, i) => {
        const scale = anim.interpolate({
          inputRange:  [0, 1],
          outputRange: [1, RING.maxScale],
        });
        const opacity = anim.interpolate({
          inputRange:  [0, 0.12, 1],
          outputRange: [0, RING.peakOpacity, 0],
        });
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[
              styles.ring,
              {transform: [{scale}], opacity},
            ]}
          />
        );
      })}
    </>
  );
}

export default function HomeScreen({onBegin, onSettings, musicOn, onMusicToggle}: Props) {
  const insets = useSafeAreaInsets();
  const t = useT('home');
  const motifHeight = 520;
  const beginBtnRef = useRef<View>(null);

  const handleBeginPress = () => {
    if (beginBtnRef.current) {
      beginBtnRef.current.measureInWindow((x, y, w, h) => {
        onBegin({x: x + w / 2, y: y + h / 2});
      });
    } else {
      onBegin({x: width / 2, y: Dimensions.get('window').height * 0.65});
    }
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />

      {/* Background */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.bgGradient} />
      </View>

      {/* Mountain motif at bottom */}
      <View style={[styles.motifContainer, {height: motifHeight}]}>
        <MonumentMotif containerWidth={width} containerHeight={motifHeight} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.spacerTop} />

        {/* Wordmark area */}
        <View style={styles.wordmarkArea}>
          <Text style={styles.eyebrow}>{t.eyebrow}</Text>
          <Text style={styles.wordmark}>{t.wordmark}</Text>
          <View style={styles.separator} />
        </View>

        <View style={styles.spacerMiddle} />

        {/* BEGIN button + pulse rings.
            Rings are absolute siblings behind the button, all centred within
            the wrapper by sharing the same 118×118 footprint. */}
        <View style={styles.beginWrapper}>
          <PulseRings />
          <View ref={beginBtnRef} collapsable={false}>
            <SoundButton
              sound="transition"
              style={styles.beginButton}
              onPress={handleBeginPress}
              activeOpacity={0.75}>
              <Text style={styles.beginText}>{t.begin}</Text>
            </SoundButton>
          </View>
        </View>

        <View style={styles.spacerBottom} />
      </View>

      {/* Bottom nav */}
      <View style={[styles.bottomNav, {paddingBottom: insets.bottom + 16}]}>
        <SoundButton onPress={onSettings} hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <Bolt color="rgba(67, 64, 58, 0.62)" size={22} strokeWidth={1.5} />
        </SoundButton>
        <SoundButton onPress={onMusicToggle} hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <View style={styles.musicIconWrapper}>
            <Music color="rgba(67, 64, 58, 0.62)" size={22} strokeWidth={1.5} />
            {!musicOn && <View style={styles.musicStroke} />}
          </View>
        </SoundButton>
      </View>

    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.parchment,
  },
  bgGradient: {
    flex: 1,
    backgroundColor: C.parchmentBg,
  },
  motifContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    zIndex: 2,
  },
  spacerTop: {
    height: 96,
  },
  wordmarkArea: {
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 4,
    color: C.inkMuted,
    marginBottom: 24,
    paddingLeft: 4,
  },
  wordmark: {
    fontFamily: F.serif,
    fontSize: 46,
    letterSpacing: 15,
    paddingLeft: 15,
    color: C.ink,
    lineHeight: 52,
  },
  separator: {
    width: 46,
    height: 1,
    backgroundColor: '#B9B099',
    marginTop: 28,
  },
  spacerMiddle: {
    flex: 1,
  },
  // Wrapper sizes to the button (118×118). Rings are absolute siblings
  // at the same offset, so they share the same centre point.
  beginWrapper: {
    width: RING.buttonSize,
    height: RING.buttonSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width:        RING.buttonSize,
    height:       RING.buttonSize,
    borderRadius: RING.buttonSize / 2,
    borderWidth:  RING.borderWidth,
    borderColor:  RING.borderColor,
  },
  beginButton: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1.4,
    borderColor: 'rgba(67, 64, 58, 0.45)',
    backgroundColor: C.parchment,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beginText: {
    fontFamily: F.serif,
    fontSize: 14,
    letterSpacing: 4,
    paddingLeft: 4,
    color: C.ink,
  },
  spacerBottom: {
    height: 120,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    zIndex: 3,
  },
  musicIconWrapper: {
    width: 24,
    height: 24,
  },
  musicStroke: {
    position: 'absolute',
    width: 1.5,
    height: 30,
    backgroundColor: 'rgba(67, 64, 58, 0.62)',
    borderRadius: 1,
    top: -4,
    left: 10,
    transform: [{rotate: '-45deg'}],
  },
});
