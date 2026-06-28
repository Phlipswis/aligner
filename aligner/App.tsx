import React, {useState, useCallback, useEffect} from 'react';
import {Animated, StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import LevelScreen from './src/screens/LevelScreen';
import LevelCompleteScreen from './src/screens/LevelCompleteScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {useMusic} from './src/hooks/useMusic';
import {setSfxVolume} from './src/sounds/sfx';
import {useBeginTransition, TRANSITION_CFG, type BtnCenter} from './src/hooks/useBeginTransition';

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

  const go = useCallback((next: Screen) => setScreen(next), []);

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

        {/* Home — fades out during begin transition */}
        {screen.name === 'home' && (
          <Animated.View style={[StyleSheet.absoluteFill, {opacity: homeOpacity}]}>
            <HomeScreen
              onBegin={handleBegin}
              onSettings={() => go({name: 'settings', from: screen})}
              musicOn={musicOn}
              onMusicToggle={handleMusicToggle}
            />
          </Animated.View>
        )}

        {/* Journey — pre-mounted during transition (active=true) so it exists
            behind the circle before phase 2 starts. After the transition,
            kept alive by screen.name === 'journey'. */}
        {(active || screen.name === 'journey') && (
          <Animated.View style={[StyleSheet.absoluteFill, {opacity: journeyOpacity}]}>
            <JourneyScreen
              completedCount={completedCount}
              onBack={() => go({name: 'home'})}
              onSettings={() => go({name: 'settings', from: screen})}
              onLevel={i => go({name: 'level', principleIndex: i})}
            />
          </Animated.View>
        )}

        {/* Other screens — no transition animation */}
        {screen.name === 'level' && (
          <View style={StyleSheet.absoluteFill}>
            <LevelScreen
              principleIndex={screen.principleIndex}
              onBack={() => go({name: 'journey'})}
              onComplete={score =>
                go({name: 'levelComplete', score, principleIndex: screen.principleIndex})
              }
            />
          </View>
        )}

        {screen.name === 'levelComplete' && (
          <View style={StyleSheet.absoluteFill}>
            <LevelCompleteScreen
              score={screen.score}
              principleIndex={screen.principleIndex}
              onContinue={() => {
                setCompletedCount(c => Math.max(c, screen.principleIndex + 1));
                go({name: 'journey'});
              }}
              onReplay={() => go({name: 'level', principleIndex: screen.principleIndex})}
            />
          </View>
        )}

        {screen.name === 'settings' && (
          <View style={StyleSheet.absoluteFill}>
            <SettingsScreen
              onClose={() => go(screen.from)}
              musicOn={musicOn}
              musicVolume={musicVolume}
              onMusicVolumeChange={handleMusicVolumeChange}
              soundOn={soundOn}
              soundVolume={soundVolume}
              onSoundVolumeChange={handleSoundVolumeChange}
            />
          </View>
        )}

        {/* Expanding circle overlay — above all screens during the transition.
            Phase 1: expands from button size to fill screen (circleScale).
            Phase 2: fades out while journey fades in (circleOpacity). */}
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
  circle: {
    position: 'absolute',
    width:        TRANSITION_CFG.circleSize,
    height:       TRANSITION_CFG.circleSize,
    borderRadius: TRANSITION_CFG.circleSize / 2,
    backgroundColor: TRANSITION_CFG.circleColor,
  },
});
