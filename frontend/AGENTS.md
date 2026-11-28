# UniBridge

React Native + Expo (TypeScript, Expo Router, NativeWind) mobile app in `frontend/`. The repo root only holds Figma Make scripts (`.figma/make/`) and thin `package.json` scripts that delegate to `frontend/`.

## Commands (run in `frontend/`)

- `pnpm start` – Expo dev tools; `pnpm typecheck` – `tsc --noEmit`.
- The Make preview serves the app through Expo web (`.figma/make/dev`). Do not start another dev server.

## Structure

See `frontend/README.md`. Routes live in `frontend/app/`, screens in `frontend/features/<module>/<role>/`, shared UI in `frontend/components/`.

## Rules

- Use primitives from `@/components/native` (`View`, `Text`, `Pressable`, `TextInput`, …), never DOM tags. They accept Tailwind `className`; `components/native/tw.ts` maps web-style classes to React Native.
- Classes built at runtime must be added to `safelist` in `frontend/tailwind.config.js`.
- Auth and student onboarding go through `services/auth` (FastAPI contract; no users or credentials in UI code). Other data is mock (`services/mock`, `features/*/data.ts`).
