import type { ReactNode } from "react";
import { go } from "../lib/nav";

const LINKS = [
  ["/today", "Сегодня"],
  ["/path", "Путь"],
  ["/words", "Слова"],
  ["/method", "Метод"],
  ["/profile", "Профиль"],
] as const;

export function Shell({
  route,
  dark = false,
  children,
}: {
  route: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="shell">
      <a className="skip" href="#content">
        К содержанию
      </a>
      <aside className="nav">
        <button type="button" className="brand" onClick={() => go("/today")}>
          <span className="mark" aria-hidden="true">
            Ew
          </span>
          <span className="brand-copy">
            <span className="logo-en">EnglishWorld</span>
            <span className="logo-ru">короткий путь</span>
          </span>
        </button>
        <nav className="nav-list" aria-label="Разделы">
          {LINKS.map(([path, label]) => (
            <button
              key={path}
              type="button"
              className={route === path ? "nav-link on" : "nav-link"}
              aria-current={route === path ? "page" : undefined}
              onClick={() => go(path)}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="main">
        <div id="content" className={dark ? "stage" : "sheet"}>
          {children}
        </div>
        <footer className="foot">
          <a href="https://github.com/ivanivorontsov-sudo/EnglishWorld" target="_blank" rel="noreferrer">
            Исходный код по AGPL-3.0
          </a>
          <span>EnglishWorld, 2026</span>
        </footer>
      </div>
    </div>
  );
}
