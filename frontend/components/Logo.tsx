import { useId } from "react";
import { Defs, LinearGradient, Path, Rect, Stop, Svg, Text, View } from "@/components/native";

type LogoMarkProps = { size?: number; variant?: "brand" | "inverse" };

/** UniBridge mark: a bridge arch over a deck line, inside a rounded tile. */
export function LogoMark({ size = 48, variant = "brand" }: LogoMarkProps) {
  const id = useId();
  const inverse = variant === "inverse";
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#3e54c0" />
          <Stop offset="1" stopColor="#182253" />
        </LinearGradient>
      </Defs>
      <Rect width="48" height="48" rx="13" fill={inverse ? "#ffffff" : `url(#${id})`} />
      <Path
        d="M13 35V25a11 11 0 0 1 22 0v10"
        fill="none"
        stroke={inverse ? "#1f2c6b" : "#ffffff"}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <Path d="M8 29h32" stroke="#f5b94e" strokeWidth="3.2" strokeLinecap="round" />
    </Svg>
  );
}

export function LogoLockup({ inverse = false }: { inverse?: boolean }) {
  return (
    <View className="flex items-center gap-3">
      <LogoMark size={52} variant={inverse ? "inverse" : "brand"} />
      <View>
        <Text
          className={`text-[22px] leading-7 font-bold tracking-tight ${inverse ? "text-white" : "text-slate-900"}`}
        >
          UniBridge
        </Text>
        <Text
          className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${inverse ? "text-white/60" : "text-slate-500"}`}
        >
          University Connected
        </Text>
      </View>
    </View>
  );
}
