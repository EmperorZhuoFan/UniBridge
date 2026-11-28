import { opportunities, daysLeft, isOpen, type Opportunity } from "@/features/career/student/data";
import { student } from "@/features/student/data";
import { pastSemesters } from "@/features/nexus/student/data";

export { student, pastSemesters };

/* ---------- verification ---------- */

/** Decisions are made by the university. Students can see them but never change them. */
export type Verify = "verified" | "pending" | "unverified" | "rejected";

export const verifyMeta: Record<Verify, { label: string; hint: string }> = {
  verified: { label: "Verified", hint: "Confirmed by the university" },
  pending: { label: "Under review", hint: "Evidence submitted, awaiting a decision" },
  unverified: { label: "Unverified", hint: "Self-reported, no evidence yet" },
  rejected: { label: "Needs resubmission", hint: "Evidence was not accepted" },
};

/* ---------- skills ---------- */

export type SkillCat = "languages" | "data" | "web" | "tools" | "soft";
export const skillCats: { id: SkillCat; label: string; technical: boolean }[] = [
  { id: "languages", label: "Programming languages", technical: true },
  { id: "data", label: "Data & AI", technical: true },
  { id: "web", label: "Web & software", technical: true },
  { id: "tools", label: "Tools & cloud", technical: true },
  { id: "soft", label: "Professional & soft skills", technical: false },
];

export const levelLabels = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
export type Level = 1 | 2 | 3 | 4;

export type Skill = {
  id: string;
  name: string;
  cat: SkillCat;
  level: Level;
  status: Verify;
  source: string;
  evidence?: string;
  reason?: string;
};

const sk = (
  id: string,
  name: string,
  cat: SkillCat,
  level: Level,
  status: Verify,
  source: string,
  extra: Partial<Skill> = {},
): Skill => ({ id, name, cat, level, status, source, ...extra });

export const initialSkills: Skill[] = [
  sk("k1", "Python", "languages", 3, "verified", "Assessment · Python Fundamentals, 83%"),
  sk("k2", "Java", "languages", 2, "verified", "CS 205 · Grade A−"),
  sk("k3", "JavaScript", "languages", 2, "unverified", "Self-reported"),
  sk("k4", "SQL", "data", 3, "verified", "Assessment · SQL & Databases, 83%"),
  sk("k5", "Data Analysis", "data", 3, "verified", "CS 330 · Grade A"),
  sk("k6", "NumPy / pandas", "data", 2, "unverified", "Self-reported"),
  sk("k7", "Machine Learning", "data", 1, "unverified", "Self-reported"),
  sk("k8", "React", "web", 2, "pending", "Portfolio submitted 20 Nov", { evidence: "React_Portfolio.pdf" }),
  sk("k9", "Node.js", "web", 2, "unverified", "Self-reported"),
  sk("k10", "UI Design", "web", 3, "unverified", "Self-reported"),
  sk("k11", "Git", "tools", 3, "verified", "Certification · GitHub Foundations"),
  sk("k12", "Docker", "tools", 1, "rejected", "Screenshot submitted 12 Nov", {
    evidence: "docker_screenshot.png",
    reason: "The screenshot didn’t show a running container. Resubmit with a repository link or a clearer capture.",
  }),
  sk("k13", "Public Speaking", "soft", 3, "verified", "Debate Club · President"),
  sk("k14", "Teamwork", "soft", 3, "unverified", "Self-reported"),
  sk("k15", "Problem Solving", "soft", 3, "verified", "UniBridge Hack 2025 · 1st place"),
  sk("k16", "Time Management", "soft", 2, "unverified", "Self-reported"),
];

/* ---------- projects, certifications, activities, awards ---------- */

export type EntryKind = "project" | "certification" | "activity" | "award";

export type Entry = {
  id: string;
  kind: EntryKind;
  title: string;
  /** Issuer, organization or event. */
  org?: string;
  role?: string;
  period: string;
  description: string;
  tech: string[];
  links: string[];
  projectStatus?: "ongoing" | "completed";
  status: Verify;
  evidence?: string;
  reason?: string;
  verifiedBy?: string;
};

export const kindLabel: Record<EntryKind, string> = {
  project: "Project",
  certification: "Certification",
  activity: "Activity",
  award: "Award",
};

