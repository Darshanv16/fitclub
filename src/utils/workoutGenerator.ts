import type { Goal } from '../types';
import type {
  DaysPerWeek,
  EquipmentAccess,
  ExperienceLevel,
  GeneratedWorkoutPlan,
  Lifestyle,
  PlanExercise,
  QuestionnaireInput,
  WeeklyDayPlan,
} from '../types/questionnaire';

type SplitKind = 'full_body' | 'upper_lower' | 'ppl' | 'bro_split' | 'advanced_ppl';

const MUSCLE_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core'] as const;

/** Pools by equipment — compound → secondary → isolation patterns filled per day template */
const POOLS: Record<
  EquipmentAccess,
  Record<
    string,
    { compound: string[]; secondary: string[]; isolation: string[]; core: string[]; cardio: string[] }
  >
> = {
  full_gym: {
    push: {
      compound: ['Barbell Bench Press', 'Overhead Press'],
      secondary: ['Incline Dumbbell Press', 'Close-Grip Bench Press'],
      isolation: ['Cable Fly', 'Lateral Raise', 'Triceps Pushdown'],
      core: ['Cable Crunch', 'Hanging Knee Raise'],
      cardio: ['Assault Bike Intervals', 'Treadmill Incline Walk'],
    },
    pull: {
      compound: ['Deadlift', 'Pull-Up', 'Barbell Row'],
      secondary: ['Lat Pulldown', 'Chest-Supported Row'],
      isolation: ['Face Pull', 'Dumbbell Curl', 'Hammer Curl'],
      core: ['Pallof Press', 'Dead Bug'],
      cardio: ['Row Erg', 'Battle Ropes'],
    },
    legs: {
      compound: ['Back Squat', 'Romanian Deadlift'],
      secondary: ['Leg Press', 'Walking Lunge'],
      isolation: ['Leg Curl', 'Leg Extension', 'Calf Raise'],
      core: ['Plank', 'Side Plank'],
      cardio: ['Bike Sprint', 'Sled Push'],
    },
    upper: {
      compound: ['Bench Press', 'Barbell Row'],
      secondary: ['Overhead Press', 'Lat Pulldown'],
      isolation: ['Lateral Raise', 'Triceps Rope', 'Incline Curl'],
      core: ['Ab Wheel Rollout', 'Cable Woodchop'],
      cardio: ['Ski Erg'],
    },
    lower: {
      compound: ['Front Squat', 'Trap Bar Deadlift'],
      secondary: ['Bulgarian Split Squat', 'Hip Thrust'],
      isolation: ['Leg Curl', 'Seated Calf Raise'],
      core: ['Farmer Carry', 'Dead Bug'],
      cardio: ['Stair Climber'],
    },
    full: {
      compound: ['Back Squat', 'Bench Press', 'Barbell Row'],
      secondary: ['Romanian Deadlift', 'Overhead Press'],
      isolation: ['Leg Curl', 'Lateral Raise', 'Cable Crunch'],
      core: ['Hanging Knee Raise', 'Pallof Press'],
      cardio: ['Row Sprint', 'Bike Intervals'],
    },
  },
  dumbbells_only: {
    push: {
      compound: ['Dumbbell Bench Press', 'Dumbbell Shoulder Press'],
      secondary: ['Incline Dumbbell Press', 'Floor Press'],
      isolation: ['Dumbbell Fly', 'Lateral Raise', 'Overhead Extension'],
      core: ['Weighted Crunch', 'Russian Twist'],
      cardio: ['Shadow Boxing Circuits', 'Jump Rope'],
    },
    pull: {
      compound: ['Single-Arm Row', 'Renegade Row'],
      secondary: ['Dumbbell Pullover', 'Chest-Supported Row'],
      isolation: ['Incline Curl', 'Hammer Curl', 'Reverse Fly'],
      core: ['Side Plank Row', 'Dead Bug'],
      cardio: ['Mountain Climbers'],
    },
    legs: {
      compound: ['Goblet Squat', 'Dumbbell RDL'],
      secondary: ['Walking Lunge', 'Step-Up'],
      isolation: ['Romanian Split Squat', 'Single-Leg RDL', 'Standing Calf Raise'],
      core: ['Goblet March', 'Plank'],
      cardio: ['Jump Squat Intervals'],
    },
    upper: {
      compound: ['Dumbbell Bench', 'Single-Arm Row'],
      secondary: ['Arnold Press', 'Chest-Supported Row'],
      isolation: ['Lateral Raise', 'Kickback', 'Hammer Curl'],
      core: ['Weighted Sit-Up', 'Side Bend'],
      cardio: ['Burpee (controlled)'],
    },
    lower: {
      compound: ['Goblet Squat', 'Dumbbell RDL'],
      secondary: ['Forward Lunge', 'Step-Up'],
      isolation: ['Split Squat', 'Single-Leg Calf Raise'],
      core: ['Farmer Walk', 'Plank'],
      cardio: ['High-Knees'],
    },
    full: {
      compound: ['Dumbbell Squat to Press', 'Renegade Row'],
      secondary: ['RDL', 'Incline Press'],
      isolation: ['Lateral Raise', 'Hammer Curl', 'Triceps Kickback'],
      core: ['Russian Twist', 'Dead Bug'],
      cardio: ['Jump Rope'],
    },
  },
  bodyweight_only: {
    push: {
      compound: ['Push-Up', 'Pike Push-Up'],
      secondary: ['Decline Push-Up', 'Diamond Push-Up'],
      isolation: ['Triceps Bench Dip', 'Bodyweight Fly (rings/slider)'],
      core: ['Hollow Body Hold', 'Plank'],
      cardio: ['Burpee', 'High Knees'],
    },
    pull: {
      compound: ['Pull-Up / Assisted Pull-Up', 'Inverted Row'],
      secondary: ['Chin-Up', 'Table Row'],
      isolation: ['Face Pull (band)', 'Bicep Curl (band)'],
      core: ['Hanging Knee Raise', 'Dead Bug'],
      cardio: ['Bear Crawl'],
    },
    legs: {
      compound: ['Bodyweight Squat', 'Reverse Lunge'],
      secondary: ['Bulgarian Split Squat', 'Glute Bridge'],
      isolation: ['Single-Leg Hip Thrust', 'Calf Raise'],
      core: ['L-Sit Progression', 'Plank'],
      cardio: ['Jump Squat', 'Skater Hops'],
    },
    upper: {
      compound: ['Push-Up', 'Inverted Row'],
      secondary: ['Pike Push-Up', 'Chin-Up'],
      isolation: ['Triceps Dip', 'Band Curl'],
      core: ['Leg Raise', 'Side Plank'],
      cardio: ['Mountain Climbers'],
    },
    lower: {
      compound: ['Squat', 'Reverse Lunge'],
      secondary: ['Step-Up', 'Single-Leg RDL'],
      isolation: ['Wall Sit', 'Calf Raise'],
      core: ['Plank', 'Dead Bug'],
      cardio: ['Jumping Jacks'],
    },
    full: {
      compound: ['Burpee (controlled)', 'Pull-Up or Row'],
      secondary: ['Push-Up', 'Squat'],
      isolation: ['Lunge', 'Plank Shoulder Tap'],
      core: ['V-Up', 'Hollow Rock'],
      cardio: ['Burpee Finisher'],
    },
  },
};

