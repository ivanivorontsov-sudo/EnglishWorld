import { useEffect, useState } from "react";
import { Shell } from "./components/Shell";
import { useStore } from "./lib/storage";
import { Method } from "./screens/Method";
import { Onboarding } from "./screens/Onboarding";
import { Path } from "./screens/Path";
import { Profile } from "./screens/Profile";
import { Read } from "./screens/Read";
import { Session } from "./screens/Session";
import { Today } from "./screens/Today";
import { Words } from "./screens/Words";

const TITLES: Record<string, string> = {
  "/today": "Сегодня — EnglishWorld",
  "/path": "Путь — EnglishWorld",
  "/words": "Слова — EnglishWorld",
  "/method": "Метод — EnglishWorld",
  "/profile": "Профиль — EnglishWorld",
  "/session": "Сессия — EnglishWorld",
  "/read": "Тексты — EnglishWorld",
};

function readHash(): string {
  const hash = window.location.hash.replace(/^#/, "");
  return hash.startsWith("/") ? hash : "/today";
}

export function App() {
  const store = useStore();
  const [route, setRoute] = useState(readHash);

  useEffect(() => {
    const onChange = () => setRoute(readHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    document.title = TITLES[route] ?? "EnglishWorld";
    window.scrollTo(0, 0);
  }, [route]);

  if (!store.profile) {
    if (route === "/method") return <Method standalone />;
    return <Onboarding />;
  }

  let page = <Today />;
  if (route === "/session") page = <Session />;
  else if (route === "/path") page = <Path />;
  else if (route === "/words") page = <Words />;
  else if (route === "/method") page = <Method />;
  else if (route === "/profile") page = <Profile />;
  else if (route === "/read") page = <Read />;

  return (
    <Shell route={route} dark={route === "/session"}>
      {page}
    </Shell>
  );
}
