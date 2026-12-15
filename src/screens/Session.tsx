import { useCallback, useEffect, useRef, useState } from "react";
import { PassageView } from "../components/PassageView";
import { Speak } from "../components/Speak";
import { strandMinutes } from "../lib/schedule";
import { planSession } from "../lib/schedule";
import { containsPhrase, isMatch } from "../lib/text";
import { load, rate, recordSession, useStore } from "../lib/storage";
import { go } from "../lib/nav";
import { ForecastFigure } from "../components/Forecast";
import type { Card, Rating } from "../types";

type Step = "intro" | "recall" | "input" | "output" | "fluency" | "done";

export function Session() {
  const store = useStore();
  const profile = store.profile;
  const [plan] = useState(() => planSession(load(), Date.now()));
  const [step, setStep] = useState<Step>("intro");
  const [queue, setQueue] = useState<Card[]>(() => plan.recall);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [matched, setMatched] = useState(false);
  const [retried, setRetried] = useState<Set<string>>(() => new Set());
  const [held, setHeld] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [outputIndex, setOutputIndex] = useState(0);
  const [outputText, setOutputText] = useState("");
  const [outputChecked, setOutputChecked] = useState(false);
  const [fluentIndex, setFluentIndex] = useState(0);
  const [said, setSaid] = useState(0);
  const [bail, setBail] = useState(false);
  const [credit, setCredit] = useState(0);
  const [cleared, setCleared] = useState(0);
  const committed = useRef(false);
  const lock = useRef(false);
  const card = queue[index];
  const task = plan.tasks[outputIndex];
  const phrase = plan.fluency[fluentIndex];
  const strands = strandMinutes(profile?.minutes ?? 25);
  const parts = (plan.recall.length ? 1 : 0) + 1 + plan.tasks.length + 1;

  const commit = useCallback(
    (fraction: number) => {
      if (committed.current || !profile) return;
      if (fraction <= 0) {
        go("/today");
        return;
      }
      committed.current = true;
      const base = plan.maintenance ? profile.minutes * 0.5 : profile.minutes;
      const minutes = Math.max(1, Math.round(base * Math.min(1, fraction)));
      recordSession(minutes);
      setCredit(minutes);
      setStep("done");
    },
    [plan.maintenance, profile],
  );

  const onRate = useCallback(
    (rating: Rating) => {
      if (!card || lock.current) return;
      lock.current = true;
      rate(card.id, rating);
      setAttempts((count) => count + 1);
      if (rating !== "again") setHeld((count) => count + 1);
      const again = rating === "again" && !retried.has(card.id);
      const nextQueue = again ? [...queue, card] : queue;
      if (again) {
        setRetried((current) => new Set(current).add(card.id));
        setQueue(nextQueue);
      }
      setDraft("");
      setRevealed(false);
      setMatched(false);
      const nextIndex = index + 1;
      if (nextIndex >= nextQueue.length) {
        setCleared((count) => count + 1);
        setStep("input");
      } else {
        setIndex(nextIndex);
      }
    },
    [card, index, queue, retried],
  );

  useEffect(() => {
    lock.current = false;
    window.scrollTo(0, 0);
  }, [index, step]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (step !== "recall" || !revealed) return;
      const ratings: Record<string, Rating> = { "1": "again", "2": "hard", "3": "good", "4": "easy" };
      const rating = ratings[event.key];
      if (!rating) return;
      event.preventDefault();
      onRate(rating);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onRate, revealed, step]);

  if (!profile) return null;

  const width =
    step === "intro"
      ? 4
      : step === "recall"
        ? 8 + (42 * index) / Math.max(1, queue.length)
        : step === "input"
          ? 58
          : step === "output"
            ? 74
            : step === "fluency"
              ? 88
              : 100;

  return (
    <section className="session">
      <div className="session-top">
        <p className="kicker">
          {step === "intro"
            ? "Сегодня"
            : step === "recall"
              ? "Разбор"
              : step === "input"
                ? "Вход"
                : step === "output"
                  ? "Выход"
                  : step === "fluency"
                    ? "Беглость"
                    : "Закрыто"}
        </p>
        {step !== "done" ? (
          <button type="button" className="text-btn" onClick={() => setBail(true)}>
            Закончить
          </button>
        ) : null}
      </div>
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${width}%` }} />
      </div>

      {bail ? (
        <div className="confirm">
          <p>Засчитать пройденную часть? Повторы, которые вы уже оценили, и так записаны.</p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => commit(parts ? cleared / parts : 0)}>
              Засчитать и выйти
            </button>
            <button type="button" className="btn ghost" onClick={() => setBail(false)}>
              Остаться
            </button>
          </div>
        </div>
      ) : null}

      {step === "intro" ? (
        <div className="rise">
          <h1 className="title">{plan.maintenance ? "Поддерживающий круг" : "Четыре части одного захода"}</h1>
          <p className="lead">
            {plan.maintenance
              ? "Новых и просроченных карточек нет. Текст и темп не сдвинут интервалы. Такой круг считается наполовину: время было, нового разбора не было."
              : "Ориентир по времени, не таймер. Равные четверти — суждение Nation, чтобы разбор не съел весь час."}
          </p>
          <div className="stats tight">
            <article>
              <p className="stat-v">{strands.form}</p>
              <p className="stat-k">мин · разбор</p>
              <p className="stat-s">{plan.recall.length} карточек</p>
            </article>
            <article>
              <p className="stat-v">{strands.input}</p>
              <p className="stat-k">мин · вход</p>
              <p className="stat-s">текст, который почти ваш</p>
            </article>
            <article>
              <p className="stat-v">{strands.output}</p>
              <p className="stat-k">мин · выход</p>
              <p className="stat-s">{plan.tasks.length} {plan.tasks.length === 1 ? "фраза" : "фразы"}</p>
            </article>
            <article>
              <p className="stat-v">{strands.fluency}</p>
              <p className="stat-k">мин · темп</p>
              <p className="stat-s">знакомое, быстрее</p>
            </article>
          </div>
          {plan.dueLeft > 0 ? <p className="note">После этого захода в очереди ещё {plan.dueLeft}.</p> : null}
          <button
            type="button"
            className="btn"
            data-testid="session-go"
            onClick={() => setStep(plan.recall.length ? "recall" : "input")}
          >
            Поехали
          </button>
        </div>
      ) : null}

      {step === "recall" && card ? (
        <div className="rise" key={card.id}>
          <p className="quiet">
            {index + 1} из {queue.length} · {card.topic} · {card.level}
          </p>
          <h1 className="prompt" lang="ru">
            {card.prompt}
          </h1>
          {!revealed ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setMatched(isMatch(draft, card.answer, card.accept));
                setRevealed(true);
              }}
            >
              <label className="stack">
                <span className="label">По-английски</span>
                <input
                  className="field"
                  data-testid="recall-input"
                  value={draft}
                  autoFocus
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  lang="en"
                  placeholder="Фраза, не черновик перевода"
                  onChange={(event) => setDraft(event.target.value)}
                />
              </label>
              <div className="actions">
                <button type="submit" className="btn" data-testid="check-answer">
                  Проверить
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  data-testid="reveal"
                  onClick={() => {
                    setMatched(false);
                    setRevealed(true);
                  }}
                >
                  Не помню
                </button>
              </div>
            </form>
          ) : (
            <div>
              <p className={matched ? "verdict ok" : "verdict"} aria-live="polite">
                {matched ? "Совпало с образцом." : "Образец другой. Если ваша фраза тоже годится — «Помню»."}
              </p>
              <p className="answer" lang="en">
                {card.answer}
              </p>
              <p className="example" lang="en">
                {card.example}
              </p>
              <p className="quiet" lang="ru">
                {card.exampleRu}
              </p>
              <p className="note">{card.note}</p>
              <Speak text={card.say} />
              <div className="rates">
                <button type="button" className="rate" onClick={() => onRate("again")}>
                  1 · Снова
                </button>
                <button type="button" className="rate" onClick={() => onRate("hard")}>
                  2 · Трудно
                </button>
                <button type="button" className="rate good" data-testid="rate-good" onClick={() => onRate("good")}>
                  3 · Помню
                </button>
                <button type="button" className="rate" onClick={() => onRate("easy")}>
                  4 · Легко
                </button>
              </div>
              <p className="quiet">Клавиши 1–4. «Снова» вернёт карточку один раз в конец захода, потом через 10 минут.</p>
            </div>
          )}
        </div>
      ) : null}

      {step === "input" ? (
        <PassageView
          passage={plan.passage}
          long={plan.shape.passage === "long"}
          onDone={() => {
            setCleared((count) => count + 1);
            setStep(plan.tasks.length ? "output" : "fluency");
          }}
        />
      ) : null}

      {step === "output" && task ? (
        <div className="rise">
          <p className="kicker">Своя фраза</p>
          <h1 className="title" lang="ru">
            {task.situation}
          </h1>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setOutputChecked(true);
            }}
          >
            <label className="stack">
              <span className="label">Напишите по-английски</span>
              <textarea
                className="field"
                data-testid="output-text"
                value={outputText}
                lang="en"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                onChange={(event) => setOutputText(event.target.value)}
              />
            </label>
            {!outputChecked ? (
              <button type="submit" className="btn" data-testid="output-check">
                Сверить
              </button>
            ) : null}
          </form>
          {outputChecked ? (
            <div>
              <ul className="checks">
                {task.need.map((need) => {
                  const ok = containsPhrase(outputText, need);
                  return (
                    <li key={need} className={ok ? "ok" : ""}>
                      {ok ? "Есть" : "Пока нет"}: <span lang="en">{need}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="answer" lang="en">
                {task.model}
              </p>
              <p className="note">{task.note}</p>
              <Speak text={task.model} />
              <button
                type="button"
                className="btn"
                data-testid="output-next"
                onClick={() => {
                  const last = outputIndex + 1 >= plan.tasks.length;
                  setOutputText("");
                  setOutputChecked(false);
                  if (last) {
                    setCleared((count) => count + 1);
                    setStep("fluency");
                  } else {
                    setOutputIndex((current) => current + 1);
                  }
                }}
              >
                Дальше
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === "fluency" ? (
        <div className="rise">
          <p className="kicker">Темп</p>
          {phrase ? (
            <>
              <h1 className="answer" lang="en">
                {phrase.say}
              </h1>
              <p className="quiet" lang="ru">
                Скажите вслух. Ориентир — четыре секунды. Решаете вы. {fluentIndex + 1} из {plan.fluency.length}
              </p>
              <Speak text={phrase.say} />
              <div className="actions">
                <button type="button" className="btn" data-testid="fluency-ok" onClick={() => markFluency(true)}>
                  Успел
                </button>
                <button type="button" className="btn ghost" onClick={() => markFluency(false)}>
                  Мимо
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className="title">Беглости пока не на чем</h1>
              <p className="lead">
                Темп включается на фразах, которые уже в графике. Сегодня их нет — это честно, а не пропуск.
              </p>
              <button type="button" className="btn" data-testid="fluency-ok" onClick={() => commit(1)}>
                Закрыть сессию
              </button>
            </>
          )}
        </div>
      ) : null}

      {step === "done" ? (
        <div className="rise">
          <p className="kicker">Сессия закрыта</p>
          <h1 className="title">
            {attempts === 0
              ? "Круг закрыт."
              : held / attempts >= 0.8
                ? "Опоры сегодня держались."
                : held / attempts >= 0.5
                  ? "Часть ушла в короткий повтор."
                  : "Много «снова» — завтра меньше новых."}
          </h1>
          <p className="lead">
            Засчитано {credit} мин.
            {plan.maintenance ? " Поддерживающий круг берётся наполовину." : ""}
            {attempts ? ` Карточек с оценкой: ${attempts}, из них не «снова»: ${held}.` : ""}
            {plan.fluency.length ? ` В темпе: ${said} из ${plan.fluency.length}.` : ""}
          </p>
          <ForecastFigure
            level={profile.level}
            goal={profile.goal}
            minutes={profile.minutes}
            logged={store.minutesLogged}
          />
          <div className="actions">
            <button type="button" className="btn" data-testid="back-today" onClick={() => go("/today")}>
              На сегодня
            </button>
            <button type="button" className="btn ghost" onClick={() => go("/read")}>
              Ещё текст
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );

  function markFluency(ok: boolean) {
    if (ok) setSaid((count) => count + 1);
    if (fluentIndex + 1 >= plan.fluency.length) commit(1);
    else setFluentIndex((current) => current + 1);
  }
}
