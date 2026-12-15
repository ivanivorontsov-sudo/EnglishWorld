import { useState } from "react";
import type { Passage } from "../types";
import { Speak } from "./Speak";

export function PassageView({
  passage,
  long,
  onDone,
}: {
  passage: Passage;
  long: boolean;
  onDone?: () => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const paras = long ? passage.paras : passage.paras.slice(0, 1);
  const spoken = paras.join(" ");

  return (
    <article className="passage" lang="en">
      <p className="kicker">{passage.kicker}</p>
      <h2 className="title">{passage.title}</h2>
      <div className="gloss" aria-label="Слова на полях">
        {passage.gloss.map((item) => (
          <span key={item.en} className="chip">
            <span lang="en">{item.en}</span>
            <span lang="ru">{item.ru}</span>
          </span>
        ))}
      </div>
      {paras.map((paragraph) => (
        <p key={paragraph.slice(0, 24)} className="prose-en" lang="en">
          {paragraph}
        </p>
      ))}
      <Speak text={spoken} label="Прослушать текст" />
      <details className="fold">
        <summary>Перевод</summary>
        {passage.translation.slice(0, paras.length).map((paragraph) => (
          <p key={paragraph.slice(0, 24)} lang="ru">
            {paragraph}
          </p>
        ))}
      </details>
      <h3 className="ask" lang="ru">
        {passage.question}
      </h3>
      <div className="options">
        {passage.options.map((option, index) => {
          const state =
            picked === null ? "" : index === passage.answer ? " right" : picked === index ? " wrong" : "";
          return (
            <button
              key={option}
              type="button"
              className={`option${state}`}
              data-testid={`passage-option-${index}`}
              aria-pressed={picked === index}
              onClick={() => setPicked(index)}
            >
              {option}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <p className="note" lang="ru">
          {picked === passage.answer ? "Верно. " : "Не то. "}
          {passage.why}
        </p>
      ) : null}
      {onDone ? (
        <button type="button" className="btn" data-testid="passage-next" disabled={picked === null} onClick={onDone}>
          Дальше
        </button>
      ) : null}
    </article>
  );
}
