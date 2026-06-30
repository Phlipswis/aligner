import React, {useRef, useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Animated,
  LayoutChangeEvent,
  Pressable,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronLeft, RotateCcw} from 'lucide-react-native';
import Matter from 'matter-js';
import {C, F} from '../theme';
import SoundButton from '../components/SoundButton';
import {useShakeScramble} from '../hooks/useShakeScramble';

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

// Five shapes at starkly different sizes - the visual importance of each
// is immediately obvious. They start in the WRONG order (smallest at top,
// largest at bottom). The player must drag them into correct hierarchy:
// largest at top, smallest at bottom.
const SHAPES: ShapeConfig[] = [
  {id: 'qui',  type: 'circle',        color: C.clay,      size: {w: 22, h: 22}, startPct: {x: 0.46, y: 0.10}},
  {id: 'quat', type: 'bar',           color: C.dustyBlue, size: {w: 46, h: 12}, startPct: {x: 0.22, y: 0.24}},
  {id: 'ter',  type: 'triangle',      color: C.sage,      size: {w: 50, h: 44}, startPct: {x: 0.50, y: 0.38}},
  {id: 'sec',  type: 'roundedSquare', color: C.sand,      size: {w: 52, h: 52}, startPct: {x: 0.26, y: 0.54}},
  {id: 'hero', type: 'circle',        color: C.tealLight, size: {w: 72, h: 72}, startPct: {x: 0.46, y: 0.68}},
];

// Largest → smallest. A shape at rank i must be HIGHER on canvas (smaller y)
// than every shape at rank j > i for that pair to be "in correct order".
const RANK_ORDER = ['hero', 'sec', 'ter', 'quat', 'qui'];
const TOTAL_PAIRS = 10; // C(5,2)

// FINISH when ≥ 9 of the 10 pairwise orderings are correct.
const FINISH_CORRECT_PAIRS = 9;

const FINISH_BTN_TARGET = 108;
const WALL_T             = 80;
const FLING_SCALE        = 0.4;
const MAX_SPEED          = 30;

const BODY_OPTS: Matter.IChamferableBodyDefinition = {
  restitution: 0.85,
  frictionAir: 0.015,
  friction: 0.05,
};
const WALL_OPTS: Matter.IChamferableBodyDefinition = {
  isStatic: true,
  restitution: 0.85,
  friction: 0,
  frictionStatic: 0,
  label: 'wall',
};

type ProportionInfo = {score: number; isOrdered: boolean};

function getProportionInfo(
  pos: Record<string, {x: number; y: number}>,
): ProportionInfo {
  let correct = 0;

  for (let i = 0; i < RANK_ORDER.length; i++) {
    for (let j = i + 1; j < RANK_ORDER.length; j++) {
      // rank i shape is LARGER → should be ABOVE rank j shape (smaller y)
      const si = SHAPES.find(s => s.id === RANK_ORDER[i])!;
      const sj = SHAPES.find(s => s.id === RANK_ORDER[j])!;
      const pi = pos[RANK_ORDER[i]];
      const pj = pos[RANK_ORDER[j]];
      if (!pi || !pj) continue;
      const yi = pi.y + si.size.h / 2;
      const yj = pj.y + sj.size.h / 2;
      if (yi < yj) correct++;
    }
  }

  return {
    score: Math.round((correct / TOTAL_PAIRS) * 100),
    isOrdered: correct >= FINISH_CORRECT_PAIRS,
  };
}

function makeBody(s: ShapeConfig, cx: number, cy: number): Matter.Body {
  const {w, h} = s.size;
  let body: Matter.Body;
  if (s.type === 'circle') {
    body = Matter.Bodies.circle(cx, cy, w / 2, BODY_OPTS);
  } else if (s.type === 'triangle') {
    body = Matter.Bodies.circle(cx, cy, Math.min(w, h) * 0.44, BODY_OPTS);
  } else {
    body = Matter.Bodies.rectangle(cx, cy, w, h, BODY_OPTS);
  }
  Matter.Body.setInertia(body, Infinity);
  return body;
}

