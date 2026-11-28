/** Wire format of the FastAPI auth endpoints (snake_case, as Pydantic serialises it). */
import type {
  AuthUser,
  LoginResult,
  Role,
  StudentLookup,
  StudentLookupRequest,
  StudentRecord,
  StudentSetupInput,
} from "./types";

export type UserResponseDto = {
  user_code: string;
  full_name: string;
  institutional_email: string;
  role: Role;
  profile_photo?: string | null;
};

export type LoginResponseDto = UserResponseDto & {
  access_token: string;
  token_type: string;
  message: string;
};

export type StudentLookupResponseDto = {
  setup_token: string;
  user_code: string;
  full_name: string;
  institutional_email: string;
};

export type StudentSetupResponseDto = UserResponseDto & {
  access_token: string;
  token_type: string;
  message: string;
};

export type StudentLookupRequestDto = {
  user_code: string;
  institutional_email: string;
  activation_code: string;
};

export type StudentSetupRequestDto = {
  password: string;
  program: string;
  specialization: string;
  academic_year: string;
  skills: string[];
  interests: string[];
  projects: { title: string; description: string }[];
  achievements: { title: string }[];
};

export const toAuthUser = (d: UserResponseDto): AuthUser => ({
  id: d.user_code,
  code: d.user_code,
  fullName: d.full_name,
  email: d.institutional_email,
  role: d.role,
  profilePhoto: d.profile_photo ?? null,
});

export const toLoginResult = (d: LoginResponseDto): LoginResult => ({
  accessToken: d.access_token,
  user: toAuthUser(d),
});

export const toLookup = (d: StudentLookupResponseDto): StudentLookup => ({
  setupToken: d.setup_token,
  record: {
    fullName: d.full_name,
    email: d.institutional_email,
    studentCode: d.user_code,
    program: "",
    specialization: "",
    academicYear: "",
    skills: [],
    interests: [],
    projects: [],
    achievements: [],
  } satisfies StudentRecord,
});

export const toSetupResult = (d: StudentSetupResponseDto): LoginResult => ({
  accessToken: d.access_token,
  user: toAuthUser(d),
});

export const toLookupRequest = (r: StudentLookupRequest): StudentLookupRequestDto => ({
  user_code: r.userCode.trim(),
  institutional_email: r.institutionalEmail.trim(),
  activation_code: r.activationCode.trim(),
});

export const toSetupRequest = (i: StudentSetupInput): StudentSetupRequestDto => ({
  password: i.password,
  program: i.program.trim(),
  specialization: i.specialization.trim(),
  academic_year: i.academicYear.trim(),
  skills: i.skills,
  interests: i.interests,
  projects: i.projects,
  achievements: i.achievements,
});
