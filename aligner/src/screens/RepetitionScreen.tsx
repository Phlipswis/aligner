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

// Two families of identical shapes, scrambled together.
// The player clusters each family - when the same element repeats
// in a group, the viewer immediately recognises the pattern as intentional.
const SHAPES: ShapeConfig[] = [
  // Family A - teal circles
  {id: 'a1', type: 'circle',        color: C.tealLight, size: {w: 44, h: 44}, startPct: {x: 0.18, y: 0.28}},
  {id: 'a2', type: 'circle',        color: C.tealLight, size: {w: 44, h: 44}, startPct: {x: 0.55, y: 0.20}},
  {id: 'a3', type: 'circle',        color: C.tealLight, size: {w: 44, h: 44}, startPct: {x: 0.40, y: 0.60}},
  // Family B - clay rounded squares
  {id: 'b1', type: 'roundedSquare', color: C.clay,      size: {w: 40, h: 40}, startPct: {x: 0.32, y: 0.44}},
  {id: 'b2', type: 'roundedSquare', color: C.clay,      size: {w: 40, h: 40}, startPct: {x: 0.62, y: 0.42}},
  {id: 'b3', type: 'roundedSquare', color: C.clay,      size: {w: 40, h: 40}, startPct: {x: 0.22, y: 0.64}},
];

const GROUP_A = ['a1', 'a2', 'a3'];
const GROUP_B = ['b1', 'b2', 'b3'];

// Score peaks at the natural touching distance for each family:
// circles (44 px diameter) touch at 44 px, squares (40 px) touch at 40 px.
const IDEAL_A          = 44;
const IDEAL_B          = 40;
const SCORE_FALLOFF    = 150; // distance beyond IDEAL at which score → 0
// All pairwise distances within a family must be below this to unlock FINISH.
const CLUSTER_THRESHOLD = 90;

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

type RepetitionInfo = {score: number; isGrouped: boolean};

function groupMetrics(
  ids: string[],
  pos: Record<string, {x: number; y: number}>,
): {avgDist: number; maxDist: number} {
  let total = 0;
  let maxDist = 0;
  let count = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const si = SHAPES.find(s => s.id === ids[i])!;
      const sj = SHAPES.find(s => s.id === ids[j])!;
      const pi = pos[ids[i]];
      const pj = pos[ids[j]];
      if (!pi || !pj) continue;
      const dx = (pi.x + si.size.w / 2) - (pj.x + sj.size.w / 2);
      const dy = (pi.y + si.size.h / 2) - (pj.y + sj.size.h / 2);
      const d = Math.sqrt(dx * dx + dy * dy);
      total += d;
      if (d > maxDist) maxDist = d;
      count++;
    }
  }
  return count > 0 ? {avgDist: total / count, maxDist} : {avgDist: 0, maxDist: 0};
}

function getRepetitionInfo(pos: Record<string, {x: number; y: number}>): RepetitionInfo {
  const mA = groupMetrics(GROUP_A, pos);
  const mB = groupMetrics(GROUP_B, pos);

  const scoreA = Math.max(0, 1 - Math.abs(mA.avgDist - IDEAL_A) / SCORE_FALLOFF);
  const scoreB = Math.max(0, 1 - Math.abs(mB.avgDist - IDEAL_B) / SCORE_FALLOFF);

  const isGrouped =
    mA.maxDist < CLUSTER_THRESHOLD &&
    mB.maxDist < CLUSTER_THRESHOLD;

  // When groups are fully formed (FINISH condition), physics micro-jitter
  // prevents avgDist from landing exactly on the ideal → clamp to 100%.
  const score = isGrouped ? 100 : Math.round(((scoreA + scoreB) / 2) * 100);

  return {score, isGrouped};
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
          borderRadius: 10,
          backgroundColor: color,
        }}
      />
    );
  }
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

