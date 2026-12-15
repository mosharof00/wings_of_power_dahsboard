"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { applyApiFormError } from "@/components/feedback/apply-api-form-error";
import { DialogActions } from "@/components/feedback/dialog-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/envelope";
import { updateTimerConfig } from "./timer-api";
import {
  AGE_GROUP_LABELS,
  DEFAULT_TIMERS,
  pickTimers,
  TIMER_FIELDS,
  TIMER_RANGES,
  updateTimersSchema,
  type TimerConfigItem,
  type UpdateTimersInput,
} from "./timer-model";

export function EditTimerDialog({
  open,
  onOpenChange,
  item,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: TimerConfigItem;
  onSaved: (updated: TimerConfigItem) => void;
}) {
  const [isPending, setIsPending] = useState(false);
  const label = AGE_GROUP_LABELS[item.ageGroup];

  const form = useForm<UpdateTimersInput>({
    resolver: zodResolver(updateTimersSchema),
    values: pickTimers(item),
  });

  async function onSubmit(values: UpdateTimersInput) {
    setIsPending(true);
    try {
      const updated = await updateTimerConfig(item.ageGroup, values);
      toast.success(`${label} timers updated`);
      onSaved(updated);
      onOpenChange(false);
    } catch (error) {
      applyApiFormError(form, {
        message:
          error instanceof ApiError
            ? error.message
            : "Could not update game timers",
      });
      toast.error("Failed to update game timers");
    } finally {
      setIsPending(false);
    }
  }

  function resetToDefaults() {
    const defaults = DEFAULT_TIMERS[item.ageGroup];
    for (const { key } of TIMER_FIELDS) {
      form.setValue(key, defaults[key], { shouldDirty: true, shouldValidate: true });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit {label} Timers</DialogTitle>
          <DialogDescription>
            Seconds for each step of the game show. New values apply to
            matches that start after you save.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TIMER_FIELDS.map(({ key, label: fieldLabel, hint }) => {
                const [min, max] = TIMER_RANGES[key];
                return (
                  <FormField
                    key={key}
                    control={form.control}
                    name={key}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{fieldLabel} (seconds)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={min}
                            max={max}
                            step={1}
                            value={field.value ?? ""}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value === ""
                                  ? Number.NaN
                                  : Number(e.target.value),
                              )
                            }
                          />
                        </FormControl>
                        <FormDescription>
                          {hint} · {min}–{max}s
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                );
              })}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetToDefaults}
              className="gap-2 px-2 text-muted-foreground"
            >
              <RotateCcw className="size-4" />
              Reset to recommended for {label}
            </Button>

            <DialogActions
              onCancel={() => onOpenChange(false)}
              actionLabel="Save Timers"
              pending={isPending}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
