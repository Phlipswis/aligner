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
      <TouchableOpacity onPress={onPress} style={styles.nodeComplete}>
        <Text style={styles.nodeRomanComplete}>{roman}</Text>
      </TouchableOpacity>
    );
  }

  if (state === 'current') {
    return (
      <TouchableOpacity onPress={onPress} style={styles.nodeCurrent}>
        <Text style={styles.nodeRomanCurrent}>{roman}</Text>
      </TouchableOpacity>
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
        <TouchableOpacity style={styles.iconBtn} onPress={onBack}>
          <ChevronLeft />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={onSettings}>
          <GearSmall />
        </TouchableOpacity>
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
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.pathContent}
        showsVerticalScrollIndicator={false}>

        {/* Dotted center line */}
        <View style={styles.dottedLine} />

        {PRINCIPLES.map((principle, i) => {
          const state = getNodeState(i, completedCount);
          const isLeft = i % 2 === 0;

          return (
            <View key={i} style={styles.nodeRow}>
              {/* Left label */}
              {isLeft && (
                <View style={styles.labelLeft}>
                  <Text style={styles.labelText}>{principle}</Text>
                  <Text
                    style={[
                      styles.statusText,
                      state === 'current' && {color: C.clay},
                      state === 'complete' && {color: C.teal},
                      state === 'locked' && {color: '#B0A994'},
                    ]}>
                    {state === 'complete'
                      ? 'COMPLETE'
                      : state === 'current'
                      ? 'CONTINUE'
                      : 'LOCKED'}
                  </Text>
                </View>
              )}

              {/* Node */}
              <View style={styles.nodeCenter}>
                <JourneyNode
                  index={i}
                  state={state}
                  onPress={() => state !== 'locked' && onLevel(i)}
                />
              </View>

              {/* Right label */}
              {!isLeft && (
                <View style={styles.labelRight}>
                  <Text style={styles.labelText}>{principle}</Text>
                  <Text
                    style={[
                      styles.statusText,
                      state === 'current' && {color: C.clay},
                      state === 'complete' && {color: C.teal},
                      state === 'locked' && {color: '#B0A994'},
                    ]}>
                    {state === 'complete'
                      ? 'COMPLETE'
                      : state === 'current'
                      ? 'CONTINUE'
                      : 'LOCKED'}
                  </Text>
                </View>
              )}

              {/* Placeholder for non-label side */}
              {isLeft && <View style={styles.labelRight} />}
              {!isLeft && <View style={styles.labelLeft} />}
            </View>
          );
        })}
      </ScrollView>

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

function ChevronLeft() {
  return (
    <View style={{width: 20, height: 20, alignItems: 'center', justifyContent: 'center'}}>
      <View
        style={{
          width: 1.5,
          height: 12,
          backgroundColor: C.ink80,
          position: 'absolute',
          transform: [{rotate: '-45deg'}, {translateY: -4}],
          borderRadius: 1,
        }}
      />
      <View
        style={{
          width: 1.5,
          height: 12,
          backgroundColor: C.ink80,
          position: 'absolute',
          transform: [{rotate: '45deg'}, {translateY: 4}],
          borderRadius: 1,
        }}
      />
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
    top: 40,
    bottom: 30,
    width: 0,
    borderLeftWidth: 2,
    borderLeftColor: '#CBC3AC',
    borderStyle: 'dashed',
    zIndex: 1,
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    zIndex: 2,
  },
  nodeCenter: {
    width: 80,
    alignItems: 'center',
    zIndex: 3,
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
  homeIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(67, 64, 58, 0.25)',
  },
});
