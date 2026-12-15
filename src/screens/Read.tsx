import { useState } from "react";
import { PASSAGES } from "../data/passages";
import { PassageView } from "../components/PassageView";

export function Read() {
  const [id, setId] = useState(PASSAGES[0]?.id ?? "");
  const [long, setLong] = useState(false);
  const passage = PASSAGES.find((item) => item.id === id) ?? PASSAGES[0];
  if (!passage) return null;

  return (
    <section>
      <p className="kicker">Вход</p>
      <h1 className="title">Тексты, которые можно осилить</h1>
      <p className="lead">
        На старте покрытие в 98% ещё невозможно: частых слов мало. Поэтому на полях есть глоссы и спрятан перевод.
        Когда колода встанет, приносите сюда же лёгкое чтение снаружи — graded readers и медленную речь.
      </p>
      <div className="pills">
        {PASSAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === passage.id ? "pill on" : "pill"}
            onClick={() => {
              setId(item.id);
              setLong(false);
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      {passage.paras.length > 1 ? (
        <button type="button" className="btn ghost small" onClick={() => setLong((value) => !value)}>
          {long ? "Короткая версия" : "Ещё абзац"}
        </button>
      ) : null}
      <PassageView passage={passage} long={long || passage.paras.length === 1} />
    </section>
  );
}
