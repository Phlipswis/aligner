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
    title: 'Professional appearance',
    body: 'Balanced layouts signal care and craft, increasing viewer trust.',
  },
  {
    color: C.clay,
    title: 'Better readability',
    body: 'Good alignment creates visual relationships that make information easier to parse.',
  },
  {
    color: C.dustyBlue,
    title: 'Easier navigation',
    body: 'Structured layouts let users find what they need without effort.',
  },
];

function ShapeComposition() {
  return (
    <View style={[StyleSheet.absoluteFill, {alignItems: 'center'}]}>
      <View style={{width: 375, height: 220}}>
        {/* Centre axis */}
        <View style={{position: 'absolute', left: '50%', marginLeft: -1, top: 22, bottom: 0, width: 1, backgroundColor: 'rgba(67,64,58,0.12)'}} />
        {/* Left: one large circle + one bar (heavy single side) */}
        <View style={{position: 'absolute', left: 50, top: 42, width: 76, height: 76, borderRadius: 38, backgroundColor: C.tealLight}} />
        <View style={{position: 'absolute', left: 52, top: 140, width: 72, height: 14, borderRadius: 7, backgroundColor: C.clay}} />
        {/* Right: square + small circle + long bar (three together balance the one large) */}
        <View style={{position: 'absolute', left: 222, top: 52, width: 54, height: 54, borderRadius: 13, backgroundColor: C.dustyBlue, transform: [{rotate: '7deg'}]}} />
        <View style={{position: 'absolute', left: 286, top: 62, width: 30, height: 30, borderRadius: 15, backgroundColor: C.sage}} />
        <View style={{position: 'absolute', left: 218, top: 140, width: 100, height: 14, borderRadius: 7, backgroundColor: C.sand}} />
      </View>
    </View>
  );
}

export default function BalanceAlignmentCompleteScreen({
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

          <Text style={styles.principleTitle}>BALANCE &{'\n'}ALIGNMENT</Text>

          <Text style={styles.body}>
            Visual weight does not mean physical weight. By distributing
            elements so no single side feels heavier, the composition becomes
            stable and professional. The eye moves through it with ease.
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
