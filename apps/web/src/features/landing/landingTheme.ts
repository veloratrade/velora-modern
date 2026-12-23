/**
 * Luxe theme probe (branch design/landing-luxe-probe). Opt-in only, so the current design is unchanged by default.
 * `?theme=luxe-a` (warm champagne) or `?theme=luxe-b` (cool platinum), or localStorage `velora.theme`, sets
 * `<html data-theme>`; `?theme=off` clears it. Colours live in styles/landing-luxe*.css as CSS variables.
 * Returns the accent as an RGB triplet for the canvas layers (stars, WebGL tint), or null when the theme is off.
 */
export type LandingTheme = "luxe-a" | "luxe-b";
const ACCENT: Record<LandingTheme, [number, number, number]> = {
  "luxe-a": [218, 197, 162],
  "luxe-b": [188, 195, 206],
};

export function applyLandingTheme(): [number, number, number] | null {
  if (typeof window === "undefined") return null;
  const root = document.documentElement;
  let o: string | null = null;
  try {
    o = new URLSearchParams(window.location.search).get("theme");
    if (o === "off") window.localStorage.removeItem("velora.theme");
    else if (o === "luxe-a" || o === "luxe-b") window.localStorage.setItem("velora.theme", o);
    else o = window.localStorage.getItem("velora.theme");
  } catch { o = null; }
  if (o === "luxe-a" || o === "luxe-b") {
    root.dataset.theme = o;
    return ACCENT[o];
  }
  delete root.dataset.theme;
  return null;
}
