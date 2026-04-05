import { Ionicons } from '@expo/vector-icons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppProgressBar } from '../components/AppProgressBar';
import { Card } from '../components/Card';
import { CircularProgress } from '../components/CircularProgress';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { quoteForDay } from '../constants/quotes';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import { sleepDurationHours } from '../utils/time';

const STEP_GOAL = 10000;
const SLEEP_GOAL = 8;

export function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logout } = useAuth();
  const { dailyLogs, todayKey, streak } = useApp();

  const rootNav = navigation.getParent();

  const onQuestionnaire = () => {
    rootNav?.navigate('Questionnaire');
  };

  const onLogout = async () => {
    await logout();
    rootNav?.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  };
  const log = dailyLogs[todayKey];
  const steps = log?.steps ?? 0;

  const sleepHours = useMemo(() => {
    if (!log?.sleepTime || !log?.wakeTime) return 0;
    return sleepDurationHours(log.sleepTime, log.wakeTime);
  }, [log]);

  const quote = useMemo(() => {
    const seed = todayKey.split('-').reduce((a, x) => a + parseInt(x, 10), 0);
    return quoteForDay(seed);
  }, [todayKey]);

  const stepWarning = steps > 0 && steps < 5000;
  const sleepPositive = sleepHours >= 7;

  const workoutLine =
    steps >= 3000 ? 'Session unlocked — finish strong.' : 'Log activity to prime today’s session.';

  return (
    <LinearGradient colors={['#03050a', '#0a0e14', '#050608']} style={styles.flex}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 100 }]}
      >
        <FadeInView>
          <ScreenHeader
            title="Command Center"
            subtitle="Today’s mission"
            right={
              <View style={styles.headerActions}>
                <Pressable onPress={onQuestionnaire} hitSlop={10} accessibilityLabel="Open questionnaire">
                  <Ionicons name="clipboard-outline" size={24} color={colors.electric} />
                </Pressable>
                <Pressable onPress={onLogout} hitSlop={10} accessibilityLabel="Log out">
                  <Ionicons name="log-out-outline" size={24} color={colors.intensityAlt} />
                </Pressable>
              </View>
            }
          />
        </FadeInView>

        <FadeInView delay={80}>
          <Card style={styles.quoteCard}>
            <Text style={styles.quoteText}>“{quote}”</Text>
            <View style={styles.streakRow}>
              <Ionicons name="flame" size={18} color={colors.intensityAlt} />
              <Text style={styles.streak}>{streak} day streak</Text>
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={120}>
          <View style={styles.ringRow}>
            <CircularProgress
              value={steps}
              max={STEP_GOAL}
              label={`${Math.min(steps, STEP_GOAL)}`}
              sublabel="steps"
            />
            <View style={styles.ringMeta}>
              <Text style={styles.metaTitle}>Movement</Text>
              <Text style={styles.metaBody}>
                {stepWarning
                  ? 'Steps are low — move with intent this afternoon.'
                  : steps >= STEP_GOAL
                    ? 'Step target crushed. Keep the tempo.'
                    : 'Stay on pace — every thousand counts.'}
              </Text>
              <View style={[styles.pill, stepWarning && styles.pillWarn]}>
                <Text style={styles.pillTxt}>{stepWarning ? 'Below target band' : 'On track'}</Text>
              </View>
            </View>
          </View>
        </FadeInView>

        <FadeInView delay={160}>
          <Card>
            <Text style={styles.cardTitle}>Recovery</Text>
            <AppProgressBar label="Sleep (hours)" value={sleepHours} max={SLEEP_GOAL} tint={colors.electric} />
            <Text style={styles.hint}>
              {sleepPositive
                ? 'Sleep looks solid — capitalize in training.'
                : sleepHours > 0
                  ? 'Prioritize wind-down tonight for better output.'
                  : 'Log sleep & wake times to track recovery.'}
            </Text>
          </Card>
        </FadeInView>

        <FadeInView delay={200}>
          <Card>
            <Text style={styles.cardTitle}>Workout status</Text>
            <View style={styles.workoutRow}>
              <View style={styles.iconBubble}>
                <Ionicons name="barbell" size={26} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.workoutTitle}>Today’s session</Text>
                <Text style={styles.workoutSub}>{workoutLine}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeTxt}>{steps >= 3000 ? 'LIVE' : 'ARM'}</Text>
              </View>
            </View>
            <AppProgressBar
              label="Session readiness (steps proxy)"
              value={Math.min(steps, STEP_GOAL)}
              max={STEP_GOAL}
              tint={colors.intensityAlt}
            />
          </Card>
        </FadeInView>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  quoteCard: { marginBottom: spacing.lg },
  quoteText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
  },
  streak: { color: colors.intensityAlt, fontWeight: '800' },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  ringMeta: { flex: 1 },
  metaTitle: { color: colors.textMuted, fontWeight: '700', marginBottom: 6 },
  metaBody: { color: colors.text, fontWeight: '600', lineHeight: 20, marginBottom: spacing.sm },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.primaryDim,
    borderWidth: 1,
    borderColor: colors.borderGlow,
  },
  pillWarn: {
    backgroundColor: 'rgba(255, 176, 32, 0.12)',
    borderColor: 'rgba(255, 176, 32, 0.4)',
  },
  pillTxt: { color: colors.primary, fontWeight: '800', fontSize: 12 },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: spacing.md,
    letterSpacing: -0.3,
  },
  hint: { color: colors.textMuted, fontWeight: '600', marginTop: -spacing.sm, marginBottom: spacing.xs },
  workoutRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  iconBubble: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  workoutTitle: { color: colors.text, fontWeight: '900', fontSize: 16 },
  workoutSub: { color: colors.textMuted, fontWeight: '600', marginTop: 4, lineHeight: 18 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.intensity,
  },
  badgeTxt: { color: '#1a0505', fontWeight: '900', fontSize: 11, letterSpacing: 1 },
});
