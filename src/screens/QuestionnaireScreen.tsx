import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton } from '../components/GlowButton';
import { InputField } from '../components/InputField';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import type { Goal } from '../types';
import type {
  DaysPerWeek,
  DietType,
  EquipmentAccess,
  ExperienceLevel,
  Gender,
  Lifestyle,
  QuestionnaireInput,
} from '../types/questionnaire';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Questionnaire'>;

const GOALS: { id: Goal; label: string }[] = [
  { id: 'bulk', label: 'Bulk' },
  { id: 'cut', label: 'Cut' },
  { id: 'maintain', label: 'Maintain' },
];

const EXP: { id: ExperienceLevel; label: string }[] = [
  { id: 'beginner', label: 'Beginner (0–6 mo)' },
  { id: 'intermediate', label: 'Intermediate (6–24 mo)' },
  { id: 'advanced', label: 'Advanced (2+ yr)' },
];

const LIFE: { id: Lifestyle; label: string }[] = [
  { id: 'sedentary', label: 'Sedentary' },
  { id: 'moderately_active', label: 'Moderate' },
  { id: 'very_active', label: 'Very active' },
];

const DIET: { id: DietType; label: string }[] = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'non_vegetarian', label: 'Non-veg' },
  { id: 'vegan', label: 'Vegan' },
];

const EQ: { id: EquipmentAccess; label: string }[] = [
  { id: 'full_gym', label: 'Full gym' },
  { id: 'dumbbells_only', label: 'Dumbbells' },
  { id: 'bodyweight_only', label: 'Bodyweight' },
];

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
  { id: 'other', label: 'Other' },
];

const DAYS: DaysPerWeek[] = [1, 2, 3, 4, 5, 6, 7];