function ShapeView({
  type,
  color,
  size,
}: {
  type: ShapeType;
  color: string;
  size: {w: number; h: number};
}) {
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

export default function ProportionScreen({onBack, onComplete}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [score, setScore] = useState(0);
  const [isOrdered, setIsOrdered] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const hintAnim = useRef(new Animated.Value(0)).current;

  const shapeAnims = useRef<Record<string, Animated.ValueXY>>({});
  SHAPES.forEach(s => {
    if (!shapeAnims.current[s.id]) {
      shapeAnims.current[s.id] = new Animated.ValueXY({x: 0, y: 0});
    }
  });

  const finishW   = useRef(new Animated.Value(0)).current;
  const finishOp  = useRef(new Animated.Value(0)).current;
  const finishMgn = finishW.interpolate({
    inputRange: [0, FINISH_BTN_TARGET],
    outputRange: [0, 12],
    extrapolate: 'clamp',
  });

  const engineRef        = useRef<Matter.Engine | null>(null);
  const bodiesRef        = useRef<Record<string, Matter.Body>>({});
  const rafIdRef         = useRef(0);
  const canvasSzRef      = useRef({width: 0, height: 0});
  const canvasViewRef    = useRef<View>(null);
  const canvasOriginRef  = useRef({x: 0, y: 0});
  const lastOrderedRef   = useRef(false);
  const lastScoreTRef    = useRef(0);
  const dragRef = useRef<{
    id: string; offX: number; offY: number;
    bx: number; by: number; vx: number; vy: number; t: number;
  } | null>(null);

  useShakeScramble(bodiesRef, dragRef, setDraggingId);

  const canvasPR = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,

      onPanResponderGrant: evt => {
        const tx = evt.nativeEvent.pageX - canvasOriginRef.current.x;
        const ty = evt.nativeEvent.pageY - canvasOriginRef.current.y;
        for (let i = SHAPES.length - 1; i >= 0; i--) {
          const s = SHAPES[i];
          const body = bodiesRef.current[s.id];
          if (!body) continue;
          const sx = body.position.x - s.size.w / 2;
          const sy = body.position.y - s.size.h / 2;
          if (tx >= sx && tx <= sx + s.size.w && ty >= sy && ty <= sy + s.size.h) {
            Matter.Body.setStatic(body, true);
            dragRef.current = {
              id: s.id,
              offX: tx - body.position.x,
              offY: ty - body.position.y,
              bx: body.position.x,
              by: body.position.y,
              vx: 0, vy: 0,
              t: Date.now(),
            };
            setDraggingId(s.id);
            break;
          }
        }
      },

      onPanResponderMove: evt => {
        const d = dragRef.current;
        if (!d) return;
        const tx = evt.nativeEvent.pageX - canvasOriginRef.current.x;
        const ty = evt.nativeEvent.pageY - canvasOriginRef.current.y;
        const s = SHAPES.find(sh => sh.id === d.id)!;
        const {width, height} = canvasSzRef.current;
        const hW = s.size.w / 2;
        const hH = s.size.h / 2;
        const cx = Math.max(hW, Math.min(tx - d.offX, width  - hW));
        const cy = Math.max(hH, Math.min(ty - d.offY, height - hH));
        const now = Date.now();
        const dt  = now - d.t;
        if (dt > 0) { d.vx = (cx - d.bx) / dt; d.vy = (cy - d.by) / dt; }
        d.bx = cx; d.by = cy; d.t = now;
        const body = bodiesRef.current[d.id];
        if (body) {
          Matter.Body.setPosition(body, {x: cx, y: cy});
          shapeAnims.current[d.id]?.setValue({x: cx - s.size.w / 2, y: cy - s.size.h / 2});
        }
      },

      onPanResponderRelease: () => {
        const d = dragRef.current;
        if (!d) return;
        const body = bodiesRef.current[d.id];
        if (body) {
          const vx = Math.max(-MAX_SPEED, Math.min(d.vx * FLING_SCALE * 16, MAX_SPEED));
          const vy = Math.max(-MAX_SPEED, Math.min(d.vy * FLING_SCALE * 16, MAX_SPEED));
          Matter.Body.setStatic(body, false);
          Matter.Body.setVelocity(body, {x: vx, y: vy});
        }
        dragRef.current = null;
        setDraggingId(null);
      },

      onPanResponderTerminate: () => {
        const d = dragRef.current;
        if (!d) return;
        const body = bodiesRef.current[d.id];
        if (body) {
          Matter.Body.setStatic(body, false);
          Matter.Body.setVelocity(body, {x: 0, y: 0});
        }
        dragRef.current = null;
        setDraggingId(null);
      },
    }),
  ).current;

  useEffect(() => {
    const {width, height} = canvasLayout;
    if (!width || !height) return;

    if (engineRef.current) {
      Matter.Engine.clear(engineRef.current);
      cancelAnimationFrame(rafIdRef.current);
    }

    const engine = Matter.Engine.create({gravity: {x: 0, y: 0, scale: 0}});
    engineRef.current = engine;
    canvasSzRef.current = {width, height};

    const walls = [
      Matter.Bodies.rectangle(width / 2,           -WALL_T / 2,          width + WALL_T * 2, WALL_T,              WALL_OPTS),
      Matter.Bodies.rectangle(width / 2,            height + WALL_T / 2, width + WALL_T * 2, WALL_T,              WALL_OPTS),
      Matter.Bodies.rectangle(-WALL_T / 2,          height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
      Matter.Bodies.rectangle(width + WALL_T / 2,   height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
    ];

    const bodies: Record<string, Matter.Body> = {};
    SHAPES.forEach(s => {
      const cx = s.startPct.x * width  + s.size.w / 2;
      const cy = s.startPct.y * height + s.size.h / 2;
      bodies[s.id] = makeBody(s, cx, cy);
      shapeAnims.current[s.id]?.setValue({x: cx - s.size.w / 2, y: cy - s.size.h / 2});
    });
    bodiesRef.current = bodies;

    Matter.Composite.add(engine.world, [...walls, ...Object.values(bodies)]);

    const anims = shapeAnims.current;
    const STEP  = 1000 / 60;

    const loop = (ts: number) => {
      Matter.Engine.update(engine, STEP);

      const pos: Record<string, {x: number; y: number}> = {};
      SHAPES.forEach(s => {
        const body = bodies[s.id];
        if (!body) return;
        const px = body.position.x - s.size.w / 2;
        const py = body.position.y - s.size.h / 2;
        anims[s.id]?.setValue({x: px, y: py});
        pos[s.id] = {x: px, y: py};
      });

      if (ts - lastScoreTRef.current > 100) {
        lastScoreTRef.current = ts;
        const info = getProportionInfo(pos);
        setScore(info.score);

        if (info.isOrdered !== lastOrderedRef.current) {
          lastOrderedRef.current = info.isOrdered;
          setIsOrdered(info.isOrdered);
          Animated.parallel([
            Animated.timing(finishW, {
              toValue:  info.isOrdered ? FINISH_BTN_TARGET : 0,
              duration: info.isOrdered ? 220 : 150,
              useNativeDriver: false,
            }),
            Animated.timing(finishOp, {
              toValue:  info.isOrdered ? 1 : 0,
              duration: info.isOrdered ? 220 : 150,
              useNativeDriver: false,
            }),
          ]).start();
        }
      }

      rafIdRef.current = requestAnimationFrame(loop);
    };
    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafIdRef.current);
      Matter.Engine.clear(engine);
    };
  }, [canvasLayout]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCanvasLayout = useCallback((e: LayoutChangeEvent) => {
    const {width, height} = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      canvasSzRef.current = {width, height};
      setCanvasLayout({width, height});
      canvasViewRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
        canvasOriginRef.current = {x: pageX, y: pageY};
      });
    }
  }, []);

  const handleReset = useCallback(() => {
    const {width, height} = canvasSzRef.current;
    if (!width || !height) return;
    if (dragRef.current) {
      const body = bodiesRef.current[dragRef.current.id];
      if (body) Matter.Body.setStatic(body, false);
      dragRef.current = null;
      setDraggingId(null);
    }
    SHAPES.forEach(s => {
      const body = bodiesRef.current[s.id];
      if (!body) return;
      const cx = s.startPct.x * width  + s.size.w / 2;
      const cy = s.startPct.y * height + s.size.h / 2;
      Matter.Body.setStatic(body, true);
      Matter.Body.setPosition(body, {x: cx, y: cy});
      Matter.Body.setVelocity(body, {x: 0, y: 0});
      Matter.Body.setAngularVelocity(body, 0);
      Matter.Body.setStatic(body, false);
    });
  }, []);

  const handleFinish = useCallback(() => { onComplete(score); }, [score, onComplete]);

  const openHint = useCallback(() => {
    setShowHint(true);
    Animated.spring(hintAnim, {toValue: 1, useNativeDriver: true, tension: 60, friction: 12}).start();
  }, [hintAnim]);

  const closeHint = useCallback(() => {
    Animated.timing(hintAnim, {toValue: 0, duration: 220, useNativeDriver: true})
      .start(() => setShowHint(false));
  }, [hintAnim]);

  const renderOrder = [
    ...SHAPES.filter(s => s.id !== draggingId),
    ...SHAPES.filter(s => s.id === draggingId),
  ];

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.topBar}>
        <SoundButton style={styles.iconBtn} onPress={onBack}>
          <ChevronLeft size={20} color={C.ink80} strokeWidth={1.4} />
        </SoundButton>
        <View style={styles.chapterLabel}>
          <Text style={styles.chapterEyebrow}>CHAPTER V</Text>
          <Text style={styles.chapterTitle}>PROPORTION</Text>
        </View>
        <SoundButton style={styles.iconBtn} onPress={openHint}>
          <Text style={[styles.hintText, {fontFamily: F.serif}]}>?</Text>
        </SoundButton>
      </View>

      <View style={styles.scoreMeter}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>HIERARCHY SCORE</Text>
          <Text style={styles.scoreValue}>
            {score}<Text style={styles.scorePct}>%</Text>
          </Text>
        </View>
        <View style={styles.scoreTrack}>
          <View style={[styles.scoreFill, {width: `${score}%`}]} />
        </View>
      </View>

      <View
        ref={canvasViewRef}
        style={styles.canvas}
        onLayout={handleCanvasLayout}
        {...canvasPR.panHandlers}>

        {canvasLayout.width > 0 && renderOrder.map(s => {
          const anim = shapeAnims.current[s.id];
          if (!anim) return null;
          return (
            <Animated.View
              key={s.id}
              style={[
                styles.draggable,
                {transform: anim.getTranslateTransform()},
                draggingId === s.id && styles.draggingShape,
              ]}>
              <ShapeView type={s.type} color={s.color} size={s.size} />
            </Animated.View>
          );
        })}

        {/* NO HIERARCHY chip - visible while shapes are not in size order */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {!isOrdered && (
            <View style={styles.noHierarchyOuter}>
              <View style={styles.noHierarchyChip}>
                <View style={styles.chipDot} />
                <Text style={styles.chipLabel}>NO HIERARCHY</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>Place the largest shape at the top, smallest at the bottom.</Text>
        <View style={styles.btnRow}>
          <SoundButton style={styles.ghostBtn} onPress={handleReset}>
            <RotateCcw size={14} color={C.ink80} strokeWidth={1.4} />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </SoundButton>
          <Animated.View
            pointerEvents={isOrdered ? 'auto' : 'none'}
            style={{marginLeft: finishMgn, width: finishW, overflow: 'hidden', opacity: finishOp}}>
            <SoundButton style={styles.finishBtn} onPress={handleFinish}>
              <Text style={styles.finishBtnText}>FINISH</Text>
            </SoundButton>
          </Animated.View>
        </View>
      </View>

      {showHint && (
        <>
          <Animated.View
            pointerEvents="auto"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: '#1A1814',
                opacity: hintAnim.interpolate({inputRange: [0, 1], outputRange: [0, 0.52]}),
              },
            ]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeHint} />
          </Animated.View>

          <Animated.View
            style={[
              styles.hintSheet,
              {paddingBottom: insets.bottom + 28},
              {
                transform: [{
                  translateY: hintAnim.interpolate({
                    inputRange: [0, 1], outputRange: [420, 0],
                  }),
                }],
                opacity: hintAnim.interpolate({
                  inputRange: [0, 0.25], outputRange: [0, 1], extrapolate: 'clamp',
                }),
              },
            ]}>
            <View style={styles.sheetPill} />

            <View style={styles.hintHeader}>
              <View>
                <Text style={styles.hintEyebrow}>HINT</Text>
                <Text style={styles.hintTitle}>Proportion</Text>
              </View>
              <SoundButton style={styles.hintCloseBtn} onPress={closeHint}>
                <CloseIcon />
              </SoundButton>
            </View>

            {/* Illustration: vertical size hierarchy, large → small top → bottom */}
            <View style={styles.hintIllustration}>
              <View style={styles.hintColumn}>
                {/* hero - large circle */}
                <View style={styles.hintHero} />
                {/* sec - medium square */}
                <View style={styles.hintSec} />
                {/* ter - triangle */}
                <View style={styles.hintTerWrap}>
                  <View style={styles.hintTer} />
                </View>
                {/* quat - bar */}
                <View style={styles.hintQuat} />
                {/* qui - tiny dot */}
                <View style={styles.hintQui} />
              </View>
              <View style={styles.hintLabels}>
                <Text style={styles.hintRankLabel}>Most important</Text>
                <View style={styles.hintLabelSpacer} />
                <Text style={styles.hintRankLabel}>Least important</Text>
              </View>
            </View>

            <Text style={styles.hintBody}>
              Larger shapes carry more visual weight. The viewer looks at them first. Drag the biggest shape to the top and arrange each one below in descending size.
            </Text>
            <Text style={styles.hintBody2}>
              The score reaches{' '}
              <Text style={styles.hintHighlight}>100%</Text>
              {' '}when every shape is above all smaller shapes in the canvas.
            </Text>

            <SoundButton style={styles.hintGotItBtn} onPress={closeHint}>
              <Text style={styles.hintGotItText}>GOT IT</Text>
            </SoundButton>
          </Animated.View>
        </>
      )}
    </View>
  );
}

