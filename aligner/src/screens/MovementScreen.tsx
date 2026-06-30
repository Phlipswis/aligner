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

// Five shapes starting away from the waypoints so no target activates at rest.
const SHAPES: ShapeConfig[] = [
  {id: 'circle',   type: 'circle',        color: C.tealLight, size: {w: 52, h: 52}, startPct: {x: 0.40, y: 0.26}},
  {id: 'square',   type: 'roundedSquare', color: C.sand,      size: {w: 44, h: 44}, startPct: {x: 0.50, y: 0.22}},
  {id: 'triangle', type: 'triangle',      color: C.sage,      size: {w: 54, h: 46}, startPct: {x: 0.22, y: 0.54}},
  {id: 'bar',      type: 'bar',           color: C.dustyBlue, size: {w: 72, h: 18}, startPct: {x: 0.32, y: 0.38}},
  {id: 'dot',      type: 'circle',        color: C.clay,      size: {w: 32, h: 32}, startPct: {x: 0.58, y: 0.54}},
];

// Z-pattern reading path: A → B → M → C → D
// A: top-left (entry), B: top-right, M: diagonal midpoint, C: bottom-left, D: bottom-right (exit)
const WAYPOINTS = [
  {x: 0.14, y: 0.15},  // A - entry
  {x: 0.81, y: 0.15},  // B - top-right
  {x: 0.49, y: 0.47},  // M - diagonal midpoint
  {x: 0.17, y: 0.79},  // C - bottom-left
  {x: 0.83, y: 0.79},  // D - exit
];

// Pairs of consecutive waypoints that get a directional arrow drawn between them.
const ARROW_PAIRS = [[0, 1], [1, 2], [2, 3], [3, 4]];

const WAYPOINT_RADIUS  = 30;
const FINISH_DIST      = 50;   // px - shape centre must be within this to fill a waypoint
const SCORE_RANGE      = 210;  // px - distance at which score → 0

const FINISH_BTN_TARGET = 108;
const WALL_T            = 80;
const FLING_SCALE       = 0.4;
const MAX_SPEED         = 30;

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

// ─── Hint Z-diagram ───────────────────────────────────────────────────────────
const HZ_W = 188;
const HZ_H = 140;
// Pixel positions of the 5 waypoints inside the hint mini-canvas
const HWP = [
  {x: 16,  y: 14},   // A
  {x: 172, y: 14},   // B
  {x: 94,  y: 68},   // M
  {x: 18,  y: 126},  // C
  {x: 170, y: 126},  // D
];

function HintZDiagram() {
  return (
    <View style={{width: HZ_W, height: HZ_H}}>
      {ARROW_PAIRS.map(([a, b], i) => {
        const p1 = HWP[a];
        const p2 = HWP[b];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: mx - len / 2,
              top: my - 4,
              width: len,
              height: 8,
              transform: [{rotate: `${angle}deg`}],
            }}>
            <View
              style={{
                position: 'absolute',
                left: 8,
                top: 3,
                width: len - 18,
                height: 1.5,
                backgroundColor: C.tealMuted,
              }}
            />
            <View
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                width: 0,
                height: 0,
                borderTopWidth: 4,
                borderTopColor: 'transparent',
                borderBottomWidth: 4,
                borderBottomColor: 'transparent',
                borderLeftWidth: 8,
                borderLeftColor: C.tealMuted,
              }}
            />
          </View>
        );
      })}
      {HWP.map((wp, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: wp.x - 7,
            top: wp.y - 7,
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor:
              i === 0 ? C.teal : i === 4 ? C.clay : C.tealMuted,
          }}
        />
      ))}
    </View>
  );
}

