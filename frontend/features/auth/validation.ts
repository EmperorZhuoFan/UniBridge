/** Legacy: used only by the password-recovery screens, which sign-in no longer links to. */
export const UNKNOWN_ID = "20239999";

export const INSTITUTION_DOMAIN = "unibridge.edu";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ID_RE = /^\d{8}$/;

export function validateIdentifier(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your university email or ID.";
  if (!EMAIL_RE.test(v) && !ID_RE.test(v))
    return "Enter a valid university email (name@unibridge.edu) or 8-digit ID.";
  return undefined;
}

export const passwordRules = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  {
    id: "case",
    label: "Upper and lowercase letters",
    test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: "number", label: "At least one number", test: (p: string) => /\d/.test(p) },
  {
    id: "symbol",
    label: "At least one symbol (e.g. ! @ # $)",
    test: (p: string) => /[^A-Za-z0-9]/.test(p),
  },
];

/** Mask the registered email address for display after a reset request. */
export function maskDestination(identifier: string) {
  const v = identifier.trim();
  if (v.includes("@")) {
    const [name, domain] = v.split("@");
    return `${name.slice(0, 1)}${"•".repeat(Math.max(name.length - 1, 4))}@${domain}`;
  }
  return "l•••••••@unibridge.edu";
}

const NAME_WORD = /^[A-Za-z\u00C0-\u024F\u0600-\u06FF][A-Za-z\u00C0-\u024F\u0600-\u06FF'’.-]*$/;
const TITLE = /^(dr|eng|prof)\.?$/i;
const CODE_RE = /^[A-Za-z0-9-]{4,20}$/;

/** Institutional email OR full three-part name (first, father's, family). Format check only. */
export function validateIdentity(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your institutional email or full three-part name.";
  if (v.includes("@")) {
    if (!EMAIL_RE.test(v)) return `Enter a valid institutional email, e.g. name@${INSTITUTION_DOMAIN}.`;
    if (!v.toLowerCase().endsWith(`@${INSTITUTION_DOMAIN}`))
      return `Use your institutional email (…@${INSTITUTION_DOMAIN}).`;
    return undefined;
  }
  const words = v.split(/\s+/).filter((w) => !TITLE.test(w));
  if (words.length < 3) return "Enter your full three-part name: first, father’s and family name.";
  if (!words.every((w) => NAME_WORD.test(w))) return "Names can only contain letters, apostrophes and hyphens.";
  return undefined;
}

/** University / entity identification code (student, staff or administrator ID). */
export function validateCode(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your university or entity identification code.";
  if (!CODE_RE.test(v)) return "The code uses 4–20 letters, numbers or dashes, with no spaces.";
  return undefined;
}
