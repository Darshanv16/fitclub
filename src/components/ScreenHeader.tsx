import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onLeftPress?: () => void;
};

export function ScreenHeader({ title, subtitle, right, leftIcon, onLeftPress }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {leftIcon && onLeftPress ? (
          <Pressable onPress={onLeftPress} hitSlop={12} style={styles.backBtn}>
            <Ionicons name={leftIcon} size={24} color={colors.text} />
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        </View>
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    marginRight: spacing.sm,
    padding: 4,
  },
  titleBlock: {
    flexShrink: 1,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  sub: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  right: {
    marginLeft: spacing.md,
  },
});
