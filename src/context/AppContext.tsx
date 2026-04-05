import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { DailyLog, UserProfile } from '../types';
import type { GeneratedWorkoutPlan, QuestionnaireInput } from '../types/questionnaire';
import { computeStreak } from '../utils/streak';
import { formatDateKey } from '../utils/time';
import { generateWeeklyWorkoutPlan } from '../utils/workoutGenerator';

const KEYS = {
  onboarding: '@fitclub/onboarding_complete',
  profile: '@fitclub/profile',
  logs: '@fitclub/daily_logs',
  questionnaire: '@fitclub/questionnaire_input',
  plan: '@fitclub/generated_plan',
  qComplete: '@fitclub/questionnaire_complete',
} as const;

function toLegacyProfile(q: QuestionnaireInput): UserProfile {
  return {
    weightKg: q.weightKg,
    heightCm: q.heightCm,
    goal: q.goal,
    frequency: q.daysPerWeek as UserProfile['frequency'],
  };
}

type AppContextValue = {
  ready: boolean;
  onboardingComplete: boolean;
  profile: UserProfile | null;
  questionnaire: QuestionnaireInput | null;
  generatedPlan: GeneratedWorkoutPlan | null;
  questionnaireComplete: boolean;
  dailyLogs: Record<string, DailyLog>;
  completeOnboarding: (p: UserProfile) => Promise<void>;
  saveQuestionnaire: (q: QuestionnaireInput) => Promise<GeneratedWorkoutPlan>;
  updateDailyLog: (log: DailyLog) => Promise<void>;
  resetOnboarding: () => Promise<void>;
  clearWorkoutData: () => Promise<void>;
  todayKey: string;
  streak: number;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireInput | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedWorkoutPlan | null>(null);
  const [questionnaireComplete, setQuestionnaireComplete] = useState(false);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>({});

  const todayKey = formatDateKey(new Date());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ob, prof, logsRaw, qRaw, planRaw, qc] = await Promise.all([
          AsyncStorage.getItem(KEYS.onboarding),
          AsyncStorage.getItem(KEYS.profile),
          AsyncStorage.getItem(KEYS.logs),
          AsyncStorage.getItem(KEYS.questionnaire),
          AsyncStorage.getItem(KEYS.plan),
          AsyncStorage.getItem(KEYS.qComplete),
        ]);
        if (cancelled) return;
        setOnboardingComplete(ob === '1');
        if (prof) setProfile(JSON.parse(prof) as UserProfile);
        if (logsRaw) setDailyLogs(JSON.parse(logsRaw) as Record<string, DailyLog>);
        if (qRaw) setQuestionnaire(JSON.parse(qRaw) as QuestionnaireInput);
        if (planRaw) setGeneratedPlan(JSON.parse(planRaw) as GeneratedWorkoutPlan);
        setQuestionnaireComplete(qc === '1');
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const completeOnboarding = useCallback(async (p: UserProfile) => {
    setProfile(p);
    setOnboardingComplete(true);
    await AsyncStorage.multiSet([
      [KEYS.onboarding, '1'],
      [KEYS.profile, JSON.stringify(p)],
    ]);
  }, []);

  const saveQuestionnaire = useCallback(async (q: QuestionnaireInput) => {
    const plan = generateWeeklyWorkoutPlan(q);
    const legacy = toLegacyProfile(q);
    setQuestionnaire(q);
    setGeneratedPlan(plan);
    setProfile(legacy);
    setQuestionnaireComplete(true);
    setOnboardingComplete(true);
    await AsyncStorage.multiSet([
      [KEYS.questionnaire, JSON.stringify(q)],
      [KEYS.plan, JSON.stringify(plan)],
      [KEYS.qComplete, '1'],
      [KEYS.onboarding, '1'],
      [KEYS.profile, JSON.stringify(legacy)],
    ]);
    return plan;
  }, []);

  const updateDailyLog = useCallback(async (log: DailyLog) => {
    setDailyLogs((prev) => {
      const next = { ...prev, [log.date]: log };
      void AsyncStorage.setItem(KEYS.logs, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetOnboarding = useCallback(async () => {
    setOnboardingComplete(false);
    setProfile(null);
    await AsyncStorage.removeItem(KEYS.onboarding);
  }, []);

  const clearWorkoutData = useCallback(async () => {
    setQuestionnaire(null);
    setGeneratedPlan(null);
    setQuestionnaireComplete(false);
    await AsyncStorage.multiRemove([KEYS.questionnaire, KEYS.plan, KEYS.qComplete]);
  }, []);

  const streak = useMemo(
    () => computeStreak(dailyLogs, todayKey),
    [dailyLogs, todayKey]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      onboardingComplete,
      profile,
      questionnaire,
      generatedPlan,
      questionnaireComplete,
      dailyLogs,
      completeOnboarding,
      saveQuestionnaire,
      updateDailyLog,
      resetOnboarding,
      clearWorkoutData,
      todayKey,
      streak,
    }),
    [
      ready,
      onboardingComplete,
      profile,
      questionnaire,
      generatedPlan,
      questionnaireComplete,
      dailyLogs,
      completeOnboarding,
      saveQuestionnaire,
      updateDailyLog,
      resetOnboarding,
      clearWorkoutData,
      todayKey,
      streak,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
