
export type Role = "student" | "professor" | "employee" | "admin" | "superadmin";

export type AuthUser = {
  id: string;
  code: string;
  fullName: string;
  email: string;
  role: Role;
  profilePhoto: string | null;
};

export type LoginRequest = {
  identity: string;
  code: string;
  password: string;
};

export type StudentLookupRequest = {
  userCode: string;
  institutionalEmail: string;
  activationCode: string;
};

export type LoginResult = {
  accessToken: string;
  user: AuthUser;
};

export type ProjectEntry = {
  title: string;
  description: string;
};

export type AchievementEntry = {
  title: string;
};

export type StudentRecord = {
  fullName: string;
  email: string;
  studentCode: string;
  program: string;
  specialization: string;
  academicYear: string;
  skills: string[];
  interests: string[];
  projects: ProjectEntry[];
  achievements: AchievementEntry[];
};

export type StudentLookup = {
  setupToken: string;
  record: StudentRecord;
};

export type StudentSetupInput = Pick<
  StudentRecord,
  | "program"
  | "specialization"
  | "academicYear"
  | "skills"
  | "interests"
  | "projects"
  | "achievements"
> & {
  password: string;
};

export type AuthErrorCode =
  | "invalid_credentials"
  | "invalid_activation"
  | "activation_expired"
  | "invalid_profile"
  | "account_locked"
  | "not_found"
  | "already_onboarded"
  | "not_a_student"
  | "setup_expired"
  | "network"
  | "server";

export class AuthError extends Error {
  constructor(
    readonly code: AuthErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}
