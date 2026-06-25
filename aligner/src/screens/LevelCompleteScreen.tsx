import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {C, F} from '../theme';

type Props = {
  score: number;
  principleIndex: number;
  onContinue: () => void;
  onReplay: () => void;
};

const EFFECTS = [
  {
    color: C.teal,
    title: 'Clearer hierarchy',
    body: 'Separation lets the eye group and rank elements without effort.',
  },
  {
    color: C.clay,
    title: 'Stronger focus',
    body: 'Emptiness around an object pulls attention straight to it.',
  },
  {
    color: C.dustyBlue,
    title: 'A calmer, premium feel',
    body: 'Generous spacing reads as considered, quiet and high-quality.',
  },
];

function ShapeComposition() {
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Circle teal */}
      <View
        style={{
          position: 'absolute',
          left: 54,
          top: 90,
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: C.tealLight,
        }}
      />
      {/* Triangle sage */}
      <View
        style={{
          position: 'absolute',
          left: 280,
          top: 74,
          width: 0,
          height: 0,
          borderLeftWidth: 23,
          borderRightWidth: 23,
          borderBottomWidth: 44,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: C.sage,
        }}
      />
      {/* Clay circle */}
      <View
        style={{
          position: 'absolute',
          left: 184,
          top: 142,
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: C.clay,
          opacity: 0.9,
        }}
      />
      {/* Blue square */}
      <View
        style={{
          position: 'absolute',
          left: 70,
          top: 192,
          width: 38,
          height: 38,
          borderRadius: 9,
          backgroundColor: C.dustyBlue,
          transform: [{rotate: '-7deg'}],
        }}
      />
      {/* Teal bar */}
      <View
        style={{
          position: 'absolute',
          left: 252,
          top: 200,
          width: 68,
          height: 18,
          borderRadius: 10,
          backgroundColor: C.teal,
        }}
      />
    </View>
  );
}

export default function LevelCompleteScreen({
  score,
  principleIndex,
  onContinue,
  onReplay,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Composition panel at top */}
      <View style={styles.compositionPanel}>
        {/* Status bar area */}
        <View style={styles.statusBar} />
        <ShapeComposition />
      </View>

      {/* Explanation card — overlaps composition */}
      <View style={styles.card}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.cardContent,
            {paddingBottom: insets.bottom + 20},
          ]}>
          {/* Header row */}
          <View style={styles.cardHeader}>
            <View style={styles.completeBadge}>
              <View style={styles.checkCircle}>
                <CheckSmall />
              </View>
              <Text style={styles.completeLabel}>LEVEL COMPLETE</Text>
            </View>
            <Text style={styles.matchScore}>{score}% MATCH</Text>
          </View>

          {/* Principle heading */}
          <Text style={styles.principleTitle}>WHITE SPACE</Text>

          {/* Explanation body */}
          <Text style={styles.body}>
            The empty area around and between elements is not wasted space. By
            giving each shape room to breathe, the composition becomes calmer
            and every element reads on its own.
          </Text>

          {/* Effects */}
          <Text style={styles.effectsLabel}>POTENTIAL EFFECTS</Text>

          {EFFECTS.map((effect, i) => (
            <View key={i} style={styles.effectRow}>
              <View style={[styles.effectDot, {backgroundColor: effect.color}]} />
              <View style={styles.effectText}>
                <Text style={styles.effectTitle}>{effect.title}</Text>
                <Text style={styles.effectBody}>{effect.body}</Text>
              </View>
            </View>
          ))}

          <View style={styles.spacer} />

          {/* CTA */}
          <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueBtnText}>CONTINUE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.replayBtn} onPress={onReplay}>
            <Text style={styles.replayBtnText}>REPLAY LEVEL</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Home indicator */}
      <View
        style={[
          styles.homeIndicator,
          {bottom: insets.bottom > 0 ? insets.bottom - 4 : 9},
        ]}
      />
    </View>
  );
}

function CheckSmall() {
  return (
    <View style={{width: 12, height: 12, alignItems: 'center', justifyContent: 'center'}}>
      <View
        style={{
          position: 'absolute',
          left: 1,
          top: 7,
          width: 4,
          height: 1.5,
          backgroundColor: '#F6F2E8',
          transform: [{rotate: '45deg'}],
          borderRadius: 1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 3,
          top: 4,
          width: 7,
          height: 1.5,
          backgroundColor: '#F6F2E8',
          transform: [{rotate: '-45deg'}],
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
  compositionPanel: {
    height: 280,
    backgroundColor: '#EFE8D9',
    overflow: 'hidden',
    flexShrink: 0,
  },
  statusBar: {
    height: 20,
  },
  card: {
    flex: 1,
    backgroundColor: C.creamSurface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -30,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -12},
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  cardContent: {
    padding: 28,
    paddingTop: 28,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeLabel: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2.5,
    color: C.teal,
  },
  matchScore: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 1.3,
    color: C.ink80,
  },
  principleTitle: {
    fontFamily: F.serif,
    fontSize: 30,
    letterSpacing: 5.4,
    paddingLeft: 5,
    color: C.ink,
    marginBottom: 12,
  },
  body: {
    fontSize: 14,
    lineHeight: 24,
    color: C.inkSoft,
    marginBottom: 20,
  },
  effectsLabel: {
    fontSize: 9,
    letterSpacing: 3,
    color: C.inkMuted,
    marginBottom: 4,
  },
  effectRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    marginTop: 14,
  },
  effectDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 5,
    flexShrink: 0,
  },
  effectText: {
    flex: 1,
  },
  effectTitle: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 0.8,
    color: C.ink,
  },
  effectBody: {
    fontSize: 12,
    lineHeight: 18,
    color: C.inkMuted,
    marginTop: 2,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
  continueBtn: {
    width: '100%',
    paddingVertical: 17,
    borderRadius: 999,
    backgroundColor: C.teal,
    alignItems: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 14},
    shadowOpacity: 0.7,
    shadowRadius: 16,
    elevation: 8,
  },
  continueBtnText: {
    fontFamily: F.serif,
    fontSize: 14,
    letterSpacing: 4,
    color: '#F6F2E8',
  },
  replayBtn: {
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 8,
  },
  replayBtnText: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2.5,
    color: C.inkMuted,
  },
  homeIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(67, 64, 58, 0.25)',
  },
});