function norm(s: string) {
  return s.toLowerCase();
}

/** Avoid movements based on injury / weak-area text */
export function parseConstraints(injuries?: string, weak?: string) {
  const text = `${injuries ?? ''} ${weak ?? ''}`.toLowerCase();
  const avoid = new Set<string>();
  if (/(knee|patella|acl|meniscus)/.test(text)) {
    ['lunge', 'squat', 'jump', 'run'].forEach((k) => avoid.add(k));
  }
  if (/(shoulder|rotator|impingement)/.test(text)) {
    ['overhead', 'press', 'dip'].forEach((k) => avoid.add(k));
  }
  if (/(lower back|lumbar|disc)/.test(text)) {
    ['deadlift', 'good morning', 'row from floor'].forEach((k) => avoid.add(k));
  }
  if (/(wrist)/.test(text)) avoid.add('bench');
  return avoid;
}

function filterName(name: string, avoid: Set<string>) {
  const n = norm(name);
  for (const a of avoid) {
    if (n.includes(a)) return false;
  }
  return true;
}

function pick(pool: string[], avoid: Set<string>, seed: number) {
  const ok = pool.filter((x) => filterName(x, avoid));
  const list = ok.length ? ok : pool;
  return list[seed % list.length];
}

function lifestyleMultiplier(l: Lifestyle): number {
  switch (l) {
    case 'sedentary':
      return 0.92;
    case 'moderately_active':
      return 1;
    case 'very_active':
      return 1.06;
    default:
      return 1;
  }
}

