import { api, callApi } from "@/lib/api/client";
import type { Envelope } from "@/lib/api/envelope";
import {
  normalizeTimerItems,
  type AgeGroup,
  type TimerConfigItem,
  type UpdateTimersInput,
} from "./timer-model";

type Callish<T> = Promise<{
  data?: Envelope<T>;
  error?: Envelope<T>;
  response: Response;
}>;

type LooseClient = {
  GET: (path: string) => Callish<never>;
  PATCH: (path: string, init?: { body?: unknown }) => Callish<never>;
};

function client() {
  return api as unknown as LooseClient;
}

function asCall<T>(value: Callish<never>) {
  return value as unknown as Callish<T>;
}

/** GET /api/admin/game/timer-config (D71). */
export async function getTimerConfig(): Promise<TimerConfigItem[]> {
  const res = await callApi<{ items?: Array<Partial<TimerConfigItem>> }>(() =>
    asCall(client().GET("/admin/game/timer-config")),
  );
  return normalizeTimerItems(res?.items);
}

/** PATCH /api/admin/game/timer-config for one age group (D71). */
export async function updateTimerConfig(
  ageGroup: AgeGroup,
  timers: UpdateTimersInput,
): Promise<TimerConfigItem> {
  const res = await callApi<Partial<TimerConfigItem>>(() =>
    asCall(
      client().PATCH("/admin/game/timer-config", {
        body: { ageGroup, ...timers },
      }),
    ),
  );
  const [item] = normalizeTimerItems([{ ...timers, ...res, ageGroup }]).filter(
    (row) => row.ageGroup === ageGroup,
  );
  return item;
}
