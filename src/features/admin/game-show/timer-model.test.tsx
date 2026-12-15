import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TimerConfigCard } from "./timer-config-card";
import {
  DEFAULT_TIMERS,
  normalizeTimerItems,
  pickTimers,
  updateTimersSchema,
} from "./timer-model";

describe("game timers (D71)", () => {
  it("normalizes the API list: all three groups, in order, defaults filled", () => {
    const items = normalizeTimerItems([
      { ageGroup: "ADULTS", buzzSeconds: 12, updatedAt: "2026-12-15T10:00:00Z" },
    ]);
    expect(items.map((i) => i.ageGroup)).toEqual([
      "AGE_6_9",
      "AGE_10_13",
      "ADULTS",
    ]);
    expect(items[0]).toMatchObject({ ...DEFAULT_TIMERS.AGE_6_9, updatedAt: null });
    expect(items[2].buzzSeconds).toBe(12);
    expect(items[2].answerSeconds).toBe(DEFAULT_TIMERS.ADULTS.answerSeconds);
  });

  it("schema accepts the defaults and rejects out-of-range or fractional values", () => {
    expect(updateTimersSchema.safeParse(DEFAULT_TIMERS.AGE_6_9).success).toBe(true);
    const tooShort = updateTimersSchema.safeParse({
      ...DEFAULT_TIMERS.AGE_6_9,
      buzzSeconds: 2,
    });
    expect(tooShort.success).toBe(false);
    expect(tooShort.error?.issues[0]?.message).toBe("Must be at least 5 seconds");
    expect(
      updateTimersSchema.safeParse({ ...DEFAULT_TIMERS.AGE_6_9, defenseSeconds: 301 })
        .success,
    ).toBe(false);
    expect(
      updateTimersSchema.safeParse({ ...DEFAULT_TIMERS.AGE_6_9, answerSeconds: 7.5 })
        .success,
    ).toBe(false);
  });

  it("younger groups default to more time", () => {
    expect(DEFAULT_TIMERS.AGE_6_9.buzzSeconds).toBeGreaterThan(
      DEFAULT_TIMERS.ADULTS.buzzSeconds,
    );
    expect(pickTimers({ ...DEFAULT_TIMERS.ADULTS })).toEqual(DEFAULT_TIMERS.ADULTS);
  });

  it("card shows every step for every age group with an edit button each", () => {
    const html = renderToStaticMarkup(
      <TimerConfigCard items={normalizeTimerItems([])} onEdit={() => undefined} />,
    );
    expect(html).toContain("Game Timers");
    expect(html).toContain("Ages 6–9");
    expect(html).toContain("Ages 10–13");
    expect(html).toContain("Adults");
    expect(html).toContain("Final vote (Q4)");
    expect(html).toContain("150s");
    expect(html.match(/aria-label="Edit [^"]+ timers"/g)).toHaveLength(3);
  });
});