function goalPreset(goal: Goal, exp: ExperienceLevel) {
  const tier = exp === 'beginner' ? 0 : exp === 'intermediate' ? 1 : 2;
  if (goal === 'bulk') {
    const sets = 3 + tier;
    return {
      sets,
      reps: tier === 0 ? '8–10' : tier === 1 ? '6–10' : '6–8',
      rest: tier === 0 ? '90 sec' : '75–120 sec',
      cardio: false,
    };
  }
  if (goal === 'cut') {
    const sets = 3 + (tier > 0 ? 1 : 0);
    return {
      sets,
      reps: '10–15',
      rest: '30–60 sec',
      cardio: true,
    };
  }
  return {
    sets: 3 + (tier > 0 ? 1 : 0),
    reps: '8–12',
    rest: '45–90 sec',
    cardio: tier < 2,
  };
}

function resolveSplit(exp: ExperienceLevel, days: DaysPerWeek): { kind: SplitKind; label: string } {
  const d = Math.min(7, Math.max(1, days));
  if (exp === 'beginner') {
    if (d <= 3) return { kind: 'full_body', label: 'Full Body' };
    return { kind: 'upper_lower', label: 'Upper / Lower' };
  }
  if (exp === 'intermediate') {
    if (d <= 3) return { kind: 'full_body', label: 'Full Body' };
    return { kind: 'ppl', label: 'Push Pull Legs' };
  }
  if (d <= 4) return { kind: 'ppl', label: 'Push Pull Legs' };
  if (d >= 6) return { kind: 'bro_split', label: 'Bro Split' };
  return { kind: 'advanced_ppl', label: 'Advanced PPL' };
}

type DayTemplate = { key: keyof typeof POOLS.full_gym; label: string };

function buildDayRotation(split: SplitKind, days: number): DayTemplate[] {
  const d = Math.min(7, Math.max(1, days));
  if (split === 'full_body') {
    return Array.from({ length: d }, (_, i) => ({
      key: 'full',
      label: `Full Body ${i + 1}`,
    }));
  }
  if (split === 'upper_lower') {
    const pat: DayTemplate[] = [
      { key: 'upper', label: 'Upper' },
      { key: 'lower', label: 'Lower' },
    ];
    return Array.from({ length: d }, (_, i) => ({
      ...pat[i % 2],
      label: `${pat[i % 2].label} ${Math.floor(i / 2) + 1}`,
    }));
  }
  if (split === 'ppl' || split === 'advanced_ppl') {
    const pat: DayTemplate[] = [
      { key: 'push', label: 'Push' },
      { key: 'pull', label: 'Pull' },
      { key: 'legs', label: 'Legs' },
    ];
    return Array.from({ length: d }, (_, i) => ({
      ...pat[i % 3],
      label: `${pat[i % 3].label} ${Math.floor(i / 3) + 1}`,
    }));
  }
  const bro: DayTemplate[] = [
    { key: 'push', label: 'Chest & Triceps' },
    { key: 'pull', label: 'Back & Biceps' },
    { key: 'legs', label: 'Legs' },
    { key: 'push', label: 'Shoulders & Arms' },
    { key: 'full', label: 'Weak Point / Full' },
  ];
  return Array.from({ length: d }, (_, i) => ({
    ...bro[i % bro.length],
    label: `${bro[i % bro.length].label} ${i + 1}`,
  }));
}

function buildExercisesForDay(
  equipment: EquipmentAccess,
  dayKey: keyof typeof POOLS.full_gym,
  goal: Goal,
  exp: ExperienceLevel,
  lifestyle: Lifestyle,
  seed: number,
  avoid: Set<string>
): { list: PlanExercise[]; cardioLine?: string } {
  const pool = POOLS[equipment][dayKey];
  const preset = goalPreset(goal, exp);
  const mult = lifestyleMultiplier(lifestyle);
  const baseSets = Math.max(2, Math.min(5, Math.round(preset.sets * mult)));

  const compound1 = pick(pool.compound, avoid, seed);
  const compound2 = pick(pool.secondary, avoid, seed + 1);
  const iso1 = pick(pool.isolation, avoid, seed + 2);
  const iso2 = pick(pool.isolation, avoid, seed + 4);
  const core = pick(pool.core, avoid, seed + 3);

  const exercises: PlanExercise[] = [
    { name: compound1, sets: baseSets, reps: preset.reps, rest: preset.rest },
    { name: compound2, sets: Math.max(3, baseSets - 1), reps: preset.reps, rest: preset.rest },
    { name: iso1, sets: 3, reps: goal === 'cut' ? '12–15' : '10–12', rest: preset.rest },
    { name: iso2, sets: 3, reps: '12–15', rest: preset.rest },
    { name: core, sets: 3, reps: goal === 'cut' ? '12–20' : '10–15', rest: '45 sec' },
  ];

  let cardioLine: string | undefined;
  if (preset.cardio || goal === 'cut') {
    const c = pick(pool.cardio, avoid, seed + 5);
    cardioLine = `${c} — ${goal === 'cut' ? 'HIIT 10–15 min or LISS 20–30 min' : '10 min easy + mobility'}`;
  }

  return { list: exercises, cardioLine };
}

