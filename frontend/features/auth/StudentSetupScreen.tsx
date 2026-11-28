
import type { SubmitEvent } from "@/components/native";
import { useState } from "react";
import {
  Fingerprint,
  GraduationCap,
  IdCard,
  Lock,
  Mail,
  Plus,
  UserRound,
  X,
} from "@/components/icons";
import { AuthLayout, ScreenTitle } from "@/components/AuthLayout";
import { Button, TextLink } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { Alert } from "@/components/Feedback";
import { PasswordField, TextField } from "@/components/Field";
import { TagInput } from "@/components/TagInput";
import { Pressable, Text, View } from "@/components/native";
import { student } from "@/features/student/data";
import {
  AuthError,
  type AuthErrorCode,
  type StudentLookupRequest,
  type ProjectEntry,
  type StudentLookup,
  type StudentRecord,
  type StudentSetupInput,
} from "@/services/auth";

export type SetupPreset =
  | "default"
  | "review"
  | "notFound"
  | "alreadySetup"
  | "notStudent"
  | "saving";

const PRESET_RECORD: StudentRecord = {
  fullName: student.name,
  email: student.email,
  studentCode: student.id,
  program: student.program,
  specialization: "Computer Science (CS)",
  academicYear: student.year,
  skills: ["Python", "SQL"],
  interests: [],
  projects: [],
  achievements: [],
};

type Failure = Extract<
  AuthErrorCode,
  | "not_found"
  | "already_onboarded"
  | "not_a_student"
  | "setup_expired"
  | "invalid_activation"
  | "activation_expired"
  | "invalid_profile"
  | "network"
  | "server"
  | "account_locked"
>;

const toFailure = (e: unknown): Failure => {
  const c = e instanceof AuthError ? e.code : "server";

  return c === "not_found" ||
    c === "already_onboarded" ||
    c === "not_a_student" ||
    c === "setup_expired" ||
    c === "invalid_activation" ||
    c === "activation_expired" ||
    c === "invalid_profile" ||
    c === "network" ||
    c === "account_locked"
    ? c
    : "server";
};

const presetFailure = (p: SetupPreset): Failure | null =>
  p === "notFound"
    ? "not_found"
    : p === "alreadySetup"
      ? "already_onboarded"
      : p === "notStudent"
        ? "not_a_student"
        : null;

