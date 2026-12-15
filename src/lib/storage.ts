import { useEffect, useState } from "react";
import type { Profile, Rating, SrsState, Store } from "../types";
import { dayKey } from "./format";
import { rateCard, seedCards } from "./schedule";

const KEY = "englishworld.v1";
const EVENT = "englishworld";

function empty(): Store {
  return {
    version: 1,
    profile: null,
    cards: {},
    completedDays: [],
    minutesLogged: 0,
    sessionsCompleted: 0,
    log: [],
  };
}

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Profile;
  return (
    typeof profile.name === "string" &&
    (profile.level === "zero" || profile.level === "A1" || profile.level === "A2" || profile.level === "B1") &&
    (profile.goal === "A2" || profile.goal === "B1" || profile.goal === "B2" || profile.goal === "C1") &&
    typeof profile.minutes === "number" &&
    profile.minutes >= 10 &&
    profile.minutes <= 180
  );
}

function isState(value: unknown): value is SrsState {
  if (!value || typeof value !== "object") return false;
  const state = value as SrsState;
  return (
    typeof state.ease === "number" &&
    typeof state.interval === "number" &&
    typeof state.due === "number" &&
    typeof state.reps === "number" &&
    typeof state.lapses === "number" &&
    (state.status === "learning" || state.status === "review") &&
    typeof state.introduced === "string"
  );
}

export function parseStore(raw: string): Store | null {
  try {
    const parsed = JSON.parse(raw) as Partial<Store>;
    if (parsed.version !== 1) return null;
    if (parsed.profile != null && !isProfile(parsed.profile)) return null;
    const cards: Record<string, SrsState> = {};
    if (parsed.cards && typeof parsed.cards === "object") {
      for (const [id, state] of Object.entries(parsed.cards)) {
        if (isState(state)) cards[id] = state;
      }
    }
    const log = Array.isArray(parsed.log)
      ? parsed.log.filter(
          (entry): entry is { day: string; minutes: number } =>
            Boolean(entry) &&
            typeof entry.day === "string" &&
            typeof entry.minutes === "number" &&
            entry.minutes >= 0,
        )
      : [];
    return {
      version: 1,
      profile: isProfile(parsed.profile) ? parsed.profile : null,
      cards,
      completedDays: Array.isArray(parsed.completedDays)
        ? parsed.completedDays.filter((day) => typeof day === "string")
        : [],
      minutesLogged: typeof parsed.minutesLogged === "number" ? parsed.minutesLogged : 0,
      sessionsCompleted: typeof parsed.sessionsCompleted === "number" ? parsed.sessionsCompleted : 0,
      log: log.slice(-120),
    };
  } catch {
    return null;
  }
}

export function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    return parseStore(raw) ?? empty();
  } catch {
    return empty();
  }
}

export function save(store: Store): void {
  localStorage.setItem(KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(EVENT));
}

export function createProfile(profile: Profile): void {
  const store = empty();
  store.profile = { ...profile, name: profile.name.trim().slice(0, 40) };
  store.cards = seedCards(profile.level, Date.now());
  save(store);
}

export function updateProfile(patch: Partial<Profile>): void {
  const store = load();
  if (!store.profile) return;
  const next = { ...store.profile, ...patch };
  if (!isProfile(next)) return;
  store.profile = { ...next, name: next.name.trim().slice(0, 40) };
  save(store);
}

export function rate(id: string, rating: Rating, now = Date.now()): void {
  const store = load();
  store.cards[id] = rateCard(store.cards[id], rating, now, dayKey(new Date(now)));
  save(store);
}

export function bringForward(id: string, now = Date.now()): void {
  const store = load();
  const prev = store.cards[id];
  store.cards[id] = {
    ease: prev?.ease ?? 2.5,
    interval: prev?.interval ?? 0,
    due: now,
    reps: prev?.reps ?? 0,
    lapses: prev?.lapses ?? 0,
    status: prev?.status ?? "learning",
    introduced: prev?.introduced ?? dayKey(new Date(now)),
  };
  save(store);
}

export function recordSession(minutes: number): void {
  const amount = Math.max(0, Math.round(minutes));
  if (!amount) return;
  const store = load();
  const today = dayKey(new Date());
  store.minutesLogged += amount;
  store.sessionsCompleted += 1;
  store.log.push({ day: today, minutes: amount });
  if (!store.completedDays.includes(today)) store.completedDays.push(today);
  save(store);
}

export function replaceStore(store: Store): void {
  if (store.version !== 1) return;
  save(store);
}

export function resetStore(): void {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useStore(): Store {
  const [store, setStore] = useState(load);
  useEffect(() => {
    const sync = () => setStore(load());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return store;
}
