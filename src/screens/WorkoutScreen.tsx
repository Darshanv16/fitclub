import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import type { PlanExercise, WeeklyDayPlan } from '../types/questionnaire';
import type { WorkoutExercise } from '../types';
import { buildWorkoutPlan } from '../utils/workoutPlan';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function LegacyExerciseCard({ ex, index }: { ex: WorkoutExercise; index: number }) {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => !o);
  };

  return (
    <FadeInView delay={index * 70}>
      <Pressable onPress={toggle} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
        <Card style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.idx}>
              <Text style={styles.idxTxt}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.exName}>{ex.name}</Text>
              <Text style={styles.exMeta}>
                {ex.sets} sets · {ex.reps} reps
              </Text>
            </View>
            <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.textMuted} />
          </View>
          <View style={styles.videoPlaceholder}>
            <Ionicons name="play-circle" size={38} color={colors.electric} />
            <Text style={styles.videoTxt}>Technique preview</Text>
            <Text style={styles.videoSub}>Drop in your video or Lottie animation here</Text>
          </View>
          {open ? (
            <View style={styles.detail}>
              <Text style={styles.notesLabel}>Coach notes</Text>
              <Text style={styles.notes}>{ex.notes ?? 'Brace, control the eccentric, own the concentric.'}</Text>
            </View>
          ) : null}
        </Card>
      </Pressable>
    </FadeInView>
  );
}

function GeneratedExerciseCard({ ex, index }: { ex: PlanExercise; index: number }) {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => !o);
  };

  return (
    <FadeInView delay={index * 50}>
      <Pressable onPress={toggle} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
        <Card style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.idx}>
              <Text style={styles.idxTxt}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.exName}>{ex.name}</Text>
              <Text style={styles.exMeta}>
                {ex.sets} sets · {ex.reps} · rest {ex.rest}
              </Text>
            </View>
            <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.textMuted} />
          </View>
          <View style={styles.videoPlaceholder}>
            <Ionicons name="play-circle" size={38} color={colors.electric} />
            <Text style={styles.videoTxt}>Technique preview</Text>
            <Text style={styles.videoSub}>Media slot — Lottie / video</Text>
          </View>
          {open ? (
            <View style={styles.detail}>
              <Text style={styles.notesLabel}>Execution</Text>
              <Text style={styles.notes}>
                Own the tempo, keep joints stacked, and match rest periods unless goal is metabolic density.
              </Text>
            </View>
          ) : null}
        </Card>
      </Pressable>
    </FadeInView>
  );
}

function DayBlock({ day, index }: { day: WeeklyDayPlan; index: number }) {
  return (
    <FadeInView delay={index * 40}>
      <View style={styles.dayBlock}>
        <Text style={styles.dayTitle}>
          {day.day} · {day.focus}
        </Text>
        <Text style={styles.warmupLabel}>Warm-up</Text>
        <Text style={styles.warmupBody}>{day.warmup}</Text>
        {day.cardio ? (
          <>
            <Text style={styles.warmupLabel}>Cardio / conditioning</Text>
            <Text style={styles.warmupBody}>{day.cardio}</Text>
          </>
        ) : null}
        {day.exercises.map((ex, i) => (
          <GeneratedExerciseCard key={`${day.day}-${ex.name}-${i}`} ex={ex} index={i} />
        ))}
        <Text style={styles.progLabel}>Progression</Text>
        <Text style={styles.progBody}>{day.progression}</Text>
      </View>
    </FadeInView>
  );
}

export function WorkoutScreen() {
  const insets = useSafeAreaInsets();
  const { profile, generatedPlan } = useApp();

  const legacyPlan = useMemo(() => {
    if (!profile || generatedPlan) return [];
    return buildWorkoutPlan(profile);
  }, [profile, generatedPlan]);

  const subtitle = generatedPlan
    ? `${generatedPlan.plan_type} · ${generatedPlan.meta.goal.toUpperCase()}`
    : profile
      ? `${profile.goal.toUpperCase()} · ${profile.frequency}x / week`
      : 'Train with intent';

  return (
    <LinearGradient colors={['#03040a', '#0b1018', '#050608']} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <FadeInView>
          <ScreenHeader title="Workout Floor" subtitle={subtitle} />
        </FadeInView>

        {generatedPlan ? (
          <>
            <FadeInView delay={60}>
              <Card style={{ marginBottom: spacing.lg }}>
                <Text style={styles.metaLine}>Plan: {generatedPlan.plan_type}</Text>
                <Text style={styles.metaSmall}>{generatedPlan.meta.progression_notes}</Text>
              </Card>
            </FadeInView>
            {generatedPlan.weekly_plan.map((d, i) => (
              <DayBlock key={d.day + d.focus} day={d} index={i} />
            ))}
          </>
        ) : (
          <>
            <FadeInView delay={80}>
              <View style={styles.hero}>
                <Text style={styles.heroTitle}>Session list</Text>
                <Text style={styles.heroBody}>
                  Complete the coach questionnaire (Home → clipboard) for a full weekly periodization. Legacy mini-plan
                  fills in below if only basic profile exists.
                </Text>
              </View>
            </FadeInView>
            {legacyPlan.map((ex, i) => (
              <LegacyExerciseCard key={ex.id} ex={ex} index={i} />
            ))}
            {legacyPlan.length === 0 ? (
              <Card>
                <Text style={styles.empty}>No profile yet — log in and complete the questionnaire.</Text>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  hero: { marginBottom: spacing.lg },
  heroTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  heroBody: { color: colors.textMuted, lineHeight: 20, fontWeight: '600' },
  metaLine: { color: colors.text, fontWeight: '900', fontSize: 15 },
  metaSmall: { color: colors.textMuted, marginTop: spacing.sm, lineHeight: 18, fontWeight: '600', fontSize: 12 },
  dayBlock: { marginBottom: spacing.xl },
  dayTitle: { color: colors.electric, fontWeight: '900', fontSize: 18, marginBottom: spacing.sm },
  warmupLabel: { color: colors.intensityAlt, fontWeight: '800', fontSize: 12, marginTop: spacing.sm },
  warmupBody: { color: colors.textMuted, lineHeight: 20, fontWeight: '600', marginBottom: spacing.sm },
  progLabel: { color: colors.primary, fontWeight: '800', marginTop: spacing.md },
  progBody: { color: colors.textDim, fontWeight: '600', lineHeight: 18, marginBottom: spacing.sm },
  card: { marginBottom: spacing.md },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  idx: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idxTxt: { color: colors.primary, fontWeight: '900' },
  exName: { color: colors.text, fontSize: 17, fontWeight: '900' },
  exMeta: { color: colors.textMuted, marginTop: 4, fontWeight: '700' },
  videoPlaceholder: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  videoTxt: { color: colors.text, fontWeight: '800' },
  videoSub: { color: colors.textDim, fontWeight: '600', fontSize: 12, textAlign: 'center', paddingHorizontal: spacing.lg },
  detail: { marginTop: spacing.md },
  notesLabel: { color: colors.intensityAlt, fontWeight: '800', marginBottom: 6, letterSpacing: 0.5 },
  notes: { color: colors.textMuted, lineHeight: 20, fontWeight: '600' },
  empty: { color: colors.textMuted, fontWeight: '700', textAlign: 'center', padding: spacing.md },
});
