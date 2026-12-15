import { CEFR } from "../data/bands";
import { formatHours, formatWhen, ruPlural } from "../lib/format";
import { projectPlan } from "../lib/schedule";
import type { GoalId, SelfLevel } from "../types";

export function ForecastFigure({
  level,
  goal,
  minutes,
  logged = 0,
  from = new Date(),
}: {
  level: SelfLevel;
  goal: GoalId;
  minutes: number;
  logged?: number;
  from?: Date;
}) {
  const forecast = projectPlan({ level, goal, minutes, loggedMinutes: logged, from });
  const band = CEFR.find((item) => item.id === forecast.targetId);
  const title = band ? `${band.id} · ${band.ru}` : forecast.targetId;
  return (
    <div data-testid="forecast-date">
      <p className="kicker">{forecast.lifted ? `Дальше, до ${title}` : `До ${title}`}</p>
      {forecast.days === 0 ? (
        <p className="display">Вы уже здесь</p>
      ) : (
        <p className="display">{formatWhen(forecast.date, from)}</p>
      )}
      <p className="quiet">
        {forecast.days === 0
          ? "По середине вилки Cambridge эти часы уже набраны."
          : `через ${forecast.days} ${ruPlural(forecast.days, "день", "дня", "дней")} · осталось ${formatHours(forecast.remainingHours)} ч`}
      </p>
    </div>
  );
}