export function QuestionnaireScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { saveQuestionnaire } = useApp();

  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [goal, setGoal] = useState<Goal>('maintain');
  const [experience, setExperience] = useState<ExperienceLevel>('intermediate');
  const [daysPerWeek, setDaysPerWeek] = useState<DaysPerWeek>(4);
  const [lifestyle, setLifestyle] = useState<Lifestyle>('moderately_active');
  const [diet, setDiet] = useState<DietType>('non_vegetarian');
  const [equipment, setEquipment] = useState<EquipmentAccess>('full_gym');
  const [injuries, setInjuries] = useState('');
  const [weakAreas, setWeakAreas] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = (): QuestionnaireInput | null => {
    const a = parseInt(age, 10);
    const h = parseFloat(heightCm.replace(',', '.'));
    const w = parseFloat(weightKg.replace(',', '.'));
    if (Number.isNaN(a) || a < 15 || a > 90) {
      Alert.alert('Age', 'Enter age between 15 and 90.');
      return null;
    }
    if (Number.isNaN(h) || h < 120 || h > 230) {
      Alert.alert('Height', 'Enter realistic height (cm).');
      return null;
    }
    if (Number.isNaN(w) || w < 35 || w > 250) {
      Alert.alert('Weight', 'Enter realistic weight (kg).');
      return null;
    }
    return {
      age: a,
      gender,
      heightCm: h,
      weightKg: w,
      goal,
      experience,
      daysPerWeek,
      lifestyle,
      diet,
      equipment,
      injuries: injuries.trim() || undefined,
      weakAreas: weakAreas.trim() || undefined,
    };
  };

  const onSubmit = async () => {
    const data = validate();
    if (!data) return;
    setBusy(true);
    try {
      await saveQuestionnaire(data);
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } finally {
      setBusy(false);
    }
  };

  const browseFirst = () => {
    Alert.alert(
      'Browse without plan?',
      'Your workout tab will stay empty until you complete this questionnaire.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Main' }] }),
        },
      ]
    );
  };

  return (
    <LinearGradient colors={['#020308', '#0c1018', '#050608']} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <FadeInView>
          <ScreenHeader
            title="Coach intake"
            subtitle="All fields required except injuries & weak areas"
            right={
              <TouchableOpacity onPress={browseFirst} hitSlop={12}>
                <Text style={styles.skip}>Home</Text>
              </TouchableOpacity>
            }
          />
        </FadeInView>

        <FadeInView delay={60}>
          <InputField label="Age" icon="calendar-outline" keyboardType="number-pad" value={age} onChangeText={setAge} placeholder="e.g. 28" />

          <Text style={styles.label}>Gender</Text>
          <View style={styles.row}>
            {GENDERS.map((g) => (
              <TouchableOpacity key={g.id} onPress={() => setGender(g.id)} style={[styles.chip, gender === g.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, gender === g.id && styles.chipTxtOn]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <InputField label="Height (cm)" icon="body-outline" keyboardType="decimal-pad" value={heightCm} onChangeText={setHeightCm} />
          <InputField label="Weight (kg)" icon="barbell-outline" keyboardType="decimal-pad" value={weightKg} onChangeText={setWeightKg} />

          <Text style={styles.label}>Goal</Text>
          <View style={styles.row}>
            {GOALS.map((g) => (
              <TouchableOpacity key={g.id} onPress={() => setGoal(g.id)} style={[styles.chip, goal === g.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, goal === g.id && styles.chipTxtOn]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Experience</Text>
          {EXP.map((e) => (
            <TouchableOpacity key={e.id} onPress={() => setExperience(e.id)} style={[styles.block, experience === e.id && styles.blockOn]}>
              <Text style={[styles.blockTxt, experience === e.id && styles.blockTxtOn]}>{e.label}</Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.label}>Days per week</Text>
          <View style={styles.rowWrap}>
            {DAYS.map((d) => (
              <TouchableOpacity key={d} onPress={() => setDaysPerWeek(d)} style={[styles.dayChip, daysPerWeek === d && styles.dayChipOn]}>
                <Text style={[styles.dayTxt, daysPerWeek === d && styles.dayTxtOn]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Daily activity</Text>
          <View style={styles.row}>
            {LIFE.map((l) => (
              <TouchableOpacity key={l.id} onPress={() => setLifestyle(l.id)} style={[styles.chip, lifestyle === l.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, lifestyle === l.id && styles.chipTxtOn]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Diet</Text>
          <View style={styles.row}>
            {DIET.map((d) => (
              <TouchableOpacity key={d.id} onPress={() => setDiet(d.id)} style={[styles.chip, diet === d.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, diet === d.id && styles.chipTxtOn]}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Equipment</Text>
          <View style={styles.row}>
            {EQ.map((e) => (
              <TouchableOpacity key={e.id} onPress={() => setEquipment(e.id)} style={[styles.chipSmall, equipment === e.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, equipment === e.id && styles.chipTxtOn]}>{e.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Injuries (optional)</Text>
          <TextInput
            style={styles.area}
            placeholder="e.g. mild knee pain — avoid deep flexion"
            placeholderTextColor={colors.textDim}
            value={injuries}
            onChangeText={setInjuries}
            multiline
          />

          <Text style={styles.label}>Weak areas (optional)</Text>
          <TextInput
            style={styles.area}
            placeholder="e.g. upper back, rear delts"
            placeholderTextColor={colors.textDim}
            value={weakAreas}
            onChangeText={setWeakAreas}
            multiline
          />

          <GlowButton title={busy ? 'GENERATING…' : 'GENERATE WEEKLY PLAN'} onPress={onSubmit} disabled={busy} />
        </FadeInView>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  skip: { color: colors.electric, fontWeight: '800', fontSize: 14 },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSmall: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.borderGlow, backgroundColor: colors.primaryDim },
  chipTxt: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  chipTxtOn: { color: colors.primary },
  dayChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  dayChipOn: { borderColor: colors.primary, backgroundColor: colors.primaryDim },
  dayTxt: { color: colors.textMuted, fontWeight: '900' },
  dayTxtOn: { color: colors.primary },
  block: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    backgroundColor: colors.bgCard,
  },
  blockOn: { borderColor: colors.borderGlow, backgroundColor: colors.primaryDim },
  blockTxt: { color: colors.textMuted, fontWeight: '700' },
  blockTxtOn: { color: colors.primary },
  area: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    color: colors.text,
    minHeight: 72,
    textAlignVertical: 'top',
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    fontWeight: '600',
  },
});
