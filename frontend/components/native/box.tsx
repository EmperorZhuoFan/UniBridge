import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  ScrollView,
  View as RNView,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { TextStyleContext } from "./context";
import { GradientLayers } from "./Gradient";
import { Text } from "./Text";
import { AnimatedPressable, AnimatedScrollView, AnimatedView, entering } from "./animated";
import { hasKeys, mergeCtx, parseClasses, type Kind, type Parsed } from "./tw";

const isPrimitive = (c: unknown) => typeof c === "string" || typeof c === "number";

/** Flatten fragments (RN has no use for them) so loose text inside `<>…</>` is still found. */
function flatten(children: ReactNode, out: ReactNode[] = []): ReactNode[] {
  Children.forEach(children, (c) => {
    if (isValidElement(c) && c.type === Fragment) flatten((c.props as { children?: ReactNode }).children, out);
    else if (c !== null && c !== undefined && typeof c !== "boolean") out.push(c);
  });
  return out;
}

function hasLooseText(children: ReactNode): boolean {
  if (isPrimitive(children)) return true;
  if (Array.isArray(children)) return children.some(hasLooseText);
  return isValidElement(children) && children.type === Fragment
    ? hasLooseText((children.props as { children?: ReactNode }).children)
    : false;
}

/** Wrap loose strings/numbers in <Text>; adjacent runs merge like CSS anonymous flex items. */
export function wrapStrings(children: ReactNode): ReactNode {
  if (!hasLooseText(children)) return children;
  if (isPrimitive(children)) {
    return typeof children === "string" && !children.trim() ? null : <Text>{children}</Text>;
  }
  const out: ReactNode[] = [];
  let run = "";
  let has = false;
  let k = 0;
  const flush = () => {
    if (has && run.trim()) out.push(<Text key={`t${k++}`}>{run}</Text>);
    run = "";
    has = false;
  };
  for (const c of flatten(children)) {
    if (isPrimitive(c)) {
      run += String(c);
      has = true;
    } else {
      flush();
      out.push(isValidElement(c) && c.key == null ? cloneElement(c, { key: `c${k++}` }) : c);
    }
  }
  flush();
  return out;
}

export interface BoxModel {
  parsed: Parsed;
  ctx: ReturnType<typeof mergeCtx>;
  parentCtx: ReturnType<typeof mergeCtx>;
  className: string;
  children: ReactNode;
  style: StyleProp<ViewStyle>;
  onLayout?: (e: LayoutChangeEvent) => void;
  pre: ReactNode;
}

const OUTLINE_CACHE = new Map<string, ViewStyle>();

/** Shared behaviour of View / Pressable: class parsing, text-style cascade, grid, dividers, rings. */
export function useBox(
  kind: Kind,
  rawClass: string | undefined,
  rawChildren: ReactNode,
  userStyle: StyleProp<ViewStyle>,
  userOnLayout: ((e: LayoutChangeEvent) => void) | undefined,
  disabled?: boolean,
): BoxModel {
  const parsed = parseClasses(rawClass, kind);
  const parentCtx = useContext(TextStyleContext);
  const [width, setWidth] = useState(0);

  let own = parsed.text;
  if (disabled && hasKeys(parsed.disabledText)) own = { ...own, ...parsed.disabledText };
  const ctx = hasKeys(own)
    ? mergeCtx(parentCtx, own, `${disabled ? "d" : ""}|${rawClass ?? ""}`)
    : parentCtx;

  let className = parsed.className;
  let children = wrapStrings(rawChildren);
  let onLayout = userOnLayout;
  const g = parsed.grid;

  if (g && (g.fr || g.cols)) {
    const items = Children.toArray(children);
    if (g.fr) {
      className += " flex-row";
      children = items.map((c, i) => (
        <RNView key={(isValidElement(c) && c.key) || i} style={{ flex: g.fr![i] ?? 1, minWidth: 0 }}>
          {c}
        </RNView>
      ));
    } else {
      const cols = g.cols!;
      className += " flex-row flex-wrap";
      const cell = width
        ? Math.floor(((width - parsed.gapX * (cols - 1)) / cols) * 100) / 100
        : undefined;
      children = items.map((c, i) => (
        <RNView
          key={(isValidElement(c) && c.key) || i}
          style={{ width: cell ?? `${100 / cols}%`, minWidth: 0 }}
        >
          {c}
        </RNView>
      ));
      onLayout = (e) => {
        setWidth(Math.round(e.nativeEvent.layout.width * 100) / 100);
        userOnLayout?.(e);
      };
    }
  }

  if (parsed.divide) {
    const { axis, color } = parsed.divide;
    const items = Children.toArray(children);
    const sep: ViewStyle =
      axis === "y"
        ? { height: 1, alignSelf: "stretch", backgroundColor: color }
        : { width: 1, alignSelf: "stretch", backgroundColor: color };
    const spaced: ReactNode[] = [];
    items.forEach((c, i) => {
      if (i > 0) spaced.push(<RNView key={`divider-${i}`} style={sep} />);
      spaced.push(c);
    });
    children = spaced;
    if (axis === "x") className += " flex-row";
  }

  let style = userStyle;
  if (parsed.ring) {
    const { width: w, color, inset } = parsed.ring;
    const k = `${w}|${color}|${inset}`;
    let r = OUTLINE_CACHE.get(k);
    if (!r) {
      r = inset
        ? { borderWidth: w, borderColor: color }
        : { outlineWidth: w, outlineColor: color, outlineStyle: "solid" };
      OUTLINE_CACHE.set(k, r);
    }
    style = style ? [r, style] : r;
  }

  const pre =
    parsed.linear || parsed.radial ? (
      <GradientLayers linear={parsed.linear} radial={parsed.radial} />
    ) : null;
  if (pre && parsed.rounded) className += " overflow-hidden";

  return { parsed, ctx, parentCtx, className, children, style, onLayout, pre };
}

const CONTENT_TOKEN = /^(-?p[xytblrse]?-|gap-|flex$|flex-(row|col|wrap)|items-|justify-|content-)/;

/** Scroll containers: layout/padding classes belong to the content container, like the web box model. */
export function ScrollBox({
  className,
  axis,
  style,
  children,
  rest,
  enter,
}: {
  className: string;
  axis: "x" | "y";
  enter?: ReturnType<typeof entering>;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
  rest: object;
}) {
  const outer: string[] = [];
  const inner: string[] = [];
  for (const t of className.split(/\s+/).filter(Boolean)) {
    (CONTENT_TOKEN.test(t) ? inner : outer).push(t);
  }
  if (axis === "x" && !inner.includes("flex-row")) inner.push("flex-row");
  const scrollStyle = axis === "x" ? [{ flexGrow: 0 }, style] : style;
  const Host = enter ? AnimatedScrollView : ScrollView;
  return (
    <Host
      {...rest}
      {...(enter ? { entering: enter } : null)}
      horizontal={axis === "x"}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      className={outer.join(" ")}
      contentContainerClassName={inner.join(" ")}
      style={scrollStyle}
    >
      {children}
    </Host>
  );
}

export { AnimatedPressable, AnimatedView, entering, RNView };
