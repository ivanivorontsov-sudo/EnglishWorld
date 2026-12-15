import { describe, expect, it } from "vitest";
import { CARDS } from "../data/cards";
import { priorHours } from "../data/bands";
import { isMatch, containsPhrase } from "./text";
import { planSession, projectPlan, rateCard, seedCards, shapeFor } from "./schedule";
import type { Store } from "../types";

const NOW = Date.UTC(2026, 11, 15, 9, 0, 0);
const TODAY = "2026-12-15";

function store(partial: Partial<Store> = {}): Store {
  return {
    version: 1,
    profile: { name: "", level: "zero", goal: "B1", minutes: 25 },
    cards: {},
    completedDays: [],
    minutesLogged: 0,
    sessionsCompleted: 0,
    log: [],
    ...partial,
  };
}

describe("answers", () => {
  it("accepts every printed answer and listed alternative", () => {
    expect(new Set(CARDS.map((card) => card.id)).size).toBe(CARDS.length);
    for (const card of CARDS) {
      expect(isMatch(card.answer, card.answer, card.accept)).toBe(true);
      for (const alternative of card.accept ?? []) {
        expect(isMatch(alternative, card.answer, card.accept)).toBe(true);
      }
    }
  });

  it("keeps articles and contractions honest", () => {
    expect(isMatch("I am a student.", "I'm a student.")).toBe(true);
    expect(isMatch("I am student.", "I'm a student.")).toBe(false);
    expect(isMatch("I live in the Moscow.", "I live in Moscow.")).toBe(false);
    expect(isMatch("I would like a coffee, please.", "I'd like a coffee.")).toBe(true);
    expect(isMatch("I’d like a coffee", "I'd like a coffee.")).toBe(true);
    expect(isMatch("tree", "three")).toBe(false);
    expect(isMatch("three", "three")).toBe(true);
    expect(containsPhrase("I'd like a coffee, please. How much is it?", "I'd like")).toBe(true);
    expect(containsPhrase("I like coffee", "I'd like")).toBe(false);
  });
});

describe("schedule", () => {
  it("gives a beginner eight new cards at 25 minutes", () => {
    const plan = planSession(store(), NOW, TODAY);
    expect(shapeFor(25).slots).toBe(8);
    expect(plan.recall.map((card) => card.id)).toEqual(CARDS.slice(0, 8).map((card) => card.id));
    expect(plan.stage).toBe(0);
    expect(plan.maintenance).toBe(false);
    expect(plan.tasks).toHaveLength(1);
    expect(plan.fluency).toHaveLength(0);
  });

  it("keeps a few new cards even when reviews are waiting", () => {
    const cards = seedCards("zero", NOW);
    for (let index = 0; index < 30; index += 1) {
      const card = CARDS[index];
      if (!card) continue;
      cards[card.id] = {
        ease: 2.5,
        interval: 1,
        due: NOW - 1000,
        reps: 2,
        lapses: 0,
        status: "review",
        introduced: "seed",
      };
    }
    const plan = planSession(store({ cards }), NOW, TODAY);
    const fresh = plan.recall.filter((card) => !cards[card.id]);
    expect(plan.recall).toHaveLength(8);
    expect(fresh).toHaveLength(3);
    expect(plan.dueLeft).toBe(30 - 5);
  });

  it("rates a new card onto tomorrow, then further out", () => {
    const first = rateCard(undefined, "good", NOW, TODAY);
    expect(first.interval).toBe(1);
    expect(first.due).toBe(NOW + 24 * 60 * 60 * 1000);
    expect(first.introduced).toBe(TODAY);
    const second = rateCard(first, "good", NOW, TODAY);
    expect(second.interval).toBe(3);
    const missed = rateCard(undefined, "again", NOW, TODAY);
    expect(missed.interval).toBe(0);
    expect(missed.lapses).toBe(1);
    expect(missed.due - NOW).toBe(10 * 60 * 1000);
    const easy = rateCard(undefined, "easy", NOW, TODAY);
    expect(easy.interval).toBe(3);
    let ease = 2.5;
    let state = rateCard(undefined, "again", NOW, TODAY);
    for (let index = 0; index < 20; index += 1) state = rateCard(state, "again", NOW, TODAY);
    expect(state.ease).toBeGreaterThanOrEqual(1.3);
    expect(ease).toBe(2.5);
  });
});

describe("forecast", () => {
  const from = new Date(2026, 11, 15);

  it("counts Cambridge midpoint hours from zero", () => {
    const forecast = projectPlan({ level: "zero", goal: "A2", minutes: 25, from });
    expect(forecast.targetHours).toBe(190);
    expect(forecast.days).toBe(456);
    expect(forecast.lifted).toBe(false);
    expect(forecast.date.getFullYear()).toBe(2028);
  });

  it("subtracts logged study and self-assessed hours", () => {
    const logged = projectPlan({
      level: "zero",
      goal: "A2",
      minutes: 25,
      loggedMinutes: 60,
      from,
    });
    expect(logged.remainingHours).toBe(189);
    expect(logged.days).toBe(454);
    const underway = projectPlan({ level: "A1", goal: "B1", minutes: 25, from });
    expect(priorHours("A1")).toBe(95);
    expect(underway.remainingHours).toBe(280);
    expect(underway.days).toBe(672);
  });

  it("aims at the next band when the chosen goal is already covered", () => {
    const forecast = projectPlan({ level: "A2", goal: "A2", minutes: 25, from });
    expect(forecast.lifted).toBe(true);
    expect(forecast.targetId).toBe("B1");
    expect(forecast.remainingHours).toBe(185);
  });
});