export default function RepetitionScreen({onBack, onComplete}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [score, setScore] = useState(0);
  const [isGrouped, setIsGrouped] = useState(false);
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
  const lastGroupedRef   = useRef(false);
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
        const dt = now - d.t;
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
        const info = getRepetitionInfo(pos);
        setScore(info.score);

        if (info.isGrouped !== lastGroupedRef.current) {
          lastGroupedRef.current = info.isGrouped;
          setIsGrouped(info.isGrouped);
          Animated.parallel([
            Animated.timing(finishW, {
              toValue:  info.isGrouped ? FINISH_BTN_TARGET : 0,
              duration: info.isGrouped ? 220 : 150,
              useNativeDriver: false,
            }),
            Animated.timing(finishOp, {
              toValue:  info.isGrouped ? 1 : 0,
              duration: info.isGrouped ? 220 : 150,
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
          <Text style={styles.chapterEyebrow}>CHAPTER IV</Text>
          <Text style={styles.chapterTitle}>REPETITION</Text>
        </View>
        <SoundButton style={styles.iconBtn} onPress={openHint}>
          <Text style={[styles.hintQuestionMark, {fontFamily: F.serif}]}>?</Text>
        </SoundButton>
      </View>

      <View style={styles.scoreMeter}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>PATTERN SCORE</Text>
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

        {/* NO PATTERN chip - disappears once both families are clustered */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {!isGrouped && (
            <View style={styles.noPatternOuter}>
              <View style={styles.noPatternChip}>
                <View style={styles.chipDot} />
                <Text style={styles.chipLabel}>NO PATTERN</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>Group each type of shape together.</Text>
        <View style={styles.btnRow}>
          <SoundButton style={styles.ghostBtn} onPress={handleReset}>
            <RotateCcw size={14} color={C.ink80} strokeWidth={1.4} />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </SoundButton>
          <Animated.View
            pointerEvents={isGrouped ? 'auto' : 'none'}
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
                <Text style={styles.hintTitle}>Repetition</Text>
              </View>
              <SoundButton style={styles.hintCloseBtn} onPress={closeHint}>
                <CloseIcon />
              </SoundButton>
            </View>

            {/* Illustration: scattered (left) → grouped (right) */}
            <View style={styles.hintIllustration}>
              {/* Before: shapes scattered */}
              <View style={styles.hintHalf}>
                <Text style={styles.hintHalfLabel}>SCATTERED</Text>
                <View style={styles.hintScatterCanvas}>
                  <View style={[styles.hintCircle, {position: 'absolute', left: 4,  top: 8}]}  />
                  <View style={[styles.hintSquare, {position: 'absolute', left: 36, top: 4}]}  />
                  <View style={[styles.hintCircle, {position: 'absolute', left: 18, top: 36}]} />
                  <View style={[styles.hintSquare, {position: 'absolute', left: 50, top: 30}]} />
                  <View style={[styles.hintCircle, {position: 'absolute', left: 44, top: 60}]} />
                  <View style={[styles.hintSquare, {position: 'absolute', left: 8,  top: 58}]} />
                </View>
              </View>

              <View style={styles.hintArrowCol}>
                <Text style={styles.hintArrow}>→</Text>
              </View>

              {/* After: shapes grouped by family */}
              <View style={styles.hintHalf}>
                <Text style={styles.hintHalfLabel}>GROUPED</Text>
                <View style={styles.hintGroupCanvas}>
                  {/* Circle cluster */}
                  <View style={styles.hintCircleCluster}>
                    <View style={styles.hintCircle} />
                    <View style={styles.hintCircle} />
                    <View style={styles.hintCircle} />
                  </View>
                  {/* Square cluster */}
                  <View style={styles.hintSquareCluster}>
                    <View style={styles.hintSquare} />
                    <View style={styles.hintSquare} />
                    <View style={styles.hintSquare} />
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.hintBody}>
              Drag the teal circles together and the clay squares together. When the same element repeats in a cluster, the viewer recognises it as intentional that recognition is what repetition creates.
            </Text>
            <Text style={styles.hintBody2}>
              The score reaches{' '}
              <Text style={styles.hintHighlight}>100%</Text>
              {' '}when both families are tightly grouped.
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
  hintQuestionMark: {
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
  noPatternOuter: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  noPatternChip: {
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
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#EFE8D8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.borderLight,
    gap: 8,
  },
  hintHalf: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  hintHalfLabel: {
    fontSize: 8,
    letterSpacing: 2,
    color: C.inkMuted,
  },
  hintScatterCanvas: {
    width: 78,
    height: 88,
    position: 'relative',
  },
  hintGroupCanvas: {
    width: 78,
    height: 88,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  hintCircleCluster: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  hintSquareCluster: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  hintCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.tealLight,
  },
  hintSquare: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: C.clay,
  },
  hintArrowCol: {
    width: 24,
    alignItems: 'center',
  },
  hintArrow: {
    fontSize: 18,
    color: C.inkMuted,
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
