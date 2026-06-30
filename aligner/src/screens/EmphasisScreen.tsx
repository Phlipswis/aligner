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

// One large hero shape + four small muted background shapes, all starting clustered.
// Goal: isolate the hero away from the group to create emphasis.
const HERO_ID = 'hero';

const SHAPES: ShapeConfig[] = [
  {id: 'hero', type: 'circle',        color: C.clay,    size: {w: 76, h: 76}, startPct: {x: 0.35, y: 0.30}},
  {id: 'sm1',  type: 'circle',        color: '#BCB4A3', size: {w: 32, h: 32}, startPct: {x: 0.48, y: 0.36}},
  {id: 'sm2',  type: 'roundedSquare', color: '#BCB4A3', size: {w: 30, h: 30}, startPct: {x: 0.27, y: 0.42}},
  {id: 'sm3',  type: 'bar',           color: '#BCB4A3', size: {w: 58, h: 16}, startPct: {x: 0.38, y: 0.47}},
  {id: 'sm4',  type: 'triangle',      color: '#BCB4A3', size: {w: 36, h: 32}, startPct: {x: 0.46, y: 0.24}},
];

// hero must be at least this far from every other shape to unlock FINISH
const FOCUS_THRESHOLD = 120;
// average distance at which score reaches 100%
const SCORE_THRESHOLD = 180;
const HERO_PADDING    = 16;
const FINISH_BTN_TARGET = 108;
const WALL_T      = 80;
const FLING_SCALE = 0.4;
const MAX_SPEED   = 30;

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

type EmphasisInfo = {
  score: number;
  isFocused: boolean;
  heroLeft: number;
  heroTop: number;
};

