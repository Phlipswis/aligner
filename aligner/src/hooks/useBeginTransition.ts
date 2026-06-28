import {useCallback, useRef, useState} from 'react';
import {Animated, Easing} from 'react-native';

// ── Animation config ─────────────────────────────────────────────────────────
// All durations in milliseconds. Tweak these to adjust the feel.
const CFG = {
  // The circle that grows from the button
  circleColor: '#F3EEE2',   // parchment — matches app background
  circleSize: 2400,          // px — must exceed the longest screen diagonal

  // Must match `beginButton` width/height in HomeScreen styles
  buttonDiameter: 118,

  // Phase 1: circle expands + home fades out
  expandMs: 500,
  expandEasing: Easing.bezier(0.4, 0.0, 0.2, 1),
  homeOutMs: 280,

  // Gap between phase 1 ending and phase 2 starting.
  // Gives React time to commit the pre-mounted JourneyScreen to the native layer.
  pauseMs: 40,

  // Phase 2: circle fades out + journey fades in (simultaneously)
  crossFadeMs: 400,
  crossFadeEasing: Easing.out(Easing.ease),
} as const;
// ─────────────────────────────────────────────────────────────────────────────

export {CFG as TRANSITION_CFG};

export type BtnCenter = {x: number; y: number};

export function useBeginTransition() {
  const [active, setActive] = useState(false);
  const [center, setCenter] = useState<BtnCenter>({x: 0, y: 0});

  const circleAnim    = useRef(new Animated.Value(0)).current;
  const circleOpacity = useRef(new Animated.Value(1)).current;
  const homeOpacity   = useRef(new Animated.Value(1)).current;
  const journeyOpacity = useRef(new Animated.Value(0)).current;

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const startTransition = useCallback(
    (btnCenter: BtnCenter, onSwitch: () => void) => {
      clearTimers();

      setCenter(btnCenter);

      // JourneyScreen is pre-mounted as soon as active = true (it renders at
      // opacity 0 behind the expanding circle, so it's invisible until phase 2).
      setActive(true);

      // Reset animated values synchronously before the re-render runs
      circleAnim.setValue(0);
      circleOpacity.setValue(1);
      homeOpacity.setValue(1);
      journeyOpacity.setValue(0);

      // ── Phase 1: circle expands + home fades out ─────────────────────────
      Animated.parallel([
        Animated.timing(circleAnim, {
          toValue: 1,
          duration: CFG.expandMs,
          easing: CFG.expandEasing,
          useNativeDriver: true,
        }),
        Animated.timing(homeOpacity, {
          toValue: 0,
          duration: CFG.homeOutMs,
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (!finished) return;

        // Brief pause to let React commit the pre-mounted JourneyScreen
        const t = setTimeout(() => {
          // ── Phase 2: cross-dissolve — circle fades out, journey fades in ──
          // Circle uses native driver (only opacity + transform, no layout).
          // Journey uses JS driver so the initial opacity=0 is applied inline
          // on the very first frame, with no native-driver mount-flash risk.
          Animated.parallel([
            Animated.timing(circleOpacity, {
              toValue: 0,
              duration: CFG.crossFadeMs,
              easing: CFG.crossFadeEasing,
              useNativeDriver: true,
            }),
            Animated.timing(journeyOpacity, {
              toValue: 1,
              duration: CFG.crossFadeMs,
              easing: CFG.crossFadeEasing,
              useNativeDriver: false,
            }),
          ]).start(({finished: fin2}) => {
            if (!fin2) return;
            // Officially swap the screen state and tear down the overlay.
            // Both updates are batched into one render in React 18.
            homeOpacity.setValue(1); // reset for future back-navigation
            onSwitch();              // setScreen('journey')
            setActive(false);        // unmount overlay + stop pre-mounting journey
          });
        }, CFG.pauseMs);

        timersRef.current.push(t);
      });
    },
    [circleAnim, circleOpacity, homeOpacity, journeyOpacity],
  );

  const initScale = CFG.buttonDiameter / CFG.circleSize;
  const circleScale = circleAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [initScale, 1],
  });

  return {
    active,
    center,
    circleScale,
    circleOpacity,
    homeOpacity,
    journeyOpacity,
    startTransition,
  };
}
