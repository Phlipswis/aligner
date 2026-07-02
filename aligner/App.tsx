import React, {useState, useCallback, useEffect, useRef} from 'react';
import {Animated, BackHandler, StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import EmphasisScreen from './src/screens/EmphasisScreen';
import BalanceAlignmentScreen from './src/screens/BalanceAlignmentScreen';
import ContrastScreen from './src/screens/ContrastScreen';
import RepetitionScreen from './src/screens/RepetitionScreen';
import ProportionScreen from './src/screens/ProportionScreen';
import MovementScreen from './src/screens/MovementScreen';
import WhiteSpaceScreen from './src/screens/WhiteSpaceScreen';
import EmphasisCompleteScreen from './src/screens/EmphasisCompleteScreen';
import BalanceAlignmentCompleteScreen from './src/screens/BalanceAlignmentCompleteScreen';
import ContrastCompleteScreen from './src/screens/ContrastCompleteScreen';
import RepetitionCompleteScreen from './src/screens/RepetitionCompleteScreen';
import ProportionCompleteScreen from './src/screens/ProportionCompleteScreen';
import MovementCompleteScreen from './src/screens/MovementCompleteScreen';
import WhiteSpaceCompleteScreen from './src/screens/WhiteSpaceCompleteScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import CongratulationsDialog from './src/components/CongratulationsDialog';
import {LanguageProvider} from './src/i18n/LanguageContext';
import {useMusic} from './src/hooks/useMusic';
import {setSfxVolume} from './src/sounds/sfx';
import {useBeginTransition, TRANSITION_CFG, type BtnCenter} from './src/hooks/useBeginTransition';
import {C} from './src/theme';
import {STORAGE_KEYS, loadJSON, saveJSON} from './src/storage/persistedStorage';

const LEVEL_SCREENS = [
  EmphasisScreen,
  BalanceAlignmentScreen,
  ContrastScreen,
  RepetitionScreen,
  ProportionScreen,
  MovementScreen,
  WhiteSpaceScreen,
] as const;

const LEVEL_COMPLETE_SCREENS = [
  EmphasisCompleteScreen,
  BalanceAlignmentCompleteScreen,
  ContrastCompleteScreen,
  RepetitionCompleteScreen,
  ProportionCompleteScreen,
  MovementCompleteScreen,
  WhiteSpaceCompleteScreen,
] as const;

// ── Curtain transition config ─────────────────────────────────────────────────
const CURTAIN = {
  color:    C.parchment,
  coverMs:  180,
  revealMs: 260,
} as const;
// ─────────────────────────────────────────────────────────────────────────────

type Screen =
  | {name: 'home'}
  | {name: 'journey'}
  | {name: 'level'; principleIndex: number}
  | {name: 'levelComplete'; score: number; principleIndex: number}
  | {name: 'settings'; from: Screen};

export default function App() {
  const [screen, setScreen] = useState<Screen>({name: 'home'});
  const [completedCount, setCompletedCount] = useState(0);
  const [showCongrats, setShowCongrats] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.68);
  const [soundOn, setSoundOn] = useState(true);
  const [soundVolume, setSoundVolume] = useState(0.88);
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadJSON(STORAGE_KEYS.completedCount, 0),
      loadJSON(STORAGE_KEYS.musicOn, true),
      loadJSON(STORAGE_KEYS.musicVolume, 0.68),
      loadJSON(STORAGE_KEYS.soundOn, true),
      loadJSON(STORAGE_KEYS.soundVolume, 0.88),
    ]).then(([storedCompletedCount, storedMusicOn, storedMusicVolume, storedSoundOn, storedSoundVolume]) => {
      if (cancelled) return;
      setCompletedCount(storedCompletedCount);
      setMusicOn(storedMusicOn);
      setMusicVolume(storedMusicVolume);
      setSoundOn(storedSoundOn);
      setSoundVolume(storedSoundVolume);
      hydratedRef.current = true;
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.completedCount, completedCount);
  }, [completedCount]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.musicOn, musicOn);
  }, [musicOn]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.musicVolume, musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.soundOn, soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.soundVolume, soundVolume);
  }, [soundVolume]);

  useMusic(hydrated && musicOn, musicVolume);

  useEffect(() => {
    setSfxVolume(hydrated && soundOn ? soundVolume : 0);
  }, [hydrated, soundOn, soundVolume]);

  const {
    active,
    center,
    circleScale,
    circleOpacity,
    homeOpacity,
    journeyOpacity,
    startTransition,
  } = useBeginTransition();

  const go = useCallback((next: Screen) => setScreen(next), []);

  const curtainOpacity = useRef(new Animated.Value(0)).current;
  const goFade = useCallback(
    (next: Screen) => {
      curtainOpacity.stopAnimation();
      Animated.timing(curtainOpacity, {
        toValue: 1,
        duration: CURTAIN.coverMs,
        useNativeDriver: true,
      }).start(({finished}) => {
        if (!finished) return;
        setScreen(next);
        Animated.timing(curtainOpacity, {
          toValue: 0,
          duration: CURTAIN.revealMs,
          useNativeDriver: true,
        }).start();
      });
    },
    [curtainOpacity],
  );

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'home') return false;
      if (screen.name === 'journey') { goFade({name: 'home'}); return true; }
      if (screen.name === 'level') { goFade({name: 'journey'}); return true; }
      if (screen.name === 'levelComplete') { goFade({name: 'journey'}); return true; }
      if (screen.name === 'settings') { goFade(screen.from); return true; }
      return false;
    });
    return () => handler.remove();
  }, [screen, goFade]);

  const handleBegin = useCallback(
    (btnCenter: BtnCenter) => {
      startTransition(btnCenter, () => go({name: 'journey'}));
    },
    [startTransition, go],
  );

  const handleMusicToggle = useCallback(() => setMusicOn(v => !v), []);

  const handleMusicVolumeChange = useCallback((v: number) => {
    if (v > 0) setMusicVolume(v);
    setMusicOn(v > 0);
  }, []);

  const handleSoundVolumeChange = useCallback((v: number) => {
    if (v > 0) setSoundVolume(v);
    setSoundOn(v > 0);
  }, []);

  const handleResetProgress = useCallback(() => {
    setCompletedCount(0);
    setShowCongrats(false);
  }, []);

  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <StatusBar barStyle="dark-content" />
        <View style={styles.root}>

          {screen.name === 'home' && (
            <Animated.View style={[StyleSheet.absoluteFill, {opacity: homeOpacity}]}>
              <HomeScreen
                onBegin={handleBegin}
                onSettings={() => goFade({name: 'settings', from: screen})}
                musicOn={musicOn}
                onMusicToggle={handleMusicToggle}
              />
            </Animated.View>
          )}

          {(active || screen.name === 'journey') && (
            <Animated.View style={[StyleSheet.absoluteFill, {opacity: journeyOpacity}]}>
              <JourneyScreen
                completedCount={completedCount}
                onBack={() => goFade({name: 'home'})}
                onSettings={() => goFade({name: 'settings', from: screen})}
                onLevel={i => goFade({name: 'level', principleIndex: i})}
              />
            </Animated.View>
          )}

          {screen.name === 'level' && (() => {
            const LevelScreen = LEVEL_SCREENS[screen.principleIndex] ?? WhiteSpaceScreen;
            return (
              <View style={StyleSheet.absoluteFill}>
                <LevelScreen
                  principleIndex={screen.principleIndex}
                  onBack={() => goFade({name: 'journey'})}
                  onComplete={score =>
                    goFade({name: 'levelComplete', score, principleIndex: screen.principleIndex})
                  }
                />
              </View>
            );
          })()}

          {screen.name === 'levelComplete' && (() => {
            const LevelCompleteScreen = LEVEL_COMPLETE_SCREENS[screen.principleIndex] ?? WhiteSpaceCompleteScreen;
            return (
              <View style={StyleSheet.absoluteFill}>
                <LevelCompleteScreen
                  score={screen.score}
                  principleIndex={screen.principleIndex}
                  onContinue={() => {
                    const justMastered = screen.principleIndex + 1;
                    setCompletedCount(c => Math.max(c, justMastered));
                    goFade({name: 'journey'});
                    if (justMastered >= LEVEL_COMPLETE_SCREENS.length) {
                      setShowCongrats(true);
                    }
                  }}
                  onReplay={() => goFade({name: 'level', principleIndex: screen.principleIndex})}
                />
              </View>
            );
          })()}

          {screen.name === 'settings' && (
            <View style={StyleSheet.absoluteFill}>
              <SettingsScreen
                onClose={() => goFade(screen.from)}
                musicOn={musicOn}
                musicVolume={musicVolume}
                onMusicVolumeChange={handleMusicVolumeChange}
                soundOn={soundOn}
                soundVolume={soundVolume}
                onSoundVolumeChange={handleSoundVolumeChange}
                onResetProgress={handleResetProgress}
              />
            </View>
          )}

          <Animated.View
            pointerEvents="none"
            style={[styles.curtain, {opacity: curtainOpacity}]}
          />

          {active && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.circle,
                {
                  left:    center.x - TRANSITION_CFG.circleSize / 2,
                  top:     center.y - TRANSITION_CFG.circleSize / 2,
                  opacity: circleOpacity,
                  transform: [{scale: circleScale}],
                },
              ]}
            />
          )}

          <CongratulationsDialog
            visible={showCongrats}
            onClose={() => setShowCongrats(false)}
          />

        </View>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  curtain: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: CURTAIN.color,
  },
  circle: {
    position: 'absolute',
    width:        TRANSITION_CFG.circleSize,
    height:       TRANSITION_CFG.circleSize,
    borderRadius: TRANSITION_CFG.circleSize / 2,
    backgroundColor: TRANSITION_CFG.circleColor,
  },
});
