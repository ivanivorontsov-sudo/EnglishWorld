import { ForecastFigure } from "../components/Forecast";
import { addDays, dayKey, formatInt, greeting, ruPlural, streak } from "../lib/format";
import { go } from "../lib/nav";
import { queueStats, shapeFor } from "../lib/schedule";
import { useStore } from "../lib/storage";

export function Today() {
  const store = useStore();
  const profile = store.profile;
  if (!profile) return null;
  const now = new Date();
  const stats = queueStats(store, now.getTime());
  const shape = shapeFor(profile.minutes);
  const today = dayKey(now);
  const doneToday = store.log.filter((entry) => entry.day === today).reduce((sum, entry) => sum + entry.minutes, 0);
  const run = streak(store.completedDays, now);

  const days = Array.from({ length: 14 }, (_, index) => {
    const date = addDays(now, index - 13);
    const key = dayKey(date);
    const minutes = store.log.filter((entry) => entry.day === key).reduce((sum, entry) => sum + entry.minutes, 0);
    return { key, minutes };
  });
  const max = Math.max(profile.minutes, ...days.map((day) => day.minutes), 1);

  return (
    <section className="today">
      <header className="today-top">
        <div>
          <h1 className="title">{greeting(now, profile.name)}</h1>
          <p className="quiet">
            Серия {run} {ruPlural(run, "день", "дня", "дней")}. Пропуск не стирает память: интервалы как раз про паузы.
          </p>
        </div>
        <div className="ring-wrap">
          <Ring value={doneToday} max={profile.minutes} label={`Сегодня ${doneToday} из ${profile.minutes} минут`} />
          <p className="quiet">минуты сессий сегодня</p>
        </div>
      </header>

      <ForecastFigure
        level={profile.level}
        goal={profile.goal}
        minutes={profile.minutes}
        logged={store.minutesLogged}
        from={now}
      />
      <p className="quiet">
        Прогноз считает, что выбранные {profile.minutes} минут случаются каждый день. В приложении уже{" "}
        {formatInt(store.minutesLogged)} мин.
      </p>

      <div className="stats">
        <article>
          <p className="stat-v">{stats.due}</p>
          <p className="stat-k">к повтору</p>
        </article>
        <article>
          <p className="stat-v">{stats.unseen}</p>
          <p className="stat-k">ещё не видели</p>
        </article>
        <article>
          <p className="stat-v">{stats.tracked}</p>
          <p className="stat-k">в графике</p>
        </article>
      </div>

      {stats.due > shape.slots ? (
        <p className="note">
          В очереди больше, чем влезет в один заход. Сегодня войдут самые старые, остальные подождут своего часа.
        </p>
      ) : null}

      <div className="actions">
        <button type="button" className="btn" data-testid="begin-session" onClick={() => go("/session")}>
          Начать {profile.minutes} минут
        </button>
        <button type="button" className="btn ghost" onClick={() => go("/read")}>
          Читать
        </button>
      </div>

      <h2 className="sub">След двух недель</h2>
      {days.some((day) => day.minutes > 0) ? (
        <div className="spark" aria-hidden="true">
          {days.map((day) => (
            <span key={day.key} style={{ height: `${Math.max(8, (day.minutes / max) * 100)}%` }} />
          ))}
        </div>
      ) : null}
      <p className="quiet">
        {days.every((day) => day.minutes === 0)
          ? "Здесь появится след дней, когда закроете первую сессию."
          : "Высота — минуты, засчитанные в сессиях."}
      </p>
    </section>
  );
}

function Ring({ value, max, label }: { value: number; max: number; label: string }) {
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg className="ring" viewBox="0 0 120 120" role="img" aria-label={label}>
      <circle className="ring-track" cx="60" cy="60" r={radius} />
      {ratio > 0 ? (
        <circle
          className="ring-value"
          cx="60"
          cy="60"
          r={radius}
          strokeDasharray={`${circumference * ratio} ${circumference}`}
          transform="rotate(-90 60 60)"
        />
      ) : null}
      <text className="ring-num" x="60" y="58" textAnchor="middle">
        {Math.round(value)}
      </text>
      <text className="ring-cap" x="60" y="76" textAnchor="middle">
        из {max}
      </text>
    </svg>
  );
}