export const initialEntries: Entry[] = [
  {
    id: "e1", kind: "project", title: "Campus Course Scheduler API",
    description: "REST API that builds conflict-free timetables for 40 courses. I wrote the scheduling algorithm, the integration tests and the CI pipeline.",
    tech: ["Node.js", "PostgreSQL", "REST APIs", "Jest"], links: ["github.com/lhaddad/course-scheduler"],
    period: "Feb – May 2025", projectStatus: "completed", status: "verified", verifiedBy: "Dr. Omar Nasser · CS 341",
  },
  {
    id: "e2", kind: "project", title: "Library Analytics Dashboard",
    description: "Interactive dashboard on borrowing trends for the Central Library, with weekly demand forecasts.",
    tech: ["Python", "pandas", "Power BI"], links: ["github.com/lhaddad/library-analytics"],
    period: "Aug – Oct 2025", projectStatus: "completed", status: "pending", evidence: "Library_Dashboard_Report.pdf",
  },
  {
    id: "e3", kind: "project", title: "Smart Locker Prototype",
    description: "IoT locker that opens with a phone token. Currently wiring the Arduino controller to the MQTT broker.",
    tech: ["Arduino", "C++", "MQTT"], links: [], period: "Oct 2025 – present", projectStatus: "ongoing", status: "unverified",
  },
  {
    id: "e4", kind: "project", title: "Photo Archive Classifier",
    description: "Image classifier that tags the faculty photo archive by event and location.",
    tech: ["Python", "TensorFlow"], links: ["github.com/lhaddad/photo-tagger"], period: "Sep 2025 – present", projectStatus: "ongoing", status: "unverified",
  },
  {
    id: "e5", kind: "certification", title: "GitHub Foundations", org: "GitHub", period: "Aug 2025",
    description: "Credential ID GHF-4471-LH. Covers collaboration, Actions and repository management.",
    tech: [], links: [], status: "verified", evidence: "GitHub_Foundations.pdf", verifiedBy: "Career Services Office",
  },
  {
    id: "e6", kind: "certification", title: "Google Data Analytics Certificate", org: "Coursera", period: "Jun 2025",
    description: "Eight-course professional certificate covering analysis, SQL and visualization.",
    tech: [], links: [], status: "pending", evidence: "Google_Data_Analytics.pdf",
  },
  {
    id: "e7", kind: "certification", title: "AWS Cloud Practitioner", org: "Amazon Web Services", period: "Sep 2025",
    description: "Foundational cloud certification.", tech: [], links: [], status: "rejected", evidence: "aws_badge.png",
    reason: "The credential ID in the image can’t be read. Upload the PDF certificate from your AWS account.",
  },
  {
    id: "e8", kind: "activity", title: "Debate Club", org: "UniBridge Student Activities", role: "President", period: "Sep 2024 – present",
    description: "Lead 24 members, run weekly practice rounds and organize the annual inter-university debate.", tech: [], links: [],
    status: "verified", verifiedBy: "Student Activities Office",
  },
  {
    id: "e9", kind: "activity", title: "UniBridge Robotics Team", org: "Engineering Student Society", role: "Software lead", period: "Jan 2025 – present",
    description: "Own the navigation stack for the autonomous rover entered in the regional competition.", tech: [], links: [],
    status: "pending", evidence: "Robotics_Letter.pdf",
  },
  {
    id: "e10", kind: "activity", title: "Peer tutoring · CS 101", org: "Academic Success Center", role: "Tutor", period: "Feb – Jun 2025",
    description: "Weekly tutoring sessions on introductory programming for first-year students.", tech: [], links: [], status: "unverified",
  },
  {
    id: "e11", kind: "award", title: "Dean’s List", org: "Registrar’s Office", period: "Fall 2024 · Spring 2025",
    description: "Awarded for a semester GPA above 3.7.", tech: [], links: [], status: "verified", verifiedBy: "Registrar’s Office",
  },
  {
    id: "e12", kind: "award", title: "1st place · UniBridge Hack", org: "UniBridge Innovation Hub", period: "Mar 2025",
    description: "Won the 48-hour hackathon with a campus wayfinding app.", tech: [], links: [], status: "verified", verifiedBy: "Innovation Hub",
  },
];

/* ---------- profile ---------- */

export const initialAbout =
  "Third-year CS student focused on data systems. I like turning messy datasets into tools that make campus life simpler.";
/** Same interests as the student profile, so both screens show one list. */
export const initialInterests = ["Machine Learning", "Robotics", "Entrepreneurship", "Photography"];

/* ---------- assessments ---------- */

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type Question = { q: string; options: string[]; answer: number; topic: string };
export type Assessment = {
  id: string;
  title: string;
  blurb: string;
  topics: string[];
  difficulty: Difficulty;
  minutes: number;
  /** The skill this assessment can verify. */
  skill: string;
  cat: SkillCat;
  prereq?: string;
  questions: Question[];
};

