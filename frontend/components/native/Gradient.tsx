import { useState } from "react";
import { StyleSheet, View as RNView, type LayoutChangeEvent } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, RadialGradient, Rect, Stop as SvgStop } from "react-native-svg";
import { resolveCssColor } from "./palette";

/** Split on top-level commas (ignoring commas inside parentheses). */
function splitTop(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") depth--;
    else if (s[i] === "," && depth === 0) {
      parts.push(s.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(s.slice(start));
  return parts.map((p) => p.trim());
}

type Stop = { color: string; at?: number };

function parseStops(parts: string[]): Stop[] {
  const stops = parts.map((raw) => {
    const m = /^(.*?)(?:\s+(-?[\d.]+)%)?$/.exec(raw.trim())!;
    return { color: resolveCssColor(m[1]), at: m[2] !== undefined ? parseFloat(m[2]) / 100 : undefined };
  });
  // Fill unspecified positions evenly, like CSS.
  stops[0].at ??= 0;
  stops[stops.length - 1].at ??= 1;
  for (let i = 1; i < stops.length - 1; i++) {
    if (stops[i].at === undefined) {
      let j = i;
      while (stops[j].at === undefined) j++;
      const a = stops[i - 1].at!;
      const b = stops[j].at!;
      for (let k = i; k < j; k++) stops[k].at = a + ((b - a) * (k - i + 1)) / (j - i + 1);
    }
  }
  return stops;
}

/** transparent in CSS blends in premultiplied space; match it by reusing the neighbour's RGB. */
function fixTransparent(stops: Stop[]): Stop[] {
  return stops.map((s, i) => {
    if (s.color !== "transparent") return s;
    const n = stops[i - 1] ?? stops[i + 1];
    const m = n && /^rgba?\((\d+),(\d+),(\d+)/.exec(n.color);
    if (m) return { ...s, color: `rgba(${m[1]},${m[2]},${m[3]},0)` };
    const h = n && /^#([0-9a-f]{6})/i.exec(n.color);
    if (h) {
      const v = parseInt(h[1], 16);
      return { ...s, color: `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},0)` };
    }
    return { ...s, color: "rgba(0,0,0,0)" };
  });
}

const fill = StyleSheet.absoluteFill;

function Linear({ value }: { value: string }) {
  const inner = value.slice("linear-gradient(".length, -1).replace(/_/g, " ");
  const parts = splitTop(inner);
  let deg = 180;
  const first = /^(-?[\d.]+)deg$/.exec(parts[0]);
  if (first) {
    deg = parseFloat(first[1]);
    parts.shift();
  } else if (parts[0].startsWith("to ")) {
    const dir = parts.shift()!;
    deg = dir.includes("right") ? (dir.includes("bottom") ? 135 : dir.includes("top") ? 45 : 90) : dir.includes("left") ? (dir.includes("bottom") ? 225 : dir.includes("top") ? 315 : 270) : dir.includes("top") ? 0 : 180;
  }
  const stops = fixTransparent(parseStops(parts));
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad) / 2;
  const dy = -Math.cos(rad) / 2;
  return (
    <LinearGradient
      pointerEvents="none"
      colors={stops.map((s) => s.color) as [string, string, ...string[]]}
      locations={stops.map((s) => s.at!) as [number, number, ...number[]]}
      start={{ x: 0.5 - dx, y: 0.5 - dy }}
      end={{ x: 0.5 + dx, y: 0.5 + dy }}
      style={fill}
    />
  );
}

let uid = 0;

function Radial({ value }: { value: string }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [id] = useState(() => `rg${uid++}`);
  const inner = value.slice("radial-gradient(".length, -1).replace(/_/g, " ");
  const parts = splitTop(inner);
  const head = parts.shift()!;
  const stops = fixTransparent(parseStops(parts));
  const at = /at\s+(-?[\d.]+)%\s+(-?[\d.]+)%/.exec(head);
  const cx = at ? parseFloat(at[1]) / 100 : 0.5;
  const cy = at ? parseFloat(at[2]) / 100 : 0.5;
  const ell = /^(-?[\d.]+)%\s+(-?[\d.]+)%/.exec(head);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((p) => (p && p.w === width && p.h === height ? p : { w: width, h: height }));
  };
  let rx = 0.5;
  let ry = 0.5;
  if (ell) {
    rx = parseFloat(ell[1]) / 100;
    ry = parseFloat(ell[2]) / 100;
  } else if (size) {
    // circle, farthest-corner
    const r = Math.hypot(Math.max(cx, 1 - cx) * size.w, Math.max(cy, 1 - cy) * size.h);
    rx = r / size.w;
    ry = r / size.h;
  }
  return (
    <RNView pointerEvents="none" style={fill} onLayout={onLayout}>
      {(ell || size) && (
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id={id} cx={cx} cy={cy} rx={rx} ry={ry} fx={cx} fy={cy} gradientUnits="objectBoundingBox">
              {stops.map((s, i) => (
                <SvgStop key={i} offset={s.at!} stopColor={s.color} />
              ))}
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      )}
    </RNView>
  );
}

/** Absolute-fill background layers for `bg-[linear-gradient(...)]` / `bg-[radial-gradient(...)]`. */
export function GradientLayers({ linear, radial }: { linear?: string; radial?: string }) {
  return (
    <>
      {linear ? <Linear value={linear} /> : null}
      {radial ? <Radial value={radial} /> : null}
    </>
  );
}
