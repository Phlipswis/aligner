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

export default function MonumentMotif({containerWidth, containerHeight}: Props) {
  const scale = containerWidth / 390;
  const H = containerHeight;

  return (
    <View style={[StyleSheet.absoluteFill, {overflow: 'hidden'}]}>
      {/* Back-left pale triangle */}
      <Triangle
        cx={Math.round(186 * scale)}
        apexY={H - Math.round(256 * scale)}
        width={Math.round(300 * scale)}
        height={Math.round(256 * scale)}
        color={C.tealMuted}
      />
      {/* Tall center triangle */}
      <Triangle
        cx={Math.round(275 * scale)}
        apexY={H - Math.round(300 * scale)}
        width={Math.round(250 * scale)}
        height={Math.round(300 * scale)}
        color={C.tealPale}
      />
      {/* Wide front-left triangle */}
      <Triangle
        cx={Math.round(138 * scale)}
        apexY={H - Math.round(214 * scale)}
        width={Math.round(344 * scale)}
        height={Math.round(214 * scale)}
        color={C.tealLight}
      />
      {/* Front-right short triangle */}
      <Triangle
        cx={Math.round(314 * scale)}
        apexY={H - Math.round(158 * scale)}
        width={Math.round(140 * scale)}
        height={Math.round(158 * scale)}
        color={C.teal}
      />
      {/* Clay diamond above the peak */}
      <View
        style={{
          position: 'absolute',
          left: Math.round(275 * scale) - 8,
          bottom: Math.round(286 * scale),
          width: 16,
          height: 16,
          backgroundColor: C.clay,
          transform: [{rotate: '45deg'}],
        }}
      />
    </View>
  );
}
