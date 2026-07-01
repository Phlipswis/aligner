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
import {useT} from '../i18n/LanguageContext';

type Props = {
  score: number;
  principleIndex: number;
  onContinue: () => void;
  onReplay: () => void;
};

const EFFECT_COLORS = [C.teal, C.clay, C.dustyBlue];

function ShapeComposition() {
  return (
    <View style={[StyleSheet.absoluteFill, {alignItems: 'center'}]}>
      <View style={{width: 375, height: 220}}>
        {/* One element — perfectly centred with vast breathing room */}
        <View style={{
          position: 'absolute', left: 148, top: 62,
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: C.teal,
        }} />
        {/* Two distant corner accents — frame the intentional emptiness */}
        <View style={{position: 'absolute', left: 312, top: 28, width: 14, height: 14, borderRadius: 7, backgroundColor: C.tealMuted, opacity: 0.55}} />
        <View style={{position: 'absolute', left: 34, top: 164, width: 30, height: 8, borderRadius: 4, backgroundColor: C.clay, opacity: 0.45}} />
      </View>
    </View>
  );
}

export default function WhiteSpaceCompleteScreen({
  score,
  principleIndex,
  onContinue,
  onReplay,
}: Props) {
  const insets = useSafeAreaInsets();
  const t = useT('whiteSpaceComplete');

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Composition panel at top */}
      <View style={styles.compositionPanel}>
        {/* Status bar area */}
        <View style={styles.statusBar} />
        <ShapeComposition />
      </View>

      {/* Explanation card overlaps composition */}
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
                <Check size={11} color="#F6F2E8" strokeWidth={2.5} />
              </View>
              <Text style={styles.completeLabel}>{t.levelComplete}</Text>
            </View>
            <Text style={styles.matchScore}>{score}{t.matchSuffix}</Text>
          </View>

          {/* Principle heading */}
          <Text style={styles.principleTitle}>{t.principleTitle}</Text>

          {/* Explanation body */}
          <Text style={styles.body}>{t.body}</Text>

          {/* Effects */}
          <Text style={styles.effectsLabel}>{t.effectsLabel}</Text>

          {t.effects.map((effect, i) => (
            <View key={i} style={styles.effectRow}>
              <View style={[styles.effectDot, {backgroundColor: EFFECT_COLORS[i]}]} />
              <View style={styles.effectText}>
                <Text style={styles.effectTitle}>{effect.title}</Text>
                <Text style={styles.effectBody}>{effect.body}</Text>
              </View>
            </View>
          ))}

          <View style={styles.spacer} />

          {/* CTA */}
          <SoundButton style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueBtnText}>{t.continueBtn}</Text>
          </SoundButton>

          <SoundButton style={styles.replayBtn} onPress={onReplay}>
            <Text style={styles.replayBtnText}>{t.replayBtn}</Text>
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: 4,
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
    marginLeft: 'auto',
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
