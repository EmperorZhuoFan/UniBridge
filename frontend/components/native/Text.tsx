import { useContext, type ReactNode } from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { InTextContext, TextStyleContext } from "./context";
import { parseClasses, resolveText } from "./tw";

export type TextProps = RNTextProps & { className?: string; children?: ReactNode };

const TABULAR = { fontVariant: ["tabular-nums" as const] };

/**
 * Text with the app's typographic defaults (Inter, slate-900, 16px/1.5) and the
 * text styles of the closest styled View, mirroring CSS inheritance.
 */
export function Text({ className, style, children, ...rest }: TextProps) {
  const ctx = useContext(TextStyleContext);
  const nested = useContext(InTextContext);
  const parsed = parseClasses(className, "text");
  const r = resolveText(ctx, parsed.text, className ?? "", nested);
  const cls = parsed.className ? `${r.className} ${parsed.className}` : r.className;
  return (
    <RNText
      {...rest}
      className={cls}
      numberOfLines={rest.numberOfLines ?? r.lines}
      ellipsizeMode={rest.ellipsizeMode ?? "tail"}
      style={r.tabular ? [TABULAR, style] : style}
    >
      {nested ? children : <InTextContext.Provider value>{children}</InTextContext.Provider>}
    </RNText>
  );
}
