import colors from "@/theme/colors.json";

type Shades = Record<string, string>;
const table = colors as unknown as Record<string, string | Shades>;

function withAlpha(hex: string, alpha: number): string {
  if (hex === "transparent") return hex;
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${+alpha.toFixed(3)})`;
}

function parseAlpha(a: string): number {
  if (a.startsWith("[")) return parseFloat(a.slice(1, -1));
  return parseFloat(a) / 100;
}

/**
 * Resolve a Tailwind colour body ("slate-500", "white/30", "brand-700", "[#fff]", "black/[0.06]")
 * to a concrete colour string, or undefined when unknown.
 */
export function resolveColor(body: string): string | undefined {
  let name = body;
  let alpha: number | undefined;
  const slash = body.indexOf("/");
  if (slash > -1) {
    name = body.slice(0, slash);
    alpha = parseAlpha(body.slice(slash + 1));
  }
  let hex: string | undefined;
  if (name.startsWith("[") && name.endsWith("]")) hex = name.slice(1, -1);
  else if (name === "current" || name === "inherit") return undefined;
  else {
    const direct = table[name];
    if (typeof direct === "string") hex = direct;
    else {
      const dash = name.lastIndexOf("-");
      if (dash > -1) {
        const family = table[name.slice(0, dash)];
        if (family && typeof family === "object") hex = family[name.slice(dash + 1)];
      }
    }
  }
  if (!hex) return undefined;
  return alpha === undefined ? hex : withAlpha(hex, alpha);
}

/** Resolve a CSS colour expression found inside an arbitrary gradient value. */
export function resolveCssColor(expr: string): string {
  const e = expr.trim();
  const v = /^var\(--color-([a-z0-9-]+)\)$/.exec(e);
  if (v) return resolveColor(v[1]) ?? "transparent";
  const rgb = /^rgba?\(([^)]+)\)$/.exec(e);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    const [r, g, b, a = 1] = parts;
    return `rgba(${r},${g},${b},${a})`;
  }
  return e;
}
