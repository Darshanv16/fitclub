import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';

type Props = {
  label: string;
  value: number;
  max: number;
  tint?: string;
  trackColor?: string;
};

export function AppProgressBar({
  label,
  value,
  max,
  tint = colors.primary,
  trackColor = colors.border,
}: Props) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  const [trackW, setTrackW] = useState(0);
  const fillW = useSharedValue(0);

  useEffect(() => {
    const target = trackW > 0 ? (pct / 100) * trackW : 0;
    fillW.value = withTiming(target, { duration: 750 });
  }, [pct, trackW, fillW]);

  const onTrackLayout = (e: LayoutChangeEvent) => {
    setTrackW(e.nativeEvent.layout.width);
  };

  const barStyle = useAnimatedStyle(() => ({
    width: fillW.value,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.meta}>
          {Math.round(value)} / {max}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: trackColor }]} onLayout={onTrackLayout}>
        <Animated.View style={[styles.fill, { backgroundColor: tint }, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  meta: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  track: {
    height: 10,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
});
