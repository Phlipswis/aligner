import React, {useState, useCallback, useEffect} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import LevelScreen from './src/screens/LevelScreen';
import LevelCompleteScreen from './src/screens/LevelCompleteScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {useMusic} from './src/hooks/useMusic';
import {setSfxVolume} from './src/sounds/sfx';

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

  const go = useCallback((next: Screen) => setScreen(next), []);

  const handleMusicToggle = useCallback(() => setMusicOn(v => !v), []);

  const handleMusicVolumeChange = useCallback((v: number) => {
    if (v > 0) setMusicVolume(v);
    setMusicOn(v > 0);
  }, []);

  const handleSoundVolumeChange = useCallback((v: number) => {
    if (v > 0) setSoundVolume(v);
    setSoundOn(v > 0);
  }, []);

  if (screen.name === 'home') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <HomeScreen
          onBegin={() => go({name: 'journey'})}
          onSettings={() => go({name: 'settings', from: screen})}
          musicOn={musicOn}
          onMusicToggle={handleMusicToggle}
        />
      </SafeAreaProvider>
    );
  }

  if (screen.name === 'journey') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <JourneyScreen
          completedCount={completedCount}
          onBack={() => go({name: 'home'})}
          onSettings={() => go({name: 'settings', from: screen})}
          onLevel={i => go({name: 'level', principleIndex: i})}
        />
      </SafeAreaProvider>
    );
  }

  if (screen.name === 'level') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <LevelScreen
          principleIndex={screen.principleIndex}
          onBack={() => go({name: 'journey'})}
          onComplete={score => {
            go({
              name: 'levelComplete',
              score,
              principleIndex: screen.principleIndex,
            });
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (screen.name === 'levelComplete') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <LevelCompleteScreen
          score={screen.score}
          principleIndex={screen.principleIndex}
          onContinue={() => {
            setCompletedCount(c => Math.max(c, screen.principleIndex + 1));
            go({name: 'journey'});
          }}
          onReplay={() => go({name: 'level', principleIndex: screen.principleIndex})}
        />
      </SafeAreaProvider>
    );
  }

  if (screen.name === 'settings') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <SettingsScreen
          onClose={() => go(screen.from)}
          musicOn={musicOn}
          musicVolume={musicVolume}
          onMusicVolumeChange={handleMusicVolumeChange}
          soundOn={soundOn}
          soundVolume={soundVolume}
          onSoundVolumeChange={handleSoundVolumeChange}
        />
      </SafeAreaProvider>
    );
  }

  return null;
}

const _styles = StyleSheet.create({
  root: {flex: 1},
});
