import { useState } from "react";
import { speak } from "../lib/speech";

export function Speak({ text, label = "Слушать" }: { text: string; label?: string }) {
  const [note, setNote] = useState("");
  return (
    <span className="speak">
      <button
        type="button"
        className="btn ghost small"
        aria-label={`${label}: ${text}`}
        onClick={() => {
          const ok = speak(text);
          setNote(ok ? "" : "Озвучки в этом браузере нет. Прочитайте фразу вслух сами.");
        }}
      >
        {label}
      </button>
      {note ? <span className="quiet">{note}</span> : null}
    </span>
  );
}