// ─── Canvas arrows ────────────────────────────────────────────────────────────
function ZArrow({
  x1, y1, x2, y2, active,
}: {
  x1: number; y1: number; x2: number; y2: number; active: boolean;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  // Trim WAYPOINT_RADIUS from each end so the arrow runs between circle edges, not centres.
  const eLen = Math.max(0, len - 2 * WAYPOINT_RADIUS);
  if (eLen < 4) return null;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const color   = active ? C.teal : C.tealMuted;
  const opacity = active ? 0.78 : 0.18;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: mx - eLen / 2,
        top: my - 5,
        width: eLen,
        height: 10,
        opacity,
        transform: [{rotate: `${angle}deg`}],
      }}>
      {/* Shaft - 4 px gap at tail, 12 px reserved for arrowhead */}
      <View
        style={{
          position: 'absolute',
          left: 4,
          top: 4,
          width: eLen - 16,
          height: 2,
          backgroundColor: color,
        }}
      />
      {/* Arrowhead triangle pointing +x (direction of travel after rotation) */}
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 0,
          height: 0,
          borderTopWidth: 5,
          borderTopColor: 'transparent',
          borderBottomWidth: 5,
          borderBottomColor: 'transparent',
          borderLeftWidth: 12,
          borderLeftColor: color,
        }}
      />
    </View>
  );
}

// ─── Scoring ──────────────────────────────────────────────────────────────────
type MovementInfo = {
  score: number;
  isFlowing: boolean;
  filledWaypoints: boolean[];
};

function permute5(): number[][] {
  const result: number[][] = [];
  for (let a = 0; a < 5; a++)
    for (let b = 0; b < 5; b++) { if (b === a) continue;
    for (let c = 0; c < 5; c++) { if (c === a || c === b) continue;
    for (let d = 0; d < 5; d++) { if (d === a || d === b || d === c) continue;
      const e = 10 - a - b - c - d; // 0+1+2+3+4 = 10
      result.push([a, b, c, d, e]);
    }}}
  return result;
}
const PERMS = permute5(); // 120 permutations, computed once at module load

function getMovementInfo(
  pos: Record<string, {x: number; y: number}>,
  cw: number,
  ch: number,
): MovementInfo {
  const wps = WAYPOINTS.map(wp => ({x: wp.x * cw, y: wp.y * ch}));
  const centers = SHAPES.map(s => {
    const p = pos[s.id];
    if (!p) return {x: cw / 2, y: ch / 2};
    return {x: p.x + s.size.w / 2, y: p.y + s.size.h / 2};
  });

  // Find the shape→waypoint assignment that minimises total distance.
  let bestTotal = Infinity;
  let bestDists: number[] = new Array(5).fill(SCORE_RANGE);

  for (const perm of PERMS) {
    let total = 0;
    const dists: number[] = [];
    for (let wi = 0; wi < 5; wi++) {
      const c  = centers[perm[wi]];
      const wp = wps[wi];
      const d  = Math.sqrt((c.x - wp.x) ** 2 + (c.y - wp.y) ** 2);
      dists.push(d);
      total += d;
    }
    if (total < bestTotal) {
      bestTotal = total;
      bestDists = dists;
    }
  }

  const avgDist       = bestTotal / 5;
  // 2 px dead-zone: shapes at rest are never pixel-perfect on waypoint centres,
  // so subtract 2 before dividing so a ~2 px residual distance rounds to 100%.
  const score         = Math.min(100, Math.round(Math.max(0, 1 - Math.max(0, avgDist - 2) / SCORE_RANGE) * 100));
  const isFlowing     = bestDists.every(d => d < FINISH_DIST);
  const filledWaypoints = bestDists.map(d => d < FINISH_DIST);

  return {score, isFlowing, filledWaypoints};
}