function CloseIcon() {
  return (
    <View style={{width: 16, height: 16, alignItems: 'center', justifyContent: 'center'}}>
      <View style={{position: 'absolute', width: 1.5, height: 13, backgroundColor: C.ink80, borderRadius: 1, transform: [{rotate: '45deg'}]}} />
      <View style={{position: 'absolute', width: 1.5, height: 13, backgroundColor: C.ink80, borderRadius: 1, transform: [{rotate: '-45deg'}]}} />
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
  noHierarchyOuter: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  noHierarchyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  chipDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#fff',
  },
  chipLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: '#fff',
    fontWeight: '500',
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
  hintSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: C.creamSurface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 28,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -14},
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 12,
  },
  sheetPill: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.tealMuted,
    marginBottom: 22,
  },
  hintHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  hintEyebrow: {
    fontSize: 9,
    letterSpacing: 3.5,
    color: C.inkMuted,
    marginBottom: 6,
  },
  hintTitle: {
    fontFamily: F.serif,
    fontSize: 24,
    letterSpacing: 2,
    color: C.ink,
  },
  hintCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.parchment,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  hintIllustration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#EFE8D8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.borderLight,
    gap: 20,
  },
  hintColumn: {
    alignItems: 'center',
    gap: 10,
  },
  hintLabels: {
    flex: 1,
    justifyContent: 'space-between',
    height: 160,
  },
  hintRankLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: C.inkMuted,
  },
  hintLabelSpacer: {
    flex: 1,
  },
  // Hint shapes - decreasing size top to bottom
  hintHero: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.tealLight,
  },
  hintSec: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: C.sand,
  },
  hintTerWrap: {
    width: 36,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintTer: {
    width: 0,
    height: 0,
    borderLeftWidth: 18,
    borderRightWidth: 18,
    borderBottomWidth: 32,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: C.sage,
  },
  hintQuat: {
    width: 34,
    height: 9,
    borderRadius: 4,
    backgroundColor: C.dustyBlue,
  },
  hintQui: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.clay,
  },
  hintBody: {
    fontSize: 14,
    lineHeight: 22,
    color: C.inkSoft,
    marginBottom: 10,
  },
  hintBody2: {
    fontSize: 14,
    lineHeight: 22,
    color: C.inkSoft,
    marginBottom: 28,
  },
  hintHighlight: {
    color: C.teal,
    fontFamily: F.serif,
  },
  hintGotItBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: C.teal,
    alignItems: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 6,
  },
  hintGotItText: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 4,
    color: C.white,
  },
});
