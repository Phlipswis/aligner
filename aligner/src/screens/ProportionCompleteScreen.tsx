import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Check} from 'lucide-react-native';
import {C, F} from '../theme';
import SoundButton from '../components/SoundButton';

type Props = {
  score: number;
  principleIndex: number;
  onContinue: () => void;
  onReplay: () => void;
};

const EFFECTS = [
  {
    color: C.teal,
    title: 'Better information hierarchy',
    body: 'Proportion tells viewers which content is primary and which is secondary.',
  },
  {
    color: C.clay,
    title: 'Easier scanning',
    body: 'Well-proportioned layouts let users quickly find what they need.',
  },
  {
    color: C.dustyBlue,
    title: 'More engaging layouts',
    body: 'Varied proportions create visual rhythm and prevent monotony.',
  },
];

function ShapeComposition() {
  const BOTTOM = 152;
  const circles = [
    {left: 50,  size: 92},
    {left: 162, size: 62},
    {left: 244, size: 40},
    {left: 304, size: 22},
  ];
  return (
    <View style={[StyleSheet.absoluteFill, {alignItems: 'center'}]}>
      <View style={{width: 375, height: 220}}>
        {circles.map(({left, size}) => (
          <View key={left} style={{
            position: 'absolute',
            left,
            top: BOTTOM - size,
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: C.teal,
          }} />
        ))}
      </View>
    </View>
  );
}

export default function ProportionCompleteScreen({
  score,
  principleIndex,
  onContinue,
  onReplay,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.compositionPanel}>
        <View style={styles.statusBar} />
        <ShapeComposition />
      </View>

      <View style={styles.card}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.cardContent,
            {paddingBottom: insets.bottom + 20},
          ]}>
          <View style={styles.cardHeader}>
            <View style={styles.completeBadge}>
              <View style={styles.checkCircle}>
                <Check size={11} color="#F6F2E8" strokeWidth={2.5} />
              </View>
              <Text style={styles.completeLabel}>LEVEL COMPLETE</Text>
            </View>
            <Text style={styles.matchScore}>{score}% MATCH</Text>
          </View>

          <Text style={styles.principleTitle}>PROPORTION</Text>

          <Text style={styles.body}>
            Size is a signal. Larger elements naturally demand more attention,
            so proportion is how a designer communicates what matters most without needing a single word.
          </Text>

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

          <SoundButton style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueBtnText}>CONTINUE</Text>
          </SoundButton>

          <SoundButton style={styles.replayBtn} onPress={onReplay}>
            <Text style={styles.replayBtnText}>REPLAY LEVEL</Text>
          </SoundButton>
        </ScrollView>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.parchment,
  },
  compositionPanel: {
    height: 220,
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
});
