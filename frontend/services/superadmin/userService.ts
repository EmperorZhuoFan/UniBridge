import { api } from "@/services/api/client";
import type { User } from "@/features/superadmin/data";

export type StudentAccountInput = {
  userCode: string;
  fullName: string;
  email: string;
  program: string;
  phone?: string;
};

type UserRecord = {
  user_code: string;
  full_name: string;
  institutional_email: string;
  role: "student" | "professor" | "employee" | "admin" | "superadmin";
  setup_complete: boolean;
  program: string | null;
  phone: string | null;
};

export type StudentAccountCreated = {
  message: string;
  user_code: string;
  activation_code: string;
  expires_at: string;
};

export async function listManagedUsers(): Promise<User[]> {
  const records = await api<UserRecord[]>("/users/");
  return records.map((record) => {
    const role = record.role === "superadmin" ? "super" : record.role;
    return {
      id: record.user_code,
      name: record.full_name,
      email: record.institutional_email,
      role,
      unit: record.program || (role === "student" ? "Program not set" : role),
      status: record.setup_complete ? "active" : "pending",
      lastActive: record.setup_complete ? "Registered" : "Never signed in",
      joined: "University record",
      phone: record.phone || "Not provided",
    };
  });
}

export function createStudentAccount(input: StudentAccountInput): Promise<StudentAccountCreated> {
  return api<StudentAccountCreated>("/users/students", {
    method: "POST",
    body: JSON.stringify({
      user_code: input.userCode,
      full_name: input.fullName,
      institutional_email: input.email,
      program: input.program,
      phone: input.phone,
    }),
  });
}
