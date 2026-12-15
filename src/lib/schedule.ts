import { CARDS } from "../data/cards";
import { PASSAGES } from "../data/passages";
import { TASKS } from "../data/tasks";
import type { Card, GoalId, Passage, Rating, SelfLevel, SrsState, Stage, Store, Task } from "../types";
import { DAY_MS, dayKey } from "./format";
import { priorHours, resolveTarget } from "../data/bands";

const TEN_MINUTES = 10 * 60 * 1000;

export type Shape = {
  slots: number;
  newFloor: number;
  outputs: number;
  fluency: number;
  passage: "short" | "long";
};

export type SessionPlan = {
  recall: Card[];
  dueLeft: number;
  passage: Passage;
  tasks: Task[];
  fluency: Card[];
  maintenance: boolean;
  shape: Shape;
  stage: Stage;
};

export type Forecast = {
  remainingHours: number;
  days: number;
  date: Date;
  targetId: string;
  targetHours: number;
  lifted: boolean;
};

function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shapeFor(minutes: number): Shape {
  if (minutes <= 15) return { slots: 6, newFloor: 2, outputs: 1, fluency: 4, passage: "short" };
  if (minutes <= 30) return { slots: 8, newFloor: 3, outputs: 1, fluency: 6, passage: "short" };
  if (minutes <= 50) return { slots: 12, newFloor: 4, outputs: 1, fluency: 8, passage: "long" };
  return { slots: 14, newFloor: 4, outputs: 2, fluency: 8, passage: "long" };
}

export function strandMinutes(total: number): {
  form: number;
  input: number;
  output: number;
  fluency: number;
} {
  const base = Math.floor(total / 4);
  return { form: base, input: base, output: base, fluency: total - base * 3 };
}

export function startIndex(level: SelfLevel): number {
  if (level === "zero") return 0;
  const band = level === "A1" ? 1 : level === "A2" ? 2 : 3;
  const index = CARDS.findIndex((item) => item.band >= band);
  return index === -1 ? CARDS.length : index;
}

export function rateCard(prev: SrsState | undefined, rating: Rating, now: number, today: string): SrsState {
  const base: SrsState = prev ?? {
    ease: 2.5,
    interval: 0,
    due: now,
    reps: 0,
    lapses: 0,
    status: "learning",
    introduced: today,
  };
  let ease = base.ease;
  let interval = base.interval;
  let reps = base.reps;
  let lapses = base.lapses;
  let status: SrsState["status"] = base.status;
  let due = now;

  if (rating === "again") {
    lapses += 1;
    reps = 0;
    ease = clamp(ease - 0.2, 1.3, 3);
    interval = 0;
    status = "learning";
    due = now + TEN_MINUTES;
  } else if (rating === "hard") {
    reps += 1;
    ease = clamp(ease - 0.15, 1.3, 3);
    interval = Math.max(1, Math.round((interval || 1) * 1.2));
    status = "review";
    due = now + interval * DAY_MS;
  } else if (rating === "good") {
    reps += 1;
    interval = interval < 1 ? 1 : Math.max(1, Math.round(interval * ease));
    status = "review";
    due = now + interval * DAY_MS;
  } else {
    reps += 1;
    ease = clamp(ease + 0.15, 1.3, 3);
    interval = interval < 1 ? 3 : Math.max(1, Math.round(interval * ease * 1.4));
    status = "review";
    due = now + interval * DAY_MS;
  }

  return {
    ease,
    interval,
    due,
    reps,
    lapses,
    status,
    introduced: base.introduced || today,
  };
}

export function seedCards(level: SelfLevel, now: number): Record<string, SrsState> {
  const start = startIndex(level);
  const cards: Record<string, SrsState> = {};
  for (let index = 0; index < start; index += 1) {
    const dueNow = index % 4 === 0;
    const interval = dueNow ? 2 : 5 + (index % 6);
    const item = CARDS[index];
    if (!item) continue;
    cards[item.id] = {
      ease: 2.5,
      interval,
      due: dueNow ? now - 1000 : now + interval * DAY_MS,
      reps: 2,
      lapses: 0,
      status: "review",
      introduced: "seed",
    };
  }
  return cards;
}

export function stageForReached(reached: number): Stage {
  const band1 = CARDS.findIndex((item) => item.band >= 1);
  const band2 = CARDS.findIndex((item) => item.band >= 2);
  if (reached < band1) return 0;
  if (reached < band2) return 1;
  return 2;
}

