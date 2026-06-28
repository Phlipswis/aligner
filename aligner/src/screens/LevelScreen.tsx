import React, {useRef, useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronLeft, RotateCcw} from 'lucide-react-native';
import {C, F} from '../theme';
import SoundButton from '../components/SoundButton';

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
};

// Five shapes clustered near the center so they all start overlapping
const SHAPES: ShapeConfig[] = [
  {
    id: 'circle',
    type: 'circle',
    color: C.tealLight,
    size: {w: 60, h: 60},
    startPct: {x: 0.35, y: 0.32},
  },
  {
    id: 'triangle',
    type: 'triangle',
    color: C.sage,
    size: {w: 64, h: 56},
    startPct: {x: 0.48, y: 0.27},
  },
  {
    id: 'square',
    type: 'roundedSquare',
    color: C.dustyBlue,
    size: {w: 54, h: 54},
    startPct: {x: 0.40, y: 0.43},
  },
  {
    id: 'bar',
    type: 'bar',
    color: C.sand,
    size: {w: 96, h: 24},
    startPct: {x: 0.26, y: 0.45},
  },
  {
    id: 'dot',
    type: 'circle',
    color: C.clay,
    size: {w: 50, h: 50},
    startPct: {x: 0.44, y: 0.37},
  },
];

const TIGHT_THRESHOLD = 100;
const FINISH_BTN_TARGET = 108;
const TIGHT_PADDING = 16;
const DECAY = 0.95;

// Score = average "spread" across all pairs; 100% when every pair has distance >= TIGHT_THRESHOLD
function computeScore(
  pans: Record<string, {x: number; y: number}>,
  shapes: ShapeConfig[],
  cw: number,
  ch: number,
): number {
  if (shapes.length < 2) return 100;
  const fw = cw || 300;
  const fh = ch || 400;
  let total = 0;
  let count = 0;
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const pi = pans[shapes[i].id] ?? {x: shapes[i].startPct.x * fw, y: shapes[i].startPct.y * fh};
      const pj = pans[shapes[j].id] ?? {x: shapes[j].startPct.x * fw, y: shapes[j].startPct.y * fh};
      const cxi = pi.x + shapes[i].size.w / 2;
      const cyi = pi.y + shapes[i].size.h / 2;
      const cxj = pj.x + shapes[j].size.w / 2;
      const cyj = pj.y + shapes[j].size.h / 2;
      const dist = Math.sqrt((cxi - cxj) ** 2 + (cyi - cyj) ** 2);
      total += Math.min(1, dist / TIGHT_THRESHOLD);
      count++;
    }
  }
  return Math.round((total / count) * 100);
}

type TightBox = {left: number; top: number; right: number; bottom: number};

function getTightInfo(
  pans: Record<string, {x: number; y: number}>,
  shapes: ShapeConfig[],
  cw: number,
  ch: number,
): {isTight: boolean; box: TightBox | null} {
  const fw = cw || 300;
  const fh = ch || 400;
  const tightIds = new Set<string>();

  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const pi = pans[shapes[i].id] ?? {x: shapes[i].startPct.x * fw, y: shapes[i].startPct.y * fh};
      const pj = pans[shapes[j].id] ?? {x: shapes[j].startPct.x * fw, y: shapes[j].startPct.y * fh};
      const cxi = pi.x + shapes[i].size.w / 2;
      const cyi = pi.y + shapes[i].size.h / 2;
      const cxj = pj.x + shapes[j].size.w / 2;
      const cyj = pj.y + shapes[j].size.h / 2;
      if (Math.sqrt((cxi - cxj) ** 2 + (cyi - cyj) ** 2) < TIGHT_THRESHOLD) {
        tightIds.add(shapes[i].id);
        tightIds.add(shapes[j].id);
      }
    }
  }

  if (tightIds.size === 0) return {isTight: false, box: null};

  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  shapes.forEach(s => {
    if (!tightIds.has(s.id)) return;
    const pos = pans[s.id] ?? {x: s.startPct.x * fw, y: s.startPct.y * fh};
    left = Math.min(left, pos.x);
    top = Math.min(top, pos.y);
    right = Math.max(right, pos.x + s.size.w);
    bottom = Math.max(bottom, pos.y + s.size.h);
  });

  return {isTight: true, box: {left, top, right, bottom}};
}

