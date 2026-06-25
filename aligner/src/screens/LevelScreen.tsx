import React, {useRef, useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Animated,
  LayoutChangeEvent,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {C, F} from '../theme';

type Props = {
  onBack: () => void;
  onComplete: (score: number) => void;
  principleIndex: number;
};

type ShapeType = 'circle' | 'triangle' | 'roundedSquare' | 'bar';

type ShapeConfig = {
  id: string;
  type: ShapeType;
  color: string;
  size: {w: number; h: number};
  startPct: {x: number; y: number};
  targetPct: {x: number; y: number};
};

const SHAPES: ShapeConfig[] = [
  {
    id: 'circle',
    type: 'circle',
    color: C.tealLight,
    size: {w: 60, h: 60},
    startPct: {x: 0.06, y: 0.06},
    targetPct: {x: 0.12, y: 0.58},
  },
  {
    id: 'triangle',
    type: 'triangle',
    color: C.sage,
    size: {w: 64, h: 56},
    startPct: {x: 0.25, y: 0.04},
    targetPct: {x: 0.60, y: 0.10},
  },
  {
    id: 'square',
    type: 'roundedSquare',
    color: C.dustyBlue,
    size: {w: 54, h: 54},
    startPct: {x: 0.06, y: 0.30},
    targetPct: {x: 0.68, y: 0.45},
  },
  {
    id: 'bar',
    type: 'bar',
    color: C.sand,
    size: {w: 96, h: 24},
    startPct: {x: 0.10, y: 0.54},
    targetPct: {x: 0.28, y: 0.80},
  },
];

const SNAP_THRESHOLD = 45;
const MAX_DIST_FACTOR = 0.45;

function computeScore(
  pans: Record<string, {x: number; y: number}>,
  shapes: ShapeConfig[],
  cw: number,
  ch: number,
): number {
  if (cw === 0 || ch === 0) return 0;
  const maxDist = Math.sqrt((cw * MAX_DIST_FACTOR) ** 2 + (ch * MAX_DIST_FACTOR) ** 2);
  const scores = shapes.map(s => {
    const pos = pans[s.id] ?? {x: s.startPct.x * cw, y: s.startPct.y * ch};
    const cx = pos.x + s.size.w / 2;
    const cy = pos.y + s.size.h / 2;
    const tx = s.targetPct.x * cw + s.size.w / 2;
    const ty = s.targetPct.y * ch + s.size.h / 2;
    const dist = Math.sqrt((cx - tx) ** 2 + (cy - ty) ** 2);
    return Math.max(0, 100 - (dist / maxDist) * 100);
  });
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

function isTooTight(
  pans: Record<string, {x: number; y: number}>,
  shapes: ShapeConfig[],
): boolean {
  const positions = shapes.map(s => ({
    cx: (pans[s.id]?.x ?? s.startPct.x * 300) + s.size.w / 2,
    cy: (pans[s.id]?.y ?? s.startPct.y * 400) + s.size.h / 2,
  }));
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const dx = positions[i].cx - positions[j].cx;
      const dy = positions[i].cy - positions[j].cy;
      if (Math.sqrt(dx * dx + dy * dy) < 80) return true;
    }
  }
  return false;
}

function ShapeView({type, color, size}: {type: ShapeType; color: string; size: {w: number; h: number}}) {
  if (type === 'circle') {
    return (
      <View
        style={{
          width: size.w,
          height: size.h,
          borderRadius: size.w / 2,
          backgroundColor: color,
        }}
      />
    );
  }
  if (type === 'triangle') {
    return (
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: size.w / 2,
          borderRightWidth: size.w / 2,
          borderBottomWidth: size.h,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
        }}
      />
    );
  }
  if (type === 'roundedSquare') {
    return (
      <View
        style={{
          width: size.w,
          height: size.h,
          borderRadius: 12,
          backgroundColor: color,
          transform: [{rotate: '8deg'}],
        }}
      />
    );
  }
  // bar
  return (
    <View
      style={{
        width: size.w,
        height: size.h,
        borderRadius: size.h / 2,
        backgroundColor: color,
      }}
    />
  );
}

