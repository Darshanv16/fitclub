import type { Goal } from './index';

export type UserRole = 'user' | 'admin';

export type Gender = 'male' | 'female' | 'other';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type Lifestyle = 'sedentary' | 'moderately_active' | 'very_active';

export type DietType = 'vegetarian' | 'non_vegetarian' | 'vegan';

export type EquipmentAccess = 'full_gym' | 'dumbbells_only' | 'bodyweight_only';

/** 1–7 training days per week */
export type DaysPerWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface QuestionnaireInput {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  experience: ExperienceLevel;
  daysPerWeek: DaysPerWeek;
  lifestyle: Lifestyle;
  diet: DietType;
  equipment: EquipmentAccess;
  injuries?: string;
  weakAreas?: string;
}

/** Strict JSON contract for generated plans */
export interface PlanExercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
}

export interface WeeklyDayPlan {
  day: string;
  focus: string;
  warmup: string;
  exercises: PlanExercise[];
  progression: string;
  cardio?: string;
}

export interface GeneratedWorkoutPlan {
  plan_type: string;
  weekly_plan: WeeklyDayPlan[];
  meta: {
    goal: Goal;
    experience: ExperienceLevel;
    equipment: EquipmentAccess;
    lifestyle: Lifestyle;
    diet: DietType;
    progression_notes: string;
  };
}
