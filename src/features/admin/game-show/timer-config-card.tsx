"use client";

import { Pencil, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AGE_GROUP_LABELS,
  TIMER_FIELDS,
  type AgeGroup,
  type TimerConfigItem,
} from "./timer-model";

/** D71: game timers per age group, styled like EligibilityCards. */
export function TimerConfigCard({
  items,
  onEdit,
}: {
  items: TimerConfigItem[];
  onEdit: (ageGroup: AgeGroup) => void;
}) {
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-primary/10 p-2 text-primary">
          <Timer className="size-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Game Timers
          </h2>
          <p className="text-sm text-muted-foreground">
            Seconds players get in each step, by age group. Younger readers
            usually need more time. Changes apply to matches that start after
            you save. A match with mixed ages uses the youngest group&apos;s
            timers.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/80">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted/40">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-foreground">
                Step
              </th>
              {items.map((item) => (
                <th
                  key={item.ageGroup}
                  className="px-4 py-3 text-center font-semibold text-foreground"
                >
                  <div className="flex flex-col items-center gap-2">
                    <span>{AGE_GROUP_LABELS[item.ageGroup]}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(item.ageGroup)}
                      aria-label={`Edit ${AGE_GROUP_LABELS[item.ageGroup]} timers`}
                      className="h-7 gap-1 rounded-lg px-2 text-xs font-medium"
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIMER_FIELDS.map((field) => (
              <tr key={field.key} className="border-t border-border/60">
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">
                    {field.label}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {field.hint}
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.ageGroup}
                    className="px-4 py-3 text-center text-base font-bold tabular-nums text-foreground"
                  >
                    {item[field.key]}s
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