type DraggableShapeProps = {
  config: ShapeConfig;
  canvasWidth: number;
  canvasHeight: number;
  onPositionChange: (id: string, pos: {x: number; y: number}) => void;
  isDraggingThis: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: (id: string) => void;
  isOnTarget: boolean;
  initialPos: {x: number; y: number};
};

function DraggableShape({
  config,
  canvasWidth,
  canvasHeight,
  onPositionChange,
  isDraggingThis,
  onDragStart,
  onDragEnd,
  isOnTarget,
  initialPos,
}: DraggableShapeProps) {
  const pan = useRef(new Animated.ValueXY(initialPos)).current;
  const lastPos = useRef(initialPos);

  useEffect(() => {
    pan.setValue(initialPos);
    lastPos.current = initialPos;
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset(lastPos.current);
        pan.setValue({x: 0, y: 0});
        onDragStart(config.id);
      },
      onPanResponderMove: Animated.event([null, {dx: pan.x, dy: pan.y}], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();

        const rawX = lastPos.current.x + gesture.dx;
        const rawY = lastPos.current.y + gesture.dy;

        const tx = config.targetPct.x * canvasWidth;
        const ty = config.targetPct.y * canvasHeight;
        const dist = Math.sqrt((rawX - tx) ** 2 + (rawY - ty) ** 2);

        let finalX = Math.max(0, Math.min(rawX, canvasWidth - config.size.w));
        let finalY = Math.max(0, Math.min(rawY, canvasHeight - config.size.h));

        if (dist < SNAP_THRESHOLD) {
          finalX = tx;
          finalY = ty;
        }

        pan.setValue({x: finalX, y: finalY});
        lastPos.current = {x: finalX, y: finalY};
        onPositionChange(config.id, {x: finalX, y: finalY});
        onDragEnd(config.id);
      },
    }),
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.draggable,
        {transform: pan.getTranslateTransform()},
        isDraggingThis && styles.draggingShape,
        isOnTarget && styles.onTargetShape,
      ]}>
      {isOnTarget && (
        <View style={styles.onTargetHalo} />
      )}
      <ShapeView type={config.type} color={config.color} size={config.size} />
      {isOnTarget && (
        <View style={styles.checkBadge}>
          <CheckIcon />
        </View>
      )}
    </Animated.View>
  );
}

function CheckIcon() {
  return (
    <View style={{width: 18, height: 18, alignItems: 'center', justifyContent: 'center'}}>
      <View
        style={{
          position: 'absolute',
          left: 2,
          top: 9,
          width: 5,
          height: 1.5,
          backgroundColor: '#F6F2E8',
          transform: [{rotate: '45deg'}],
          borderRadius: 1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 5,
          top: 6,
          width: 9,
          height: 1.5,
          backgroundColor: '#F6F2E8',
          transform: [{rotate: '-45deg'}],
          borderRadius: 1,
        }}
      />
    </View>
  );
}

