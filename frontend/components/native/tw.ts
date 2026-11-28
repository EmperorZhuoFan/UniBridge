/**
 * Class-name normaliser: bridges the web Tailwind vocabulary used by the UniBridge
 * designs to what NativeWind can render on a device.
 *
 *  - strips web-only utilities (focus rings, cursors, transitions, hover-only states…)
 *  - rewrites web layout semantics (`flex` is a row on the web, `space-y-*` -> gap…)
 *  - lifts things NativeWind cannot express into structured data (grid, divide,
 *    scroll containers, gradients, rings, entrance animations)
 *  - extracts inheritable *text* styles, which RN does not cascade through Views
 *
 * Results are memoised per class string, so the cost is paid once per distinct string.
 */
import { resolveColor } from "./palette";

export type Kind = "view" | "text" | "pressable" | "input" | "image" | "icon";

export type TextCat =
  | "size"
  | "color"
  | "align"
  | "weight"
  | "family"
  | "leading"
  | "tracking"
  | "transform"
  | "decoration"
  | "italic"
  | "tabular"
  | "lines";
export type TextCtx = Partial<Record<TextCat, string>>;

export interface Parsed {
  className: string;
  text: TextCtx;
  disabledText: TextCtx;
  grid?: { cols?: number; fr?: number[] };
  divide?: { axis: "x" | "y"; color: string };
  scroll?: "x" | "y";
  srOnly: boolean;
  anim?: "fade" | "screen" | "sheet" | "pop";
  animMs: number;
  linear?: string;
  radial?: string;
  ring?: { width: number; color: string; inset: boolean };
  placeholder?: string;
  resize?: "cover" | "contain" | "stretch" | "center";
  size?: number;
  rounded: boolean;
  /** Pixel gap between grid cells. */
  gapX: number;
  gapY: number;
}

const EMPTY_CTX: TextCtx = Object.freeze({});

/** Split `hover:bg-red-50` into variants + base, ignoring ':' inside [...] arbitrary values. */
function splitVariants(token: string): { variants: string[]; base: string } {
  const variants: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) {
      variants.push(token.slice(start, i));
      start = i + 1;
    }
  }
  return { variants, base: token.slice(start) };
}

export function spacingPx(raw: string): number | undefined {
  if (raw === "px") return 1;
  if (/^\d+(\.\d+)?$/.test(raw)) return parseFloat(raw) * 4;
  const m = /^\[(\d+(?:\.\d+)?)px\]$/.exec(raw);
  return m ? parseFloat(m[1]) : undefined;
}

