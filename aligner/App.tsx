import React, {useState, useCallback, useEffect, useRef} from 'react';
import {Animated, StatusBar, StyleSheet, View} from 'react-native';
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

const LEVEL_COMPLETE_SCREENS = [
  EmphasisCompleteScreen,
  BalanceAlignmentCompleteScreen,
  ContrastCompleteScreen,
  RepetitionCompleteScreen,
  ProportionCompleteScreen,
  MovementCompleteScreen,
  WhiteSpaceCompleteScreen,
] as const;
import SettingsScreen from './src/screens/SettingsScreen';

const LEVEL_SCREENS = [
  EmphasisScreen,
  BalanceAlignmentScreen,
  ContrastScreen,
  RepetitionScreen,
  ProportionScreen,
  MovementScreen,
  WhiteSpaceScreen,
] as const;
import {useMusic} from './src/hooks/useMusic';
import {setSfxVolume} from './src/sounds/sfx';
import {useBeginTransition, TRANSITION_CFG, type BtnCenter} from './src/hooks/useBeginTransition';
import {C} from './src/theme';

// ── Curtain transition config ─────────────────────────────────────────────────
const CURTAIN = {
  color:    C.parchment,   // solid colour that covers the screen between routes
  coverMs:  180,           // how long it takes to cover the current screen
  revealMs: 260,           // how long it takes to reveal the next screen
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
  const [completedCount, setCompletedCount] = useState(6);
  const [musicOn, setMusicOn] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.68);
  const [soundOn, setSoundOn] = useState(true);
  const [soundVolume, setSoundVolume] = useState(0.88);

  useMusic(musicOn, musicVolume);

  useEffect(() => {
    setSfxVolume(soundOn ? soundVolume : 0);
  }, [soundOn, soundVolume]);

  const {
    active,
    center,
    circleScale,
    circleOpacity,
    homeOpacity,
    journeyOpacity,
    startTransition,
  } = useBeginTransition();

  // Raw setter — used only by the begin transition (its own animation layer).
  const go = useCallback((next: Screen) => setScreen(next), []);

  // Curtain setter — covers the screen, swaps the route, then uncovers.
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

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <View style={styles.root}>

        {/* Home — also controlled by homeOpacity during the begin transition */}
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

        {/* Journey — pre-mounted while active so the circle cross-fade has a target */}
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
                  setCompletedCount(c => Math.max(c, screen.principleIndex + 1));
                  goFade({name: 'journey'});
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
            />
          </View>
        )}

        {/* Curtain — solid parchment overlay that covers the swap point.
            Rendered above screens but below the begin-transition circle. */}
        <Animated.View
          pointerEvents="none"
          style={[styles.curtain, {opacity: curtainOpacity}]}
        />

        {/* Begin-transition circle overlay */}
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

      </View>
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