export function StudentSetupScreen({
  preset = "default",
  onBack,
  onLookup,
  onSave,
  onSignIn,
}: {
  preset?: SetupPreset;
  onBack: () => void;
  onLookup: (req: StudentLookupRequest) => Promise<StudentLookup>;
  onSave: (setupToken: string, input: StudentSetupInput) => Promise<void>;
  onSignIn: () => void;
}) {
  const presetReview = preset === "review" || preset === "saving";

  const [lookup, setLookup] = useState<StudentLookup | null>(
    presetReview ? { setupToken: "preview", record: PRESET_RECORD } : null,
  );

  const [email, setEmail] = useState(preset === "default" ? "" : "layla.haddad@unibridge.edu");
  const [code, setCode] = useState(preset === "default" ? "" : student.id);
  const [activationCode, setActivationCode] = useState(
    preset === "default" ? "" : "UB2026",
  );
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    code?: string;
    activationCode?: string;
  }>({});
  const [finding, setFinding] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(presetFailure(preset));

  const [skills, setSkills] = useState<string[]>(lookup?.record.skills ?? []);
  const [interests, setInterests] = useState<string[]>(lookup?.record.interests ?? []);
  const [projects, setProjects] = useState<ProjectEntry[]>(lookup?.record.projects ?? []);
  const [achievements, setAchievements] = useState<string[]>(
    lookup?.record.achievements.map((a) => a.title) ?? [],
  );

  const [program, setProgram] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [password, setPassword] = useState("");

  const [confirmed, setConfirmed] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [saving, setSaving] = useState(preset === "saving");

  async function find(req: StudentLookupRequest) {
    setFailure(null);
    setFinding(true);

    try {
      const found = await onLookup(req);

      setLookup(found);
      setSkills(found.record.skills);
      setInterests(found.record.interests);
      setProjects(found.record.projects);
      setAchievements(found.record.achievements.map((a) => a.title));
    } catch (e) {
      setFailure(toFailure(e));
    } finally {
      setFinding(false);
    }
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();

    if (!lookup) {
      if (finding) return;

      setSubmitted(true);

      const errs = {
        email: !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
          ? "Enter a valid institutional email."
          : undefined,
        code: !code.trim() ? "Enter your student ID code." : undefined,
        activationCode: !activationCode.trim()
          ? "Enter your activation code."
          : activationCode.trim().length < 6 || activationCode.trim().length > 20
            ? "Activation codes must be 6–20 characters."
          : undefined,
      };

      setErrors(errs);

      if (errs.email || errs.code || errs.activationCode) return;

      return find({
        institutionalEmail: email.trim(),
        userCode: code.trim(),
        activationCode: activationCode.trim(),
      });
    }

    if (saving) return;

    if (password.length < 8 || !program.trim() || !specialization.trim() || !academicYear.trim()) {
      setFailure("invalid_profile");
      return;
    }

    if (!confirmed) {
      setConfirmError(true);
      return;
    }

    setFailure(null);
    setSaving(true);

    try {
      await onSave(lookup.setupToken, {
        password,
        program,
        specialization,
        academicYear,
        skills,
        interests,
        projects,
        achievements: achievements.map((title) => ({ title })),
      });
    } catch (err) {
      setFailure(toFailure(err));
      setSaving(false);
    }
  }

  function restart() {
    setLookup(null);
    setFailure(null);
    setConfirmed(false);
    setConfirmError(false);
    setProgram("");
    setSpecialization("");
    setAcademicYear("");
    setPassword("");
    setActivationCode("");
  }

  const record = lookup?.record;

  return (
    <AuthLayout
      onBack={lookup && !saving ? restart : onBack}
      onSubmit={submit}
      headerTitle={record ? "Account setup" : undefined}
      footer={
        <Button
          type="submit"
          loading={record ? saving : finding}
          loadingText={record ? "Saving…" : "Looking you up…"}
        >
          {record ? "Save and continue" : "Find my record"}
        </Button>
      }
    >
      {!record ? (
        <>
          <View className="pt-2">
            <ScreenTitle
              title="Set up your account"
              subtitle="Enter your registered institutional email, student ID, and the activation code provided by your university."
            />
          </View>

          <View className="mt-6 space-y-3 empty:hidden">
            {failure === "not_found" && (
              <Alert tone="error" title="No student record found">
                Check your institutional email, student ID, and activation code.
              </Alert>
            )}

            {(failure === "invalid_activation" || failure === "activation_expired") && (
              <Alert
                tone="error"
                title={failure === "activation_expired" ? "Activation code expired" : "Invalid activation code"}
              >
                {failure === "activation_expired"
                  ? "Request a new activation code from your university."
                  : "Check the activation code and try again. An activation code remains valid until setup is completed."}
              </Alert>
            )}

            {failure === "already_onboarded" && (
              <Alert
                tone="info"
                title="Your account is already set up"
                action={<TextLink onPress={onSignIn}>Go to sign in</TextLink>}
              >
                You’ve completed setup before, so you can sign in directly.
              </Alert>
            )}

            {failure === "not_a_student" && (
              <Alert
                tone="warning"
                title="Account setup is for students"
                action={<TextLink onPress={onSignIn}>Go to sign in</TextLink>}
              >
                Professors, employees and administrators sign in with their ID code.
              </Alert>
            )}

            {failure === "account_locked" && (
              <Alert tone="warning" title="Temporarily locked">
                Too many unsuccessful attempts. Try again in 15 minutes.
              </Alert>
            )}

            {failure === "network" && (
              <Alert tone="error" title="Can’t reach UniBridge">
                Check your connection and try again.
              </Alert>
            )}

            {failure === "server" && (
              <Alert tone="error" title="Something went wrong on our side">
                Please try again in a moment.
              </Alert>
            )}
          </View>

          <View className="mt-6 space-y-4">
            <TextField
              label="Institutional email"
              icon={Mail}
              placeholder="name@unibridge.edu"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (failure === "not_found") setFailure(null);
                if (submitted) {
                  setErrors((prev) => ({
                    ...prev,
                    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.trim())
                      ? "Enter a valid institutional email."
                      : undefined,
                  }));
                }
              }}
              error={errors.email}
              disabled={finding}
            />

            <TextField
              label="Student ID code"
              icon={Fingerprint}
              placeholder="e.g. 20231457"
              autoCapitalize="characters"
              autoCorrect={false}
              value={code}
              onChangeText={(t) => {
                setCode(t);
                if (failure === "not_found") setFailure(null);
                if (submitted) {
                  setErrors((prev) => ({
                    ...prev,
                    code: !t.trim() ? "Enter your student ID code." : undefined,
                  }));
                }
              }}
              error={errors.code}
              disabled={finding}
            />

            <TextField
              label="Activation code"
              icon={Lock}
              placeholder="Enter your university activation code"
              autoCapitalize="characters"
              autoCorrect={false}
              value={activationCode}
              onChangeText={(t) => {
                setActivationCode(t);
                if (failure === "not_found") setFailure(null);
                if (submitted) {
                  setErrors((prev) => ({
                    ...prev,
                    activationCode: !t.trim()
                      ? "Enter your activation code."
                      : t.trim().length < 6 || t.trim().length > 20
                        ? "Activation codes must be 6–20 characters."
                      : undefined,
                  }));
                }
              }}
              error={errors.activationCode}
              disabled={finding}
            />
          </View>
        </>
      ) : (
        <>
          <View className="pt-2">
            <ScreenTitle
              title="Review your record"
              subtitle="Your identity details are retrieved from the university database. Complete your academic information and profile below."
            />
          </View>

          {(failure === "setup_expired" ||
            failure === "already_onboarded" ||
            failure === "invalid_activation" ||
            failure === "activation_expired" ||
            failure === "invalid_profile" ||
            failure === "network" ||
            failure === "server") && (
            <View className="mt-5">
              {failure === "invalid_profile" ? (
                <Alert tone="error" title="Review your profile">
                  Enter a password of at least 8 characters and complete all academic information. Check project and achievement details.
                </Alert>
              ) : failure === "already_onboarded" ? (
                <Alert
                  tone="info"
                  title="Your account is already set up"
                  action={<TextLink onPress={onSignIn}>Go to sign in</TextLink>}
                >
                  Sign in to your existing student account instead.
                </Alert>
              ) : failure === "invalid_activation" || failure === "activation_expired" ? (
                <Alert
                  tone="error"
                  title={failure === "activation_expired" ? "Activation code expired" : "Activation code already used"}
                  action={<TextLink onPress={restart}>Start again</TextLink>}
                >
                  Request a new activation code from your university and start setup again.
                </Alert>
              ) : failure === "setup_expired" ? (
                <Alert
                  tone="warning"
                  title="Your setup session expired"
                  action={<TextLink onPress={restart}>Start again</TextLink>}
                >
                  For your security, setup sessions are short. Nothing was saved.
                </Alert>
              ) : failure === "network" ? (
                <Alert tone="error" title="Can’t reach UniBridge">
                  Your changes are still here. Check your connection and save again.
                </Alert>
              ) : (
                <Alert tone="error" title="We couldn’t save your profile">
                  Please try again in a moment.
                </Alert>
              )}
            </View>
          )}

          <View className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <View className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
              <Lock className="size-3.5 text-slate-500" aria-hidden />
              <Text className="text-[12px] font-semibold tracking-[0.06em] text-slate-500 uppercase">
                Verified university identity
              </Text>
            </View>

            <View className="divide-y divide-slate-100 px-4">
              <Fact icon={UserRound} label="Full name" value={record.fullName} />
              <Fact icon={Mail} label="Institutional email" value={record.email} />
              <Fact icon={IdCard} label="Student ID" value={record.studentCode} />
            </View>
          </View>

          <View className="mt-7">
            <Text className="text-[15px] font-semibold text-slate-900">
              Create your password
            </Text>
            <Text className="mt-1 text-[13px] leading-5 text-slate-500">
              Use at least 8 characters. You’ll use this password to sign in.
            </Text>
          </View>

          <View className="mt-4">
            <PasswordField
              label="Password"
              placeholder="Create a password"
              value={password}
              onChangeText={setPassword}
              disabled={saving}
            />
          </View>

          <View className="mt-7">
            <Text className="text-[15px] font-semibold text-slate-900">
              Academic information
            </Text>
            <Text className="mt-1 text-[13px] leading-5 text-slate-500">
              Tell us about your academic background. These details are self-reported
              and can be updated later.
            </Text>
          </View>

          <View className="mt-4 space-y-4">
            <TextField
              label="Academic program"
              icon={GraduationCap}
              placeholder="e.g. General Program"
              value={program}
              onChangeText={setProgram}
              disabled={saving}
            />

            <TextField
              label="Specialization"
              icon={GraduationCap}
              placeholder="e.g. Computer Science"
              value={specialization}
              onChangeText={setSpecialization}
              disabled={saving}
            />

            <TextField
              label="Academic year"
              icon={GraduationCap}
              placeholder="e.g. Third Year"
              value={academicYear}
              onChangeText={setAcademicYear}
              disabled={saving}
            />
          </View>

          <View className="mt-7">
            <Text className="text-[17px] font-bold tracking-tight text-slate-900">
              Complete your profile
            </Text>
            <Text className="mt-1 text-[13.5px] leading-5 text-slate-500">
              Optional, and you can change these later from your profile.
            </Text>
          </View>

          <View className="mt-5 space-y-6">
            <TagInput
              label="Skills"
              placeholder="e.g. Python"
              items={skills}
              onChange={setSkills}
              max={12}
              disabled={saving}
            />

            <TagInput
              label="Technical interests"
              placeholder="e.g. Machine Learning"
              items={interests}
              onChange={setInterests}
              max={10}
              disabled={saving}
            />

            <ProjectsEditor
              projects={projects}
              onChange={setProjects}
              disabled={saving}
            />

            <TagInput
              label="Achievements"
              placeholder="e.g. Hackathon finalist 2025"
              items={achievements}
              onChange={setAchievements}
              max={10}
              disabled={saving}
            />
          </View>

          <View className="mt-6">
            <Checkbox
              label="I confirm my university identity details are correct and my academic information is accurate."
              checked={confirmed}
              onChange={(v) => {
                setConfirmed(v);
                if (v) setConfirmError(false);
              }}
            />

            {confirmError && (
              <Text className="mt-1 text-[13px] text-red-600">
                Confirm your details to continue.
              </Text>
            )}
          </View>
        </>
      )}
    </AuthLayout>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <View className="flex items-center gap-3 py-3">
      <Icon className="size-[18px] shrink-0 text-slate-400" aria-hidden />
      <View className="min-w-0 flex-1">
        <Text className="text-[12px] text-slate-500">{label}</Text>
        <Text className="text-[14.5px] font-medium text-slate-900">{value}</Text>
      </View>
    </View>
  );
}

