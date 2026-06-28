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

// Five shapes clustered near centre so they start overlapping
const SHAPES: ShapeConfig[] = [
  {id: 'circle', type: 'circle',       color: C.tealLight, size: {w: 60, h: 60}, startPct: {x: 0.35, y: 0.32}},
  {id: 'triangle', type: 'triangle',   color: C.sage,      size: {w: 64, h: 56}, startPct: {x: 0.48, y: 0.27}},
  {id: 'square', type: 'roundedSquare',color: C.dustyBlue, size: {w: 54, h: 54}, startPct: {x: 0.40, y: 0.43}},
  {id: 'bar', type: 'bar',             color: C.sand,      size: {w: 96, h: 24}, startPct: {x: 0.26, y: 0.45}},
  {id: 'dot', type: 'circle',          color: C.clay,      size: {w: 50, h: 50}, startPct: {x: 0.44, y: 0.37}},
];

// ── physics constants ──────────────────────────────────────────────────────────
const TIGHT_THRESHOLD = 130;
const FINISH_BTN_TARGET = 108;
const TIGHT_PADDING = 16;
const WALL_T = 80;       // wall thickness (px)
const FLING_SCALE = 0.4; // drag px/ms → Matter px/step
const MAX_SPEED = 30;    // cap on fling velocity (px/step)

const BODY_OPTS: Matter.IChamferableBodyDefinition = {
  restitution: 0.85,   // bounciness
  frictionAir: 0.015,  // air drag — slow decay for hockey-puck sliding
  friction: 0.05,
};
const WALL_OPTS: Matter.IChamferableBodyDefinition = {
  isStatic: true,
  restitution: 0.85,
  friction: 0,
  frictionStatic: 0,
  label: 'wall',
};
// ──────────────────────────────────────────────────────────────────────────────

// Score = average fractional distance across all pairs; 100% when all ≥ TIGHT_THRESHOLD
function computeScore(pos: Record<string, {x: number; y: number}>): number {
  let total = 0;
  let count = 0;
  for (let i = 0; i < SHAPES.length; i++) {
    for (let j = i + 1; j < SHAPES.length; j++) {
      const pi = pos[SHAPES[i].id];
      const pj = pos[SHAPES[j].id];
      if (!pi || !pj) continue;
      const dx = (pi.x + SHAPES[i].size.w / 2) - (pj.x + SHAPES[j].size.w / 2);
      const dy = (pi.y + SHAPES[i].size.h / 2) - (pj.y + SHAPES[j].size.h / 2);
      total += Math.min(1, Math.sqrt(dx * dx + dy * dy) / TIGHT_THRESHOLD);
      count++;
    }
  }
  return count > 0 ? Math.round((total / count) * 100) : 0;
}

type TightBox = {left: number; top: number; right: number; bottom: number};

function getTightInfo(pos: Record<string, {x: number; y: number}>): {
  isTight: boolean;
  box: TightBox | null;
} {
  const ids = new Set<string>();
  for (let i = 0; i < SHAPES.length; i++) {
    for (let j = i + 1; j < SHAPES.length; j++) {
      const pi = pos[SHAPES[i].id];
      const pj = pos[SHAPES[j].id];
      if (!pi || !pj) continue;
      const dx = (pi.x + SHAPES[i].size.w / 2) - (pj.x + SHAPES[j].size.w / 2);
      const dy = (pi.y + SHAPES[i].size.h / 2) - (pj.y + SHAPES[j].size.h / 2);
      if (Math.sqrt(dx * dx + dy * dy) < TIGHT_THRESHOLD) {
        ids.add(SHAPES[i].id);
        ids.add(SHAPES[j].id);
      }
    }
  }
  if (ids.size === 0) return {isTight: false, box: null};
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  SHAPES.forEach(s => {
    if (!ids.has(s.id)) return;
    const p = pos[s.id];
    if (!p) return;
    l = Math.min(l, p.x);
    t = Math.min(t, p.y);
    r = Math.max(r, p.x + s.size.w);
    b = Math.max(b, p.y + s.size.h);
  });
  return {isTight: true, box: {left: l, top: t, right: r, bottom: b}};
}

