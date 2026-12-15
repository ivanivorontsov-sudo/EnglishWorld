export type SelfLevel = "zero" | "A1" | "A2" | "B1";
export type GoalId = "A2" | "B1" | "B2" | "C1";
export type Band = 0 | 1 | 2 | 3;
export type Rating = "again" | "hard" | "good" | "easy";
export type Stage = 0 | 1 | 2;

export type Card = {
  id: string;
  band: Band;
  level: "A1" | "A2" | "B1";
  topic: string;
  prompt: string;
  answer: string;
  accept?: string[];
  example: string;
  exampleRu: string;
  note: string;
  say: string;
};

export type Passage = {
  id: string;
  stage: Stage;
  kicker: string;
  title: string;
  paras: string[];
  gloss: { en: string; ru: string }[];
  question: string;
  options: string[];
  answer: number;
  why: string;
  translation: string[];
};

export type Task = {
  id: string;
  stage: Stage;
  situation: string;
  need: string[];
  model: string;
  note: string;
};

export type SrsState = {
  ease: number;
  interval: number;
  due: number;
  reps: number;
  lapses: number;
  status: "learning" | "review";
  introduced: string;
};

export type Profile = {
  name: string;
  level: SelfLevel;
  goal: GoalId;
  minutes: number;
};

export type LogEntry = { day: string; minutes: number };

export type Store = {
  version: 1;
  profile: Profile | null;
  cards: Record<string, SrsState>;
  completedDays: string[];
  minutesLogged: number;
  sessionsCompleted: number;
  log: LogEntry[];
};
