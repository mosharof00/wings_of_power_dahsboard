import { z } from "zod";

/** D71: game timers per age group (seconds). Mirrors the API. */
export type AgeGroup = "AGE_6_9" | "AGE_10_13" | "ADULTS";

export type GameTimers = {
  buzzSeconds: number;
  answerSeconds: number;
  stealSeconds: number;
  defenseSeconds: number;
  finalVoteSeconds: number;
  shootoutSeconds: number;
};

export type GameTimerKey = keyof GameTimers;

export type TimerConfigItem = GameTimers & {
  ageGroup: AgeGroup;
  updatedAt: string | null;
};

export const AGE_GROUPS: AgeGroup[] = ["AGE_6_9", "AGE_10_13", "ADULTS"];

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  AGE_6_9: "Ages 6–9",
  AGE_10_13: "Ages 10–13",
  ADULTS: "Adults",
};

export const TIMER_FIELDS: Array<{
  key: GameTimerKey;
  label: string;
  hint: string;
}> = [
  { key: "buzzSeconds", label: "Buzz", hint: "Read the question and buzz in" },
  { key: "answerSeconds", label: "Answer", hint: "Pick an answer after buzzing or a pass" },
  { key: "stealSeconds", label: "Steal", hint: "Other team buzzes after a miss" },
  { key: "defenseSeconds", label: "Defense (Q2)", hint: "Write a kind response" },
  { key: "finalVoteSeconds", label: "Final vote (Q4)", hint: "Team discusses and votes" },
  { key: "shootoutSeconds", label: "Shootout", hint: "Take the earned shot" },
];

/** Allowed range per timer, matching the API (D71). */
export const TIMER_RANGES: Record<GameTimerKey, [number, number]> = {
  buzzSeconds: [5, 120],
  answerSeconds: [5, 120],
  stealSeconds: [5, 60],
  defenseSeconds: [30, 300],
  finalVoteSeconds: [10, 120],
  shootoutSeconds: [15, 180],
};

export const DEFAULT_TIMERS: Record<AgeGroup, GameTimers> = {
  AGE_6_9: {
    buzzSeconds: 30,
    answerSeconds: 30,
    stealSeconds: 20,
    defenseSeconds: 150,
    finalVoteSeconds: 45,
    shootoutSeconds: 60,
  },
  AGE_10_13: {
    buzzSeconds: 20,
    answerSeconds: 20,
    stealSeconds: 15,
    defenseSeconds: 120,
    finalVoteSeconds: 35,
    shootoutSeconds: 60,
  },
  ADULTS: {
    buzzSeconds: 15,
    answerSeconds: 15,
    stealSeconds: 10,
    defenseSeconds: 90,
    finalVoteSeconds: 25,
    shootoutSeconds: 60,
  },
};

function seconds(key: GameTimerKey) {
  const [min, max] = TIMER_RANGES[key];
  return z
    .number({ message: "Enter a number of seconds" })
    .int("Must be a whole number")
    .min(min, `Must be at least ${min} seconds`)
    .max(max, `Must be at most ${max} seconds`);
}

export const updateTimersSchema = z.object({
  buzzSeconds: seconds("buzzSeconds"),
  answerSeconds: seconds("answerSeconds"),
  stealSeconds: seconds("stealSeconds"),
  defenseSeconds: seconds("defenseSeconds"),
  finalVoteSeconds: seconds("finalVoteSeconds"),
  shootoutSeconds: seconds("shootoutSeconds"),
});

export type UpdateTimersInput = z.infer<typeof updateTimersSchema>;

/** Normalize the API list: every age group present, in order, defaults filled. */
export function normalizeTimerItems(
  items: Array<Partial<TimerConfigItem>> | undefined,
): TimerConfigItem[] {
  return AGE_GROUPS.map((ageGroup) => {
    const found = items?.find((item) => item.ageGroup === ageGroup);
    const defaults = DEFAULT_TIMERS[ageGroup];
    const timers = { ...defaults };
    for (const { key } of TIMER_FIELDS) {
      const value = found?.[key];
      if (typeof value === "number" && Number.isFinite(value)) timers[key] = value;
    }
    return { ageGroup, ...timers, updatedAt: found?.updatedAt ?? null };
  });
}

export function pickTimers(item: GameTimers): GameTimers {
  return {
    buzzSeconds: item.buzzSeconds,
    answerSeconds: item.answerSeconds,
    stealSeconds: item.stealSeconds,
    defenseSeconds: item.defenseSeconds,
    finalVoteSeconds: item.finalVoteSeconds,
    shootoutSeconds: item.shootoutSeconds,
  };
}
