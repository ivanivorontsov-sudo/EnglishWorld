export const DAY_MS = 24 * 60 * 60 * 1000;

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(from: Date, days: number): Date {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
}

export function ruPlural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(n)) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last > 1 && last < 5) return few;
  return many;
}

export function formatHours(n: number): string {
  const digits = n < 10 && Math.round(n) !== n ? 1 : 0;
  const value = digits ? Math.round(n * 10) / 10 : Math.round(n);
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: digits }).format(value);
}

export function formatInt(n: number): string {
  return new Intl.NumberFormat("ru-RU").format(Math.round(n));
}

export function formatWhen(date: Date, today = new Date()): string {
  const sameYear = date.getFullYear() === today.getFullYear();
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  })
    .format(date)
    .replace(/\s*г\.\s*$/u, "");
}

export function greeting(date: Date, name: string): string {
  const hour = date.getHours();
  const hello =
    hour < 5 ? "Доброй ночи" : hour < 12 ? "Доброе утро" : hour < 18 ? "Добрый день" : "Добрый вечер";
  const clean = name.trim();
  return clean ? `${hello}, ${clean}` : hello;
}

export function dueLabel(due: number, now: number): string {
  const diff = due - now;
  if (diff <= 60_000) return "сейчас";
  const minutes = Math.round(diff / 60_000);
  if (minutes < 60) return `через ${minutes} ${ruPlural(minutes, "минуту", "минуты", "минут")}`;
  const days = Math.round(diff / DAY_MS);
  if (days <= 1) return "завтра";
  return `через ${days} ${ruPlural(days, "день", "дня", "дней")}`;
}

export function streak(days: string[], today: Date): number {
  const set = new Set(days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
