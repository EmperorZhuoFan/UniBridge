import { type ReactNode, type Ref } from "react";
import { View as RNView, type ViewProps } from "react-native";
import { TextStyleContext } from "./context";
import { AnimatedView, ScrollBox, entering, useBox } from "./box";

export type BoxProps = ViewProps & {
  className?: string;
  children?: ReactNode;
  /** Receives the underlying View, or the ScrollView when the box scrolls. */
  ref?: Ref<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Mirrors `<fieldset disabled>`: descendants stop receiving touches. */
  disabled?: boolean;
};

/** Layout container: the native counterpart of `div`, `section`, `ul`, `li`, … */
export function View({ className, style, children, onLayout, disabled, ...restProps }: BoxProps) {
  const b = useBox("view", className, children, style, onLayout);
  const rest = disabled ? { ...restProps, pointerEvents: "none" as const } : restProps;
  const { parsed } = b;
  if (parsed.srOnly) return null;

  const content = (
    <>
      {b.pre}
      {b.children}
    </>
  );

  let el;
  if (parsed.scroll) {
    el = (
      <ScrollBox
        className={b.className}
        axis={parsed.scroll}
        style={b.style}
        rest={rest}
        enter={parsed.anim ? entering(parsed.anim, parsed.animMs) : undefined}
      >
        {content}
      </ScrollBox>
    );
  } else if (parsed.anim) {
    el = (
      <AnimatedView
        {...rest}
        className={b.className}
        style={b.style}
        onLayout={b.onLayout}
        entering={entering(parsed.anim, parsed.animMs)}
      >
        {content}
      </AnimatedView>
    );
  } else {
    el = (
      <RNView {...rest} className={b.className} style={b.style} onLayout={b.onLayout}>
        {content}
      </RNView>
    );
  }
  return b.ctx === b.parentCtx ? el : <TextStyleContext.Provider value={b.ctx}>{el}</TextStyleContext.Provider>;
}
