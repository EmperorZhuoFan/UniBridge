/**
 * Authentication + student onboarding service.
 *
 * UI code calls only these functions. Credentials are validated by the backend against the
 * existing university database; nothing is checked or stored client-side beyond the access token.
 *
 * The API returns flat response objects. Business errors use FastAPI's
 * `detail: {code, message}` shape.
 */
import { ApiError, NetworkError, api, setAccessToken } from "@/services/api/client";
import {
  toLoginResult,
  toAuthUser,
  toLookup,
  toLookupRequest,
  toSetupRequest,
  type LoginResponseDto,
  type UserResponseDto,
  type StudentLookupResponseDto,
  type StudentSetupResponseDto,
  toSetupResult,
} from "./dto";
import {
  AuthError,
  type AuthErrorCode,
  type AuthUser,
  type LoginRequest,
  type LoginResult,
  type StudentLookup,
  type StudentLookupRequest,
  type StudentSetupInput,
} from "./types";
import { readAccessToken, removeAccessToken, writeAccessToken } from "./tokenStorage";

const KNOWN: AuthErrorCode[] = [
  "invalid_credentials",
  "invalid_activation",
  "activation_expired",
  "invalid_profile",
  "account_locked",
  "not_found",
  "already_onboarded",
  "not_a_student",
  "setup_expired",
];

/** Translate transport/API failures into AuthError so screens never inspect HTTP details. */
function toAuthError(
  e: unknown,
  unauthorizedCode: AuthErrorCode,
  validationCode: AuthErrorCode,
): AuthError {
  if (e instanceof AuthError) return e;
  if (e instanceof NetworkError) return new AuthError("network");
  if (e instanceof ApiError) {
    const detail = (e.detail as { detail?: { code?: string; message?: string } } | undefined)?.detail;
    const code = KNOWN.find((c) => c === detail?.code);
    if (code) return new AuthError(code, detail?.message);
    if (e.status === 401) return new AuthError(unauthorizedCode);
    if (e.status === 404) return new AuthError("not_found");
    if (e.status === 409) return new AuthError("already_onboarded");
    if (e.status === 422) return new AuthError(validationCode);
    if (e.status === 423) return new AuthError("account_locked");
  }
  return new AuthError("server");
}

const loginBody = (r: LoginRequest) =>
  JSON.stringify({
    identifier: r.identity.trim(),
    user_code: r.code.trim(),
    password: r.password,
  });

export async function login(req: LoginRequest): Promise<LoginResult> {
  try {
    const dto = await api<LoginResponseDto>("/auth/login", { method: "POST", body: loginBody(req) });
    const result = toLoginResult(dto);
    await writeAccessToken(result.accessToken);
    setAccessToken(result.accessToken);
    return result;
  } catch (e) {
    throw toAuthError(e, "invalid_credentials", "invalid_credentials");
  }
}

/** Restore a stored token against the backend instead of trusting cached user details. */
export async function restoreSession(): Promise<{ accessToken: string; user: AuthUser } | null> {
  const accessToken = await readAccessToken();
  if (!accessToken) return null;

  const dto = await api<UserResponseDto>("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return { accessToken, user: toAuthUser(dto) };
}

export async function updateProfilePhoto(imageData: string): Promise<AuthUser> {
  const dto = await api<UserResponseDto>("/auth/me/photo", {
    method: "PUT",
    body: JSON.stringify({ image_data: imageData }),
  });
  return toAuthUser(dto);
}

export async function removeProfilePhoto(): Promise<AuthUser> {
  const dto = await api<UserResponseDto>("/auth/me/photo", { method: "DELETE" });
  return toAuthUser(dto);
}

/** Step 1 of student account setup: find the registered student and fetch their university data. */
export async function lookupStudent(req: StudentLookupRequest): Promise<StudentLookup> {
  try {
    return toLookup(
      await api<StudentLookupResponseDto>("/onboarding/student/lookup", {
        method: "POST",
        body: JSON.stringify(toLookupRequest(req)),
      }),
    );
  } catch (e) {
    throw toAuthError(e, "invalid_activation", "invalid_activation");
  }
}

/** Final step: save the permitted fields. The backend completes onboarding and signs the student in. */
export async function completeStudentSetup(
  setupToken: string,
  input: StudentSetupInput,
): Promise<LoginResult> {
  try {
    const dto = await api<StudentSetupResponseDto>("/onboarding/student/profile", {
      method: "PUT",
      headers: { Authorization: `Bearer ${setupToken}` },
      body: JSON.stringify(toSetupRequest(input)),
    });
    const result = toSetupResult(dto);
    await writeAccessToken(result.accessToken);
    setAccessToken(result.accessToken);
    return result;
  } catch (e) {
    throw toAuthError(e, "setup_expired", "invalid_profile");
  }
}

export async function logout(): Promise<void> {
  setAccessToken(undefined);
  await removeAccessToken();
}
