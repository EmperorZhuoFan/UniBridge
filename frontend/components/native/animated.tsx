import { cssInterop } from "nativewind";
import { Pressable as RNPressable } from "react-native";
import Animated, { FadeIn, Keyframe, SlideInDown } from "react-native-reanimated";

cssInterop(Animated.View, { className: "style" });

export const AnimatedPressable = Animated.createAnimatedComponent(RNPressable);
cssInterop(AnimatedPressable, { className: "style" });

export const AnimatedScrollView = Animated.ScrollView;
cssInterop(AnimatedScrollView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});

export const AnimatedView = Animated.View;

const screenIn = new Keyframe({
  0: { opacity: 0, transform: [{ translateX: 14 }] },
  100: { opacity: 1, transform: [{ translateX: 0 }] },
});
const popIn = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.7 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
});

/** Entering animations equivalent to the web keyframes (fade-in, screen-in, sheet-up, pop-in). */
export function entering(kind: "fade" | "screen" | "sheet" | "pop", ms: number) {
  switch (kind) {
    case "fade":
      return FadeIn.duration(ms);
    case "sheet":
      return SlideInDown.duration(ms);
    case "screen":
      return screenIn.duration(ms);
    case "pop":
      return popIn.duration(ms);
  }
}
