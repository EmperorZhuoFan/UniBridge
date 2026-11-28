/**
 * The college's academic structure, in one place so every screen says the same thing.
 *
 * General Program: 4 years. Years 1 and 2 are studied without a department. After Year 2 the
 * student chooses CS, IT or IS for the remaining two years.
 *
 * Credit Program: two specializations, AI and Cybersecurity. No duration is defined here on
 * purpose, so none is ever displayed.
 */

export type DeptCode = "CS" | "IT" | "IS";
export type SpecId = "AI" | "Cybersecurity";

export const generalDepartments: { code: DeptCode; name: string }[] = [
  { code: "CS", name: "Computer Science" },
  { code: "IT", name: "Information Technology" },
  { code: "IS", name: "Information Systems" },
];

export const creditSpecializations: { id: SpecId; name: string; short: string }[] = [
  { id: "AI", name: "Artificial Intelligence", short: "AI" },
  { id: "Cybersecurity", name: "Cybersecurity", short: "Cybersecurity" },
];

export const GENERAL_YEARS = 4;
/** Students pick a department after completing this many years. */
export const DEPT_AFTER_YEAR = 2;

export type Academic =
  | { program: "general"; year: 1 | 2 | 3 | 4; dept?: DeptCode }
  | { program: "credit"; spec: SpecId };

export const programName = (a: Academic) => (a.program === "general" ? "General Program" : "Credit Program");
export const deptName = (c: DeptCode) => generalDepartments.find((d) => d.code === c)!.name;
export const specName = (s: SpecId) => creditSpecializations.find((x) => x.id === s)!.name;

/** "CS — Computer Science", "Artificial Intelligence", or undefined while no department is chosen. */
export function trackName(a: Academic) {
  if (a.program === "credit") return specName(a.spec);
  return a.dept ? `${a.dept} — ${deptName(a.dept)}` : undefined;
}

/** One line for headers and lists, e.g. "General Program · CS · Year 3". */
export function academicLine(a: Academic) {
  if (a.program === "credit") return `Credit Program · ${specName(a.spec)}`;
  return a.dept && a.year > DEPT_AFTER_YEAR ? `General Program · ${a.dept} · Year ${a.year}` : `General Program · Year ${a.year}`;
}

/** Compact form for dense lists. */
export function academicShort(a: Academic) {
  if (a.program === "credit") return `Credit · ${a.spec}`;
  return a.dept && a.year > DEPT_AFTER_YEAR ? `General · ${a.dept} · Year ${a.year}` : `General · Year ${a.year}`;
}

/** What to show where a department would normally be. */
export function departmentLabel(a: Academic) {
  if (a.program === "credit") return specName(a.spec);
  return a.dept ? `${a.dept} — ${deptName(a.dept)}` : "Not selected yet (chosen after Year 2)";
}

export function yearLabel(a: Academic) {
  return a.program === "general" ? `Year ${a.year} of ${GENERAL_YEARS}` : undefined;
}

/** Every valid placement, used by selection controls so invalid combinations can’t be picked. */
export const allTracks: { id: string; label: string; academic: Academic }[] = [
  ...([1, 2] as const).map((year) => ({ id: `g${year}`, academic: { program: "general", year } as Academic })),
  ...generalDepartments.flatMap((d) =>
    ([3, 4] as const).map((year) => ({ id: `g${year}-${d.code}`, academic: { program: "general", year, dept: d.code } as Academic })),
  ),
  ...creditSpecializations.map((s) => ({ id: `c-${s.id}`, academic: { program: "credit", spec: s.id } as Academic })),
].map((t) => ({ ...t, label: academicLine(t.academic) }));

/** Layla Haddad: General Program, Year 3, chose CS after Year 2. */
export const laylaAcademic: Academic = { program: "general", year: 3, dept: "CS" };
