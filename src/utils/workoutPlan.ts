import type { Goal, UserProfile, WorkoutExercise } from '../types';

const POOL: Record<Goal, WorkoutExercise[]> = {
  bulk: [
    { id: 'b1', name: 'Barbell Back Squat', sets: 4, reps: '6–8', notes: 'Depth every rep. Brace hard.' },
    { id: 'b2', name: 'Romanian Deadlift', sets: 4, reps: '8–10', notes: 'Hinge at hips, controlled negative.' },
    { id: 'b3', name: 'Bench Press', sets: 4, reps: '6–8', notes: 'Leg drive, bar path over shoulders.' },
    { id: 'b4', name: 'Weighted Pull-Up', sets: 3, reps: '6–10', notes: 'Full extension at bottom.' },
    { id: 'b5', name: 'Walking Lunge', sets: 3, reps: '12 each', notes: 'Long stride, knee tracks over toes.' },
  ],
  cut: [
    { id: 'c1', name: 'Kettlebell Swing', sets: 5, reps: '15', notes: 'Hip snap, not a squat.' },
    { id: 'c2', name: 'Push-Up to T', sets: 4, reps: '10', notes: 'Rotate at top, control tempo.' },
    { id: 'c3', name: 'Row Erg / Sprint', sets: 6, reps: '30s on', notes: 'All-out effort, full recovery between.' },
    { id: 'c4', name: 'Goblet Squat', sets: 4, reps: '12–15', notes: 'Upright torso, elbows inside knees.' },
    { id: 'c5', name: 'Plank Reach', sets: 3, reps: '12 each', notes: 'Hips square, minimal sway.' },
  ],
  maintain: [
    { id: 'm1', name: 'Trap Bar Deadlift', sets: 3, reps: '8', notes: 'Neutral spine, smooth lockout.' },
    { id: 'm2', name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', notes: 'Scap pinned, full ROM.' },
    { id: 'm3', name: 'Lat Pulldown', sets: 3, reps: '10–12', notes: 'Chest up, elbows to pockets.' },
    { id: 'm4', name: 'Bulgarian Split Squat', sets: 3, reps: '10 each', notes: 'Front knee stable, slight lean.' },
    { id: 'm5', name: 'Farmer Carry', sets: 3, reps: '40m', notes: 'Tall posture, short steps.' },
  ],
};

export function buildWorkoutPlan(profile: UserProfile): WorkoutExercise[] {
  const base = POOL[profile.goal];
  const count = Math.min(6, Math.max(4, Math.round(profile.frequency)));
  return base.slice(0, count).map((ex) => ({ ...ex }));
}