export const PASS = 70;

const q = (topic: string, question: string, options: string[], answer: number): Question => ({
  topic, q: question, options, answer,
});

export const assessments: Assessment[] = [
  {
    id: "python", title: "Python Fundamentals", skill: "Python", cat: "languages", difficulty: "Beginner", minutes: 15,
    blurb: "Core syntax, data structures and everyday standard-library skills.",
    topics: ["Syntax", "Data structures", "Functions"],
    questions: [
      q("Syntax", "What does `len([1, 2, 3][1:])` return?", ["1", "2", "3", "Error"], 1),
      q("Syntax", "Which keyword creates a generator function?", ["return", "yield", "async", "lambda"], 1),
      q("Data structures", "Which structure has O(1) average lookup by key?", ["list", "tuple", "dict", "range"], 2),
      q("Data structures", "What is the result of `{1, 2} | {2, 3}`?", ["{2}", "{1, 3}", "{1, 2, 3}", "Error"], 2),
      q("Functions", "What happens with `def f(a, b=[])` called twice without b?", ["A new list each call", "The same list is reused", "TypeError", "b is None"], 1),
      q("Functions", "What does `*args` collect?", ["Keyword arguments", "Positional arguments", "Both", "Only the first"], 1),
    ],
  },
  {
    id: "sql", title: "SQL & Databases", skill: "SQL", cat: "data", difficulty: "Intermediate", minutes: 20,
    blurb: "Joins, aggregation, indexing and normalization on realistic schemas.",
    topics: ["Joins", "Aggregation", "Normalization"],
    questions: [
      q("Joins", "Which join keeps all rows from the left table?", ["INNER", "LEFT", "CROSS", "NATURAL"], 1),
      q("Joins", "A join with no ON condition between two tables is a…", ["Self join", "Cross join", "Anti join", "Semi join"], 1),
      q("Aggregation", "Which clause filters groups after aggregation?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], 1),
      q("Aggregation", "What does COUNT(col) ignore?", ["Duplicates", "NULLs", "Zeros", "Strings"], 1),
      q("Normalization", "2NF removes…", ["Transitive dependencies", "Partial dependencies", "Multi-valued attributes", "Candidate keys"], 1),
      q("Normalization", "BCNF requires every determinant to be…", ["A foreign key", "A candidate key", "Indexed", "Non-null"], 1),
    ],
  },
  {
    id: "dsa", title: "Data Structures & Algorithms", skill: "Algorithms", cat: "languages", difficulty: "Advanced", minutes: 25,
    blurb: "Complexity analysis, trees, graphs and dynamic programming.",
    topics: ["Complexity", "Trees & graphs", "Dynamic programming"],
    questions: [
      q("Complexity", "What is the worst-case time of binary search?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 1),
      q("Complexity", "Which is the tightest bound for merge sort?", ["O(n)", "O(n²)", "O(n log n)", "O(log n)"], 2),
      q("Trees & graphs", "Which traversal finds shortest paths in an unweighted graph?", ["DFS", "BFS", "Inorder", "Topological sort"], 1),
      q("Trees & graphs", "A balanced BST with n nodes has height…", ["O(n)", "O(log n)", "O(1)", "O(n²)"], 1),
      q("Dynamic programming", "Which problem has optimal substructure and overlapping subproblems?", ["Binary search", "Fibonacci", "Linear scan", "Hash lookup"], 1),
      q("Dynamic programming", "Memoization stores…", ["Inputs", "Results of subproblems", "Loop counters", "Stack frames"], 1),
    ],
  },
  {
    id: "react", title: "Web Development with React", skill: "React", cat: "web", difficulty: "Intermediate", minutes: 20,
    blurb: "Components, state, effects and rendering behaviour.",
    topics: ["Components", "State & effects", "Rendering"],
    questions: [
      q("Components", "Props in React are…", ["Mutable", "Read-only", "Global", "Private state"], 1),
      q("Components", "A list of siblings needs a stable…", ["id attribute", "key", "ref", "className"], 1),
      q("State & effects", "Which hook runs side effects after render?", ["useMemo", "useEffect", "useRef", "useId"], 1),
      q("State & effects", "Calling setState with the same value usually…", ["Re-renders always", "Bails out of re-rendering", "Throws", "Resets state"], 1),
      q("Rendering", "What triggers a component to re-render?", ["Changing a local variable", "State or props change", "Reading a ref", "Calling console.log"], 1),
      q("Rendering", "What does React.memo do?", ["Caches network calls", "Skips re-render if props are equal", "Makes state global", "Delays effects"], 1),
    ],
  },
  {
    id: "ml", title: "Machine Learning Foundations", skill: "Machine Learning", cat: "data", difficulty: "Intermediate", minutes: 20,
    prereq: "dsa",
    blurb: "Supervised learning, evaluation metrics and overfitting.",
    topics: ["Supervised learning", "Evaluation", "Overfitting"],
    questions: [
      q("Supervised learning", "Linear regression predicts a…", ["Class label", "Continuous value", "Cluster", "Rule"], 1),
      q("Supervised learning", "Which is a classification algorithm?", ["K-means", "Logistic regression", "PCA", "Apriori"], 1),
      q("Evaluation", "Accuracy is misleading when…", ["Data is balanced", "Classes are heavily imbalanced", "There are two features", "The model is linear"], 1),
      q("Overfitting", "A model with low training and high validation error is…", ["Underfitting", "Overfitting", "Well calibrated", "Unbiased"], 1),
      q("Overfitting", "Which helps reduce overfitting?", ["More epochs", "Regularization", "A bigger model", "Removing validation data"], 1),
    ],
  },
];

export const assessmentById = Object.fromEntries(assessments.map((a) => [a.id, a])) as Record<string, Assessment>;

export type Result = {
  assessmentId: string;
  pct: number;
  correct: number;
  total: number;
  takenOn: string;
  seconds: number;
  topics: { topic: string; correct: number; total: number }[];
};

export const initialResults: Record<string, Result> = {
  python: {
    assessmentId: "python", pct: 83, correct: 5, total: 6, takenOn: "2 Oct", seconds: 8 * 60 + 20,
    topics: [{ topic: "Syntax", correct: 2, total: 2 }, { topic: "Data structures", correct: 1, total: 2 }, { topic: "Functions", correct: 2, total: 2 }],
  },
  sql: {
    assessmentId: "sql", pct: 83, correct: 5, total: 6, takenOn: "16 Oct", seconds: 12 * 60 + 5,
    topics: [{ topic: "Joins", correct: 2, total: 2 }, { topic: "Aggregation", correct: 2, total: 2 }, { topic: "Normalization", correct: 1, total: 2 }],
  },
};

export const failedReactResult: Result = {
  assessmentId: "react", pct: 50, correct: 3, total: 6, takenOn: "Today", seconds: 14 * 60 + 12,
  topics: [{ topic: "Components", correct: 2, total: 2 }, { topic: "State & effects", correct: 1, total: 2 }, { topic: "Rendering", correct: 0, total: 2 }],
};

export function scoreAttempt(a: Assessment, answers: (number | undefined)[], seconds: number): Result {
  const topics = new Map<string, { correct: number; total: number }>();
  let correct = 0;
  a.questions.forEach((qq, i) => {
    const t = topics.get(qq.topic) ?? { correct: 0, total: 0 };
    t.total++;
    if (answers[i] === qq.answer) {
      t.correct++;
      correct++;
    }
    topics.set(qq.topic, t);
  });
  return {
    assessmentId: a.id,
    pct: Math.round((correct / a.questions.length) * 100),
    correct,
    total: a.questions.length,
    takenOn: "Today",
    seconds,
    topics: [...topics].map(([topic, v]) => ({ topic, ...v })),
  };
}

export const levelFromPct = (pct: number): Level => (pct >= 95 ? 4 : pct >= 85 ? 3 : pct >= 70 ? 2 : 1);

/* ---------- matching ---------- */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();

const interestWords: Record<string, string[]> = {
  "machine learning": ["machine learning", "ai ", "artificial", "research"],
  robotics: ["robot", "iot", "hardware", "embedded"],
  entrepreneurship: ["startup", "pitch", "business", "venture"],
  photography: ["photo", "media"],
  "data engineering": ["data engineer", "etl", "pipeline", "cloud"],
};

export type Match = {
  opp: Opportunity;
  score: number;
  parts: { skills: number; interests: number; quals: number };
  matched: { name: string; verified: boolean }[];
  missing: string[];
  interests: string[];
};

export function computeMatch(opp: Opportunity, skills: Skill[], interests: string[]): Match {
  const usable = skills.filter((s) => s.status !== "rejected");
  const matched: Match["matched"] = [];
  const missing: string[] = [];
  let weight = 0;
  for (const need of opp.skills) {
    const n = norm(need);
    const have = usable.find((s) => {
      const h = norm(s.name);
      return h.length > 2 && (n === h || n.includes(h) || h.includes(n));
    });
    if (have) {
      matched.push({ name: have.name, verified: have.status === "verified" });
      weight += have.status === "verified" ? 1 : 0.6;
    } else missing.push(need);
  }
  const skillsPct = opp.skills.length ? Math.round((weight / opp.skills.length) * 100) : 0;

  const text = norm(`${opp.title} ${opp.summary} ${opp.skills.join(" ")} ${opp.description.join(" ")}`) + " ";
  const hit = interests.filter((i) => (interestWords[norm(i)] ?? [norm(i)]).some((w) => text.includes(w)));
  const interestsPct = interests.length ? Math.min(100, Math.round((hit.length / Math.min(interests.length, 2)) * 100)) : 0;

  const quals = opp.eligibility.length
    ? Math.round((opp.eligibility.filter((e) => e.met).length / opp.eligibility.length) * 100)
    : 100;

  const score = Math.min(96, Math.round(skillsPct * 0.5 + interestsPct * 0.2 + quals * 0.3));
  return {
    opp,
    score,
    parts: { skills: skillsPct, interests: interestsPct, quals },
    matched,
    missing,
    interests: hit,
  };
}

export const MATCH_MIN = 45;

/** Only open opportunities the student is eligible for are recommended; the rest can still be browsed in Career. */
export function allMatches(skills: Skill[], interests: string[]): Match[] {
  return opportunities
    .filter((o) => isOpen(o) && o.eligibility.every((e) => e.met))
    .map((o) => computeMatch(o, skills, interests))
    .filter((m) => m.score >= MATCH_MIN)
    .sort((a, b) => b.score - a.score);
}

export const matchTone = (score: number) =>
  score >= 80
    ? { label: "Strong match", text: "text-emerald-700", ring: "stroke-emerald-500", bg: "bg-emerald-50" }
    : score >= 65
      ? { label: "Good match", text: "text-brand-700", ring: "stroke-brand-500", bg: "bg-brand-50" }
      : { label: "Partial match", text: "text-amber-700", ring: "stroke-amber-500", bg: "bg-amber-50" };

/* ---------- completeness ---------- */

export type View =
  | "ss"
  | "ssProfile"
  | "ssSkills"
  | "ssProjects"
  | "ssAssess"
  | "ssAssessIntro"
  | "ssAssessRun"
  | "ssAssessResult"
  | "ssMatches"
  | "ssMatch"
  | "ssEntry"
  | "ssReport";

export type Step = { id: string; label: string; hint: string; done: boolean; to: View };

export function completeness(args: {
  about: string;
  interests: string[];
  skills: Skill[];
  entries: Entry[];
  results: Record<string, Result>;
}) {
  const { about, interests, skills, entries, results } = args;
  const tech = skills.filter((s) => s.cat !== "soft");
  const soft = skills.filter((s) => s.cat === "soft");
  const steps: Step[] = [
    { id: "academic", label: "Academic information", hint: "Synced from the Registrar", done: true, to: "ssProfile" },
    { id: "about", label: "Write a short bio", hint: "At least 20 characters", done: about.trim().length >= 20, to: "ssProfile" },
    { id: "interests", label: "Add your interests", hint: "Two or more help matching", done: interests.length >= 2, to: "ssProfile" },
    { id: "tech", label: "List three technical skills", hint: "Add skills with a level", done: tech.length >= 3, to: "ssSkills" },
    { id: "soft", label: "Add two soft skills", hint: "Teamwork, leadership and more", done: soft.length >= 2, to: "ssSkills" },
    { id: "project", label: "Add a project", hint: "Show what you have built", done: entries.some((e) => e.kind === "project"), to: "ssProjects" },
    { id: "cert", label: "Add a certification", hint: "Upload the certificate as evidence", done: entries.some((e) => e.kind === "certification"), to: "ssProjects" },
    { id: "activity", label: "Add an activity or award", hint: "Clubs, teams and recognition", done: entries.some((e) => e.kind === "activity" || e.kind === "award"), to: "ssProjects" },
    { id: "verified", label: "Get one item verified", hint: "Submit evidence for review", done: [...skills, ...entries].some((x) => x.status === "verified"), to: "ssSkills" },
    { id: "resubmit", label: "Fix rejected submissions", hint: "Upload new evidence", done: ![...skills, ...entries].some((x) => x.status === "rejected"), to: "ssSkills" },
    { id: "assess", label: "Complete three assessments", hint: "Each pass verifies a skill", done: Object.keys(results).length >= 3, to: "ssAssess" },
  ];
  const done = steps.filter((s) => s.done).length;
  return { steps, done, pct: Math.round((done / steps.length) * 100) };
}

export { daysLeft };
