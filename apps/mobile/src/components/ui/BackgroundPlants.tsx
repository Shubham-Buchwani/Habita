import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, G, Circle } from 'react-native-svg';
import { colors } from '@societyos/ui-tokens';

// Variant A: Single sweeping vine with arch
const BohoPlantA = ({ style, opacity = 1 }: { style: any, opacity?: number }) => (
  <Svg style={style} width={120} height={180} viewBox="0 0 100 150">
    <G opacity={opacity}>
      <Circle cx="30" cy="40" r="25" fill={colors.green[50]} opacity={0.6} />
      <Path d="M 40 140 L 40 70 A 25 25 0 0 1 90 70 L 90 140 Z" fill={colors.green[100]} opacity={0.5} />
      <Path d="M -10 140 L -10 90 A 35 35 0 0 1 50 90 L 50 140 Z" fill={colors.green[50]} opacity={0.4} />

      <G stroke={colors.green[800]} strokeWidth={1} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6}>
        <Path d="M 60 140 Q 40 90 55 40 T 35 5" strokeWidth={1.5} />
        <Path d="M 54 110 C 35 100, 30 80, 40 75 C 50 85, 52 95, 54 110 Z" />
        <Path d="M 54 110 C 48 100, 42 90, 40 75" /> 
        <Path d="M 52 105 C 45 98, 42 90, 42 85" /> 
        <Path d="M 52 85 C 65 75, 80 60, 75 50 C 65 65, 55 75, 52 85 Z" />
        <Path d="M 52 85 C 60 75, 70 65, 75 50" /> 
        <Path d="M 57 78 C 64 70, 70 62, 74 55" /> 
        <Path d="M 52 65 C 35 60, 25 45, 35 35 C 45 45, 50 55, 52 65 Z" />
        <Path d="M 52 65 C 45 55, 40 45, 35 35" /> 
        <Path d="M 48 60 C 42 52, 38 45, 34 38" /> 
        <Path d="M 48 40 C 60 30, 65 15, 55 5 C 50 15, 45 30, 48 40 Z" />
        <Path d="M 48 40 C 52 30, 55 20, 55 5" /> 
        <Path d="M 52 35 C 55 28, 58 20, 60 10" /> 
        <Path d="M 38 20 C 28 15, 18 0, 32 -5 C 38 5, 38 15, 38 20 Z" />
        <Path d="M 38 20 C 35 12, 32 5, 32 -5" /> 
      </G>
    </G>
  </Svg>
);

// Variant B: Split branch vine with large circles
const BohoPlantB = ({ style, opacity = 1 }: { style: any, opacity?: number }) => (
  <Svg style={style} width={120} height={180} viewBox="0 0 100 150">
    <G opacity={opacity}>
      <Circle cx="60" cy="60" r="35" fill={colors.green[50]} opacity={0.5} />
      <Circle cx="20" cy="110" r="25" fill={colors.green[100]} opacity={0.4} />

      <G stroke={colors.green[800]} strokeWidth={1} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6}>
        <Path d="M 50 140 Q 50 90 30 40" strokeWidth={1.5} />
        <Path d="M 50 100 Q 70 70 80 20" strokeWidth={1.5} />

        <Path d="M 45 105 C 30 100, 20 85, 30 75 C 40 85, 42 95, 45 105 Z" />
        <Path d="M 45 105 C 40 95, 35 85, 30 75" />
        <Path d="M 42 100 C 35 95, 32 88, 30 82" />

        <Path d="M 38 75 C 20 70, 10 50, 20 40 C 30 55, 35 65, 38 75 Z" />
        <Path d="M 38 75 C 32 65, 26 55, 20 40" />

        <Path d="M 30 40 C 15 35, 10 20, 25 15 C 32 25, 32 35, 30 40 Z" />
        <Path d="M 30 40 C 28 35, 26 25, 25 15" />

        <Path d="M 58 90 C 75 85, 85 70, 75 60 C 65 70, 60 80, 58 90 Z" />
        <Path d="M 58 90 C 64 80, 70 70, 75 60" />
        <Path d="M 60 85 C 68 80, 72 75, 74 68" />

        <Path d="M 80 20 C 95 15, 95 0, 80 -5 C 75 5, 75 15, 80 20 Z" />
        <Path d="M 80 20 C 82 15, 82 5, 80 -5" />
      </G>
    </G>
  </Svg>
);

// Variant C: Tall slender vine with hill background
const BohoPlantC = ({ style, opacity = 1 }: { style: any, opacity?: number }) => (
  <Svg style={style} width={120} height={180} viewBox="0 0 100 150">
    <G opacity={opacity}>
      <Path d="M 0 50 Q 50 0 100 50 L 100 150 L 0 150 Z" fill={colors.green[50]} opacity={0.5} />
      <Circle cx="50" cy="110" r="30" fill={colors.green[100]} opacity={0.4} />

      <G stroke={colors.green[800]} strokeWidth={1} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6}>
        <Path d="M 50 150 Q 40 80 60 10" strokeWidth={1.5} />

        <Path d="M 48 120 C 35 120, 30 110, 40 105 C 45 110, 48 115, 48 120 Z" />
        <Path d="M 48 120 C 45 115, 42 110, 40 105" />

        <Path d="M 46 95 C 60 95, 65 85, 55 80 C 50 85, 48 90, 46 95 Z" />
        <Path d="M 46 95 C 48 90, 52 85, 55 80" />

        <Path d="M 45 70 C 30 70, 25 60, 35 55 C 40 60, 45 65, 45 70 Z" />
        <Path d="M 45 70 C 42 65, 38 60, 35 55" />

        <Path d="M 48 45 C 65 45, 70 35, 60 30 C 55 35, 50 40, 48 45 Z" />
        <Path d="M 48 45 C 52 40, 55 35, 60 30" />

        <Path d="M 55 20 C 45 15, 45 5, 55 0 C 60 5, 60 15, 55 20 Z" />
        <Path d="M 55 20 C 55 15, 55 5, 55 0" />
      </G>
    </G>
  </Svg>
);

export const BackgroundPlants = () => {
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: -1, overflow: 'hidden' }]} pointerEvents="none">
      {/* Top Left Peeking - Variant A */}
      <BohoPlantA style={{ position: 'absolute', top: -30, left: -40, transform: [{ rotate: '130deg' }, { scale: 0.8 }] }} opacity={0.8} />
      
      {/* Middle Right Peeking - Variant B */}
      <BohoPlantB style={{ position: 'absolute', top: '35%', right: -60, transform: [{ rotate: '-60deg' }] }} opacity={0.6} />

      {/* Bottom Left Peeking - Variant C */}
      <BohoPlantC style={{ position: 'absolute', bottom: -20, left: -50, transform: [{ rotate: '30deg' }, { scale: 1.1 }] }} opacity={0.7} />

      {/* Bottom Right Peeking - Variant A (Mirrored/Rotated) */}
      <BohoPlantA style={{ position: 'absolute', bottom: -50, right: -40, transform: [{ rotate: '-30deg' }, { scale: 0.9 }] }} opacity={0.8} />
    </View>
  );
};
