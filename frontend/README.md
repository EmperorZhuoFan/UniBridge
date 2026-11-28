# UniBridge mobile (React Native + Expo)

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · NativeWind (Tailwind for RN).
This is a migration of the original React + Vite prototype; design, screens, roles and mock data are unchanged.

## Run

```bash
pnpm install
pnpm start        # Expo dev tools: press a (Android), i (iOS), w (web), or scan with Expo Go
pnpm typecheck
```

Sign-in uses an institutional email **or** full three-part name plus the unique university/entity code; the backend returns the role and the app routes to that dashboard. New students use **Get Started** (account setup).
The login, student setup, and student dashboard use the FastAPI API. For a local web session, set `EXPO_PUBLIC_USE_MOCK_API=0` and `EXPO_PUBLIC_API_URL=http://localhost:8000` before starting Expo. For a physical phone, use the computer's LAN IP instead of `localhost`, and allow that Expo origin in backend `CORS_ORIGINS`. The optional development mock can be enabled explicitly with `EXPO_PUBLIC_USE_MOCK_API=1`; its demo accounts appear on the gallery's Auth screen.
The **Screen gallery** (`/gallery`) opens every screen state directly.

## Layout

| Path | Purpose |
| --- | --- |
| `app/` | Expo Router routes: `(auth)`, `(student)`, `(professor)`, `(employee)`, `(admin)`, `(superadmin)`, `gallery` |
| `features/` | Screens by module: `auth`, `services`, `career`, `command`, `nexus`, `intelligence` (SS System) – each split by role – plus role shells (`student`, `professor`, `employee`, `admin`, `superadmin`) |
| `components/` | Shared UI (buttons, fields, sheets, nav) and `native/` primitives |
| `components/native/` | `View`, `Text`, `Pressable`, `TextInput`, `Image`, `Form`, `Select`, `DateTimeInput`… The layer that maps the web Tailwind vocabulary to RN (see `tw.ts`) |
| `services/` | `auth/` login + student onboarding service (API contract, DTO mapping, routing), `api/` FastAPI client, `mock/` temporary data and the dev-only mock backend |
| `hooks/` `types/` `theme/` | Session, back-handler, file-picker hooks; asset typings; design tokens |

## Notes for backend integration

Several feature modules still use local prototype data (`services/mock`, `features/*/data.ts`). The student home dashboard reads enrolled courses, upcoming assignments, and course announcements from the backend; the remaining module screens still need API integration.