function pickFrom<T extends { id: string }>(pool: T[], seed: string, count: number): T[] {
  if (!pool.length || count <= 0) return [];
  const ordered = [...pool].sort((a, b) => hashString(seed + a.id) - hashString(seed + b.id));
  const result: T[] = [];
  for (let index = 0; index < Math.min(count, ordered.length); index += 1) {
    const item = ordered[index];
    if (item) result.push(item);
  }
  return result;
}

export function projectPlan(options: {
  level: SelfLevel;
  goal: GoalId;
  minutes: number;
  loggedMinutes?: number;
  from: Date;
}): Forecast {
  return forecastFor(
    {
      version: 1,
      profile: {
        name: "",
        level: options.level,
        goal: options.goal,
        minutes: options.minutes,
      },
      cards: {},
      completedDays: [],
      minutesLogged: options.loggedMinutes ?? 0,
      sessionsCompleted: 0,
      log: [],
    },
    options.from,
    options.minutes,
  );
}

export function forecastFor(
  store: Store,
  from: Date,
  minutes = store.profile?.minutes ?? 25,
): Forecast {
  const level = store.profile?.level ?? "zero";
  const goal = store.profile?.goal ?? "B1";
  const target = resolveTarget(level, goal);
  const remainingHours = Math.max(0, target.hours - priorHours(level) - store.minutesLogged / 60);
  const days =
    minutes <= 0 || remainingHours === 0 ? 0 : Math.ceil((remainingHours * 60) / minutes);
  return {
    remainingHours,
    days,
    date: new Date(from.getFullYear(), from.getMonth(), from.getDate() + days),
    targetId: target.id,
    targetHours: target.hours,
    lifted: target.lifted,
  };
}

export function queueStats(store: Store, now: number): {
  due: number;
  unseen: number;
  tracked: number;
  total: number;
} {
  let due = 0;
  for (const item of CARDS) {
    const state = store.cards[item.id];
    if (state && state.due <= now) due += 1;
  }
  const tracked = Object.keys(store.cards).length;
  return { due, unseen: CARDS.length - tracked, tracked, total: CARDS.length };
}

export function planSession(store: Store, now: number, today = dayKey(new Date(now))): SessionPlan {
  const minutes = store.profile?.minutes ?? 25;
  const shape = shapeFor(minutes);
  const due = CARDS.filter((item) => {
    const state = store.cards[item.id];
    return Boolean(state && state.due <= now);
  }).sort((a, b) => (store.cards[a.id]?.due ?? 0) - (store.cards[b.id]?.due ?? 0));
  const fresh = CARDS.filter((item) => !store.cards[item.id]);
  const newToday = Object.values(store.cards).filter((state) => state.introduced === today).length;
  const newBudget = Math.max(0, shape.slots - newToday);

  let reviewTake = Math.min(due.length, shape.slots);
  let room = shape.slots - reviewTake;
  const reserve = Math.min(shape.newFloor, newBudget, fresh.length);
  if (reserve > room) {
    const give = Math.min(reserve - room, reviewTake);
    reviewTake -= give;
    room += give;
  }
  const newTake = Math.min(newBudget, fresh.length, room);
  const recall = [...due.slice(0, reviewTake), ...fresh.slice(0, newTake)];
  const recallIds = new Set(recall.map((item) => item.id));
  const reached = Object.keys(store.cards).length;
  const top = recall.reduce((max, item) => Math.max(max, item.band), -1);
  const stage: Stage = top < 0 ? stageForReached(reached) : top >= 2 ? 2 : top === 1 ? 1 : 0;
  const passagePool = PASSAGES.filter((item) => item.stage === stage);
  const passage = pickFrom(passagePool.length ? passagePool : PASSAGES, today, 1)[0] ?? PASSAGES[0];
  if (!passage) throw new Error("No passages");
  const tasks = pickFrom(
    TASKS.filter((item) => item.stage === stage),
    `${today}:task`,
    shape.outputs,
  );
  const known = CARDS.filter((item) => {
    const state = store.cards[item.id];
    return Boolean(state && state.status === "review" && state.reps >= 1 && !recallIds.has(item.id));
  });
  return {
    recall,
    dueLeft: Math.max(0, due.length - reviewTake),
    passage,
    tasks,
    fluency: pickFrom(known, `${today}:fluency`, shape.fluency),
    maintenance: recall.length === 0,
    shape,
    stage,
  };
}
