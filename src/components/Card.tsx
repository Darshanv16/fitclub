import { LinearGradient } from 'expo-linear-gradient';
import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, gradients } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
};

export function Card({ children, style, noPadding }: Props) {
  return (
    <View style={[styles.outer, style]}>
      <LinearGradient
        colors={gradients.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, noPadding && { padding: 0 }]}
      >
        <View style={styles.innerBorder}>{children}</View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: colors.electric,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  gradient: {
    padding: spacing.md,
  },
  innerBorder: {
    borderRadius: radii.md,
  },
});
