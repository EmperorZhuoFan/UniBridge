import { useContext, type ComponentType } from "react";
import type { LucideProps } from "lucide-react-native";
import { TextStyleContext } from "./context";
import { resolveColor } from "./palette";
import { parseClasses } from "./tw";
import { View } from "./View";

export type IconProps = Omit<LucideProps, "ref"> & { className?: string };
export type IconComponent = ComponentType<IconProps>;

/**
 * Adapts a lucide-react-native icon to the web icon contract used by the designs:
 * `className` sizing (size-4), colour from `text-*` or the surrounding text colour.
 */
export function createIcon(Lucide: ComponentType<LucideProps>): IconComponent {
  function Icon({ className, color, size, strokeWidth, fill, ...rest }: IconProps) {
    const ctx = useContext(TextStyleContext);
    const parsed = parseClasses(className, "icon");
    const token = parsed.text.color ?? ctx.color;
    const resolved = token ? resolveColor(token.slice(5)) : undefined;
    const tint = color ?? resolved ?? "#0f172a";
    const filled = className?.includes("fill-current") || fill === "currentColor";
    const glyph = (
      <Lucide
        size={size ?? parsed.size ?? 24}
        color={tint}
        strokeWidth={strokeWidth ?? 2}
        fill={filled ? tint : (fill ?? "none")}
        {...rest}
      />
    );
    return parsed.className ? <View className={parsed.className}>{glyph}</View> : glyph;
  }
  return Icon;
}
