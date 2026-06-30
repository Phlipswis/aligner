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
    title: 'Guides attention naturally',
    body: 'Deliberate flow leads users through content without confusion or effort.',
  },
  {
    color: C.clay,
    title: 'Improves storytelling',
    body: 'Sequential arrangement helps communicate a clear narrative arc.',
  },
  {
    color: C.dustyBlue,
    title: 'Increases conversions',
    body: 'Designs that lead the eye toward a call-to-action drive measurably higher results.',
  },
];

function ShapeComposition() {
  const arrowColor = 'rgba(110,142,137,0.7)';
  const WP_R = 15;
  // 4 waypoints forming a clean Z: top-left → top-right → bottom-left → bottom-right
  const wp = [
    {x: 55,  y: 52},
    {x: 320, y: 52},
    {x: 55,  y: 161},
    {x: 320, y: 161},
  ];
  const arrowPairs: [number, number][] = [[0, 1], [1, 2], [2, 3]];
  return (
    <View style={[StyleSheet.absoluteFill, {alignItems: 'center'}]}>
      <View style={{width: 375, height: 220}}>
        {/* Directional arrows — same pattern as the game's hint diagram */}
        {arrowPairs.map(([a, b], i) => {
          const dx = wp[b].x - wp[a].x;
          const dy = wp[b].y - wp[a].y;
          const len = Math.sqrt(dx * dx + dy * dy);
          const elen = Math.max(0, len - 2 * WP_R);
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          const mx = (wp[a].x + wp[b].x) / 2;
          const my = (wp[a].y + wp[b].y) / 2;
          return (
            <View key={i} style={{
              position: 'absolute',
              left: mx - elen / 2,
              top: my - 4,
              width: elen,
              height: 8,
              transform: [{rotate: `${angle}deg`}],
            }}>
              <View style={{position: 'absolute', left: 4, top: 3.25, width: elen - 8, height: 1.5, backgroundColor: arrowColor}} />
            </View>
          );
        })}
        {/* Waypoint shapes at each Z corner */}
        <View style={{position: 'absolute', left: 40, top: 37, width: 30, height: 30, borderRadius: 15, backgroundColor: C.clay}} />
        <View style={{position: 'absolute', left: 305, top: 37, width: 30, height: 30, borderRadius: 8,  backgroundColor: C.tealLight}} />
        <View style={{position: 'absolute', left: 40, top: 146, width: 30, height: 30, borderRadius: 15, backgroundColor: C.sage}} />
        <View style={{position: 'absolute', left: 296, top: 152, width: 48, height: 18, borderRadius: 9,  backgroundColor: C.sand}} />
      </View>
    </View>
  );
}

export default function MovementCompleteScreen({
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

          <Text style={styles.principleTitle}>MOVEMENT</Text>

          <Text style={styles.body}>
            The eye is never still. By arranging elements intentionally, a
            designer guides attention from the headline to supporting details
            to the call-to-action turning a layout into a story.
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
