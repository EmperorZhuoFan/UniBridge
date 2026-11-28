import { useLocalSearchParams } from "expo-router";

type Params = { view?: string; nav?: string; preset?: string };

/**
 * Reads the deep-link params of a role route: `preset` seeds a screen state,
 * `view` (student) or `nav` (JSON, other roles) selects the screen to open.
 */
export function useRoleParams<TNav>(fallbackNav: TNav) {
  const p = useLocalSearchParams<Params>();
  let nav = fallbackNav;
  if (p.nav) {
    try {
      nav = JSON.parse(p.nav) as TNav;
    } catch {
      nav = fallbackNav;
    }
  }
  return { nav, view: p.view, preset: p.preset ?? "boot", key: `${p.view ?? ""}|${p.nav ?? ""}|${p.preset ?? ""}` };
}
