import { useState } from "react";
import { GOALS, LEVELS, MINUTES } from "../data/bands";
import { formatInt, ruPlural, streak } from "../lib/format";
import { load, parseStore, replaceStore, resetStore, updateProfile, useStore } from "../lib/storage";

export function Profile() {
  const store = useStore();
  const profile = store.profile;
  const [error, setError] = useState("");
  const [armed, setArmed] = useState(false);
  if (!profile) return null;
  const run = streak(store.completedDays, new Date());

  return (
    <section>
      <p className="kicker">Профиль</p>
      <h1 className="title">{profile.name || "Ваш план"}</h1>
      <div className="stats">
        <article>
          <p className="stat-v">{store.sessionsCompleted}</p>
          <p className="stat-k">{ruPlural(store.sessionsCompleted, "сессия", "сессии", "сессий")}</p>
        </article>
        <article>
          <p className="stat-v">{formatInt(store.minutesLogged)}</p>
          <p className="stat-k">минут в сессиях</p>
        </article>
        <article>
          <p className="stat-v">{run}</p>
          <p className="stat-k">{ruPlural(run, "день", "дня", "дней")} подряд</p>
        </article>
      </div>

      <label className="stack">
        <span className="label">Имя</span>
        <input
          className="field"
          value={profile.name}
          maxLength={40}
          onChange={(event) => updateProfile({ name: event.target.value })}
        />
      </label>

      <h2 className="sub">Самооценка</h2>
      <p className="quiet">Смена уровня двигает прогноз часов. Колода остаётся как есть.</p>
      <div className="choices">
        {LEVELS.map((level) => (
          <button
            key={level.id}
            type="button"
            className={profile.level === level.id ? "choice on" : "choice"}
            aria-pressed={profile.level === level.id}
            onClick={() => updateProfile({ level: level.id })}
          >
            <strong>{level.title}</strong>
            <span>{level.text}</span>
          </button>
        ))}
      </div>

      <h2 className="sub">Цель</h2>
      <div className="choices">
        {GOALS.map((goal) => (
          <button
            key={goal.id}
            type="button"
            className={profile.goal === goal.id ? "choice on" : "choice"}
            aria-pressed={profile.goal === goal.id}
            onClick={() => updateProfile({ goal: goal.id })}
          >
            <strong>{goal.title}</strong>
            <span>{goal.text}</span>
          </button>
        ))}
      </div>

      <h2 className="sub">Минуты</h2>
      <div className="minutes">
        {MINUTES.map((minutes) => (
          <button
            key={minutes}
            type="button"
            className={profile.minutes === minutes ? "choice on" : "choice"}
            aria-pressed={profile.minutes === minutes}
            onClick={() => updateProfile({ minutes })}
          >
            <strong>{minutes} мин</strong>
          </button>
        ))}
      </div>

      <h2 className="sub">Файл прогресса</h2>
      <p className="quiet">Прогресс живёт в этом браузере. Файл можно унести на другое устройство и вернуть.</p>
      <div className="actions">
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            const blob = new Blob([JSON.stringify(load(), null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "englishworld.json";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Скачать
        </button>
        <label className="btn ghost">
          Загрузить
          <input
            className="file"
            type="file"
            accept="application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void file.text().then((text) => {
                const next = parseStore(text);
                if (!next?.profile) {
                  setError("Файл не похож на сохранение EnglishWorld.");
                  return;
                }
                setError("");
                replaceStore(next);
              });
            }}
          />
        </label>
      </div>
      {error ? <p className="note">{error}</p> : null}

      <h2 className="sub">С начала</h2>
      {armed ? (
        <div className="actions">
          <button type="button" className="btn" onClick={() => resetStore()}>
            Точно стереть прогресс
          </button>
          <button type="button" className="btn ghost" onClick={() => setArmed(false)}>
            Оставить
          </button>
        </div>
      ) : (
        <button type="button" className="btn ghost" onClick={() => setArmed(true)}>
          Начать заново
        </button>
      )}
    </section>
  );
}
