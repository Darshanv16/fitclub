import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton } from '../components/GlowButton';
import { InputField } from '../components/InputField';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';

function toTimeString(d: Date) {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function parseTime(s: string): Date {
  const [hh, mm] = s.split(':').map(Number);
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d;
}

export function DailyLogScreen() {
  const insets = useSafeAreaInsets();
  const { dailyLogs, todayKey, updateDailyLog } = useApp();
  const existing = dailyLogs[todayKey];

  const [steps, setSteps] = useState(existing?.steps ? String(existing.steps) : '');
  const [sleepStr, setSleepStr] = useState(existing?.sleepTime ?? '23:00');
  const [wakeStr, setWakeStr] = useState(existing?.wakeTime ?? '07:00');
  const [sleepOpen, setSleepOpen] = useState(false);
  const [wakeOpen, setWakeOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const sleepDate = useMemo(() => parseTime(sleepStr), [sleepStr]);
  const wakeDate = useMemo(() => parseTime(wakeStr), [wakeStr]);

  const save = async () => {
    const n = parseInt(steps.replace(/\s/g, ''), 10);
    await updateDailyLog({
      date: todayKey,
      steps: Number.isNaN(n) ? 0 : n,
      sleepTime: sleepStr,
      wakeTime: wakeStr,
    });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  };

  const showPicker = (mode: 'sleep' | 'wake') => {
    const current = mode === 'sleep' ? sleepDate : wakeDate;
    const apply = (d: Date) => {
      const t = toTimeString(d);
      if (mode === 'sleep') {
        setSleepStr(t);
        setSleepOpen(false);
      } else {
        setWakeStr(t);
        setWakeOpen(false);
      }
    };
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'time',
        is24Hour: true,
        onChange: (_e, d) => {
          if (d) apply(d);
        },
      });
    } else {
      if (mode === 'sleep') {
        setWakeOpen(false);
        setSleepOpen(true);
      } else {
        setSleepOpen(false);
        setWakeOpen(true);
      }
    }
  };

  return (
    <LinearGradient colors={['#020409', '#0c1018', '#050608']} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <FadeInView>
          <ScreenHeader title="Daily Log" subtitle="Own the numbers" />
        </FadeInView>

        <FadeInView delay={90}>
          <InputField
            label="Steps today"
            icon="footsteps-outline"
            keyboardType="number-pad"
            value={steps}
            onChangeText={setSteps}
            placeholder="e.g. 8432"
          />

          <Text style={styles.timeLabel}>Sleep time</Text>
          <Pressable onPress={() => showPicker('sleep')} style={styles.timeBtn}>
            <Text style={styles.timeTxt}>{sleepStr}</Text>
            <Text style={styles.timeHint}>tap to adjust</Text>
          </Pressable>

          <Text style={styles.timeLabel}>Wake time</Text>
          <Pressable onPress={() => showPicker('wake')} style={styles.timeBtn}>
            <Text style={styles.timeTxt}>{wakeStr}</Text>
            <Text style={styles.timeHint}>tap to adjust</Text>
          </Pressable>

          {Platform.OS === 'ios' && sleepOpen ? (
            <DateTimePicker
              value={sleepDate}
              mode="time"
              display="spinner"
              themeVariant="dark"
              onChange={(_e, d) => d && setSleepStr(toTimeString(d))}
            />
          ) : null}
          {Platform.OS === 'ios' && sleepOpen ? (
            <GlowButton title="DONE" onPress={() => setSleepOpen(false)} style={styles.done} />
          ) : null}

          {Platform.OS === 'ios' && wakeOpen ? (
            <DateTimePicker
              value={wakeDate}
              mode="time"
              display="spinner"
              themeVariant="dark"
              onChange={(_e, d) => d && setWakeStr(toTimeString(d))}
            />
          ) : null}
          {Platform.OS === 'ios' && wakeOpen ? (
            <GlowButton title="DONE" onPress={() => setWakeOpen(false)} style={styles.done} />
          ) : null}

          <GlowButton title="SAVE PROGRESS" onPress={save} />

          {savedFlash ? (
            <View style={styles.flash}>
              <Text style={styles.flashTxt}>Progress locked in. Stay relentless.</Text>
            </View>
          ) : null}
        </FadeInView>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  timeLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  timeBtn: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  timeTxt: { color: colors.text, fontSize: 20, fontWeight: '900' },
  timeHint: { color: colors.textDim, marginTop: 4, fontWeight: '600' },
  done: { marginBottom: spacing.md },
  flash: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primaryDim,
    borderWidth: 1,
    borderColor: colors.borderGlow,
  },
  flashTxt: { color: colors.primary, fontWeight: '800', textAlign: 'center' },
});
