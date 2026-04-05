import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import { lastNDaysKeys, sleepDurationHours } from '../utils/time';

const STEP_GOAL = 10000;

function dayLabel(k: string) {
  const d = new Date(k + 'T12:00:00');
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
}

export function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { dailyLogs, streak } = useApp();
  const chartW = Dimensions.get('window').width - spacing.lg * 2 - spacing.md * 2;

  const weekKeys = useMemo(() => lastNDaysKeys(7), []);

  const stepsPts = useMemo(
    () =>
      weekKeys.map((k) => ({
        value: dailyLogs[k]?.steps ?? 0,
        label: dayLabel(k),
      })),
    [dailyLogs, weekKeys]
  );

  const sleepBar = useMemo(
    () =>
      weekKeys.map((k) => {
        const log = dailyLogs[k];
        let h = 0;
        if (log?.sleepTime && log?.wakeTime) {
          h = sleepDurationHours(log.sleepTime, log.wakeTime);
        }
        return {
          value: Math.round(h * 10) / 10,
          label: dayLabel(k),
          frontColor: colors.electric,
        };
      }),
    [dailyLogs, weekKeys]
  );

  const avgSteps =
    stepsPts.reduce((a, b) => a + b.value, 0) / (stepsPts.length || 1);
  const consistency = useMemo(() => {
    const streakPart = Math.min(40, streak * 6);
    const stepPart = Math.min(60, (avgSteps / STEP_GOAL) * 60);
    return Math.min(100, Math.round(streakPart + stepPart));
  }, [streak, avgSteps]);

  const maxSteps = Math.max(12000, ...stepsPts.map((p) => p.value), 1);

  return (
    <LinearGradient colors={['#020308', '#0a0e16', '#050608']} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <FadeInView>
          <ScreenHeader title="Progress Lab" subtitle="Weekly signal" />
        </FadeInView>

        <FadeInView delay={70}>
          <View style={styles.scoreRow}>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>Consistency</Text>
              <Text style={styles.scoreVal}>{consistency}</Text>
              <Text style={styles.scoreSub}>composite score</Text>
            </View>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>Streak</Text>
              <Text style={styles.scoreVal}>{streak}</Text>
              <Text style={styles.scoreSub}>days locked</Text>
            </View>
          </View>
        </FadeInView>

        <FadeInView delay={110}>
          <Card>
            <Text style={styles.cardTitle}>Weekly steps</Text>
            <LineChart
              data={stepsPts}
              width={chartW}
              height={200}
              spacing={42}
              initialSpacing={12}
              color={colors.primary}
              thickness={3}
              startFillColor={colors.primary}
              endFillColor={colors.bg}
              startOpacity={0.45}
              endOpacity={0.05}
              areaChart
              hideDataPoints={false}
              dataPointsColor={colors.electric}
              dataPointsRadius={4}
              yAxisColor={colors.chartGrid}
              xAxisColor={colors.chartGrid}
              yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10 }}
              rulesColor={colors.chartGrid}
              rulesType="solid"
              yAxisThickness={0}
              xAxisThickness={1}
              maxValue={maxSteps}
              noOfSections={4}
              yAxisLabelWidth={32}
              isAnimated
            />
          </Card>
        </FadeInView>

        <FadeInView delay={150}>
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={styles.cardTitle}>Sleep trend (hours)</Text>
            <BarChart
              data={sleepBar}
              width={chartW}
              height={200}
              barWidth={22}
              spacing={24}
              initialSpacing={12}
              noOfSections={4}
              maxValue={12}
              yAxisThickness={0}
              xAxisThickness={1}
              yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10 }}
              rulesColor={colors.chartGrid}
              rulesType="solid"
              yAxisColor={colors.chartGrid}
              xAxisColor={colors.chartGrid}
              isAnimated
            />
          </Card>
        </FadeInView>

        <FadeInView delay={190}>
          <View style={styles.badges}>
            <Text style={styles.badgeTitle}>Highlights</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Ionicons name="ribbon" size={22} color={colors.primary} />
                <Text style={styles.badgeText}>Consistency engine</Text>
                <Text style={styles.badgeSub}>Show up. Stack wins.</Text>
              </View>
              <View style={styles.badge}>
                <Ionicons name="flash" size={22} color={colors.primary} />
                <Text style={styles.badgeText}>Intensity ready</Text>
                <Text style={styles.badgeSub}>Fuel the next block.</Text>
              </View>
            </View>
          </View>
        </FadeInView>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  scoreRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  scoreCard: {
    flex: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgCard,
    padding: spacing.lg,
  },
  scoreLabel: { color: colors.textMuted, fontWeight: '700', marginBottom: 6 },
  scoreVal: { color: colors.text, fontSize: 36, fontWeight: '900' },
  scoreSub: { color: colors.textDim, marginTop: 4, fontWeight: '600' },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: spacing.md,
    letterSpacing: -0.3,
  },
  badges: { marginTop: spacing.lg, marginBottom: spacing.xl },
  badgeTitle: { color: colors.text, fontWeight: '900', fontSize: 16, marginBottom: spacing.md },
  badgeRow: { flexDirection: 'row', gap: spacing.md },
  badge: {
    flex: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.bgElevated,
    gap: 6,
  },
  badgeText: { color: colors.text, fontWeight: '800' },
  badgeSub: { color: colors.textMuted, fontWeight: '600', fontSize: 12, lineHeight: 16 },
});
