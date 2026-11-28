import {
  Briefcase,
  CircleCheck,
  CircleDashed,
  CircleX,
  Code,
  GraduationCap,
  Medal,
  Mic,
  Presentation,
  Search,
  Star,
  Trophy,
  type LucideIcon,
} from "@/components/icons";
import type { Attachment } from "@/services/mock/requests";

export type { Attachment };

/* ---------- dates (the app's "today" is Mon 24 Nov 2025) ---------- */

const TODAY = Date.UTC(2025, 10, 24);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const daysLeft = (iso: string) => Math.round((parse(iso) - TODAY) / 86_400_000);

export function formatDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${y === 2025 ? "" : ` ${y}`}`;
}

/** "Closes today", "4 days left", "Closed 20 Nov". */
export function deadlineLabel(iso: string) {
  const n = daysLeft(iso);
  if (n < 0) return `Closed ${formatDay(iso)}`;
  if (n === 0) return "Closes today";
  if (n === 1) return "Closes tomorrow";
  return `${n} days left`;
}

/* ---------- categories ---------- */

export type OppCategory =
  | "internship"
  | "job"
  | "workshop"
  | "hackathon"
  | "tournament"
  | "conference"
  | "competition";

export type CategoryMeta = {
  id: OppCategory;
  label: string;
  singular: string;
  icon: LucideIcon;
  tint: string;
  /** Gradient used on featured cards and detail headers. */
  gradient: string;
};

export const categories: CategoryMeta[] = [
  {
    id: "internship",
    label: "Internships",
    singular: "Internship",
    icon: GraduationCap,
    tint: "bg-violet-50 text-violet-700",
    gradient: "from-violet-600 to-violet-800",
  },
  {
    id: "job",
    label: "Jobs",
    singular: "Job",
    icon: Briefcase,
    tint: "bg-brand-50 text-brand-700",
    gradient: "from-brand-600 to-brand-900",
  },
  {
    id: "workshop",
    label: "Workshops",
    singular: "Workshop",
    icon: Presentation,
    tint: "bg-teal-50 text-teal-700",
    gradient: "from-teal-600 to-teal-800",
  },
  {
    id: "hackathon",
    label: "Hackathons",
    singular: "Hackathon",
    icon: Code,
    tint: "bg-sky-50 text-sky-700",
    gradient: "from-sky-600 to-sky-800",
  },
  {
    id: "tournament",
    label: "Tournaments",
    singular: "Tournament",
    icon: Trophy,
    tint: "bg-amber-50 text-amber-800",
    gradient: "from-amber-500 to-amber-700",
  },
  {
    id: "conference",
    label: "Conferences",
    singular: "Conference",
    icon: Mic,
    tint: "bg-rose-50 text-rose-700",
    gradient: "from-rose-600 to-rose-800",
  },
  {
    id: "competition",
    label: "Competitions",
    singular: "Competition",
    icon: Medal,
    tint: "bg-emerald-50 text-emerald-700",
    gradient: "from-emerald-600 to-emerald-800",
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<
  OppCategory,
  CategoryMeta
>;

/* ---------- opportunities ---------- */

export type Format = "onsite" | "online" | "hybrid";
export const formatLabel: Record<Format, string> = {
  onsite: "On-site",
  online: "Online",
  hybrid: "Hybrid",
};

export type Eligibility = { text: string; met: boolean };

export type Opportunity = {
  id: string;
  title: string;
  org: string;
  category: OppCategory;
  summary: string;
  description: string[];
  /** ISO date (yyyy-mm-dd). */
  deadline: string;
  format: Format;
  location: string;
  /** Days since it was published. */
  posted: number;
  featured?: boolean;
  paid?: boolean;
  facts: { label: string; value: string }[];
  eligibility: Eligibility[];
  skills: string[];
  howToApply: string[];
  /** What the application form asks for. */
  apply: {
    cv: "required" | "optional" | "none";
    statement?: { label: string; hint: string; required: boolean };
    availability?: boolean;
    team?: boolean;
    needs?: boolean;
  };
};

export const isOpen = (o: Opportunity) => daysLeft(o.deadline) >= 0;
export const isEligible = (o: Opportunity) => o.eligibility.every((e) => e.met);

export const opportunities: Opportunity[] = [
  {
    id: "northwind-data-intern",
    title: "Summer Data Analyst Intern",
    org: "Northwind Analytics",
    category: "internship",
    summary:
      "Work with the analytics team on dashboards and forecasting models for regional retail clients.",
    description: [
      "Join Northwind Analytics for a 10-week summer internship inside the Retail Insights team. You will clean and model sales data, build dashboards in Power BI, and help prototype demand-forecasting models used by supermarket chains across the region.",
      "Interns are paired with a senior analyst mentor, present their project to the leadership team in week 10, and the strongest performers are invited to interview for graduate roles.",
    ],
    deadline: "2025-12-15",
    format: "hybrid",
    location: "Amman · 3 days on-site",
    posted: 1,
    featured: true,
    paid: true,
    facts: [
      { label: "Duration", value: "10 weeks, from 8 Jun 2026" },
      { label: "Compensation", value: "450 JD / month" },
      { label: "Positions", value: "4 interns" },
    ],
    eligibility: [
      {
        text: "General Program student in CS, IT or IS, or a Credit Program student in AI",
        met: true,
      },
      { text: "Completed at least 60 credit hours", met: true },
      { text: "Cumulative GPA of 3.0 or higher", met: true },
    ],
    skills: ["Python", "SQL", "Data Analysis", "Power BI", "Statistics"],
    howToApply: [
      "Complete the short application form in UniBridge.",
      "Attach your up-to-date CV as a PDF.",
      "Shortlisted students are invited to a 30-minute online interview in January.",
    ],
    apply: {
      cv: "required",
      statement: {
        label: "Why do you want this internship?",
        hint: "Mention a data project you’ve worked on and what you want to learn.",
        required: true,
      },
      availability: true,
    },
  },
  {
    id: "orbit-backend-intern",
    title: "Backend Engineering Intern",
    org: "Orbit Payments",
    category: "internship",
    summary:
      "Build and ship APIs for a payments platform used by 2 million people, mentored by senior engineers.",
    description: [
      "Orbit Payments is looking for backend interns to join the Wallet squad. You will build REST endpoints in Node.js, write integration tests, and take a small feature from design to production.",
      "This is a paid, on-site internship at our Abdali office with a flexible schedule around your classes.",
    ],
    deadline: "2025-12-05",
    format: "onsite",
    location: "Abdali, Amman",
    posted: 6,
    paid: true,
    facts: [
      { label: "Duration", value: "12 weeks, part-time or full-time" },
      { label: "Compensation", value: "400 JD / month" },
      { label: "Positions", value: "2 interns" },
    ],
    eligibility: [
      { text: "General Program student in CS or IT", met: true },
      { text: "Junior or senior year (Year 3 or above)", met: true },
      {
        text: "Comfortable with a programming language such as JavaScript, Java or Python",
        met: true,
      },
    ],
    skills: ["Node.js", "SQL", "REST APIs", "Git", "Testing"],
    howToApply: [
      "Submit the form with your CV and a short motivation note.",
      "Complete a 60-minute online coding exercise sent by email.",
      "Final interview with the Wallet squad lead.",
    ],
    apply: {
      cv: "required",
      statement: {
        label: "Tell us about a project you’re proud of",
        hint: "A class, personal or team project. Explain your role and what you built.",
        required: true,
      },
      availability: true,
    },
  },
  {
    id: "ai-lab-research-assistant",
    title: "Undergraduate Research Assistant",
    org: "UniBridge AI Lab",
    category: "job",
    summary:
      "Part-time on-campus role supporting machine learning research on Arabic language models.",
    description: [
      "The AI Lab is recruiting two undergraduate research assistants for the spring semester. You will prepare datasets, run training experiments, and help document results for a publication on Arabic text classification.",
      "Hours are flexible (10 hours per week) and scheduled around your timetable. Work is supervised by Dr. Omar Nasser.",
    ],
    deadline: "2025-12-01",
    format: "onsite",
    location: "Building E · AI Lab, 3rd floor",
    posted: 5,
    paid: true,
    facts: [
      { label: "Hours", value: "10 hours / week" },
      { label: "Compensation", value: "180 JD / month" },
      { label: "Starts", value: "Spring semester 2026" },
    ],
    eligibility: [
      { text: "CS (General Program) or AI (Credit Program) student", met: true },
      { text: "Cumulative GPA of 3.5 or higher", met: true },
      { text: "Completed an introductory machine learning or data course", met: true },
    ],
    skills: ["Python", "Machine Learning", "NumPy / pandas", "Academic writing"],
    howToApply: [
      "Apply through UniBridge with your CV.",
      "Short interview with the lab supervisor on campus.",
    ],
    apply: {
      cv: "required",
      statement: {
        label: "What interests you about this research?",
        hint: "Briefly describe relevant coursework or experience.",
        required: true,
      },
      availability: true,
    },
  },
  {
    id: "levant-junior-data-engineer",
    title: "Junior Data Engineer",
    org: "Levant Telecom",
    category: "job",
    summary:
      "Full-time graduate role building data pipelines on the telecom group’s analytics platform.",
    description: [
      "Levant Telecom is hiring a Junior Data Engineer for its Data Platform team in Amman. You will build and monitor batch and streaming pipelines, improve data quality checks, and work with analysts across the business.",
      "The role includes a six-month structured onboarding program with training in cloud data tooling.",
    ],
    deadline: "2025-12-20",
    format: "onsite",
    location: "Shmeisani, Amman",
    posted: 3,
    paid: true,
    facts: [
      { label: "Type", value: "Full-time, permanent" },
      { label: "Salary", value: "900–1,100 JD / month" },
      { label: "Start date", value: "July 2026" },
    ],
    eligibility: [
      { text: "Graduating in 2026 or earlier", met: false },
      { text: "Studying CS, IT or IS (General Program), or AI or Cybersecurity (Credit Program)", met: true },
      { text: "Experience with SQL and Python", met: true },
    ],
    skills: ["SQL", "Python", "ETL pipelines", "Cloud basics", "Git"],
    howToApply: [
      "Submit your CV and a short cover note through UniBridge.",
      "Technical screening call, then a panel interview.",
    ],
    apply: {
      cv: "required",
      statement: {
        label: "Why this role?",
        hint: "Share what draws you to data engineering.",
        required: true,
      },
      availability: true,
    },
  },
  {
    id: "docker-cicd-workshop",
    title: "Hands-on Docker & CI/CD Workshop",
    org: "GDSC UniBridge",
    category: "workshop",
    summary:
      "A four-hour practical session on containerising apps and automating deployments with GitHub Actions.",
    description: [
      "Learn how to package an application into a Docker image, run it locally, and set up a CI/CD pipeline that tests and deploys on every push. The session is lab-based, so bring your own laptop.",
      "Led by two engineers from the Amman developer community. Certificates are issued to everyone who completes the exercises.",
    ],
    deadline: "2025-11-28",
    format: "onsite",
    location: "Building C · Lab C-301",
    posted: 4,
    facts: [
      { label: "Date", value: "Sat 29 Nov, 10:00 AM – 2:00 PM" },
      { label: "Cost", value: "Free" },
      { label: "Seats", value: "40 (12 left)" },
    ],
    eligibility: [
      { text: "Open to all UniBridge students", met: true },
      { text: "Basic command-line experience helps", met: true },
    ],
    skills: ["Git", "Command line", "Laptop with Docker installed"],
    howToApply: [
      "Reserve a seat with the short form.",
      "You’ll get a confirmation and setup guide by email.",
    ],
    apply: {
      cv: "none",
      statement: {
        label: "What do you hope to learn?",
        hint: "Optional. Helps the instructors tailor examples.",
        required: false,
      },
      needs: true,
    },
  },
  {
    id: "cv-linkedin-clinic",
    title: "CV & LinkedIn Clinic",
    org: "Career Services Office",
    category: "workshop",
    summary:
      "Get one-to-one feedback on your CV and LinkedIn profile from recruiters before internship season.",
    description: [
      "Book a 20-minute slot with a recruiter from partner companies who will review your CV and LinkedIn profile and suggest concrete improvements.",
      "Held online so you can join from anywhere on campus or at home.",
    ],
    deadline: "2025-11-27",
    format: "online",
    location: "Online · Microsoft Teams",
    posted: 8,
    facts: [
      { label: "Date", value: "Fri 28 Nov, 1:00 – 5:00 PM" },
      { label: "Cost", value: "Free" },
      { label: "Slots", value: "20-minute sessions" },
    ],
    eligibility: [
      { text: "Open to all UniBridge students", met: true },
      { text: "Bring a draft CV in PDF format", met: true },
    ],
    skills: ["Draft CV (PDF)"],
    howToApply: ["Request a slot with the form.", "A Teams link is sent the day before."],
    apply: {
      cv: "required",
      statement: {
        label: "What roles are you targeting?",
        hint: "Optional. e.g. data analyst internship, software engineer.",
        required: false,
      },
    },
  },
  {
    id: "smart-campus-hack",
    title: "UniBridge Hack: Smart Campus 48h",
    org: "UniBridge Innovation Hub",
    category: "hackathon",
    summary:
      "Build a solution that improves campus life in 48 hours. Teams of 3–4, mentors on site, 3,000 JD in prizes.",
    description: [
      "Form a team and prototype an idea that makes campus smarter: energy use, navigation, study spaces, accessibility or anything you can demo. Mentors from industry will coach teams throughout the weekend.",
      "Meals and drinks are provided. Teams present a 5-minute demo to a panel of judges on Sunday afternoon.",
    ],
    deadline: "2025-12-08",
    format: "onsite",
    location: "Building E · Innovation Hall",
    posted: 2,
    featured: true,
    facts: [
      { label: "Dates", value: "12–14 Dec 2025" },
      { label: "Prizes", value: "3,000 JD total" },
      { label: "Team size", value: "3–4 students" },
    ],
    eligibility: [
      { text: "Currently enrolled UniBridge student, any program", met: true },
      { text: "Team of 3–4 (you can apply solo and be matched)", met: true },
    ],
    skills: ["Any programming language", "UI design", "Pitching", "Hardware / IoT (optional)"],
    howToApply: [
      "Apply as an individual or register your team.",
      "Accepted teams receive a briefing on 10 Dec.",
    ],
    apply: {
      cv: "none",
      statement: {
        label: "What would you like to build?",
        hint: "Optional. Share an idea or the skills you bring.",
        required: false,
      },
      team: true,
    },
  },
  {
    id: "fintech-jordan-hackathon",
    title: "Fintech Jordan Hackathon",
    org: "Amman Tech Hub",
    category: "hackathon",
    summary: "A 36-hour fintech challenge with real banking APIs and mentors from local banks.",
    description: [
      "Teams build prototypes using sandbox banking APIs to solve everyday money problems for young people. Winners join an accelerator program.",
      "Registration for this edition has now closed.",
    ],
    deadline: "2025-11-20",
    format: "hybrid",
    location: "Amman Tech Hub · Remote option",
    posted: 24,
    facts: [
      { label: "Dates", value: "28–29 Nov 2025" },
      { label: "Prizes", value: "5,000 JD + accelerator" },
      { label: "Team size", value: "2–5 students" },
    ],
    eligibility: [{ text: "University students in Jordan", met: true }],
    skills: ["APIs", "Web or mobile development", "Product thinking"],
    howToApply: ["Registration is closed for this edition."],
    apply: { cv: "none", team: true },
  },
  {
    id: "inter-uni-basketball",
    title: "Inter-University Basketball Tournament",
    org: "Student Sports Union",
    category: "tournament",
    summary: "Represent UniBridge in the 5-a-side basketball league against 8 universities.",
    description: [
      "Tryouts are held on campus and the final squad of 10 players will represent UniBridge across five match days in December and January.",
      "Training sessions run twice a week in the evening. Kit and transport to away games are provided.",
    ],
    deadline: "2025-12-03",
    format: "onsite",
    location: "Main Sports Hall",
    posted: 7,
    facts: [
      { label: "Tryouts", value: "Thu 4 Dec, 5:00 PM" },
      { label: "Season", value: "Dec 2025 – Jan 2026" },
      { label: "Squad", value: "10 players" },
    ],
    eligibility: [
      { text: "Currently enrolled full-time student", met: true },
      { text: "Medical clearance from the university clinic", met: true },
    ],
    skills: ["Basketball experience", "Team player", "Availability on evenings"],
    howToApply: ["Register for tryouts with the form.", "Bring your own sports shoes."],
    apply: {
      cv: "none",
      statement: {
        label: "Playing experience",
        hint: "Position, teams you’ve played in, years of experience.",
        required: true,
      },
      needs: true,
    },
  },
  {
    id: "chess-open",
    title: "Campus Chess Open Championship",
    org: "University Chess Club",
    category: "tournament",
    summary:
      "A Swiss-system chess tournament open to all students, from beginners to club players.",
    description: [
      "Seven rounds over two weekends, rapid format. Trophies for the top three and best newcomer.",
      "Registration has closed because the tournament is full.",
    ],
    deadline: "2025-11-18",
    format: "onsite",
    location: "Student Center · Hall 2",
    posted: 20,
    facts: [
      { label: "Dates", value: "22–23 & 29–30 Nov" },
      { label: "Format", value: "Rapid, 7 rounds" },
      { label: "Entry", value: "Free" },
    ],
    eligibility: [{ text: "Open to all UniBridge students", met: true }],
    skills: ["Chess"],
    howToApply: ["Registration is closed."],
    apply: { cv: "none" },
  },
  {
    id: "ai-data-summit",
    title: "Jordan AI & Data Summit 2026",
    org: "Digital Economy Forum",
    category: "conference",
    summary:
      "Two days of talks and workshops on applied AI. Discounted student passes and a student poster track.",
    description: [
      "The summit brings together engineers, researchers and founders to share how AI and data are being used in banking, health and government in the region.",
      "Students can attend at a reduced rate and present a poster in the student research track. Travel support is available for a limited number of applicants.",
    ],
    deadline: "2026-01-10",
    format: "onsite",
    location: "King Hussein Business Park, Amman",
    posted: 9,
    facts: [
      { label: "Dates", value: "5–6 Feb 2026" },
      { label: "Student pass", value: "25 JD (normally 120 JD)" },
      { label: "Capacity", value: "300 student seats" },
    ],
    eligibility: [{ text: "Open to all UniBridge students", met: true }],
    skills: ["Interest in AI and data"],
    howToApply: [
      "Apply for a student pass with the form.",
      "Passes are confirmed by email within a week.",
    ],
    apply: {
      cv: "optional",
      statement: {
        label: "Why do you want to attend?",
        hint: "Optional. Mention any sessions you’re excited about.",
        required: false,
      },
      needs: true,
    },
  },
  {
    id: "ieee-student-conference",
    title: "IEEE Student Research Conference",
    org: "IEEE UniBridge Chapter",
    category: "conference",
    summary:
      "Present your undergraduate research to peers and get feedback from faculty reviewers.",
    description: [
      "A one-day virtual conference where undergraduates present 10-minute talks. Submit a 2-page abstract for review. Selected projects are published in the chapter’s proceedings.",
      "Great first step if you’re considering graduate study or a research career.",
    ],
    deadline: "2025-12-12",
    format: "online",
    location: "Online · Zoom",
    posted: 12,
    facts: [
      { label: "Date", value: "Sat 20 Dec 2025" },
      { label: "Talk length", value: "10 minutes + Q&A" },
      { label: "Cost", value: "Free" },
    ],
    eligibility: [
      { text: "Undergraduate student in the General Program or the Credit Program", met: true },
      { text: "Work supervised by a faculty member", met: true },
    ],
    skills: ["Technical writing", "Presentation skills"],
    howToApply: [
      "Attach your 2-page abstract as a PDF.",
      "Reviewers reply by 15 Dec with acceptance decisions.",
    ],
    apply: {
      cv: "required",
      statement: {
        label: "Project summary",
        hint: "In a few sentences, describe your research question and approach.",
        required: true,
      },
    },
  },
  {
    id: "sustainable-cities-case",
    title: "National Case Competition: Sustainable Cities",
    org: "Jordan Innovation Council",
    category: "competition",
    summary:
      "Teams of 3 solve a real urban sustainability challenge and pitch to a panel of city planners.",
    description: [
      "You will receive a real case on public transport, waste or energy in Amman and have two weeks to develop a recommendation. Finalists pitch live in front of city planners and sustainability experts.",
      "The winning team receives 2,500 JD and a mentoring session with the Greater Amman Municipality.",
    ],
    deadline: "2025-12-18",
    format: "hybrid",
    location: "Amman · Final on-site",
    posted: 4,
    featured: true,
    facts: [
      { label: "Final", value: "17 Jan 2026" },
      { label: "Prize", value: "2,500 JD" },
      { label: "Team size", value: "3 students" },
    ],
    eligibility: [
      { text: "Undergraduate student at a Jordanian university", met: true },
      { text: "Team of 3 from any program (you can apply solo and be matched)", met: true },
    ],
    skills: ["Research", "Data analysis", "Presentation", "Teamwork"],
    howToApply: [
      "Register as an individual or a team.",
      "The case brief is released to accepted teams on 22 Dec.",
    ],
    apply: {
      cv: "none",
      statement: {
        label: "What strengths do you bring?",
        hint: "Optional. Helps with team matching.",
        required: false,
      },
      team: true,
    },
  },
  {
    id: "startup-pitch",
    title: "Campus Startup Pitch Competition",
    org: "Entrepreneurship Center",
    category: "competition",
    summary: "Pitch your startup idea in three minutes for seed funding and incubation space.",
    description: [
      "Student founders pitched ideas to a panel of investors for seed grants and a place in the campus incubator.",
      "Applications for this round have closed. Follow the Entrepreneurship Center for the next call.",
    ],
    deadline: "2025-11-15",
    format: "onsite",
    location: "Building A · Auditorium",
    posted: 28,
    facts: [
      { label: "Pitch day", value: "22 Nov 2025" },
      { label: "Seed grants", value: "Up to 3,000 JD" },
      { label: "Format", value: "3-minute pitch" },
    ],
    eligibility: [{ text: "Currently enrolled UniBridge student", met: true }],
    skills: ["Pitching", "Business modelling"],
    howToApply: ["Applications are closed."],
    apply: { cv: "none", team: true },
  },
];

export const opportunityById = Object.fromEntries(opportunities.map((o) => [o.id, o])) as Record<
  string,
  Opportunity
>;

/* ---------- applications ---------- */

export type AppStatus = "submitted" | "under_review" | "shortlisted" | "accepted" | "not_selected";

export const appStatusOrder: AppStatus[] = [
  "submitted",
  "under_review",
  "shortlisted",
  "accepted",
  "not_selected",
];

export const appStatusMeta: Record<
  AppStatus,
  { label: string; icon: LucideIcon; pill: string; dot: string; description: string }
> = {
  submitted: {
    label: "Submitted",
    icon: CircleDashed,
    pill: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-400",
    description: "Received. The organization hasn’t opened it yet.",
  },
  under_review: {
    label: "Under review",
    icon: Search,
    pill: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
    description: "The organization is reviewing your application.",
  },
  shortlisted: {
    label: "Shortlisted",
    icon: Star,
    pill: "bg-violet-50 text-violet-800 ring-violet-200",
    dot: "bg-violet-500",
    description: "You’re through to the next stage.",
  },
  accepted: {
    label: "Accepted",
    icon: CircleCheck,
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
    description: "Congratulations, you’ve been accepted.",
  },
  not_selected: {
    label: "Not selected",
    icon: CircleX,
    pill: "bg-rose-50 text-rose-800 ring-rose-200",
    dot: "bg-rose-400",
    description: "The organization decided not to move forward this time.",
  },
};

export type ApplicationUpdate = { id: string; at: string; title: string; body?: string };

export type Answers = {
  phone: string;
  availability?: string;
  participation?: "individual" | "team";
  teamName?: string;
  statement?: string;
  needs?: string;
};

export type Application = {
  id: string;
  opportunityId: string;
  /** e.g. "Sat 22 Nov · 9:14 PM" */
  submitted: string;
  submittedShort: string;
  /** Minutes since submission. */
  age: number;
  status: AppStatus;
  /** Newest last. */
  updates: ApplicationUpdate[];
  answers: Answers;
  documents: Attachment[];
  /** Set when there is an update the student hasn't opened yet. */
  unread?: boolean;
};

export const initialApplications: Application[] = [
  {
    id: "APP-1050",
    opportunityId: "ai-lab-research-assistant",
    submitted: "Today · 8:12 AM",
    submittedShort: "Today",
    age: 90,
    status: "submitted",
    updates: [
      {
        id: "u1",
        at: "Today · 8:12 AM",
        title: "Application submitted",
        body: "Your application was sent to the AI Lab.",
      },
    ],
    answers: {
      phone: "+962 79 555 0142",
      availability: "Immediately",
      statement:
        "I completed Machine Learning with an A and built a Naive Bayes classifier for Arabic news headlines as my course project. I’d like to learn how research experiments are designed and documented.",
    },
    documents: [{ name: "Layla_Haddad_CV.pdf", kind: "pdf", size: "186 KB" }],
  },
  {
    id: "APP-1042",
    opportunityId: "orbit-backend-intern",
    submitted: "Fri 21 Nov · 4:30 PM",
    submittedShort: "21 Nov",
    age: 4300,
    status: "under_review",
    unread: true,
    updates: [
      { id: "u1", at: "Fri 21 Nov · 4:30 PM", title: "Application submitted" },
      {
        id: "u2",
        at: "Mon 24 Nov · 8:45 AM",
        title: "Under review",
        body: "The Orbit engineering team has started reviewing applications. Expect an email about the coding exercise within 5 days.",
      },
    ],
    answers: {
      phone: "+962 79 555 0142",
      availability: "From January 2026",
      statement:
        "My database systems project is a REST API for course scheduling written in Node.js with PostgreSQL. I wrote the integration tests and the CI pipeline, and I want to work on real production systems.",
    },
    documents: [
      { name: "Layla_Haddad_CV.pdf", kind: "pdf", size: "186 KB" },
      { name: "transcript_fall2025.pdf", kind: "pdf", size: "240 KB" },
    ],
  },
  {
    id: "APP-1038",
    opportunityId: "docker-cicd-workshop",
    submitted: "Wed 19 Nov · 11:05 AM",
    submittedShort: "19 Nov",
    age: 7300,
    status: "accepted",
    updates: [
      { id: "u1", at: "Wed 19 Nov · 11:05 AM", title: "Application submitted" },
      {
        id: "u2",
        at: "Wed 19 Nov · 11:07 AM",
        title: "Seat confirmed",
        body: "Your seat is reserved for Sat 29 Nov, 10:00 AM in Lab C-301. Bring a charged laptop with Docker installed. Setup guide sent to l.haddad@unibridge.edu.",
      },
    ],
    answers: {
      phone: "+962 79 555 0142",
      statement: "I want to automate deployments for my capstone project.",
      needs: "Vegetarian lunch, please.",
    },
    documents: [],
  },
  {
    id: "APP-1031",
    opportunityId: "fintech-jordan-hackathon",
    submitted: "Mon 17 Nov · 7:20 PM",
    submittedShort: "17 Nov",
    age: 9900,
    status: "shortlisted",
    unread: true,
    updates: [
      { id: "u1", at: "Mon 17 Nov · 7:20 PM", title: "Application submitted" },
      {
        id: "u2",
        at: "Wed 19 Nov · 2:00 PM",
        title: "Under review",
      },
      {
        id: "u3",
        at: "Sun 23 Nov · 10:30 AM",
        title: "Shortlisted for the finals",
        body: "Team “Null Pointers” is one of 20 teams invited to the on-site final. Check-in opens at 9:00 AM on Fri 28 Nov at Amman Tech Hub.",
      },
    ],
    answers: {
      phone: "+962 79 555 0142",
      participation: "team",
      teamName: "Null Pointers",
      statement: "We want to build a budgeting tool for students using open banking APIs.",
    },
    documents: [],
  },
  {
    id: "APP-1019",
    opportunityId: "startup-pitch",
    submitted: "Thu 6 Nov · 1:10 PM",
    submittedShort: "6 Nov",
    age: 26000,
    status: "not_selected",
    updates: [
      { id: "u1", at: "Thu 6 Nov · 1:10 PM", title: "Application submitted" },
      { id: "u2", at: "Mon 10 Nov · 9:00 AM", title: "Under review" },
      {
        id: "u3",
        at: "Fri 14 Nov · 4:00 PM",
        title: "Not selected",
        body: "We received many strong applications and could only invite 12 teams to pitch. We encourage you to apply again in the spring round.",
      },
    ],
    answers: {
      phone: "+962 79 555 0142",
      participation: "individual",
      statement: "A marketplace for second-hand textbooks between students.",
    },
    documents: [],
  },
];

/** Sequential application IDs; the highest seeded ID is APP-1050. */
export function nextApplicationId(list: Application[]) {
  const max = list.reduce((n, a) => Math.max(n, Number(a.id.replace("APP-", "")) || 0), 1050);
  return `APP-${max + 1}`;
}

export type ApplicationInput = {
  opportunityId: string;
  answers: Answers;
  documents: Attachment[];
};

export function buildApplication(input: ApplicationInput, id: string): Application {
  const at = `Today · ${new Date()
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\u202f/g, " ")}`;
  const org = opportunityById[input.opportunityId]?.org ?? "the organization";
  return {
    id,
    opportunityId: input.opportunityId,
    submitted: at,
    submittedShort: "Today",
    age: 0,
    status: "submitted",
    updates: [
      {
        id: "u1",
        at,
        title: "Application submitted",
        body: `Your application was sent to ${org}.`,
      },
    ],
    answers: input.answers,
    documents: input.documents,
  };
}

export function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