// ─── Physics helpers ──────────────────────────────────────────────────────────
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
  type, color, size,
}: {
  type: ShapeType; color: string; size: {w: number; h: number};
}) {
  if (type === 'circle') {
    return (
      <View
        style={{
          width: size.w, height: size.h,
          borderRadius: size.w / 2, backgroundColor: color,
        }}
      />
    );
  }
  if (type === 'triangle') {
    return (
      <View
        style={{
          width: 0, height: 0,
          borderLeftWidth: size.w / 2, borderRightWidth: size.w / 2,
          borderBottomWidth: size.h,
          borderLeftColor: 'transparent', borderRightColor: 'transparent',
          borderBottomColor: color,
        }}
      />
    );
  }
  if (type === 'roundedSquare') {
    return (
      <View
        style={{
          width: size.w, height: size.h,
          borderRadius: 12, backgroundColor: color,
        }}
      />
    );
  }
  return (
    <View
      style={{
        width: size.w, height: size.h,
        borderRadius: size.h / 2, backgroundColor: color,
      }}
    />
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function MovementScreen({onBack, onComplete}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [score, setScore] = useState(0);
  const [isFlowing, setIsFlowing] = useState(false);
  const [filledWaypoints, setFilledWaypoints] = useState(
    [false, false, false, false, false],
  );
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

  const engineRef       = useRef<Matter.Engine | null>(null);
  const bodiesRef       = useRef<Record<string, Matter.Body>>({});
  const rafIdRef        = useRef(0);
  const canvasSzRef     = useRef({width: 0, height: 0});
  const canvasViewRef   = useRef<View>(null);
  const canvasOriginRef = useRef({x: 0, y: 0});
  const lastFlowingRef  = useRef(false);
  const lastScoreTRef   = useRef(0);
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
          const s    = SHAPES[i];
          const body = bodiesRef.current[s.id];
          if (!body) continue;
          const sx = body.position.x - s.size.w / 2;
          const sy = body.position.y - s.size.h / 2;
          if (tx >= sx && tx <= sx + s.size.w && ty >= sy && ty <= sy + s.size.h) {
            Matter.Body.setStatic(body, true);
            dragRef.current = {
              id: s.id,
              offX: tx - body.position.x, offY: ty - body.position.y,
              bx: body.position.x, by: body.position.y,
              vx: 0, vy: 0, t: Date.now(),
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
        const s  = SHAPES.find(sh => sh.id === d.id)!;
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
      Matter.Bodies.rectangle(width / 2,          -WALL_T / 2,          width + WALL_T * 2, WALL_T,              WALL_OPTS),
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
        const {width: cw, height: ch} = canvasSzRef.current;
        const info = getMovementInfo(pos, cw, ch);
        setScore(info.score);
        setFilledWaypoints(info.filledWaypoints);

        if (info.isFlowing !== lastFlowingRef.current) {
          lastFlowingRef.current = info.isFlowing;
          setIsFlowing(info.isFlowing);
          Animated.parallel([
            Animated.timing(finishW, {
              toValue:  info.isFlowing ? FINISH_BTN_TARGET : 0,
              duration: info.isFlowing ? 220 : 150,
              useNativeDriver: false,
            }),
            Animated.timing(finishOp, {
              toValue:  info.isFlowing ? 1 : 0,
              duration: info.isFlowing ? 220 : 150,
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

  const {width: cw, height: ch} = canvasLayout;

  // Pixel positions of waypoints in the canvas
  const wpPx = WAYPOINTS.map(wp => ({
    x: wp.x * cw,
    y: wp.y * ch,
  }));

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
          <Text style={styles.chapterEyebrow}>CHAPTER VI</Text>
          <Text style={styles.chapterTitle}>MOVEMENT</Text>
        </View>
        <SoundButton style={styles.iconBtn} onPress={openHint}>
          <Text style={[styles.hintText, {fontFamily: F.serif}]}>?</Text>
        </SoundButton>
      </View>

      <View style={styles.scoreMeter}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>FLOW SCORE</Text>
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

        {cw > 0 && (
          <>
            {/* Layer 1 - directional arrows between waypoints */}
            {ARROW_PAIRS.map(([a, b], i) => (
              <ZArrow
                key={i}
                x1={wpPx[a].x} y1={wpPx[a].y}
                x2={wpPx[b].x} y2={wpPx[b].y}
                active={filledWaypoints[a] && filledWaypoints[b]}
              />
            ))}

            {/* Layer 2 - waypoint target circles */}
            {WAYPOINTS.map((_, i) => {
              const filled = filledWaypoints[i];
              return (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.waypoint,
                    {
                      left: wpPx[i].x - WAYPOINT_RADIUS,
                      top:  wpPx[i].y - WAYPOINT_RADIUS,
                      borderColor:     filled ? C.teal : C.tealMuted,
                      borderWidth:     filled ? 2 : 1.5,
                      backgroundColor: filled
                        ? 'rgba(110,142,137,0.14)'
                        : 'rgba(110,142,137,0.04)',
                      opacity: filled ? 0.9 : 0.32,
                    },
                  ]}
                />
              );
            })}

            {/* Layer 3 - draggable shapes */}
            {renderOrder.map(s => {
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
          </>
        )}

        {/* Layer 4 - NO FLOW chip */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {!isFlowing && (
            <View style={styles.noFlowOuter}>
              <View style={styles.noFlowChip}>
                <View style={styles.chipDot} />
                <Text style={styles.chipLabel}>NO FLOW</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>
          Place each shape at a waypoint to build the Z reading path.
        </Text>
        <View style={styles.btnRow}>
          <SoundButton style={styles.ghostBtn} onPress={handleReset}>
            <RotateCcw size={14} color={C.ink80} strokeWidth={1.4} />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </SoundButton>
          <Animated.View
            pointerEvents={isFlowing ? 'auto' : 'none'}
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
                <Text style={styles.hintTitle}>Movement</Text>
              </View>
              <SoundButton style={styles.hintCloseBtn} onPress={closeHint}>
                <CloseIcon />
              </SoundButton>
            </View>

            <View style={styles.hintIllustration}>
              <HintZDiagram />
              <View style={styles.zLabels}>
                <Text style={styles.zLabelTop}>Eye enters{'\n'}top-left</Text>
                <View style={styles.zLabelTagWrap}>
                  <Text style={styles.zLabelTag}>Z-PATTERN</Text>
                </View>
                <Text style={styles.zLabelBot}>Eye exits{'\n'}bottom-right</Text>
              </View>
            </View>

            <Text style={styles.hintBody}>
              Western audiences scan in a Z-shape top-left to top-right, diagonally down through the middle, then across to the bottom-right. The arrows on the canvas show this path.
            </Text>
            <Text style={styles.hintBody2}>
              Place a shape at each waypoint to light up the arrows. The score reaches{' '}
              <Text style={styles.hintHighlight}>100%</Text>
              {' '}when all five waypoints are filled and the full Z glows.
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
  container:      {flex: 1, backgroundColor: '#EFE9DC'},
  topBar:         {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 10, paddingBottom: 4},
  iconBtn:        {width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(67,64,58,0.16)', backgroundColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center'},
  chapterLabel:   {alignItems: 'center'},
  chapterEyebrow: {fontSize: 9, letterSpacing: 3, color: C.inkMuted, paddingLeft: 3},
  chapterTitle:   {fontFamily: F.serif, fontSize: 17, letterSpacing: 3, paddingLeft: 3, color: C.ink, marginTop: 3},
  hintText:       {fontSize: 16, color: C.ink},
  scoreMeter:     {paddingHorizontal: 26, paddingVertical: 8},
  scoreRow:       {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 7},
  scoreLabel:     {fontSize: 9, letterSpacing: 2.5, color: C.inkMuted},
  scoreValue:     {fontFamily: F.serif, fontSize: 15, color: '#5D7D78'},
  scorePct:       {fontSize: 10},
  scoreTrack:     {height: 6, borderRadius: 4, backgroundColor: 'rgba(67,64,58,0.1)', overflow: 'hidden'},
  scoreFill:      {height: '100%', borderRadius: 4, backgroundColor: C.teal},
  canvas:         {flex: 1, backgroundColor: '#F0EAD8', overflow: 'hidden'},
  waypoint: {
    position: 'absolute',
    width: WAYPOINT_RADIUS * 2,
    height: WAYPOINT_RADIUS * 2,
    borderRadius: WAYPOINT_RADIUS,
  },
  draggable:      {position: 'absolute'},
  draggingShape:  {zIndex: 100, shadowColor: '#000', shadowOffset: {width: 0, height: 16}, shadowOpacity: 0.3, shadowRadius: 12, elevation: 16},
  noFlowOuter:    {position: 'absolute', top: 16, left: 0, right: 0, alignItems: 'center'},
  noFlowChip:     {flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 5, paddingHorizontal: 11, borderRadius: 999, backgroundColor: C.clay, shadowColor: C.clay, shadowOffset: {width: 0, height: 5}, shadowOpacity: 0.7, shadowRadius: 8, elevation: 4},
  chipDot:        {width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#fff'},
  chipLabel:      {fontSize: 9, letterSpacing: 1.5, color: '#fff', fontWeight: '500'},
  bottomArea:     {paddingHorizontal: 26, paddingTop: 14, alignItems: 'center', gap: 12},
  hint:           {fontSize: 13, fontStyle: 'italic', color: '#7A7568', textAlign: 'center'},
  btnRow:         {flexDirection: 'row', justifyContent: 'center', alignItems: 'center'},
  ghostBtn:       {flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 22, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(67,64,58,0.2)'},
  ghostBtnText:   {fontFamily: F.serif, fontSize: 11, letterSpacing: 2, color: C.ink80},
  finishBtn:      {width: FINISH_BTN_TARGET, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(110,142,137,0.45)', backgroundColor: 'rgba(110,142,137,0.1)'},
  finishBtnText:  {fontFamily: F.serif, fontSize: 11, letterSpacing: 2, color: C.tealDeep},
  hintSheet:      {position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.creamSurface, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 28, paddingTop: 12, shadowColor: '#000', shadowOffset: {width: 0, height: -14}, shadowOpacity: 0.14, shadowRadius: 22, elevation: 12},
  sheetPill:      {alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: C.tealMuted, marginBottom: 22},
  hintHeader:     {flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20},
  hintEyebrow:    {fontSize: 9, letterSpacing: 3.5, color: C.inkMuted, marginBottom: 6},
  hintTitle:      {fontFamily: F.serif, fontSize: 24, letterSpacing: 2, color: C.ink},
  hintCloseBtn:   {width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.border, backgroundColor: C.parchment, alignItems: 'center', justifyContent: 'center', marginTop: 2},
  hintIllustration: {flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 22, paddingVertical: 18, paddingHorizontal: 18, backgroundColor: '#EFE8D8', borderRadius: 20, borderWidth: 1, borderColor: C.borderLight},
  zLabels:        {flex: 1, height: HZ_H, justifyContent: 'space-between'},
  zLabelTop:      {fontSize: 9, letterSpacing: 0.5, lineHeight: 14, color: C.inkMuted},
  zLabelTagWrap:  {alignSelf: 'flex-start'},
  zLabelTag:      {fontSize: 8, letterSpacing: 2, color: C.teal, fontWeight: '600'},
  zLabelBot:      {fontSize: 9, letterSpacing: 0.5, lineHeight: 14, color: C.inkMuted},
  hintBody:       {fontSize: 14, lineHeight: 22, color: C.inkSoft, marginBottom: 10},
  hintBody2:      {fontSize: 14, lineHeight: 22, color: C.inkSoft, marginBottom: 28},
  hintHighlight:  {color: C.teal, fontFamily: F.serif},
  hintGotItBtn:   {width: '100%', paddingVertical: 16, borderRadius: 999, backgroundColor: C.teal, alignItems: 'center', shadowColor: C.teal, shadowOffset: {width: 0, height: 10}, shadowOpacity: 0.55, shadowRadius: 14, elevation: 6},
  hintGotItText:  {fontFamily: F.serif, fontSize: 13, letterSpacing: 4, color: C.white},
});
