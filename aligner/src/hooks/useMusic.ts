import {useEffect, useRef} from 'react';
import {AppState, Platform} from 'react-native';
import Sound from 'react-native-sound';

Sound.setCategory('Playback', true);

const FILENAME =
  Platform.OS === 'android' ? 'asset:/zen_music.mp3' : 'zen_music.mp3';

export function useMusic(musicOn: boolean, musicVolume: number) {
  const soundRef = useRef<Sound | null>(null);
  const latestOn = useRef(musicOn);
  const latestVolume = useRef(musicVolume);
  latestOn.current = musicOn;
  latestVolume.current = musicVolume;

  useEffect(() => {
    const s = new Sound(FILENAME, Sound.MAIN_BUNDLE, (err: unknown) => {
      if (err) {
        console.warn('Failed to load zen_music', err);
        return;
      }
      s.setNumberOfLoops(-1);
      s.setVolume(latestVolume.current);
      soundRef.current = s;
      if (latestOn.current) {
        s.play();
      }
    });
    return () => {
      soundRef.current?.stop();
      soundRef.current?.release();
      soundRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = soundRef.current;
    if (!s) return;
    s.setVolume(musicVolume);
    if (musicOn && !s.isPlaying()) {
      s.play();
    } else if (!musicOn && s.isPlaying()) {
      s.pause();
    }
  }, [musicOn, musicVolume]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', nextState => {
      const s = soundRef.current;
      if (!s) return;
      if (nextState === 'active') {
        if (latestOn.current && !s.isPlaying()) {
          s.play();
        }
      } else {
        if (s.isPlaying()) {
          s.pause();
        }
      }
    });
    return () => sub.remove();
  }, []);
}
