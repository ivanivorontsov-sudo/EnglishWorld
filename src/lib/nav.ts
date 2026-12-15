export function go(path: string): void {
  const next = path.startsWith("/") ? path : `/${path}`;
  if (window.location.hash === `#${next}`) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = next;
}
