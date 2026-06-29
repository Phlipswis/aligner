import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {C, F} from '../theme';
import SoundButton from '../components/SoundButton';

type Props = {
  onBack: () => void;
  onSettings: () => void;
  onLevel: (principleIndex: number) => void;
  completedCount: number;
};

const PRINCIPLES = [
  'EMPHASIS',
  'BALANCE &\nALIGNMENT',
  'CONTRAST',
  'REPETITION',
  'PROPORTION',
  'MOVEMENT',
  'WHITE SPACE',
] as const;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

type NodeState = 'complete' | 'current' | 'locked';

function getNodeState(index: number, completedCount: number): NodeState {
  if (index < completedCount) return 'complete';
  if (index === completedCount) return 'current';
  return 'locked';
}

function JourneyNode({
  index,
  state,
  onPress,
}: {
  index: number;
  state: NodeState;
  onPress: () => void;
}) {
  const roman = ROMAN[index];

  if (state === 'complete') {
    return (
      <SoundButton onPress={onPress} style={styles.nodeComplete}>
        <Text style={styles.nodeRomanComplete}>{roman}</Text>
      </SoundButton>
    );
  }

  if (state === 'current') {
    return (
      <SoundButton onPress={onPress} style={styles.nodeCurrent}>
        <Text style={styles.nodeRomanCurrent}>{roman}</Text>
      </SoundButton>
    );
  }

  return (
    <View style={styles.nodeLocked}>
      <Text style={styles.nodeRomanLocked}>{roman}</Text>
    </View>
  );
}

export default function JourneyScreen({
  onBack,
  onSettings,
  onLevel,
  completedCount,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Header */}
      <View style={styles.header}>
        <SoundButton style={styles.iconBtn} onPress={onBack}>
          <ChevronLeft />
        </SoundButton>
        <SoundButton style={styles.iconBtn} onPress={onSettings}>
          <GearSmall />
        </SoundButton>
      </View>

      {/* Title */}
      <View style={styles.titleArea}>
        <Text style={styles.eyebrow}>YOUR JOURNEY</Text>
        <Text style={styles.title}>PRINCIPLES</Text>
        <Text style={styles.masteredLabel}>
          {completedCount}&nbsp;&nbsp;OF&nbsp;&nbsp;VII&nbsp;&nbsp;MASTERED
        </Text>
      </View>

      {/* Journey path */}
      <View style={styles.scrollArea}>
        {/* Dotted center line — outside pathContent so left:'50%' is relative to full width */}
        <View style={styles.dottedLine} pointerEvents="none" />

        <ScrollView
          contentContainerStyle={styles.pathContent}
          showsVerticalScrollIndicator={false}>

        {[...PRINCIPLES].map((_, idx) => idx).reverse().map(i => {
          const principle = PRINCIPLES[i];
          const state = getNodeState(i, completedCount);
          const isLeft = i % 2 === 0;

          const statusColor =
            state === 'current' ? C.clay
            : state === 'complete' ? C.teal
            : '#B0A994';
          const statusLabel =
            state === 'complete' ? 'COMPLETE'
            : state === 'current' ? 'CONTINUE'
            : 'LOCKED';

          const label = (
            <>
              <Text style={styles.labelText}>{principle}</Text>
              <Text style={[styles.statusText, {color: statusColor}]}>
                {statusLabel}
              </Text>
            </>
          );

          return (
            <View key={i} style={styles.nodeRow}>
              {/* Left side — always rendered first */}
              <View style={styles.labelLeft}>
                {isLeft && label}
              </View>

              {/* Node — always in the centre */}
              <View style={styles.nodeCenter}>
                <JourneyNode
                  index={i}
                  state={state}
                  onPress={() => state !== 'locked' && onLevel(i)}
                />
              </View>

              {/* Right side — always rendered last */}
              <View style={styles.labelRight}>
                {!isLeft && label}
              </View>
            </View>
          );
        })}
        </ScrollView>
      </View>

    </View>
  );
}

function ChevronLeft() {
  return (
    <View style={{width: 20, height: 20, alignItems: 'center', justifyContent: 'center'}}>
      <View style={{width: 9, height: 9, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderColor: C.ink80, transform: [{rotate: '45deg'}]}} />
    </View>
  );
}

function GearSmall() {
  return (
    <View style={{width: 20, height: 20, alignItems: 'center', justifyContent: 'center'}}>
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          borderWidth: 1.4,
          borderColor: C.ink80,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(67, 64, 58, 0.16)',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 4,
    color: C.inkMuted,
    marginBottom: 8,
    paddingLeft: 4,
  },
  title: {
    fontFamily: F.serif,
    fontSize: 25,
    letterSpacing: 7,
    paddingLeft: 7,
    color: C.ink,
  },
  masteredLabel: {
    fontFamily: F.serif,
    fontSize: 12,
    letterSpacing: 3,
    color: C.teal,
    marginTop: 9,
  },
  scrollArea: {
    flex: 1,
  },
  pathContent: {
    paddingHorizontal: 34,
    paddingVertical: 10,
    paddingBottom: 40,
    position: 'relative',
  },
  dottedLine: {
    position: 'absolute',
    left: '50%',
    marginLeft: -1,
    top: 0,
    bottom: 0,
    width: 2,
    borderLeftWidth: 2,
    borderLeftColor: '#CBC3AC',
    borderStyle: 'dashed',
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  nodeCenter: {
    width: 80,
    alignItems: 'center',
  },
  labelLeft: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: 14,
  },
  labelRight: {
    flex: 1,
    alignItems: 'flex-start',
    paddingLeft: 14,
  },
  labelText: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 1.5,
    color: C.ink80,
    textAlign: 'center',
  },
  statusText: {
    fontSize: 9,
    letterSpacing: 2.5,
    marginTop: 4,
  },
  nodeComplete: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: C.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 6,
  },
  nodeRomanComplete: {
    fontFamily: F.serif,
    fontSize: 15,
    color: '#F6F2E8',
  },
  nodeCurrent: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: C.creamSurface,
    borderWidth: 2,
    borderColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 0,
  },
  nodeRomanCurrent: {
    fontFamily: F.serif,
    fontSize: 16,
    color: C.tealDeep,
  },
  nodeLocked: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(67, 64, 58, 0.28)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeRomanLocked: {
    fontFamily: F.serif,
    fontSize: 14,
    color: 'rgba(67, 64, 58, 0.34)',
  },
});
