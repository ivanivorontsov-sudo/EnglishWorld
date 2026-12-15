import { useEffect, useState } from "react";
import { GOALS, LEVELS, MINUTES } from "../data/bands";
import { ForecastFigure } from "../components/Forecast";
import { createProfile } from "../lib/storage";
import { go } from "../lib/nav";
import { projectPlan } from "../lib/schedule";
import { formatWhen } from "../lib/format";
import type { GoalId, SelfLevel } from "../types";

type Draft = {
  step: number;
  name: string;
  level: SelfLevel;
  goal: GoalId;
  minutes: number;
};

const DRAFT = "ew-draft";
const LEVELS_OK = new Set<SelfLevel>(["zero", "A1", "A2", "B1"]);
const GOALS_OK = new Set<GoalId>(["A2", "B1", "B2", "C1"]);

function readDraft(): Draft {
  const fallback: Draft = { step: 1, name: "", level: "zero", goal: "B1", minutes: 25 };
  try {
    const raw = sessionStorage.getItem(DRAFT);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (!LEVELS_OK.has(parsed.level as SelfLevel) || !GOALS_OK.has(parsed.goal as GoalId)) return fallback;
    const minutes = MINUTES.includes(parsed.minutes as (typeof MINUTES)[number]) ? parsed.minutes : 25;
    return {
      step: parsed.step === 2 || parsed.step === 3 || parsed.step === 4 ? parsed.step : 1,
      name: typeof parsed.name === "string" ? parsed.name.slice(0, 40) : "",
      level: parsed.level as SelfLevel,
      goal: parsed.goal as GoalId,
      minutes: minutes ?? 25,
    };
  } catch {
    return fallback;
  }
}

export function Onboarding() {
  const [draft, setDraft] = useState(readDraft);
  useEffect(() => {
    sessionStorage.setItem(DRAFT, JSON.stringify(draft));
  }, [draft]);

  const today = new Date();
  const slow = projectPlan({ level: "zero", goal: "B1", minutes: 25, from: today });
  const faster = projectPlan({ level: "zero", goal: "B1", minutes: 45, from: today });

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="onboard">
      <div className="onboard-inner">
        <p className="brand-lock">
          <span className="mark" aria-hidden="true">
            Ew
          </span>
          EnglishWorld
        </p>
        <p className="step-no">0{draft.step} / 04</p>

        {draft.step === 1 ? (
          <section className="rise">
            <h1 className="display">
              Часы, которые
              <br />
              правда учат.
            </h1>
            <p className="lead">
              До быта и поездки без переводчика у полного нуля, по середине вилки Cambridge, 375 часов.
              Дата сдвигается только длиной дня. Секретного короткого пути нет — есть способ не выбрасывать
              эти часы.
            </p>
            <div className="preview-dates">
              <p>
                <strong>25 минут в день</strong>
                <span>{formatWhen(slow.date, today)}</span>
              </p>
              <p>
                <strong>45 минут в день</strong>
                <span>{formatWhen(faster.date, today)}</span>
              </p>
            </div>
            <p className="quiet">С нуля до B1. На следующем шаге дата станет вашей.</p>
            <div className="stats">
              <article>
                <p className="stat-v">200</p>
                <p className="stat-k">часов на уровень</p>
                <p className="stat-s">Короткое правило Cambridge. Таблица от нуля чуть другая: A1 ближе к 100.</p>
              </article>
              <article>
                <p className="stat-v">98%</p>
                <p className="stat-k">известных слов</p>
                <p className="stat-s">Порог Nation, чтобы читать текст без постоянной помощи словаря.</p>
              </article>
              <article>
                <p className="stat-v">1/4</p>
                <p className="stat-k">потолок разбора</p>
                <p className="stat-s">Остальные три четверти — язык в деле: слушать, говорить, ускорять знакомое.</p>
              </article>
            </div>
            <div className="actions">
              <button type="button" className="btn" data-testid="start-plan" onClick={() => set("step", 2)}>
                Собрать свой план
              </button>
              <button type="button" className="btn ghost" onClick={() => go("/method")}>
                Откуда цифры
              </button>
            </div>
          </section>
        ) : null}

        {draft.step === 2 ? (
          <section className="rise">
            <h1 className="title">Где вы сейчас</h1>
            <p className="lead">Самооценка двигает часы, которые уже «за плечами», и место, с которого открывается колода.</p>
            <label className="stack">
              <span className="label">Как к вам обращаться</span>
              <input
                className="field"
                value={draft.name}
                maxLength={40}
                placeholder="Необязательно"
                onChange={(event) => set("name", event.target.value)}
              />
            </label>
            <div className="choices">
              {LEVELS.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  className={draft.level === level.id ? "choice on" : "choice"}
                  aria-pressed={draft.level === level.id}
                  data-testid={`level-${level.id}`}
                  onClick={() => set("level", level.id)}
                >
                  <strong>{level.title}</strong>
                  <span>{level.text}</span>
                </button>
              ))}
            </div>
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => set("step", 1)}>
                Назад
              </button>
              <button type="button" className="btn" onClick={() => set("step", 3)}>
                Дальше
              </button>
            </div>
          </section>
        ) : null}

        {draft.step === 3 ? (
          <section className="rise">
            <h1 className="title">Куда идёте</h1>
            <p className="lead">Цель — уровень, не обещание даты. Часы ниже — середина вилки Cambridge от полного нуля.</p>
            <div className="choices">
              {GOALS.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  className={draft.goal === goal.id ? "choice on" : "choice"}
                  aria-pressed={draft.goal === goal.id}
                  data-testid={`goal-${goal.id}`}
                  onClick={() => set("goal", goal.id)}
                >
                  <strong>{goal.title}</strong>
                  <span>{goal.text}</span>
                </button>
              ))}
            </div>
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => set("step", 2)}>
                Назад
              </button>
              <button type="button" className="btn" onClick={() => set("step", 4)}>
                Дальше
              </button>
            </div>
          </section>
        ) : null}

        {draft.step === 4 ? (
          <section className="rise">
            <h1 className="title">Сколько в день</h1>
            <p className="lead">
              Самый скорый план — тот, который вы не бросите. Паузы между днями держат память лучше редкого марафона
              той же суммой часов.
            </p>
            <div className="minutes">
              {MINUTES.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={draft.minutes === minutes ? "choice on" : "choice"}
                  aria-pressed={draft.minutes === minutes}
                  data-testid={`minutes-${minutes}`}
                  onClick={() => set("minutes", minutes)}
                >
                  <strong>{minutes} мин</strong>
                  <span>
                    {minutes === 15
                      ? "Мало, но живой ритм обгоняет брошенный марафон."
                      : minutes === 25
                        ? "Устойчивый ритм, если день и так полный."
                        : minutes === 45
                          ? "Короче календарь, если это правда каждый день."
                          : "Ближе к учебному часу. Имеет смысл только ежедневно."}
                  </span>
                </button>
              ))}
            </div>
            <ForecastFigure level={draft.level} goal={draft.goal} minutes={draft.minutes} from={today} />
            <p className="quiet">
              Ориентир Cambridge, не обещание. Другой язык за плечами, возраст и английский вне сессии сдвигают дату.
            </p>
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => set("step", 3)}>
                Назад
              </button>
              <button
                type="button"
                className="btn"
                data-testid="create-profile"
                onClick={() => {
                  createProfile({
                    name: draft.name,
                    level: draft.level,
                    goal: draft.goal,
                    minutes: draft.minutes,
                  });
                  sessionStorage.removeItem(DRAFT);
                  go("/today");
                }}
              >
                Начать с этого плана
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
