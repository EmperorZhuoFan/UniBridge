import { api } from "@/services/api/client";

export type StudentProfileData = {
  phone: string;
  about: string;
  skills: string[];
  interests: string[];
};

export function fetchStudentProfile(): Promise<StudentProfileData> {
  return api<StudentProfileData>("/student-intelligence/profile");
}

export function saveStudentProfile(
  profile: StudentProfileData,
): Promise<StudentProfileData> {
  return api<StudentProfileData>("/student-intelligence/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
}
