const { brand, accent } = require("./theme/palette");
const { platformSelect } = require("nativewind/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // the app is light-only; avoids NativeWind web media-query scheme handling
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  // Classes synthesised at runtime by components/native/tw.ts (weights -> Inter faces,
  // space-* -> gap-*, web `flex` -> flex-row, text defaults) can't be found by the scanner.
  safelist: [
    { pattern: /^font-inter-(normal|medium|semibold|bold)$/ },
    { pattern: /^gap-(x|y)-/ },
    "flex",
    "flex-row",
    "flex-wrap",
    "shrink",
    "items-center",
    "justify-center",
    "overflow-hidden",
    "text-slate-900",
    "text-base",
    "leading-normal",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: { brand, accent },
      spacing: { 4.5: "1.125rem" },
      opacity: { 12: "0.12" },
      fontFamily: {
        // Inter ships as one face per weight on native, so weights map to families
        // (see components/native/tw.ts, which rewrites font-medium -> font-inter-medium).
        sans: ["Inter_400Regular"],
        "inter-normal": ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],
        "inter-bold": ["Inter_700Bold"],
        mono: [platformSelect({ ios: "Menlo", android: "monospace", default: "monospace" })],
      },
    },
  },
  plugins: [],
};
