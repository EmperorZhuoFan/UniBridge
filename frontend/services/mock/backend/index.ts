/**
 * DEVELOPMENT-ONLY stand-in for the FastAPI backend.
 *
 * Enabled by `EXPO_PUBLIC_USE_MOCK_API=1` (see .env.development). It implements the same HTTP
 * contract as services/auth/authService.ts, so the app code is identical with the real server:
 * unset the flag and set `EXPO_PUBLIC_API_URL` and every call goes to FastAPI instead.
 * The records below play the part of the university database and are never read by the UI.
 */
import type { LoginResponseDto } from "@/services/auth/dto";
import type { Role } from "@/services/auth/types";

type StudentRecordDto = {
  program: string;
  specialization: string;
  academic_year: string;
  skills: string[];
  interests: string[];
  projects: { title: string; description: string }[];
  achievements: { title: string }[];
};

type Row = {
  id: string;
  code: string;
  fullName: string;
  email: string;
  role: Role;
  profilePhoto?: string | null;
  student?: Omit<StudentRecordDto, "full_name" | "email" | "student_code">;
  onboarded: boolean;
};

const rows: Row[] = [
  {
    id: "u-1001",
    code: "20231457",
    fullName: "Layla Samir Haddad",
    email: "l.haddad@unibridge.edu",
    role: "student",
    onboarded: true,
    student: {
      program: "General Program",
      specialization: "Computer Science (CS)",
      academic_year: "Year 3",
      skills: ["Python", "SQL", "React"],
      interests: ["Machine Learning", "Robotics"],
      projects: [],
      achievements: [],
    },
  },
  {
    id: "u-1002",
    code: "20234418",
    fullName: "Omar Khaled Saleh",
    email: "o.saleh@unibridge.edu",
    role: "student",
    onboarded: false,
    student: {
      program: "General Program",
      specialization: "Computer Science (CS)",
      academic_year: "Year 3",
      skills: [],
      interests: [],
      projects: [],
      achievements: [],
    },
  },
  { id: "u-2001", code: "10045821", fullName: "Rania Hani Khalil", email: "r.khalil@unibridge.edu", role: "professor", onboarded: true },
  { id: "u-3001", code: "30087214", fullName: "Yazan Adel Mahmoud", email: "y.mahmoud@unibridge.edu", role: "employee", onboarded: true },
  { id: "u-4001", code: "10077312", fullName: "Nadia Kamal Farouk", email: "n.farouk@unibridge.edu", role: "admin", onboarded: true },
  { id: "u-5001", code: "10000001", fullName: "Tariq Fouad Bishara", email: "t.bishara@unibridge.edu", role: "superadmin", onboarded: true },
];

const MAX_ATTEMPTS = 3;
const failures = new Map<string, number>();
const setupTokens = new Map<string, string>(); // token -> row id
const accessTokens = new Map<string, string>(); // token -> row id

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/^(dr|eng|prof)\.?\s+/, "")
    .replace(/\s+/g, " ");

const find = (identity: string, code: string) =>
  rows.find((r) => r.code === code.trim() && (r.email === norm(identity) || norm(r.fullName) === norm(identity)));

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
const fail = (status: number, code: string, message: string) => json(status, { detail: { code, message } });

const session = (r: Row): LoginResponseDto => {
  const accessToken = `mock.${r.id}.${Date.now()}`;
  accessTokens.set(accessToken, r.id);
  return {
    access_token: accessToken,
    token_type: "bearer",
    message: "Mock session",
    user_code: r.code,
    full_name: r.fullName,
    institutional_email: r.email,
    role: r.role,
    profile_photo: r.profilePhoto ?? null,
  };
};

