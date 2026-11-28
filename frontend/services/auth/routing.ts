import type { AuthUser, Role } from "./types";

/** Dashboard route for each role (the role comes from the backend; the user never picks it). */
export const roleHome: Record<Role, "/student" | "/professor" | "/employee" | "/admin" | "/superadmin"> = {
  student: "/student",
  professor: "/professor",
  employee: "/employee",
  admin: "/admin",
  superadmin: "/superadmin",
};

/** Where a user lands right after authenticating. */
export function postLoginRoute(user: AuthUser) {
  return roleHome[user.role];
}