export default function LevelScreen({onBack, onComplete, principleIndex}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [positions, setPositions] = useState<Record<string, {x: number; y: number}>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [onTargets, setOnTargets] = useState<Record<string, boolean>>({});
  const [key, setKey] = useState(0);

  const handleCanvasLayout = useCallback((e: LayoutChangeEvent) => {
    const {width, height} = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setCanvasLayout({width, height});
      const initPos: Record<string, {x: number; y: number}> = {};
      SHAPES.forEach(s => {
        initPos[s.id] = {x: s.startPct.x * width, y: s.startPct.y * height};
      });
      setPositions(initPos);
      setScore(computeScore(initPos, SHAPES, width, height));
    }
  }, []);

  const handlePositionChange = useCallback(
    (id: string, pos: {x: number; y: number}) => {
      setPositions(prev => {
        const next = {...prev, [id]: pos};
        const newScore = computeScore(next, SHAPES, canvasLayout.width, canvasLayout.height);
        setScore(newScore);

        const newOnTargets: Record<string, boolean> = {};
        SHAPES.forEach(s => {
          const p = next[s.id] ?? {x: s.startPct.x * canvasLayout.width, y: s.startPct.y * canvasLayout.height};
          const tx = s.targetPct.x * canvasLayout.width;
          const ty = s.targetPct.y * canvasLayout.height;
          const dist = Math.sqrt((p.x - tx) ** 2 + (p.y - ty) ** 2);
          newOnTargets[s.id] = dist < SNAP_THRESHOLD;
        });
        setOnTargets(newOnTargets);

        if (newScore >= 85) {
          setTimeout(() => onComplete(newScore), 600);
        }

        return next;
      });
    },
    [canvasLayout, onComplete],
  );

  const tight = isTooTight(positions, SHAPES);

  const handleReset = useCallback(() => {
    setKey(k => k + 1);
    const initPos: Record<string, {x: number; y: number}> = {};
    SHAPES.forEach(s => {
      initPos[s.id] = {
        x: s.startPct.x * canvasLayout.width,
        y: s.startPct.y * canvasLayout.height,
      };
    });
    setPositions(initPos);
    setScore(computeScore(initPos, SHAPES, canvasLayout.width, canvasLayout.height));
    setOnTargets({});
  }, [canvasLayout]);

  const targetSlots = SHAPES.map(s => ({
    left: s.targetPct.x * canvasLayout.width,
    top: s.targetPct.y * canvasLayout.height,
    width: s.size.w,
    height: s.size.h,
  }));

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={onBack}>
          <BackChevron />
        </TouchableOpacity>
        <View style={styles.chapterLabel}>
          <Text style={styles.chapterEyebrow}>CHAPTER VII</Text>
          <Text style={styles.chapterTitle}>WHITE SPACE</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn}>
          <Text style={[styles.hintText, {fontFamily: F.serif}]}>?</Text>
        </TouchableOpacity>
      </View>

      {/* Score meter */}
      <View style={styles.scoreMeter}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>SIMILARITY TO SOLUTION</Text>
          <Text style={styles.scoreValue}>
            {score}<Text style={styles.scorePct}>%</Text>
          </Text>
        </View>
        <View style={styles.scoreTrack}>
          <View style={[styles.scoreFill, {width: `${score}%`}]} />
        </View>
      </View>

      {/* Canvas */}
      <View style={styles.canvas} onLayout={handleCanvasLayout}>
        {/* Target ghost slots */}
        {canvasLayout.width > 0 &&
          targetSlots.map((slot, i) => (
            <View
              key={`target-${i}`}
              style={[
                styles.targetSlot,
                {
                  left: slot.left,
                  top: slot.top,
                  width: slot.width,
                  height: SHAPES[i].type === 'triangle' ? slot.height * 0.8 : slot.height,
                  borderRadius:
                    SHAPES[i].type === 'circle'
                      ? slot.width / 2
                      : SHAPES[i].type === 'bar'
                      ? slot.height / 2
                      : 12,
                },
              ]}>
              <Text style={styles.dropLabel}>DROP</Text>
            </View>
          ))}

        {/* TOO TIGHT indicator */}
        {tight && canvasLayout.width > 0 && (
          <View
            style={[
              styles.tooTightFrame,
              {
                left: SHAPES[0].startPct.x * canvasLayout.width - 16,
                top: SHAPES[0].startPct.y * canvasLayout.height - 16,
                width: 160,
                height: 160,
              },
            ]}>
            <View style={styles.tooTightChip}>
              <View style={styles.tooTightDot} />
              <Text style={styles.tooTightLabel}>TOO TIGHT</Text>
            </View>
          </View>
        )}

        {/* Draggable shapes */}
        {canvasLayout.width > 0 &&
          SHAPES.map((shape, i) => (
            <DraggableShape
              key={`${shape.id}-${key}`}
              config={shape}
              canvasWidth={canvasLayout.width}
              canvasHeight={canvasLayout.height}
              initialPos={{
                x: shape.startPct.x * canvasLayout.width,
                y: shape.startPct.y * canvasLayout.height,
              }}
              onPositionChange={handlePositionChange}
              isDraggingThis={draggingId === shape.id}
              onDragStart={id => setDraggingId(id)}
              onDragEnd={() => setDraggingId(null)}
              isOnTarget={!!onTargets[shape.id]}
            />
          ))}
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>Give each element room to breathe.</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.ghostBtn} onPress={handleReset}>
            <RestoreIcon />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tintedBtn}>
            <Text style={styles.tintedBtnText}>HINT</Text>
          </TouchableOpacity>
        </View>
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

