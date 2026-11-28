# services

- `auth/` – login and student onboarding requests to the FastAPI backend, including wire DTO mappings. Access tokens use SecureStore on native and session storage on web; startup revalidates them with `/auth/me`. Profile photos are validated and saved through `/auth/me/photo`.
- `api/` – shared HTTP client for the FastAPI + PostgreSQL backend (`EXPO_PUBLIC_API_URL`).
- `student/profileService.ts` – reads and saves the signed-in student's contact details, skills and interests.
- `student/careerService.ts` – fetches live opportunity-match predictions for the Career screen.
- `mock/` – optional development transport and temporary data for screens that are not yet backed by API calls.
