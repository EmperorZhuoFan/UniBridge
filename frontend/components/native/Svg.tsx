import { useContext, type ComponentType, type ReactNode } from "react";
import RNSvg, {
  Circle as SvgCircle,
  ClipPath,
  Defs,
  G,
  Line as SvgLine,
  LinearGradient,
  Path as SvgPath,
  Polygon as SvgPolygon,
  Polyline as SvgPolyline,
  RadialGradient,
  Rect as SvgRect,
  Stop as SvgStop,
  type SvgProps as RNSvgProps,
} from "react-native-svg";
import { TextStyleContext } from "./context";
import { resolveColor, resolveCssColor } from "./palette";
import { View } from "./View";

export type SvgProps = Omit<RNSvgProps, "children"> & { className?: string; children?: ReactNode };

/** Vector canvas. With `className`, the svg fills a styled View (e.g. `size-full -rotate-90`). */
export function Svg({ className, children, width, height, ...rest }: SvgProps) {
  if (!className) {
    return (
      <RNSvg width={width} height={height} {...rest}>
        {children}
      </RNSvg>
    );
  }
  return (
    <View className={className}>
      <RNSvg width={width ?? "100%"} height={height ?? "100%"} {...rest}>
        {children}
      </RNSvg>
    </View>
  );
}

/** Web CSS colour syntax (var(--color-*), space-separated rgb) -> a value react-native-svg accepts. */
function paint(v: unknown, current: string | undefined): unknown {
  if (typeof v !== "string") return v;
  if (v === "currentColor") return current ?? "#0f172a";
  if (v.startsWith("var(") || v.startsWith("rgb")) return resolveCssColor(v);
  return v;
}

type ShapeColorProps = { className?: string; stroke?: unknown; fill?: unknown; stopColor?: unknown };

/**
 * Shapes accept web-style colours: `stroke-brand-500` / `fill-white` classes, `var(--color-*)`
 * and `currentColor` (taken from the surrounding text colour).
 */
function shape<P extends object>(Comp: ComponentType<P>) {
  function Shape({ className, stroke, fill, stopColor, ...rest }: P & ShapeColorProps) {
    const ctx = useContext(TextStyleContext);
    const current = ctx.color ? resolveColor(ctx.color.slice(5)) : undefined;
    let s = stroke;
    let f = fill;
    for (const t of (className ?? "").split(/\s+/)) {
      const m = /^(stroke|fill)-(.+)$/.exec(t);
      if (!m) continue;
      const c = m[2] === "current" ? current : resolveColor(m[2]);
      if (c) (m[1] === "stroke" ? (s = c) : (f = c));
    }
    const props = {
      ...rest,
      ...(s !== undefined ? { stroke: paint(s, current) } : null),
      ...(f !== undefined ? { fill: paint(f, current) } : null),
      ...(stopColor !== undefined ? { stopColor: paint(stopColor, current) } : null),
    };
    return <Comp {...(props as unknown as P)} />;
  }
  return Shape;
}

export const Circle = shape(SvgCircle);
export const Path = shape(SvgPath);
export const Rect = shape(SvgRect);
export const Line = shape(SvgLine);
export const Polyline = shape(SvgPolyline);
export const Polygon = shape(SvgPolygon);
export const Stop = shape(SvgStop);
export { ClipPath, Defs, G, LinearGradient, RadialGradient };
