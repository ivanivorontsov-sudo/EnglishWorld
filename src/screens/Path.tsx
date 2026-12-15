import { CEFR, MINUTES, priorHours } from "../data/bands";
import { ForecastFigure } from "../components/Forecast";
import { formatHours, ruPlural } from "../lib/format";
import { go } from "../lib/nav";
import { strandMinutes } from "../lib/schedule";
import { updateProfile, useStore } from "../lib/storage";

export function Path() {
  const store = useStore();
  const profile = store.profile;
  if (!profile) return null;
  const done = priorHours(profile.level) + store.minutesLogged / 60;
  const strands = strandMinutes(profile.minutes);
  const marker = Math.min(100, (done / 1100) * 100);

  return (
    <section className="path">
      <p className="kicker">Часы Cambridge</p>
      <h1 className="title">Путь, а не обещание</h1>
      <p className="lead">
        Дата ниже каждый день пересчитывается заново: сколько часов осталось и сколько минут вы выбрали. Если день
        пропускается, дата отодвигается сама.
      </p>
      <ForecastFigure
        level={profile.level}
        goal={profile.goal}
        minutes={profile.minutes}
        logged={store.minutesLogged}
      />

      <h2 className="sub">Длина дня</h2>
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
            <span>{minutes === 25 ? "Ритм, который проще не бросить." : "Календарь пересчитается сразу."}</span>
          </button>
        ))}
      </div>

      <h2 className="sub">Вилка от нуля</h2>
      <p className="quiet">
        Середина диапазона — для прогноза. Сам диапазон Cambridge называет ориентиром: кому-то нужно меньше, кому-то
        больше. Короткое правило «около 200 часов на уровень» хуже описывает A1 и лучше — середину шкалы.
      </p>
      <div className="track" aria-hidden="true">
        <span className="marker" style={{ left: `${marker}%` }} />
      </div>
      <p className="quiet">
        Вы на {formatHours(done)} часах по самооценке и сессиям. Метка стоит на шкале до C2.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Уровень</th>
              <th>Часы от нуля</th>
              <th>Что это даёт</th>
            </tr>
          </thead>
          <tbody>
            {CEFR.map((band) => (
              <tr key={band.id} className={band.id === profile.goal ? "here" : ""}>
                <td>
                  {band.id}
                  <span className="cell-sub">{band.ru}</span>
                </td>
                <td>
                  {band.lo}–{band.hi}
                </td>
                <td>{band.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="sub">Один ваш день</h2>
      <p className="lead">
        {profile.minutes} {ruPlural(profile.minutes, "минута", "минуты", "минут")} делятся на четыре нити. Это компас
        сессии, не секундомер.
      </p>
      <div className="stats tight">
        <article>
          <p className="stat-v">{strands.form}</p>
          <p className="stat-k">разбор</p>
          <p className="stat-s">вспоминание частых фраз</p>
        </article>
        <article>
          <p className="stat-v">{strands.input}</p>
          <p className="stat-k">вход</p>
          <p className="stat-s">текст, где вы почти всё знаете</p>
        </article>
        <article>
          <p className="stat-v">{strands.output}</p>
          <p className="stat-k">выход</p>
          <p className="stat-s">своя фраза, не перевод в столбик</p>
        </article>
        <article>
          <p className="stat-v">{strands.fluency}</p>
          <p className="stat-k">темп</p>
          <p className="stat-s">знакомое, сказанное быстрее</p>
        </article>
      </div>

      <h2 className="sub">Два разных метра</h2>
      <p className="lead">
        Не складывайте эти числа. Одно описывает изучение английского, другое — сколько американских дипломатов учат
        русский.
      </p>
      <div className="meters">
        <div>
          <div className="meter-label">
            <span>Английский до B2, середина Cambridge</span>
            <strong>550 ч</strong>
          </div>
          <div className="meter">
            <span style={{ width: `${(550 / 1012) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="meter-label">
            <span>Русский для носителя английского, класс FSI</span>
            <strong>1 012 ч</strong>
          </div>
          <div className="meter alt">
            <span style={{ width: "100%" }} />
          </div>
        </div>
      </div>
      <p className="quiet">
        FSI: категория III, около 44 недель и 1 012 классных часов до ILR 3 по говорению и аудированию. Типичная неделя
        ещё 17 часов самостоятельной работы, они в эти 1 012 не входят. Испанский у них занимает 30 недель. Пара
        русский–английский для них не «лёгкая». Обратный путь — ваш — считает таблица Cambridge, не эта колонка.
      </p>
      <div className="actions">
        <button type="button" className="btn ghost" onClick={() => go("/method")}>
          Откуда цифры
        </button>
        <button type="button" className="btn ghost" onClick={() => go("/read")}>
          Тексты для входа
        </button>
      </div>
    </section>
  );
}