// Creates a Matter.js body centred at (cx, cy) matching the shape's footprint.
// Inertia is locked to Infinity so shapes slide without spinning (hockey puck).
function makeBody(s: ShapeConfig, cx: number, cy: number): Matter.Body {
  let body: Matter.Body;
  const {w, h} = s.size;
  if (s.type === 'circle') {
    body = Matter.Bodies.circle(cx, cy, w / 2, BODY_OPTS);
  } else if (s.type === 'triangle') {
    // Circular approximation keeps collision clean; triangle visual is approximate anyway
    body = Matter.Bodies.circle(cx, cy, Math.min(w, h) * 0.44, BODY_OPTS);
  } else {
    // roundedSquare + bar → rectangle body
    body = Matter.Bodies.rectangle(cx, cy, w, h, BODY_OPTS);
  }
  Matter.Body.setInertia(body, Infinity); // no rotation
  return body;
}

function ShapeView({type, color, size}: {type: ShapeType; color: string; size: {w: number; h: number}}) {
  if (type === 'circle') {
    return <View style={{width: size.w, height: size.h, borderRadius: size.w / 2, backgroundColor: color}} />;
  }
  if (type === 'triangle') {
    return (
      <View style={{
        width: 0, height: 0,
        borderLeftWidth: size.w / 2, borderRightWidth: size.w / 2, borderBottomWidth: size.h,
        borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: color,
      }} />
    );
  }
  if (type === 'roundedSquare') {
    return <View style={{width: size.w, height: size.h, borderRadius: 12, backgroundColor: color, transform: [{rotate: '8deg'}]}} />;
  }
  return <View style={{width: size.w, height: size.h, borderRadius: size.h / 2, backgroundColor: color}} />;
}

