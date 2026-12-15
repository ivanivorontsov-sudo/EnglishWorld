import type { GoalId, SelfLevel } from "../types";

export type CefrBand = {
  id: string;
  name: string;
  ru: string;
  lo: number;
  hi: number;
  mid: number;
  blurb: string;
};

/** Midpoints of the Cambridge English cumulative guided-learning-hour ranges. */
export const CEFR: CefrBand[] = [
  {
    id: "A1",
    name: "Breakthrough",
    ru: "Прорыв",
    lo: 90,
    hi: 100,
    mid: 95,
    blurb: "Короткие фразы, если собеседник помогает. Представиться, попросить, понять цену.",
  },
  {
    id: "A2",
    name: "Waystage",
    ru: "Путь",
    lo: 180,
    hi: 200,
    mid: 190,
    blurb: "Быт, дорога, магазин, простые вопросы. Разговор ещё узкий, но уже ваш.",
  },
  {
    id: "B1",
    name: "Threshold",
    ru: "Порог",
    lo: 350,
    hi: 400,
    mid: 375,
    blurb: "Знакомые темы без переводчика: поездка, рассказ, объяснение, что случилось.",
  },
  {
    id: "B2",
    name: "Vantage",
    ru: "Уверенный ход",
    lo: 500,
    hi: 600,
    mid: 550,
    blurb: "Работа, спор, письмо, текст посложнее. Мысль не разваливается на полуфразе.",
  },
  {
    id: "C1",
    name: "Effective proficiency",
    ru: "Точная речь",
    lo: 700,
    hi: 800,
    mid: 750,
    blurb: "Гибко и к месту в широком круге тем. Нюанс, а не только сюжет.",
  },
  {
    id: "C2",
    name: "Mastery",
    ru: "Мастерство",
    lo: 1000,
    hi: 1200,
    mid: 1100,
    blurb: "Почти без поиска слов: ирония, точность, длинный сложный текст.",
  },
];

export const GOALS: {
  id: GoalId;
  title: string;
  text: string;
}[] = [
  {
    id: "A2",
    title: "Быт и дорога",
    text: "Кафе, магазин, вокзал, простой вопрос. Уровень A2, середина вилки — 190 часов от нуля.",
  },
  {
    id: "B1",
    title: "Без переводчика",
    text: "Знакомые темы, поездка, связный рассказ. Уровень B1 — 375 часов от нуля.",
  },
  {
    id: "B2",
    title: "Работа",
    text: "Встреча, срок, письмо, своё мнение. Уровень B2 — 550 часов от нуля.",
  },
  {
    id: "C1",
    title: "Точно и гибко",
    text: "Широкий круг тем и нюанс. Уровень C1 — 750 часов от нуля.",
  },
];

export const LEVELS: { id: SelfLevel; title: string; text: string }[] = [
  {
    id: "zero",
    title: "С нуля",
    text: "Латиница знакома, готовых фраз почти нет.",
  },
  {
    id: "A1",
    title: "Уже A1",
    text: "Могу представиться и заказать. Дальше теряюсь.",
  },
  {
    id: "A2",
    title: "Уже A2",
    text: "Быт на английском вытягиваю, связный рассказ ещё нет.",
  },
  {
    id: "B1",
    title: "Уже B1",
    text: "Говорю на знакомые темы и хочу точнее, в том числе на работе.",
  },
];

export const MINUTES = [15, 25, 45, 70] as const;

export function bandById(id: string): CefrBand {
  const found = CEFR.find((band) => band.id === id);
  if (!found) throw new Error(`Unknown band ${id}`);
  return found;
}

export function priorHours(level: SelfLevel): number {
  if (level === "zero") return 0;
  return bandById(level).mid;
}

export function goalHours(goal: GoalId): number {
  return bandById(goal).mid;
}

/** If self-assessed hours already cover the chosen goal, aim at the next band. */
export function resolveTarget(level: SelfLevel, goal: GoalId): {
  hours: number;
  id: string;
  lifted: boolean;
} {
  const prior = priorHours(level);
  const wanted = goalHours(goal);
  if (wanted > prior) return { hours: wanted, id: goal, lifted: false };
  const next = CEFR.find((band) => band.mid > prior);
  if (!next) return { hours: CEFR[CEFR.length - 1].mid, id: "C2", lifted: true };
  return { hours: next.mid, id: next.id, lifted: true };
}