function BackChevron() {
  return (
    <View style={{width: 20, height: 20, alignItems: 'center', justifyContent: 'center'}}>
      <View style={{width: 1.5, height: 12, backgroundColor: C.ink80, position: 'absolute', transform: [{rotate: '-45deg'}, {translateY: -4}], borderRadius: 1}} />
      <View style={{width: 1.5, height: 12, backgroundColor: C.ink80, position: 'absolute', transform: [{rotate: '45deg'}, {translateY: 4}], borderRadius: 1}} />
    </View>
  );
}

function RestoreIcon() {
  return (
    <View style={{width: 15, height: 15, alignItems: 'center', justifyContent: 'center'}}>
      <View style={{width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: C.ink80, borderRightColor: 'transparent'}} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFE9DC',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterLabel: {
    alignItems: 'center',
  },
  chapterEyebrow: {
    fontSize: 9,
    letterSpacing: 3,
    color: C.inkMuted,
    paddingLeft: 3,
  },
  chapterTitle: {
    fontFamily: F.serif,
    fontSize: 17,
    letterSpacing: 3,
    paddingLeft: 3,
    color: C.ink,
    marginTop: 3,
  },
  hintText: {
    fontSize: 16,
    color: C.ink,
  },
  scoreMeter: {
    paddingHorizontal: 26,
    paddingVertical: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 7,
  },
  scoreLabel: {
    fontSize: 9,
    letterSpacing: 2.5,
    color: C.inkMuted,
  },
  scoreValue: {
    fontFamily: F.serif,
    fontSize: 15,
    color: '#5D7D78',
  },
  scorePct: {
    fontSize: 10,
  },
  scoreTrack: {
    height: 6,
    borderRadius: 4,
    backgroundColor: 'rgba(67, 64, 58, 0.1)',
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: C.teal,
  },
  canvas: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 24,
    backgroundColor: '#F0EAD8',
    overflow: 'hidden',
  },
  targetSlot: {
    position: 'absolute',
    borderWidth: 1.7,
    borderStyle: 'dashed',
    borderColor: 'rgba(110, 142, 137, 0.55)',
    backgroundColor: 'rgba(110, 142, 137, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropLabel: {
    fontSize: 8,
    letterSpacing: 2,
    color: 'rgba(79, 111, 106, 0.6)',
  },
  tooTightFrame: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.clay,
    borderRadius: 20,
    backgroundColor: 'rgba(201, 138, 110, 0.07)',
    zIndex: 5,
    overflow: 'visible',
  },
  tooTightChip: {
    position: 'absolute',
    top: -14,
    right: -10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: C.clay,
    shadowColor: C.clay,
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 4,
  },
  tooTightDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#fff',
  },
  tooTightLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: '#fff',
    fontWeight: '500',
  },
  draggable: {
    position: 'absolute',
  },
  draggingShape: {
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 16},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 16,
  },
  onTargetShape: {
    zIndex: 10,
  },
  onTargetHalo: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 999,
    backgroundColor: 'rgba(110, 142, 137, 0.14)',
  },
  checkBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomArea: {
    paddingHorizontal: 26,
    paddingTop: 14,
    alignItems: 'center',
    gap: 12,
  },
  hint: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#7A7568',
    textAlign: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  ghostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(67, 64, 58, 0.2)',
  },
  ghostBtnText: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2,
    color: C.ink80,
  },
  tintedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(110, 142, 137, 0.45)',
    backgroundColor: 'rgba(110, 142, 137, 0.1)',
  },
  tintedBtnText: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2,
    color: C.tealDeep,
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