const MAX_PROJECTS = 6;

function ProjectsEditor({
  projects,
  onChange,
  disabled,
}: {
  projects: ProjectEntry[];
  onChange: (p: ProjectEntry[]) => void;
  disabled?: boolean;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string>();

  function add() {
    const t = title.trim();

    if (t.length < 2) return setError("Give the project a title.");

    if (projects.some((p) => p.title.toLowerCase() === t.toLowerCase())) {
      return setError(`“${t}” is already added.`);
    }

    if (projects.length >= MAX_PROJECTS) {
      return setError(`You can add up to ${MAX_PROJECTS} projects.`);
    }

    onChange([...projects, { title: t, description: description.trim() }]);
    setTitle("");
    setDescription("");
    setError(undefined);
  }

  return (
    <View className="space-y-3">
      <Text className="text-[15px] font-semibold text-slate-900">
        Projects
      </Text>

      <TextField
        label="Project title"
        placeholder="e.g. Student Management System"
        value={title}
        onChangeText={setTitle}
        disabled={disabled}
      />

      <TextField
        label="Description"
        placeholder="Briefly describe your project"
        value={description}
        onChangeText={setDescription}
        disabled={disabled}
      />

      {error && (
        <Text className="text-[13px] text-red-600">{error}</Text>
      )}

      <Button
        type="button"
        onPress={add}
        disabled={disabled || projects.length >= MAX_PROJECTS}
      >
        <Plus className="size-4" aria-hidden />
        Add project
      </Button>

      {projects.map((project, index) => (
        <View
          key={`${project.title}-${index}`}
          className="flex-row items-center justify-between rounded-xl border border-slate-200 p-3"
        >
          <View className="min-w-0 flex-1">
            <Text className="font-medium text-slate-900">{project.title}</Text>
            {project.description ? (
              <Text className="mt-1 text-[13px] text-slate-500">
                {project.description}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => onChange(projects.filter((_, i) => i !== index))}
            disabled={disabled}
            className="ml-3 rounded-lg p-2"
          >
            <X className="size-4 text-slate-500" aria-hidden />
          </Pressable>
        </View>
      ))}
    </View>
  );
}
