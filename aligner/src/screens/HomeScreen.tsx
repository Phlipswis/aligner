import React from 'react';
import {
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

type Props = {
  onBegin: () => void;
  onSettings: () => void;
  musicOn: boolean;
  onMusicToggle: () => void;
};

const {width} = Dimensions.get('window');


export default function HomeScreen({onBegin, onSettings, musicOn, onMusicToggle}: Props) {
  const insets = useSafeAreaInsets();
  const motifHeight = 340;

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
          <Text style={styles.eyebrow}>SEVEN PRINCIPLES OF DESIGN</Text>
          <Text style={styles.wordmark}>ALIGNER</Text>
          <View style={styles.separator} />
        </View>

        <View style={styles.spacerMiddle} />

        {/* BEGIN button */}
        <SoundButton sound="transition" style={styles.beginButton} onPress={onBegin} activeOpacity={0.75}>
          <Text style={styles.beginText}>BEGIN</Text>
        </SoundButton>

        <View style={styles.spacerBottom} />
      </View>

      {/* Bottom nav */}
      <View style={[styles.bottomNav, {paddingBottom: insets.bottom + 16}]}>
        <SoundButton onPress={onSettings} hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <Bolt color="rgba(67, 64, 58, 0.62)" size={24} />
        </SoundButton>
        <SoundButton onPress={onMusicToggle} hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <View style={styles.musicIconWrapper}>
            <Music color="rgba(67, 64, 58, 0.62)" size={24} />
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
  beginButton: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1.4,
    borderColor: 'rgba(67, 64, 58, 0.45)',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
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
    width: 2,
    height: 34,
    backgroundColor: 'rgba(67, 64, 58, 0.62)',
    borderRadius: 1,
    top: -5,
    left: 11,
    transform: [{rotate: '-45deg'}],
  },
});
