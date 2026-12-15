import type { Passage } from "../types";

export const PASSAGES: Passage[] = [
  {
    id: "cafe",
    stage: 0,
    kicker: "A1 · кафе",
    title: "Кофе",
    paras: [
      "Lena is in a café. She meets a friend. “Hello. My name is Lena. Nice to meet you,” she says. She wants a coffee. “I'd like a coffee, please. How much is it?” The coffee is not expensive. Lena says, “Thank you. The bill, please.”",
    ],
    gloss: [
      { en: "café", ru: "кафе" },
      { en: "friend", ru: "друг" },
      { en: "wants", ru: "хочет" },
      { en: "expensive", ru: "дорогой" },
    ],
    question: "Что Лена хочет заказать?",
    options: ["Кофе", "Воду", "Такси"],
    answer: 0,
    why: "Она говорит I'd like a coffee. The bill, please — это просьба принести счёт, не заказ.",
    translation: [
      "Лена в кафе. Она встречает друга. «Здравствуйте. Меня зовут Лена. Приятно познакомиться», — говорит она. Ей хочется кофе. «Мне, пожалуйста, кофе. Сколько это стоит?» Кофе недорогой. Лена говорит: «Спасибо. Счёт, пожалуйста».",
    ],
  },
  {
    id: "water",
    stage: 0,
    kicker: "A1 · просьба",
    title: "Вода",
    paras: [
      "Tom needs water. He says, “Excuse me. Can I have some water, please? How much is it?” A woman helps him. Tom says, “Thank you. I don't understand. Could you repeat that, please?” He is not late. He has time.",
    ],
    gloss: [
      { en: "needs", ru: "нужно" },
      { en: "helps", ru: "помогает" },
      { en: "time", ru: "время" },
      { en: "some", ru: "немного" },
    ],
    question: "О чём Том просит в конце?",
    options: ["Повторить", "Вызвать такси", "Повернуть налево"],
    answer: 0,
    why: "Could you repeat that, please? значит: он не понял и хочет услышать ещё раз.",
    translation: [
      "Тому нужна вода. Он говорит: «Извините. Можно воды? Сколько это стоит?» Женщина ему помогает. Том говорит: «Спасибо. Я не понимаю. Повторите, пожалуйста». Он не опаздывает. У него есть время.",
    ],
  },
  {
    id: "station",
    stage: 1,
    kicker: "A2 · дорога",
    title: "Вокзал",
    paras: [
      "Mark is running late. He is looking for the station. “Excuse me, is it far?” he asks. A woman says, “No. Turn left, then turn right.” Mark says, “I don't speak English well. Could you speak more slowly, please?” He has a reservation at a café by the station.",
      "At the café he says, “I have a reservation. A coffee with no sugar, please. I'm allergic to nuts.” The meal is too expensive, so he asks, “Is there anything cheaper?”",
    ],
    gloss: [
      { en: "then", ru: "затем" },
      { en: "meal", ru: "еда, блюдо" },
      { en: "so", ru: "поэтому" },
      { en: "by", ru: "у, рядом" },
    ],
    question: "Что Марк ищет?",
    options: ["Вокзал", "Новую квартиру", "Туалет"],
    answer: 0,
    why: "Фраза looking for the station. By the station только говорит, где кафе.",
    translation: [
      "Марк опаздывает. Он ищет вокзал. «Извините, это далеко?» — спрашивает он. Женщина говорит: «Нет. Налево, потом направо». Марк говорит: «Я плохо говорю по-английски. Говорите, пожалуйста, медленнее». У него бронь в кафе у вокзала.",
      "В кафе он говорит: «У меня бронь. Кофе без сахара, пожалуйста. У меня аллергия на орехи». Еда слишком дорогая, и он спрашивает: «Есть что-нибудь дешевле?»",
    ],
  },
  {
    id: "morning",
    stage: 1,
    kicker: "A2 · день",
    title: "Утро в Москве",
    paras: [
      "Anna lives in Moscow. She goes to work every day. In the morning she gets up at seven. Right now she is at home. She says, “I'm waiting for the bus. I'm good at cooking, but I have no time in the morning.” On Monday she meets a friend at five.",
    ],
    gloss: [
      { en: "gets up", ru: "встаёт" },
      { en: "right now", ru: "прямо сейчас" },
      { en: "but", ru: "но" },
      { en: "meets", ru: "встречает" },
    ],
    question: "Где живёт Анна?",
    options: ["В Москве", "В Казани", "На вокзале"],
    answer: 0,
    why: "Первая фраза: Anna lives in Moscow. Город без артикля the.",
    translation: [
      "Анна живёт в Москве. Она ходит на работу каждый день. Утром она встаёт в семь. Сейчас она дома. Она говорит: «Я жду автобус. Я хорошо готовлю, но утром у меня нет времени». В понедельник она встречает друга в пять.",
    ],
  },
  {
    id: "office",
    stage: 2,
    kicker: "B1 · работа",
    title: "Встреча",
    paras: [
      "Anna has been in the office for three days. She is in a meeting. “Sorry I'm late,” she says. “I'll keep it short. I sent the file this morning. What's the deadline?” Her colleague says, “It depends. If we have time, we'll move it to Friday.” Anna says, “That makes sense. I'll get back to you.”",
      "She is not sure about one date, but she will find out. “Let me check,” she says. “I'm afraid I can't stay long.”",
    ],
    gloss: [
      { en: "office", ru: "офис" },
      { en: "colleague", ru: "коллега" },
      { en: "we'll", ru: "we will, мы" },
      { en: "date", ru: "дата" },
      { en: "stay", ru: "остаться" },
    ],
    question: "Что Анна уже сделала с файлом?",
    options: ["Отправила", "Потеряла", "Отправит на следующей неделе"],
    answer: 0,
    why: "I sent the file — past simple: отправка уже закончилась. This morning называет, когда.",
    translation: [
      "Анна в офисе уже три дня. Она на встрече. «Извините, я опоздала, — говорит она. — Я коротко. Файл я отправила утром. Какой срок?» Коллега говорит: «Зависит. Если будет время, перенесём на пятницу». Анна говорит: «Логично. Я вернусь с ответом».",
      "Она не уверена насчёт одной даты, но выяснит. «Дайте проверю, — говорит она. — Боюсь, я не могу остаться надолго».",
    ],
  },
  {
    id: "friday",
    stage: 2,
    kicker: "B1 · отказ",
    title: "Пятница",
    paras: [
      "Ben wants to move a meeting. He says, “Could we move it to Friday? I'd rather not stay late today.” His colleague says, “It's up to you. Do you mind if we start at five?” Ben says, “I'm afraid I can't. I have to leave at five. I'll think about Monday and get back to you. Never mind if Friday is difficult.”",
    ],
    gloss: [
      { en: "wants", ru: "хочет" },
      { en: "late", ru: "поздно" },
      { en: "difficult", ru: "сложно" },
      { en: "start", ru: "начинать" },
    ],
    question: "Почему Бен не может начать в пять?",
    options: ["Ему нужно уйти в пять", "Он в отпуске", "Он не знает коллегу"],
    answer: 0,
    why: "Причина в I have to leave at five. I'm afraid I can't только вежливо говорит «нет».",
    translation: [
      "Бен хочет перенести встречу. Он говорит: «Можем перенести на пятницу? Я бы предпочёл сегодня не задерживаться». Коллега говорит: «Как скажете. Вы не против, если начнём в пять?» Бен говорит: «Боюсь, нет. В пять мне нужно уйти. Я подумаю про понедельник и вернусь к вам. Неважно, если с пятницей сложно».",
    ],
  },
];
