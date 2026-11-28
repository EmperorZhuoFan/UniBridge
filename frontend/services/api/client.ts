/**
 * HTTP client for the FastAPI backend (`EXPO_PUBLIC_API_URL`).
 *
 * Authentication and student onboarding go through it (see services/auth). The dashboards and
 * modules still read from `services/mock` and feature `data.ts`; replace those reads with calls
 * built on `api()` as the backend grows.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

let accessToken: string | undefined;

/** Same signature as `fetch`; swapped for the in-app mock backend in development only. */
export type Transport = (url: string, init?: RequestInit) => Promise<Response>;
let transport: Transport = (url, init) => fetch(url, init);

export function setTransport(next: Transport | undefined) {
  transport = next ?? ((url, init) => fetch(url, init));
}

/** Called after sign-in with the JWT issued by the backend. */
export function setAccessToken(token: string | undefined) {
  accessToken = token;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly detail?: unknown,
  ) {
    super(message);
  }
}

/** Thrown when the server could not be reached at all (offline, DNS, timeout…). */
export class NetworkError extends Error {}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await request(path, init);
  } catch {
    throw new NetworkError("Could not reach the UniBridge server.");
  }
  if (!res.ok) {
    const detail = await res.json().catch(() => undefined);
    throw new ApiError(res.status, `Request failed (${res.status})`, detail);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

function request(path: string, init: RequestInit): Promise<Response> {
  return transport(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
      ...init.headers,
    },
  });
}
