export type Goal = 'bulk' | 'cut' | 'maintain';

export type WorkoutFrequency = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface UserProfile {
  weightKg: number;
  heightCm: number;
  goal: Goal;
  frequency: WorkoutFrequency;
}

export interface DailyLog {
  date: string;
  steps: number;
  sleepTime: string;
  wakeTime: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  notes?: string;
}