function getEmphasisInfo(pos: Record<string, {x: number; y: number}>): EmphasisInfo {
  const heroShape = SHAPES.find(s => s.id === HERO_ID)!;
  const hero = pos[HERO_ID];
  if (!hero) return {score: 0, isFocused: false, heroLeft: 0, heroTop: 0};

  const heroCx = hero.x + heroShape.size.w / 2;
  const heroCy = hero.y + heroShape.size.h / 2;

  const others = SHAPES.filter(s => s.id !== HERO_ID);
  let minDist = Infinity;
  let totalDist = 0;

  others.forEach(s => {
    const p = pos[s.id];
    if (!p) return;
    const dx = heroCx - (p.x + s.size.w / 2);
    const dy = heroCy - (p.y + s.size.h / 2);
    const d = Math.sqrt(dx * dx + dy * dy);
    totalDist += d;
    minDist = Math.min(minDist, d);
  });

  const avgDist = others.length > 0 ? totalDist / others.length : 0;
  const score = Math.round(Math.min(1, avgDist / SCORE_THRESHOLD) * 100);
  const isFocused = minDist > FOCUS_THRESHOLD;

  return {score, isFocused, heroLeft: hero.x, heroTop: hero.y};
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

function ShapeView({type, color, size, isHero}: {type: ShapeType; color: string; size: {w: number; h: number}; isHero?: boolean}) {
  if (type === 'circle') {
    return (
      <View style={[
        {width: size.w, height: size.h, borderRadius: size.w / 2, backgroundColor: color},
        isHero && {shadowColor: color, shadowOffset: {width: 0, height: 6}, shadowOpacity: 0.55, shadowRadius: 10, elevation: 8},
      ]} />
    );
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
    return <View style={{width: size.w, height: size.h, borderRadius: 10, backgroundColor: color, transform: [{rotate: '8deg'}]}} />;
  }
  return <View style={{width: size.w, height: size.h, borderRadius: size.h / 2, backgroundColor: color}} />;
}

export default function EmphasisScreen({onBack, onComplete}: Props) {
  const insets = useSafeAreaInsets();
  const [canvasLayout, setCanvasLayout] = useState({width: 0, height: 0});
  const [score, setScore] = useState(0);
  const [blending, setBlending] = useState(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const hintAnim = useRef(new Animated.Value(0)).current;

  const shapeAnims = useRef<Record<string, Animated.ValueXY>>({});
  SHAPES.forEach(s => {
    if (!shapeAnims.current[s.id]) {
      shapeAnims.current[s.id] = new Animated.ValueXY({x: 0, y: 0});
    }
  });

  // Animated frame around the hero shows "BLENDS IN" warning when hero is not isolated
  const tf = useRef({
    left:    new Animated.Value(0),
    top:     new Animated.Value(0),
    opacity: new Animated.Value(0),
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
  const lastBlendingRef = useRef(true);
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
        // Check hero first (it's on top visually)
        const checkOrder = [
          SHAPES.find(s => s.id === HERO_ID)!,
          ...SHAPES.filter(s => s.id !== HERO_ID).reverse(),
        ];
        for (const s of checkOrder) {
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
      Matter.Bodies.rectangle(width / 2,          -WALL_T / 2,          width + WALL_T * 2, WALL_T,              WALL_OPTS),
      Matter.Bodies.rectangle(width / 2,           height + WALL_T / 2, width + WALL_T * 2, WALL_T,              WALL_OPTS),
      Matter.Bodies.rectangle(-WALL_T / 2,         height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
      Matter.Bodies.rectangle(width + WALL_T / 2,  height / 2,           WALL_T,            height + WALL_T * 2, WALL_OPTS),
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
    const frame = tf.current;
    const STEP = 1000 / 60;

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

      const info = getEmphasisInfo(pos);

      // Position the "BLENDS IN" indicator over the hero
      frame.left.setValue(info.heroLeft - HERO_PADDING);
      frame.top.setValue(info.heroTop  - HERO_PADDING);
      frame.opacity.setValue(info.isFocused ? 0 : 1);

      if (ts - lastScoreTRef.current > 100) {
        lastScoreTRef.current = ts;
        setScore(info.score);

        const nowBlending = !info.isFocused;
        if (nowBlending !== lastBlendingRef.current) {
          lastBlendingRef.current = nowBlending;
          setBlending(nowBlending);
          Animated.parallel([
            Animated.timing(finishW, {
              toValue:  nowBlending ? 0 : FINISH_BTN_TARGET,
              duration: nowBlending ? 150 : 220,
              useNativeDriver: false,
            }),
            Animated.timing(finishOp, {
              toValue:  nowBlending ? 0 : 1,
              duration: nowBlending ? 150 : 220,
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

  const frame = tf.current;
  const heroShape = SHAPES.find(s => s.id === HERO_ID)!;
  const frameSize = heroShape.size.w + HERO_PADDING * 2;

  // Render order: small shapes behind, hero above them, dragging shape on top
  const renderOrder = (() => {
    const smalls   = SHAPES.filter(s => s.id !== HERO_ID && s.id !== draggingId);
    const hero     = !draggingId || draggingId !== HERO_ID ? SHAPES.find(s => s.id === HERO_ID)! : null;
    const dragging = draggingId ? SHAPES.find(s => s.id === draggingId) : null;
    return [...smalls, ...(hero ? [hero] : []), ...(dragging ? [dragging] : [])];
  })();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.topBar}>
        <SoundButton style={styles.iconBtn} onPress={onBack}>
          <ChevronLeft size={20} color={C.ink80} strokeWidth={1.4} />
        </SoundButton>
        <View style={styles.chapterLabel}>
          <Text style={styles.chapterEyebrow}>CHAPTER I</Text>
          <Text style={styles.chapterTitle}>EMPHASIS</Text>
        </View>
        <SoundButton style={styles.iconBtn} onPress={openHint}>
          <Text style={[styles.hintText, {fontFamily: F.serif}]}>?</Text>
        </SoundButton>
      </View>

      <View style={styles.scoreMeter}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>FOCAL STRENGTH</Text>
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
              <ShapeView type={s.type} color={s.color} size={s.size} isHero={s.id === HERO_ID} />
            </Animated.View>
          );
        })}

        {/* "BLENDS IN" indicator visible when hero is too close to others */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              styles.blendsInFrame,
              {
                left:    frame.left,
                top:     frame.top,
                width:   frameSize,
                height:  frameSize,
                borderRadius: frameSize / 2,
                opacity: frame.opacity,
              },
            ]}>
            <View style={styles.blendsInChip}>
              <View style={styles.blendsInDot} />
              <Text style={styles.blendsInLabel}>BLENDS IN</Text>
            </View>
          </Animated.View>
        </View>
      </View>

      <View style={[styles.bottomArea, {paddingBottom: insets.bottom + 16}]}>
        <Text style={styles.hint}>Make one element stand out from the rest.</Text>
        <View style={styles.btnRow}>
          <SoundButton style={styles.ghostBtn} onPress={handleReset}>
            <RotateCcw size={14} color={C.ink80} strokeWidth={1.4} />
            <Text style={styles.ghostBtnText}>RESET</Text>
          </SoundButton>
          <Animated.View
            pointerEvents={blending ? 'none' : 'auto'}
            style={{marginLeft: finishMgn, width: finishW, overflow: 'hidden', opacity: finishOp}}>
            <SoundButton style={styles.finishBtn} onPress={handleFinish} sound="transition">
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
                  translateY: hintAnim.interpolate({inputRange: [0, 1], outputRange: [420, 0]}),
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
                <Text style={styles.hintTitle}>Emphasis</Text>
              </View>
              <SoundButton style={styles.hintCloseBtn} onPress={closeHint}>
                <CloseIcon />
              </SoundButton>
            </View>

            {/* Illustration: large hero isolated left, four small shapes grouped right */}
            <View style={styles.hintIllustration}>
              <View style={styles.hintHero} />
              <View style={styles.hintDivider} />
              <View style={styles.hintCluster}>
                <View style={styles.hintSmRow}>
                  <View style={styles.hintSmCircle} />
                  <View style={styles.hintSmSquare} />
                </View>
                <View style={styles.hintSmRow}>
                  <View style={styles.hintSmBar} />
                  <View style={styles.hintSmTriangleWrap}>
                    <View style={styles.hintSmTriangle} />
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.hintBody}>
              Drag the large shape away from the cluster. Emphasis works through isolation. The focal point needs open space around it to command attention.
            </Text>
            <Text style={styles.hintBody2}>
              The score climbs to{' '}
              <Text style={styles.hintHighlight}>100%</Text>
              {' '}once the large shape is clearly separated from the rest.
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
  blendsInFrame: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.clay,
    backgroundColor: 'rgba(201, 138, 110, 0.07)',
    overflow: 'visible',
  },
  blendsInChip: {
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
  blendsInDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#fff',
  },
  blendsInLabel: {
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
    justifyContent: 'space-around',
    marginBottom: 22,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#EFE8D8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.borderLight,
  },
  hintHero: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: C.clay,
    shadowColor: C.clay,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  hintDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(67, 64, 58, 0.15)',
  },
  hintCluster: {
    gap: 8,
    alignItems: 'center',
  },
  hintSmRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  hintSmCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#BCB4A3',
  },
  hintSmSquare: {
    width: 20,
    height: 20,
    borderRadius: 5,
    backgroundColor: '#BCB4A3',
    transform: [{rotate: '8deg'}],
  },
  hintSmBar: {
    width: 44,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#BCB4A3',
  },
  hintSmTriangleWrap: {
    width: 22,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintSmTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#BCB4A3',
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