function ShapeView({type, color, size}: {type: ShapeType; color: string; size: {w: number; h: number}}) {
  if (type === 'circle') {
    return (
      <View style={{width: size.w, height: size.h, borderRadius: size.w / 2, backgroundColor: color}} />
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
      <View style={{width: size.w, height: size.h, borderRadius: 12, backgroundColor: color, transform: [{rotate: '8deg'}]}} />
    );
  }
  return (
    <View style={{width: size.w, height: size.h, borderRadius: size.h / 2, backgroundColor: color}} />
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
  initialPos,
}: DraggableShapeProps) {
  const pan = useRef(new Animated.ValueXY(initialPos)).current;
  const lastPos = useRef(initialPos);
  const currentDecay = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    currentDecay.current?.stop();
    pan.setValue(initialPos);
    lastPos.current = initialPos;
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        // Snap to current animated position before picking up during a decay
        currentDecay.current?.stop();
        currentDecay.current = null;
        const curX = (pan.x as any)._value;
        const curY = (pan.y as any)._value;
        lastPos.current = {x: curX, y: curY};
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
        const clampedX = Math.max(0, Math.min(rawX, canvasWidth - config.size.w));
        const clampedY = Math.max(0, Math.min(rawY, canvasHeight - config.size.h));

        pan.setValue({x: clampedX, y: clampedY});
        lastPos.current = {x: clampedX, y: clampedY};
        onDragEnd(config.id);

        const decay = Animated.decay(pan, {
          velocity: {x: gesture.vx, y: gesture.vy},
          deceleration: DECAY,
          useNativeDriver: false,
        });
        currentDecay.current = decay;

        decay.start(() => {
          currentDecay.current = null;
          const finalX = Math.max(0, Math.min((pan.x as any)._value, canvasWidth - config.size.w));
          const finalY = Math.max(0, Math.min((pan.y as any)._value, canvasHeight - config.size.h));
          pan.setValue({x: finalX, y: finalY});
          lastPos.current = {x: finalX, y: finalY};
          onPositionChange(config.id, {x: finalX, y: finalY});
        });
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
      ]}>
      <ShapeView type={config.type} color={config.color} size={config.size} />
    </Animated.View>
  );
}

export default function LevelScreen({onBack, onComplete, principleIndex}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [positions, setPositions] = useState<Record<string, {x: number; y: number}>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [key, setKey] = useState(0);

  const finishWidthAnim = useRef(new Animated.Value(0)).current;
  const finishOpacityAnim = useRef(new Animated.Value(0)).current;
  const finishMarginAnim = finishWidthAnim.interpolate({
    inputRange: [0, FINISH_BTN_TARGET],
    outputRange: [0, 12],
    extrapolate: 'clamp',
  });

  const tightInfo = getTightInfo(positions, SHAPES, canvasLayout.width, canvasLayout.height);
  const tight = tightInfo.isTight;
  const tightBox = tightInfo.box;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(finishWidthAnim, {
        toValue: tight ? 0 : FINISH_BTN_TARGET,
        duration: tight ? 150 : 220,
        useNativeDriver: false,
      }),
      Animated.timing(finishOpacityAnim, {
        toValue: tight ? 0 : 1,
        duration: tight ? 150 : 220,
        useNativeDriver: false,
      }),
    ]).start();
  }, [tight]);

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
        setScore(computeScore(next, SHAPES, canvasLayout.width, canvasLayout.height));
        return next;
      });
    },
    [canvasLayout],
  );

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
  }, [canvasLayout]);

  const handleFinish = useCallback(() => {
    onComplete(score);
  }, [score, onComplete]);

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <SoundButton style={styles.iconBtn} onPress={onBack}>
          <ChevronLeft size={20} color={C.ink80} strokeWidth={1.4} />
        </SoundButton>
        <View style={styles.chapterLabel}>
          <Text style={styles.chapterEyebrow}>CHAPTER VII</Text>
          <Text style={styles.chapterTitle}>WHITE SPACE</Text>
        </View>
        <SoundButton style={styles.iconBtn}>
          <Text style={[styles.hintText, {fontFamily: F.serif}]}>?</Text>
        </SoundButton>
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
        {/* TOO TIGHT indicator — bounding box drawn around the actual overlapping shapes */}
        {tight && canvasLayout.width > 0 && tightBox && (
          <View
            pointerEvents="none"
            style={[
              styles.tooTightFrame,
              {
                left: tightBox.left - TIGHT_PADDING,
                top: tightBox.top - TIGHT_PADDING,
                width: tightBox.right - tightBox.left + TIGHT_PADDING * 2,
                height: tightBox.bottom - tightBox.top + TIGHT_PADDING * 2,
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
          SHAPES.map(shape => (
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
            />
          ))}
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>Give each element room to breathe.</Text>
        <View style={styles.btnRow}>
          <SoundButton style={styles.ghostBtn} onPress={handleReset}>
            <RotateCcw size={14} color={C.ink80} strokeWidth={1.4} />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </SoundButton>
          <Animated.View
            pointerEvents={tight ? 'none' : 'auto'}
            style={{
              marginLeft: finishMarginAnim,
              width: finishWidthAnim,
              overflow: 'hidden',
              opacity: finishOpacityAnim,
            }}>
            <SoundButton style={styles.finishBtn} onPress={handleFinish} sound="transition">
              <Text style={styles.finishBtnText}>FINISH</Text>
            </SoundButton>
          </Animated.View>
        </View>
      </View>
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
    backgroundColor: '#F0EAD8',
    overflow: 'hidden',
  },
  tooTightFrame: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.clay,
    borderRadius: 16,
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
    justifyContent: 'center',
    alignItems: 'center',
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
  finishBtn: {
    width: FINISH_BTN_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(110, 142, 137, 0.45)',
    backgroundColor: 'rgba(110, 142, 137, 0.1)',
  },
  finishBtnText: {
    fontFamily: F.serif,
    fontSize: 11,
    letterSpacing: 2,
    color: C.tealDeep,
  },
});