function weakAreaExtra(weak?: string): string {
  if (!weak?.trim()) return '';
  const w = weak.toLowerCase();
  if (/(chest)/.test(w)) return 'Add 2 sets of incline pressing weekly.';
  if (/(back)/.test(w)) return 'Add extra row volume — 2 sets twice per week.';
  if (/(leg|quad|ham)/.test(w)) return 'Bias single-leg work — 1 extra lunge variation.';
  if (/(shoulder)/.test(w)) return 'Add band pull-aparts daily — 2–3 sets.';
  if (/(arm)/.test(w)) return 'Add 4 weekly sets of direct arm work.';
  return 'Add one isolation slot for your priority muscle.';
}

export function generateWeeklyWorkoutPlan(input: QuestionnaireInput): GeneratedWorkoutPlan {
  const avoid = parseConstraints(input.injuries, input.weakAreas);
  const { kind, label } = resolveSplit(input.experience, input.daysPerWeek);
  const rotation = buildDayRotation(kind, input.daysPerWeek);

  const weekly_plan: WeeklyDayPlan[] = rotation.map((tpl, idx) => {
    const { list, cardioLine } = buildExercisesForDay(
      input.equipment,
      tpl.key as keyof (typeof POOLS)['full_gym'],
      input.goal,
      input.experience,
      input.lifestyle,
      idx * 7 + input.age,
      avoid
    );

    const warmup =
      input.goal === 'cut'
        ? '5 min bike + dynamic mobility; prime hips/shoulders before compounds.'
        : '5–8 min general warm-up + ramp-up sets on first compound.';

    const progression =
      input.goal === 'bulk'
        ? 'Add load or 1 rep weekly on compounds when RPE ≤8. Deload every 4–5 weeks.'
        : input.goal === 'cut'
          ? 'Maintain loads; focus on execution and density. Progress steps/cardio weekly.'
          : 'Alternate weekly: +2.5 kg on compounds or +1 rep per set.';

    return {
      day: `Day ${idx + 1}`,
      focus: tpl.label,
      warmup,
      exercises: list,
      progression,
      ...(cardioLine ? { cardio: cardioLine } : {}),
    };
  });

  const progression_notes = [
    `Goal: ${input.goal}. Experience: ${input.experience}. Equipment: ${input.equipment}.`,
    `Lifestyle ${input.lifestyle} — volume scaled ~${(lifestyleMultiplier(input.lifestyle) * 100).toFixed(0)}%.`,
    weakAreaExtra(input.weakAreas),
    input.injuries?.trim()
      ? 'Respect injury notes: substitutions allowed for any sharp pain.'
      : 'Stop sets before form breakdown; pain = stop.',
    `Diet (${input.diet}): align protein across meals; hydration pre/intra session.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    plan_type: label,
    weekly_plan,
    meta: {
      goal: input.goal,
      experience: input.experience,
      equipment: input.equipment,
      lifestyle: input.lifestyle,
      diet: input.diet,
      progression_notes,
    },
  };
}

export function planToJsonString(plan: GeneratedWorkoutPlan): string {
  return JSON.stringify(
    {
      plan_type: plan.plan_type,
      weekly_plan: plan.weekly_plan.map((d) => ({
        day: d.day,
        focus: d.focus,
        warmup: d.warmup,
        exercises: d.exercises.map((e) => ({
          name: e.name,
          sets: e.sets,
          reps: e.reps,
          rest: e.rest,
        })),
        ...(d.cardio ? { cardio: d.cardio } : {}),
        progression: d.progression,
      })),
    },
    null,
    2
  );
}
