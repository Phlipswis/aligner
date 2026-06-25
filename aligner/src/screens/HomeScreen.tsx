import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import MonumentMotif from '../components/MonumentMotif';
import {C, F} from '../theme';

type Props = {
  onBegin: () => void;
  onSettings: () => void;
};

const {width} = Dimensions.get('window');


export default function HomeScreen({onBegin, onSettings}: Props) {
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
        <TouchableOpacity style={styles.beginButton} onPress={onBegin} activeOpacity={0.75}>
          <Text style={styles.beginText}>BEGIN</Text>
        </TouchableOpacity>

        <View style={styles.spacerBottom} />
      </View>

      {/* Bottom nav */}
      <View style={[styles.bottomNav, {paddingBottom: insets.bottom + 16}]}>
        <TouchableOpacity onPress={onSettings} hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <GearIcon color="rgba(67, 64, 58, 0.62)" />
        </TouchableOpacity>
        <TouchableOpacity hitSlop={{top: 12, bottom: 12, left: 20, right: 20}}>
          <MusicNoteIcon color="rgba(67, 64, 58, 0.62)" />
        </TouchableOpacity>
      </View>

      {/* Home indicator */}
      <View style={[styles.homeIndicator, {bottom: insets.bottom > 0 ? insets.bottom - 4 : 9}]} />
    </View>
  );
}

function GearIcon({color}: {color: string}) {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <View style={{width: 24, height: 24, alignItems: 'center', justifyContent: 'center'}}>
      {rays.map(deg => {
        const rad = (deg * Math.PI) / 180;
        const r = 8;
        return (
          <View
            key={deg}
            style={{
              position: 'absolute',
              width: 3,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: color,
              left: 10.5 + Math.cos(rad) * r,
              top: 10.5 + Math.sin(rad) * r,
            }}
          />
        );
      })}
      <View style={{width: 7, height: 7, borderRadius: 3.5, borderWidth: 1.4, borderColor: color}} />
    </View>
  );
}

function MusicNoteIcon({color}: {color: string}) {
  return (
    <View style={{width: 24, height: 24}}>
      <View
        style={{
          position: 'absolute',
          left: 4,
          bottom: 3,
          width: 7,
          height: 7,
          borderRadius: 3.5,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 14,
          bottom: 3,
          width: 7,
          height: 7,
          borderRadius: 3.5,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 9,
          top: 3,
          width: 1.4,
          height: 14,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 1,
          top: 1,
          width: 1.4,
          height: 12,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 9,
          top: 3,
          width: 10,
          height: 1.4,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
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
  homeIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(67, 64, 58, 0.28)',
    zIndex: 5,
  },
});
