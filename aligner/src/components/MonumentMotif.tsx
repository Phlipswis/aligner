import React from 'react';
import {View, StyleSheet} from 'react-native';
import {C} from '../theme';

type Props = {
  containerWidth: number;
  containerHeight: number;
};

function Triangle({
  cx,
  apexY,
  width,
  height,
  color,
}: {
  cx: number;
  apexY: number;
  width: number;
  height: number;
  color: string;
}) {
  return (
    <View
      style={{
        position: 'absolute',
        left: cx,
        top: apexY,
        width: 0,
        height: 0,
        borderLeftWidth: width / 2,
        borderRightWidth: width / 2,
        borderBottomWidth: height,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: color,
      }}
    />
  );
}

// ── Tune these three values to adjust the mountain scene ─────────────────────
const MOUNTAIN_OFFSET_X = 41;  // shift left (−) or right (+) in dp
const MOUNTAIN_SCALE    = 1.3; // overall size multiplier  (1.0 = original)
const MOUNTAIN_LIFT     = 60;  // shift up (+) or down (−) in dp
// ─────────────────────────────────────────────────────────────────────────────

// Apex x-positions on the 390dp reference canvas.
// APEX_TALL sits at screen centre when MOUNTAIN_OFFSET_X = 0.
const APEX_BACK  = 110;
const APEX_TALL  = 195;
const APEX_FRONT = 155;
const APEX_RIGHT = 275;

export default function MonumentMotif({containerWidth, containerHeight}: Props) {
  const scale = containerWidth / 390;
  const H = containerHeight;
  const S = MOUNTAIN_SCALE;
  const ox   = Math.round(MOUNTAIN_OFFSET_X * scale);
  const lift = Math.round(MOUNTAIN_LIFT * scale);

  // cx: left edge of the border-box so the visual apex lands at apexX
  const cx = (apexX: number, baseW: number) =>
    Math.round((apexX - (baseW * S) / 2) * scale) + ox;
  const w  = (bw: number) => Math.round(bw * S * scale);
  // apex moves up by lift; base height increases by the same amount so the
  // base stays anchored at y=H (the screen bottom edge).
  const ay = (bh: number) => H - Math.round(bh * S * scale) - lift;
  const th = (bh: number) => Math.round(bh * S * scale) + lift;

  return (
    <View style={[StyleSheet.absoluteFill, {overflow: 'hidden'}]}>
      <Triangle cx={cx(APEX_BACK,  300)} apexY={ay(256)} width={w(300)} height={th(256)} color={C.tealMuted}  />
      <Triangle cx={cx(APEX_TALL,  250)} apexY={ay(300)} width={w(250)} height={th(300)} color={C.tealPale}   />
      <Triangle cx={cx(APEX_FRONT, 344)} apexY={ay(214)} width={w(344)} height={th(214)} color={C.tealLight}  />
      <Triangle cx={cx(APEX_RIGHT, 140)} apexY={ay(158)} width={w(140)} height={th(158)} color={C.teal}       />
      {/* Clay diamond at the main peak apex */}
      <View
        style={{
          position: 'absolute',
          left: Math.round(APEX_TALL * scale) - 8 + ox,
          bottom: Math.round((300 * S + 25) * scale) + lift,
          width: 16,
          height: 16,
          backgroundColor: C.clay,
          transform: [{rotate: '45deg'}],
        }}
      />
    </View>
  );
}