export default function LevelScreen({onBack, onComplete, principleIndex}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [score, setScore] = useState(0);
  const [tight, setTight] = useState(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const hintAnim = useRef(new Animated.Value(0)).current;

  // ── animated values (stable refs, updated at 60 fps — no React re-renders) ──
  const shapeAnims = useRef<Record<string, Animated.ValueXY>>({});
  SHAPES.forEach(s => {
    if (!shapeAnims.current[s.id]) {
      shapeAnims.current[s.id] = new Animated.ValueXY({x: 0, y: 0});
    }
  });

  // Tight frame: individual Animated.Value for each dimension so we can drive
  // position at 60 fps without any React state updates
  const tf = useRef({
    left:    new Animated.Value(0),
    top:     new Animated.Value(0),
    width:   new Animated.Value(0),
    height:  new Animated.Value(0),
    opacity: new Animated.Value(0),
  });

  // Finish button
  const finishW   = useRef(new Animated.Value(0)).current;
  const finishOp  = useRef(new Animated.Value(0)).current;
  const finishMgn = finishW.interpolate({
    inputRange: [0, FINISH_BTN_TARGET],
    outputRange: [0, 12],
    extrapolate: 'clamp',
  });

  // ── physics refs ───────────────────────────────────────────────────────────
  const engineRef       = useRef<Matter.Engine | null>(null);
  const bodiesRef       = useRef<Record<string, Matter.Body>>({});
  const rafIdRef        = useRef(0);
  const canvasSzRef     = useRef({width: 0, height: 0});
  const canvasViewRef   = useRef<View>(null);
  const canvasOriginRef = useRef({x: 0, y: 0}); // absolute page position of canvas top-left
  const lastTightRef    = useRef(true);
  const lastScoreTRef   = useRef(0);
  const dragRef = useRef<{
    id: string;
    offX: number; // touch offset from body centre X
    offY: number;
    bx: number;   // last body centre X
    by: number;
    vx: number;   // velocity px/ms
    vy: number;
    t: number;    // timestamp ms
  } | null>(null);

  // ── canvas pan responder ───────────────────────────────────────────────────
  const canvasPR = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,

      onPanResponderGrant: evt => {
        const tx = evt.nativeEvent.pageX - canvasOriginRef.current.x;
        const ty = evt.nativeEvent.pageY - canvasOriginRef.current.y;
        // Hit-test from top to bottom of render order (reverse SHAPES order)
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
              vx: 0,
              vy: 0,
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
        // Desired body centre — keep within canvas
        const hW = s.size.w / 2;
        const hH = s.size.h / 2;
        const cx = Math.max(hW, Math.min(tx - d.offX, width  - hW));
        const cy = Math.max(hH, Math.min(ty - d.offY, height - hH));
        // Track velocity for fling
        const now = Date.now();
        const dt = now - d.t;
        if (dt > 0) {
          d.vx = (cx - d.bx) / dt;
          d.vy = (cy - d.by) / dt;
        }
        d.bx = cx;
        d.by = cy;
        d.t = now;
        // Teleport body and immediately sync visual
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

  // ── physics setup + render loop ────────────────────────────────────────────
  useEffect(() => {
    const {width, height} = canvasLayout;
    if (!width || !height) return;

    // Tear down any previous engine
    if (engineRef.current) {
      Matter.Engine.clear(engineRef.current);
      cancelAnimationFrame(rafIdRef.current);
    }

    const engine = Matter.Engine.create({gravity: {x: 0, y: 0, scale: 0}});
    engineRef.current = engine;
    canvasSzRef.current = {width, height};

    // Walls
    const walls = [
      Matter.Bodies.rectangle(width / 2,          -WALL_T / 2,          width + WALL_T * 2, WALL_T,          WALL_OPTS),
      Matter.Bodies.rectangle(width / 2,           height + WALL_T / 2, width + WALL_T * 2, WALL_T,          WALL_OPTS),
      Matter.Bodies.rectangle(-WALL_T / 2,         height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
      Matter.Bodies.rectangle(width + WALL_T / 2,  height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
    ];

    // Shape bodies
    const bodies: Record<string, Matter.Body> = {};
    SHAPES.forEach(s => {
      const cx = s.startPct.x * width  + s.size.w / 2;
      const cy = s.startPct.y * height + s.size.h / 2;
      bodies[s.id] = makeBody(s, cx, cy);
      shapeAnims.current[s.id]?.setValue({x: cx - s.size.w / 2, y: cy - s.size.h / 2});
    });
    bodiesRef.current = bodies;

    Matter.Composite.add(engine.world, [...walls, ...Object.values(bodies)]);

    // Capture refs for use inside loop closure
    const anims = shapeAnims.current;
    const frame = tf.current;

    let lastTs = 0;
    const loop = (ts: number) => {
      const delta = lastTs ? Math.min(ts - lastTs, 50) : 16;
      lastTs = ts;

      Matter.Engine.update(engine, delta);

      // Sync body positions → Animated values (60 fps, zero React re-renders)
      const pos: Record<string, {x: number; y: number}> = {};
      SHAPES.forEach(s => {
        const body = bodies[s.id];
        if (!body) return;
        const px = body.position.x - s.size.w / 2;
        const py = body.position.y - s.size.h / 2;
        anims[s.id]?.setValue({x: px, y: py});
        pos[s.id] = {x: px, y: py};
      });

      // Tight frame position — driven by Animated values, no re-render
      const info = getTightInfo(pos);
      if (info.isTight && info.box) {
        const bx = info.box;
        frame.left.setValue(bx.left   - TIGHT_PADDING);
        frame.top.setValue(bx.top     - TIGHT_PADDING);
        frame.width.setValue(bx.right  - bx.left + TIGHT_PADDING * 2);
        frame.height.setValue(bx.bottom - bx.top  + TIGHT_PADDING * 2);
        frame.opacity.setValue(1);
      } else {
        frame.opacity.setValue(0);
      }

      // Throttle React state updates to ~10 fps
      if (ts - lastScoreTRef.current > 100) {
        lastScoreTRef.current = ts;
        setScore(computeScore(pos));

        if (info.isTight !== lastTightRef.current) {
          lastTightRef.current = info.isTight;
          setTight(info.isTight);
          Animated.parallel([
            Animated.timing(finishW, {
              toValue:  info.isTight ? 0 : FINISH_BTN_TARGET,
              duration: info.isTight ? 150 : 220,
              useNativeDriver: false,
            }),
            Animated.timing(finishOp, {
              toValue:  info.isTight ? 0 : 1,
              duration: info.isTight ? 150 : 220,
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

  // ── handlers ──────────────────────────────────────────────────────────────
  const handleCanvasLayout = useCallback((e: LayoutChangeEvent) => {
    const {width, height} = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      canvasSzRef.current = {width, height};
      setCanvasLayout({width, height});
      // Measure absolute page position so PanResponder can convert pageX/Y → canvas coords
      canvasViewRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
        canvasOriginRef.current = {x: pageX, y: pageY};
      });
    }
  }, []);

  const handleReset = useCallback(() => {
    const {width, height} = canvasSzRef.current;
    if (!width || !height) return;
    // Cancel drag
    if (dragRef.current) {
      const body = bodiesRef.current[dragRef.current.id];
      if (body) Matter.Body.setStatic(body, false);
      dragRef.current = null;
      setDraggingId(null);
    }
    // Reset every body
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

  const handleFinish = useCallback(() => {
    onComplete(score);
  }, [score, onComplete]);

  const openHint = useCallback(() => {
    setShowHint(true);
    Animated.spring(hintAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 60,
      friction: 12,
    }).start();
  }, [hintAnim]);

  const closeHint = useCallback(() => {
    Animated.timing(hintAnim, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setShowHint(false));
  }, [hintAnim]);

  // ── render ────────────────────────────────────────────────────────────────
  const frame = tf.current;

  // Render non-dragged shapes first so dragged shape appears on top
  const renderOrder = [
    ...SHAPES.filter(s => s.id !== draggingId),
    ...SHAPES.filter(s => s.id === draggingId),
  ];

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
        <SoundButton style={styles.iconBtn} onPress={openHint}>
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

      {/* Canvas — single PanResponder handles all shape drags */}
      <View
        ref={canvasViewRef}
        style={styles.canvas}
        onLayout={handleCanvasLayout}
        {...canvasPR.panHandlers}>
        {/* Shapes rendered first (lower z-order) */}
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

        {/* Tight frame last — renders above shapes visually, but touch-transparent */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              styles.tooTightFrame,
              {
                left:    frame.left,
                top:     frame.top,
                width:   frame.width,
                height:  frame.height,
                opacity: frame.opacity,
              },
            ]}>
            <View style={styles.tooTightChip}>
              <View style={styles.tooTightDot} />
              <Text style={styles.tooTightLabel}>TOO TIGHT</Text>
            </View>
          </Animated.View>
        </View>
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
            style={{marginLeft: finishMgn, width: finishW, overflow: 'hidden', opacity: finishOp}}>
            <SoundButton style={styles.finishBtn} onPress={handleFinish} sound="transition">
              <Text style={styles.finishBtnText}>FINISH</Text>
            </SoundButton>
          </Animated.View>
        </View>
      </View>

      {/* Hint overlay */}
      {showHint && (
        <>
          {/* Backdrop */}
          <Animated.View
            pointerEvents="auto"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: '#1A1814',
                opacity: hintAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.52],
                }),
              },
            ]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeHint} />
          </Animated.View>

          {/* Sheet */}
          <Animated.View
            style={[
              styles.hintSheet,
              {paddingBottom: insets.bottom + 28},
              {
                transform: [{
                  translateY: hintAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [420, 0],
                  }),
                }],
                opacity: hintAnim.interpolate({
                  inputRange: [0, 0.25],
                  outputRange: [0, 1],
                  extrapolate: 'clamp',
                }),
              },
            ]}>
            {/* Drag pill */}
            <View style={styles.sheetPill} />

            {/* Header */}
            <View style={styles.hintHeader}>
              <View>
                <Text style={styles.hintEyebrow}>HINT</Text>
                <Text style={styles.hintTitle}>White Space</Text>
              </View>
              <SoundButton style={styles.hintCloseBtn} onPress={closeHint}>
                <CloseIcon />
              </SoundButton>
            </View>

            {/* Mini illustration */}
            <View style={styles.hintIllustration}>
              <View style={styles.hintShapeCircle} />
              <View style={styles.hintShapeBar} />
              <View style={styles.hintShapeSquare} />
              <View style={styles.hintShapeTriangleWrap}>
                <View style={styles.hintShapeTriangle} />
              </View>
              <View style={styles.hintShapeDot} />
            </View>

            {/* Body text */}
            <Text style={styles.hintBody}>
              Drag each shape until all five have room to breathe. No two pieces should crowd each other.
            </Text>
            <Text style={styles.hintBody2}>
              The score climbs to{' '}
              <Text style={styles.hintHighlight}>100%</Text>
              {' '}once every pair of shapes is sufficiently far apart.
            </Text>

            {/* CTA */}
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
  tooTightFrame: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.clay,
    borderRadius: 16,
    backgroundColor: 'rgba(201, 138, 110, 0.07)',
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
  // ── hint sheet ──────────────────────────────────────────────────────────────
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
    justifyContent: 'space-around',
    marginBottom: 22,
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: '#EFE8D8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.borderLight,
  },
  hintShapeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.tealLight,
  },
  hintShapeBar: {
    width: 50,
    height: 14,
    borderRadius: 7,
    backgroundColor: C.sand,
  },
  hintShapeSquare: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: C.dustyBlue,
    transform: [{rotate: '8deg'}],
  },
  hintShapeTriangleWrap: {
    width: 36,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintShapeTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 18,
    borderRightWidth: 18,
    borderBottomWidth: 32,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: C.sage,
  },
  hintShapeDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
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