const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function mockFetch(url: string, init: RequestInit = {}): Promise<Response> {
  await wait(700);
  const path = url.replace(/^https?:\/\/[^/]+/, "");
  const method = (init.method ?? "GET").toUpperCase();
  const data = init.body ? JSON.parse(String(init.body)) : {};

  if (method === "POST" && path === "/auth/login") {
    const key = `${norm(data.identifier ?? "")}|${data.user_code}`;
    if ((failures.get(key) ?? 0) >= MAX_ATTEMPTS)
      return fail(423, "account_locked", "Too many unsuccessful attempts. Try again in 15 minutes.");
    const row = find(data.identifier ?? "", data.user_code ?? "");
    if (!row) {
      failures.set(key, (failures.get(key) ?? 0) + 1);
      return fail(401, "invalid_credentials", "No university record matches these details.");
    }
    failures.delete(key);
    return json(200, session(row));
  }

  if (method === "GET" && path === "/auth/me") {
    const token = new Headers(init.headers).get("Authorization")?.replace("Bearer ", "") ?? "";
    const tokenRowId = accessTokens.get(token) ?? /^mock\.(u-\d+)\.\d+$/.exec(token)?.[1];
    const row = rows.find((r) => r.id === tokenRowId);
    if (!row) return fail(401, "invalid_credentials", "The session is invalid or expired.");
    return json(200, {
      user_code: row.code,
      full_name: row.fullName,
      institutional_email: row.email,
      role: row.role,
      profile_photo: row.profilePhoto ?? null,
    });
  }

  if (method === "PUT" && path === "/auth/me/photo") {
    const token = new Headers(init.headers).get("Authorization")?.replace("Bearer ", "") ?? "";
    const tokenRowId = accessTokens.get(token) ?? /^mock\.(u-\d+)\.\d+$/.exec(token)?.[1];
    const row = rows.find((r) => r.id === tokenRowId);
    if (!row) return fail(401, "invalid_credentials", "The session is invalid or expired.");
    if (typeof data.image_data !== "string" || data.image_data.length > 2_800_000)
      return fail(422, "invalid_profile", "Choose a JPG, PNG, or WebP image smaller than 2 MB.");
    row.profilePhoto = data.image_data;
    return json(200, {
      user_code: row.code,
      full_name: row.fullName,
      institutional_email: row.email,
      role: row.role,
      profile_photo: row.profilePhoto,
    });
  }

  if (method === "DELETE" && path === "/auth/me/photo") {
    const token = new Headers(init.headers).get("Authorization")?.replace("Bearer ", "") ?? "";
    const tokenRowId = accessTokens.get(token) ?? /^mock\.(u-\d+)\.\d+$/.exec(token)?.[1];
    const row = rows.find((r) => r.id === tokenRowId);
    if (!row) return fail(401, "invalid_credentials", "The session is invalid or expired.");
    row.profilePhoto = null;
    return json(200, {
      user_code: row.code,
      full_name: row.fullName,
      institutional_email: row.email,
      role: row.role,
      profile_photo: null,
    });
  }

  if (method === "POST" && path === "/onboarding/student/lookup") {
    const row = find(data.institutional_email ?? "", data.user_code ?? "");
    if (!row) return fail(404, "not_found", "No student record matches these details.");
    if (row.role !== "student") return fail(403, "not_a_student", "Account setup is only for students.");
    if (row.onboarded) return fail(409, "already_onboarded", "This account is already set up.");
    const token = `setup.${row.id}.${Date.now()}`;
    setupTokens.set(token, row.id);
    return json(200, {
      setup_token: token,
      user_code: row.code,
      full_name: row.fullName,
      institutional_email: row.email,
    });
  }

  if (method === "PUT" && path === "/onboarding/student/profile") {
    const auth = new Headers(init.headers).get("Authorization")?.replace("Bearer ", "") ?? "";
    const row = rows.find((r) => r.id === setupTokens.get(auth));
    if (!row) return fail(401, "setup_expired", "Your setup session has expired. Start again.");
    row.student = {
      ...row.student!,
      skills: data.skills,
      interests: data.interests,
      projects: data.projects,
      achievements: data.achievements,
    };
    row.onboarded = true;
    setupTokens.delete(auth);
    return json(200, session(row));
  }

  return fail(404, "not_found", `No route for ${method} ${path}`);
}
