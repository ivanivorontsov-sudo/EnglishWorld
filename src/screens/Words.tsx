import { useMemo, useState } from "react";
import { CARDS } from "../data/cards";
import { Speak } from "../components/Speak";
import { dueLabel } from "../lib/format";
import { bringForward, useStore } from "../lib/storage";

type Filter = "all" | "due" | "new" | "known";

export function Words() {
  const store = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const now = Date.now();

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return CARDS.filter((card) => {
      const state = store.cards[card.id];
      if (filter === "due" && !(state && state.due <= now)) return false;
      if (filter === "new" && state) return false;
      if (filter === "known" && !(state && state.status === "review" && state.due > now)) return false;
      if (!needle) return true;
      return (
        card.prompt.toLowerCase().includes(needle) ||
        card.answer.toLowerCase().includes(needle) ||
        card.topic.toLowerCase().includes(needle) ||
        card.example.toLowerCase().includes(needle)
      );
    });
  }, [filter, now, query, store.cards]);

  return (
    <section>
      <p className="kicker">Колода</p>
      <h1 className="title">Фразы, не список слов</h1>
      <p className="lead">
        {CARDS.length} опор. Это не частотный словарь на тысячи семей: стартовый корпус, в котором частые слова сразу
        стоят в фразе, с упором на то, чего нет в русском.
      </p>
      <label className="stack">
        <span className="label">Поиск</span>
        <input
          className="field"
          value={query}
          placeholder="фраза, перевод, тема"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="pills" role="tablist" aria-label="Фильтр колоды">
        {(
          [
            ["all", "Все"],
            ["due", "К повтору"],
            ["new", "Новые"],
            ["known", "В графике"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={filter === id ? "pill on" : "pill"}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="quiet">{rows.length}</p>
      <ul className="words">
        {rows.map((card) => {
          const state = store.cards[card.id];
          return (
            <li key={card.id} className="word">
              <div>
                <p className="kicker">
                  {card.level} · {card.topic}
                </p>
                <p className="word-ru" lang="ru">
                  {card.prompt}
                </p>
                <p className="word-en" lang="en">
                  {card.answer}
                </p>
                <p className="quiet">{state ? dueLabel(state.due, now) : "ещё не в графике"}</p>
              </div>
              <div className="word-actions">
                <Speak text={card.say} />
                <button type="button" className="btn ghost small" onClick={() => bringForward(card.id)}>
                  В повтор сегодня
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
