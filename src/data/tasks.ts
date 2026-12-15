import type { Task } from "../types";

export const TASKS: Task[] = [
  {
    id: "order",
    stage: 0,
    situation: "Вы в кафе. Вежливо закажите кофе и спросите цену.",
    need: ["I'd like", "coffee", "how much"],
    model: "I'd like a coffee, please. How much is it?",
    note: "I'd like вежливее, чем I want. How much is it? — готовая формула цены.",
  },
  {
    id: "repeat-bill",
    stage: 0,
    situation: "Вы не разобрали цену. Попросите повторить и попросите счёт.",
    need: ["repeat", "bill"],
    model: "Could you repeat that, please? The bill, please.",
    note: "Repeat that и the bill, please — два готовых куска, не перевод по словам.",
  },
  {
    id: "station",
    stage: 1,
    situation: "Вы опаздываете и ищете вокзал. Спросите, далеко ли это, и попросите говорить медленнее.",
    need: ["late", "looking for", "far", "slowly"],
    model: "I'm running late. I'm looking for the station. Is it far? Could you speak more slowly, please?",
    note: "Looking for — искать. Slowly здесь часть просьбы speak more slowly.",
  },
  {
    id: "table",
    stage: 1,
    situation: "У вас бронь. Попросите место у окна, кофе без сахара и скажите про аллергию на орехи.",
    need: ["reservation", "window", "sugar", "allergic"],
    model: "I have a reservation. By the window, please. A coffee with no sugar. I'm allergic to nuts.",
    note: "Allergic to, не allergic on. With no sugar — обычный кусок заказа.",
  },
  {
    id: "file",
    stage: 2,
    situation: "Вы опоздали на встречу, файл уже отправили. Извинитесь и спросите срок.",
    need: ["sorry", "sent", "deadline"],
    model: "Sorry I'm late. I sent the file. What's the deadline?",
    note: "I sent — уже сделано. Deadline — срок, к которому ждут результат.",
  },
  {
    id: "move",
    stage: 2,
    situation: "Попросите перенести разговор на пятницу. Если время будет, обещайте вернуться с ответом. В части с if не ставьте will.",
    need: ["move", "Friday", "if", "get back"],
    model: "Could we move it to Friday? If I have time, I'll get back to you.",
    note: "В ветке if will нет: If I have time, I'll get back. Will стоит только во второй части.",
  },
];