const DROP =
  /^(block|inline|inline-block|contents|table|cursor-.*|select-.*|appearance-.*|resize(-.*)?|outline(-.*)?|transition(-.*)?|duration-.*|ease-.*|delay-.*|will-change-.*|backdrop-.*|whitespace-.*|break-.*|snap-.*|scroll-.*|touch-.*|list-.*|align-.*|underline-offset-.*|decoration-.*|sticky|float-.*|origin-.*|peer|group|caret-.*|accent-.*|text-ellipsis|text-clip|text-wrap|text-nowrap|text-balance|w-fit|w-max|w-min|h-fit|isolate|antialiased|subpixel-antialiased|focus-visible|ring-offset-.*|object-\[.*|shadow-none-web)$/;

const SIZE_RE = /^text-(xs|sm|base|lg|xl|[2-9]xl)$|^text-\[\d+(\.\d+)?(px|rem|em)?\]$/;
const ALIGN_RE = /^text-(left|center|right|justify|start|end)$/;
const WEIGHT_RE = /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;

function textCat(b: string): TextCat | undefined {
  if (SIZE_RE.test(b)) return "size";
  if (ALIGN_RE.test(b)) return "align";
  if (b.startsWith("text-")) return "color";
  if (WEIGHT_RE.test(b)) return "weight";
  if (/^font-(sans|serif|mono)$/.test(b)) return "family";
  if (b.startsWith("leading-")) return "leading";
  if (b.startsWith("tracking-")) return "tracking";
  if (/^(uppercase|lowercase|capitalize|normal-case)$/.test(b)) return "transform";
  if (/^(underline|line-through|no-underline)$/.test(b)) return "decoration";
  if (/^(italic|not-italic)$/.test(b)) return "italic";
  if (b === "tabular-nums") return "tabular";
  if (b === "truncate" || b.startsWith("line-clamp-")) return "lines";
  return undefined;
}

const WEIGHT_FAMILY: Record<string, string> = {
  thin: "normal",
  extralight: "normal",
  light: "normal",
  normal: "normal",
  medium: "medium",
  semibold: "semibold",
  bold: "bold",
  extrabold: "bold",
  black: "bold",
};

const cache = new Map<string, Parsed>();

export function parseClasses(raw: string | undefined, kind: Kind): Parsed {
  const key = `${kind}|${raw ?? ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const parsed = compute(raw ?? "", kind);
  cache.set(key, parsed);
  return parsed;
}

function compute(raw: string, kind: Kind): Parsed {
  const tokens = raw.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  const text: TextCtx = {};
  const disabledText: TextCtx = {};
  const p: Parsed = {
    className: "",
    text,
    disabledText,
    srOnly: false,
    animMs: 300,
    rounded: false,
    gapX: 0,
    gapY: 0,
  };

  const bases = tokens.filter((t) => !t.includes(":") || t.startsWith("["));
  const hasDir = bases.some((t) => /^flex-(row|col)(-reverse)?$/.test(t));
  const hasFlex = bases.some((t) => t === "flex" || t === "inline-flex");
  let ringW: number | undefined;
  let ringColor: string | undefined;
  let ringInset = false;
  let divideAxis: "x" | "y" | undefined;
  let divideColor = "#e5e7eb";
  let hasShrink = false;
  let placeItemsCenter = false;

  for (const rawToken of tokens) {
    const { variants, base: b0 } = splitVariants(rawToken);
    const base = b0.startsWith("!") ? b0.slice(1) : b0;

    if (variants.length) {
      const v = variants.join(":");
      const interactive = kind === "pressable" || kind === "input";
      if (v === "hover" && kind === "pressable") out.push(`active:${base}`);
      else if (v === "disabled" && interactive) {
        const cat = textCat(base);
        if (cat === "color") disabledText.color = base;
        else if (!cat) out.push(`disabled:${base}`);
      } else if (v === "active" && interactive) {
        if (!textCat(base)) out.push(`active:${base}`);
      } else if (v === "focus" && interactive) {
        if (!/^(ring|outline)/.test(base) && !textCat(base)) out.push(`focus:${base}`);
      } else if (v === "placeholder" && kind === "input") {
        const c = /^text-(.+)$/.exec(base);
        if (c) p.placeholder = resolveColor(c[1]);
      }
      continue;
    }

    // arbitrary properties such as [scrollbar-width:none]
    if (base.startsWith("[")) continue;
    if (DROP.test(base)) continue;

    // ---- web layout semantics
    if (base === "flex" || base === "inline-flex") {
      out.push("flex");
      if (!hasDir) out.push("flex-row");
      continue;
    }
    if (base === "grid" || base === "inline-grid") {
      p.grid = p.grid ?? {};
      continue;
    }
    let m: RegExpExecArray | null;
    if ((m = /^grid-cols-(\d+)$/.exec(base))) {
      const n = parseInt(m[1], 10);
      p.grid = { ...(p.grid ?? {}), cols: n > 1 ? n : undefined };
      continue;
    }
    if ((m = /^grid-cols-\[(.+)\]$/.exec(base))) {
      const fr = m[1].split("_").map((s) => parseFloat(s));
      if (/fr/.test(m[1])) p.grid = { ...(p.grid ?? {}), fr };
      else p.grid = { ...(p.grid ?? {}), cols: fr.length };
      continue;
    }
    if (base === "place-items-center" || base === "place-content-center") {
      placeItemsCenter = true;
      continue;
    }
    if ((m = /^space-([xy])-(.+)$/.exec(base))) {
      out.push(`gap-${m[1]}-${m[2]}`);
      continue;
    }
    if ((m = /^gap-(x-|y-)?(.+)$/.exec(base))) {
      const px = spacingPx(m[2]);
      if (px !== undefined) {
        if (m[1] !== "y-") p.gapX = px;
        if (m[1] !== "x-") p.gapY = px;
      }
      out.push(base);
      continue;
    }
    if (base === "divide-y" || base === "divide-x") {
      divideAxis = base.endsWith("y") ? "y" : "x";
      continue;
    }
    if ((m = /^divide-(.+)$/.exec(base))) {
      const c = resolveColor(m[1]);
      if (c) divideColor = c;
      continue;
    }
    if (base === "sr-only") {
      p.srOnly = true;
      continue;
    }
    if (base === "fixed") {
      out.push("absolute");
      continue;
    }
    if (/^(min-h-screen|min-h-dvh|h-screen|h-dvh)$/.test(base)) {
      out.push("flex-1");
      continue;
    }
    if (base === "w-screen") {
      out.push("w-full");
      continue;
    }
    if (/^overflow-(y|x)?-?(auto|scroll)$/.test(base) || base === "overflow-auto") {
      p.scroll = base.startsWith("overflow-x") ? "x" : "y";
      continue;
    }
    if (/^(shrink|flex-(1|auto|initial|none|\[))/.test(base) || base.startsWith("shrink")) hasShrink = true;

    // ---- animations
    if ((m = /^animate-\[(fade-in|sheet-up)_([\d.]+)s/.exec(base))) {
      p.anim = m[1] === "fade-in" ? "fade" : "sheet";
      p.animMs = parseFloat(m[2]) * 1000;
      continue;
    }
    if (base === "animate-screen-in") {
      p.anim = "screen";
      p.animMs = 320;
      continue;
    }
    if (base === "animate-pop-in") {
      p.anim = "pop";
      p.animMs = 450;
      continue;
    }

    // ---- gradients
    if ((m = /^bg-\[(linear-gradient\(.+\))\]$/.exec(base))) {
      p.linear = m[1];
      continue;
    }
    if ((m = /^bg-\[(radial-gradient\(.+\))\]$/.exec(base))) {
      p.radial = m[1];
      continue;
    }

    // ---- rings (focus rings are dropped above; these are decorative outlines)
    if (base === "ring") {
      ringW = 3;
      continue;
    }
    if ((m = /^ring-(\d+)$/.exec(base))) {
      ringW = parseInt(m[1], 10);
      continue;
    }
    if ((m = /^ring-\[(\d+)px\]$/.exec(base))) {
      ringW = parseInt(m[1], 10);
      continue;
    }
    if (base === "ring-inset") {
      ringInset = true;
      continue;
    }
    if ((m = /^ring-(.+)$/.exec(base))) {
      const c = resolveColor(m[1]);
      if (c) ringColor = c;
      continue;
    }

    // ---- image fit
    if ((m = /^object-(cover|contain|fill|none|scale-down|center)$/.exec(base))) {
      p.resize =
        m[1] === "cover" ? "cover" : m[1] === "fill" ? "stretch" : m[1] === "center" ? "center" : "contain";
      continue;
    }

    if (/^rounded/.test(base)) p.rounded = true;

    // ---- icon sizing
    if (kind === "icon" && (m = /^(?:size|w)-(.+)$/.exec(base))) {
      const px = spacingPx(m[1]);
      if (px !== undefined) {
        p.size = px;
        continue;
      }
    }
    if (kind === "icon" && /^h-/.test(base) && spacingPx(base.slice(2)) !== undefined) continue;

    // ---- text styles
    const cat = textCat(base);
    if (cat) {
      if (cat === "color" && (base === "text-current" || base === "text-inherit")) continue;
      text[cat] = base;
      if (kind === "input") out.push(mapTextToken(cat, base) ?? "");
      continue;
    }

    out.push(base);
  }

  if (placeItemsCenter) out.push("items-center", "justify-center");
  if (divideAxis) p.divide = { axis: divideAxis, color: divideColor };
  if (ringW !== undefined) {
    p.ring = { width: ringW, color: ringColor ?? "rgba(59,130,246,0.5)", inset: ringInset };
  }
  if (!hasShrink && kind !== "icon" && kind !== "image") out.push("shrink");
  if (hasFlex && !hasDir) {
    /* flex-row already added */
  }
  p.className = out.filter(Boolean).join(" ");
  return p;
}

function mapTextToken(cat: TextCat, token: string): string | undefined {
  if (cat === "weight") return `font-inter-${WEIGHT_FAMILY[token.slice(5)]}`;
  if (cat === "tabular" || cat === "lines") return undefined;
  return token;
}

const mergeCache = new WeakMap<TextCtx, Map<string, TextCtx>>();

/** Merge a parent's inherited text styles with an element's own (stable identity for memoisation). */
export function mergeCtx(parent: TextCtx, own: TextCtx, ownKey: string): TextCtx {
  let byKey = mergeCache.get(parent);
  if (!byKey) {
    byKey = new Map();
    mergeCache.set(parent, byKey);
  }
  let hit = byKey.get(ownKey);
  if (!hit) {
    hit = Object.freeze({ ...parent, ...own });
    byKey.set(ownKey, hit);
  }
  return hit;
}

export function hasKeys(o: object): boolean {
  for (const _ in o) return true;
  return false;
}

export const ROOT_CTX: TextCtx = EMPTY_CTX;

export interface TextResult {
  className: string;
  lines?: number;
  tabular: boolean;
}

const textCache = new WeakMap<TextCtx, Map<string, TextResult>>();

/**
 * Resolve the text classes for a <Text>. `nested` Texts inherit from their parent Text natively,
 * so only their own tokens are applied.
 */
export function resolveText(ctx: TextCtx, own: TextCtx, ownKey: string, nested: boolean): TextResult {
  const key = `${nested ? "n" : "t"}|${ownKey}`;
  let byKey = textCache.get(ctx);
  if (!byKey) {
    byKey = new Map();
    textCache.set(ctx, byKey);
  }
  const hit = byKey.get(key);
  if (hit) return hit;

  const m: TextCtx = nested ? { ...own } : { ...ctx, ...own };
  const parts: string[] = [];
  if (!nested) {
    m.color ??= "text-slate-900";
    m.weight ??= "font-normal";
    m.size ??= "text-base";
    if (!m.leading && (!SIZE_RE.test(m.size) || m.size.startsWith("text-["))) m.leading = "leading-normal";
  } else if (!own.leading && own.size?.startsWith("text-[")) {
    // Arbitrary sizes carry no line-height of their own; the web falls back to the 1.5 default.
    m.leading = ctx.leading ? undefined : "leading-normal";
  }
  for (const cat of Object.keys(m) as TextCat[]) {
    const v = m[cat];
    if (!v) continue;
    const mapped = mapTextToken(cat, v);
    if (mapped) parts.push(mapped);
  }
  let lines: number | undefined;
  if (m.lines) lines = m.lines === "truncate" ? 1 : parseInt(m.lines.replace("line-clamp-", ""), 10);
  const res = { className: parts.join(" "), lines, tabular: Boolean(m.tabular) };
  byKey.set(key, res);
  return res;
}
