import { useContext, type ReactNode } from "react";
import { Pressable as RNPressable, type PressableProps as RNPressableProps } from "react-native";
import { FormContext, TextStyleContext } from "./context";
import { AnimatedPressable, entering, useBox } from "./box";

export type PressableProps = Omit<RNPressableProps, "children" | "style"> & {
  className?: string;
  children?: ReactNode;
  style?: import("react-native").StyleProp<import("react-native").ViewStyle>;
  /** `submit` triggers the surrounding <Form>. */
  type?: "button" | "submit";
};

/** Touchable: the native counterpart of `button` and clickable containers. */
export function Pressable({
  className,
  style,
  children,
  onPress,
  onLayout,
  type,
  disabled,
  ...rest
}: PressableProps) {
  const form = useContext(FormContext);
  const b = useBox("pressable", className, children, style, onLayout, Boolean(disabled));
  if (b.parsed.srOnly) return null;
  const handle =
    type === "submit" && form
      ? (e: Parameters<NonNullable<typeof onPress>>[0]) => {
          onPress?.(e);
          form.submit();
        }
      : onPress;
  const Host = b.parsed.anim ? AnimatedPressable : RNPressable;
  const el = (
    <Host
      accessibilityRole="button"
      {...rest}
      {...(b.parsed.anim ? { entering: entering(b.parsed.anim, b.parsed.animMs) } : null)}
      disabled={disabled}
      onPress={handle}
      className={b.className}
      style={b.style}
      onLayout={b.onLayout}
    >
      {b.pre}
      {b.children}
    </Host>
  );
  return b.ctx === b.parentCtx ? el : <TextStyleContext.Provider value={b.ctx}>{el}</TextStyleContext.Provider>;
}
