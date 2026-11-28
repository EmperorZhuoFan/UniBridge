import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  CircleAlert,
  Lock,
  Pencil,
  Phone,
  Send,
  User,
  Users,
} from "@/components/icons";
import { Card } from "@/components/app";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { Alert } from "@/components/Feedback";
import { SelectField } from "@/components/ui";
import { TextField } from "@/components/Field";
import {
  deadlineLabel,
  type Answers,
  type ApplicationInput,
  type Attachment,
  type Opportunity,
} from "@/features/career/student/data";
import { student } from "@/features/student/data";
import { FileField } from "@/components/FileField";
import { CategoryTag, OrgMark, PageLayout } from "@/features/career/student/ui";
import { Form, Option, Pressable, Text, TextInput, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export type ApplyPreset =
  | "default"
  | "applyErrors"
  | "applyUploadError"
  | "applyFilled"
  | "applyReview"
  | "applySubmitting"
  | "applyFailed";

const PHONE_RE = /^\+?[\d\s-]{8,18}$/;
const STATEMENT_MIN = 50;
const STATEMENT_MAX = 800;
const availabilityOptions = ["Immediately", "From January 2026", "From June 2026 (after exams)"];

type Values = {
  phone: string;
  availability: string;
  participation: "individual" | "team";
  teamName: string;
  statement: string;
  needs: string;
};
type Errors = Partial<Record<"phone" | "availability" | "teamName" | "statement" | "cv", string>>;

const errorOrder: (keyof Errors)[] = ["phone", "availability", "teamName", "statement", "cv"];
function validate(v: Values, opp: Opportunity, cv: Attachment[]): Errors {
  const e: Errors = {};
  if (!v.phone.trim()) e.phone = "Enter a mobile number the organization can reach you on.";
  else if (!PHONE_RE.test(v.phone.trim()))
    e.phone = "Enter a valid mobile number, e.g. +962 79 555 0142.";
  if (opp.apply.availability && !v.availability) e.availability = "Tell them when you can start.";
  if (opp.apply.team && v.participation === "team") {
    const t = v.teamName.trim();
    if (!t) e.teamName = "Give your team a name.";
    else if (t.length < 3 || t.length > 40)
      e.teamName = "Use 3 to 40 characters for the team name.";
  }
  const s = opp.apply.statement;
  if (s) {
    const len = v.statement.trim().length;
    if (s.required && !len) e.statement = "Write a few sentences to support your application.";
    else if (s.required && len < STATEMENT_MIN)
      e.statement = `Add a little more detail (${STATEMENT_MIN - len} more characters).`;
    else if (v.statement.length > STATEMENT_MAX)
      e.statement = `Shorten this to ${STATEMENT_MAX} characters or fewer.`;
  }
  if (opp.apply.cv === "required" && cv.length === 0) e.cv = "Attach your CV to apply.";
  return e;
}

const sampleStatement =
  "My database systems project is a REST API for course scheduling written in Node.js with PostgreSQL. I wrote the integration tests and the CI pipeline, and I want to work on real production systems.";

export function ApplyScreen({
  preset,
  opp,
  profilePhone,
  onBack,
  onSubmit,
}: {
  preset: string;
  opp: Opportunity;
  profilePhone: string;
  onBack: () => void;
  onSubmit: (input: ApplicationInput) => void;
}) {
  const { user } = useSession();
  const filled = ["applyFilled", "applyReview", "applySubmitting", "applyFailed"].includes(preset);
  const uploadError = preset === "applyUploadError";
  const [step, setStep] = useState<"form" | "review">(
    ["applyReview", "applySubmitting", "applyFailed"].includes(preset) ? "review" : "form",
  );
  const [v, setV] = useState<Values>({
    phone: preset === "applyErrors" ? "079-55" : profilePhone,
    availability: filled ? "From June 2026 (after exams)" : "",
    participation: "individual",
    teamName: "",
    statement: filled || uploadError ? sampleStatement : "",
    needs: "",
  });
  const [cv, setCv] = useState<Attachment[]>(
    filled
      ? [{ name: `${user?.fullName.trim().replace(/\s+/g, "_") || "student"}_CV.pdf`, kind: "pdf", size: "186 KB" }]
      : [],
  );
  const [extra, setExtra] = useState<Attachment[]>(
    filled && opp.apply.cv !== "none"
      ? [{ name: "transcript_fall2025.pdf", kind: "pdf", size: "240 KB" }]
      : [],
  );
  const [showErrors, setShowErrors] = useState(preset === "applyErrors");
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "applyErrors" ? validate({ ...v, phone: "079-55" }, opp, []) : {},
  );
  const [consent, setConsent] = useState(preset === "applySubmitting" || preset === "applyFailed");
  const [consentError, setConsentError] = useState(false);
  const [sending, setSending] = useState(preset === "applySubmitting");
  const [failed, setFailed] = useState(preset === "applyFailed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = <K extends keyof Values>(k: K, value: Values[K]) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (showErrors) setErrors(validate(next, opp, cv));
  };
  const setCvFiles = (files: Attachment[]) => {
    setCv(files);
    if (showErrors) setErrors(validate(v, opp, files));
  };

  function review(e: SubmitEvent) {
    e.preventDefault();
    setShowErrors(true);
    const errs = validate(v, opp, cv);
    setErrors(errs);
    const first = errorOrder.find((k) => errs[k]);
    if (first) return; // errors are shown inline; web focused the first invalid field
    setStep("review");
  }

  function submit() {
    if (sending) return;
    if (!consent) return setConsentError(true);
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      const answers: Answers = { phone: v.phone.trim() };
      if (opp.apply.availability) answers.availability = v.availability;
      if (opp.apply.team) {
        answers.participation = v.participation;
        if (v.participation === "team") answers.teamName = v.teamName.trim();
      }
      if (opp.apply.statement && v.statement.trim()) answers.statement = v.statement.trim();
      if (opp.apply.needs && v.needs.trim()) answers.needs = v.needs.trim();
      onSubmit({ opportunityId: opp.id, answers, documents: [...cv, ...extra] });
    }, 1300);
  }
  const errorCount = Object.keys(errors).length;
  const stmt = opp.apply.statement;

  const stepper = (
    <View className="mb-5">
      <View className="flex items-center justify-between text-[12.5px] font-semibold text-slate-500">
        <Text>{step === "form" ? "Step 1 of 2 · Your details" : "Step 2 of 2 · Review"}</Text>
        <Text className="font-normal text-slate-400">{deadlineLabel(opp.deadline)}</Text>
      </View>
      <View
        className="mt-2 flex gap-1.5"
        role="img"
        aria-label={`Step ${step === "form" ? 1 : 2} of 2`}
      >
        <View className="h-1.5 flex-1 rounded-full bg-brand-600" />
        <View
          className={`h-1.5 flex-1 rounded-full ${step === "review" ? "bg-brand-600" : "bg-slate-200"}`}
        />
      </View>
    </View>
  );

  const header = (
    <Card className="flex items-center gap-3 p-3.5">
      <OrgMark opp={opp} size={44} />
      <View className="min-w-0 flex-1">
        <CategoryTag id={opp.category} />
        <Text className="mt-1 line-clamp-2 text-[14.5px] leading-5 font-semibold text-slate-900">
          {opp.title}
        </Text>
        <Text className="truncate text-[12.5px] text-slate-500">{opp.org}</Text>
      </View>
    </Card>
  );

  if (step === "review") {
    const rows: [string, string][] = [
      ["Full name", user?.fullName ?? student.name],
      ["University ID", user?.code ?? student.id],
      ["Email", user?.email ?? student.email],
      ["Program", student.track],
      ["GPA", student.gpa.toFixed(2)],
      ["Mobile", v.phone.trim()],
      ...(opp.apply.availability
        ? ([["Available from", v.availability]] as [string, string][])
        : []),
      ...(opp.apply.team
        ? ([
            [
              "Participation",
              v.participation === "team" ? `Team · ${v.teamName.trim()}` : "Individual",
            ],
          ] as [string, string][])
        : []),
    ];
    return (
      <PageLayout
        title="Review application"
        onBack={() => {
          setStep("form");
          setFailed(false);
        }}
        backLabel="Back to edit"
        footer={
          <View className="space-y-3">
            {failed && (
              <Alert tone="error" title="We couldn’t send your application">
                Your answers are saved. Check your connection and try again.
              </Alert>
            )}
            <Button
              onPress={submit}
              loading={sending}
              loadingText="Submitting…"
              icon={<Send className="size-[18px]" aria-hidden />}
            >
              {failed ? "Try again" : "Submit Application"}
            </Button>
          </View>
        }
      >
        {stepper}
        <View className="space-y-4">
          {header}
          <Text className="text-[20px] leading-7 font-bold tracking-tight text-slate-900">
            Check everything before you submit
          </Text>

          <ReviewSection title="Your details" onEdit={() => setStep("form")} disabled={sending}>
            <View className="divide-y divide-slate-100">
              {rows.map(([k, val]) => (
                <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
                  <View className="shrink-0 text-slate-500">{k}</View>
                  <View className="min-w-0 text-right font-medium break-words text-slate-900">
                    {val}
                  </View>
                </View>
              ))}
            </View>
          </ReviewSection>

          {stmt && (v.statement.trim() || stmt.required) && (
            <ReviewSection title={stmt.label} onEdit={() => setStep("form")} disabled={sending}>
              <Text className="text-[14px] leading-[22px] whitespace-pre-line text-slate-700">
                {v.statement.trim() || "Not provided"}
              </Text>
            </ReviewSection>
          )}

          {opp.apply.needs && v.needs.trim() && (
            <ReviewSection
              title="Accessibility or dietary needs"
              onEdit={() => setStep("form")}
              disabled={sending}
            >
              <Text className="text-[14px] leading-[22px] text-slate-700">{v.needs.trim()}</Text>
            </ReviewSection>
          )}

          {opp.apply.cv !== "none" && (
            <ReviewSection title="Documents" onEdit={() => setStep("form")} disabled={sending}>
              {cv.length + extra.length ? (
                <View className="space-y-2">
                  {[...cv, ...extra].map((f) => (
                    <View
                      key={f.name}
                      className="flex items-center justify-between gap-3 text-[13.5px]"
                    >
                      <View className="min-w-0 truncate font-medium text-slate-800">{f.name}</View>
                      <View className="shrink-0 text-slate-500">{f.size}</View>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="text-[13.5px] text-slate-500">No documents attached.</Text>
              )}
            </ReviewSection>
          )}

          <View
            className={`rounded-2xl border p-3.5 ${consentError ? "border-red-300 bg-red-50/40" : "border-slate-200 bg-white"}`}
          >
            <Checkbox
              label="I confirm that the information above is accurate and share it with the organization."
              checked={consent}
              onChange={(c) => {
                setConsent(c);
                if (c) setConsentError(false);
              }}
            />
            {consentError && (
              <View
                role="alert"
                className="mt-1 flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600"
              >
                <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                Confirm your details to submit.
              </View>
            )}
          </View>
        </View>
      </PageLayout>
    );
  }

  return (
    <Form onSubmit={review} className="flex min-h-0 flex-1 flex-col">
      <PageLayout
        title="Apply"
        onBack={onBack}
        backLabel="Back to opportunity"
        tone="white"
        footer={
          <Button type="submit" icon={<ArrowRight className="size-[18px]" aria-hidden />}>
            Review application
          </Button>
        }
      >
        {stepper}
        {header}

        {showErrors && errorCount > 0 && (
          <View className="mt-5">
            <Alert tone="error" title="Please fix the highlighted fields">
              {errorCount === 1 ? "One field needs" : `${errorCount} fields need`} your attention
              before you can review your application.
            </Alert>
          </View>
        )}

        <View className="mt-6" aria-label="From your profile">
          <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
            <Lock className="size-3.5" aria-hidden />
            From your profile
          </View>
          <View className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
            {[
              ["Name", user?.fullName ?? student.name],
              ["University ID", student.id],
              ["Program", student.track],
              ["GPA", student.gpa.toFixed(2)],
            ].map(([k, val]) => (
              <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
                <View className="text-slate-500">{k}</View>
                <View className="min-w-0 text-right font-medium text-slate-700">{val}</View>
              </View>
            ))}
          </View>
          <Text className="mt-2 text-[12.5px] leading-[18px] text-slate-500">
            Sent with your application. Managed by the Registrar’s Office.
          </Text>
        </View>

        <View className="mt-6 min-w-0 space-y-6">
          <TextField
            id="apply-phone"
            label="Mobile number *"
            icon={Phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={v.phone}
            onChangeText={(text) => set("phone", text)}
            error={errors.phone}
            hint="The organization uses this to contact you about next steps."
          />

          {opp.apply.availability && (
            <SelectField
              id="apply-availability"
              label="Available from *"
              icon={Calendar}
              required
              value={v.availability}
              onChangeText={(text) => set("availability", text)}
              error={errors.availability}
              hint="When could you start if selected?"
            >
              <Option value="" disabled>
                Select a start date
              </Option>
              {availabilityOptions.map((o) => (
                <Option key={o} value={o}>
                  {o}
                </Option>
              ))}
            </SelectField>
          )}

          {opp.apply.team && (
            <View>
              <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
                How are you taking part? *
              </Text>
              <View
                role="radiogroup"
                className="grid grid-cols-2 gap-2"
              >
                {(
                  [
                    ["individual", "Individual", "We’ll match you with a team", User],
                    ["team", "With a team", "You already have teammates", Users],
                  ] as const
                ).map(([id, title, sub, Icon]) => {
                  const on = v.participation === id;
                  return (
                    <Pressable
                      key={id}
                      role="radio"
                      aria-checked={on}
                      onPress={() => set("participation", id)}
                      className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600" : "border-slate-200 bg-white hover:bg-slate-50"}`}
                    >
                      <View className="flex w-full items-center justify-between">
                        <Icon
                          className={`size-5 ${on ? "text-brand-700" : "text-slate-400"}`}
                          aria-hidden
                        />
                        {on && (
                          <Check
                            className="size-4 text-brand-700"
                            strokeWidth={3}
                            aria-hidden
                          />
                        )}
                      </View>
                      <Text className="text-[14px] font-semibold text-slate-900">{title}</Text>
                      <Text className="text-[12.5px] leading-[17px] text-slate-500">{sub}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {v.participation === "team" && (
                <View className="mt-4">
                  <TextField
                    id="apply-team"
                    label="Team name *"
                    icon={Users}
                    value={v.teamName}
                    maxLength={50}
                    onChangeText={(text) => set("teamName", text)}
                    error={errors.teamName}
                    hint="Every member applies separately using the same team name."
                  />
                </View>
              )}
            </View>
          )}

          {stmt && (
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                {stmt.label}{" "}
                {stmt.required ? (
                  <Text>*</Text>
                ) : (
                  <Text className="font-normal text-slate-400">(optional)</Text>
                )}
              </Text>
              <TextInput
                multiline numberOfLines={5}
                value={v.statement}
                placeholder={stmt.hint}
                onChangeText={(text) => set("statement", text)}
                className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${errors.statement ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
              />
              <View
                className="mt-1.5 flex items-start justify-between gap-3"
              >
                {errors.statement ? (
                  <View className="flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.statement}
                  </View>
                ) : (
                  <Text className="text-[13px] leading-[18px] text-slate-500">{stmt.hint}</Text>
                )}
                <View
                  className={`shrink-0 text-[12.5px] tabular-nums ${v.statement.length > STATEMENT_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
                >
                  {v.statement.length}/{STATEMENT_MAX}
                </View>
              </View>
            </View>
          )}

          {opp.apply.needs && (
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Accessibility or dietary needs{" "}
                <Text className="font-normal text-slate-400">(optional)</Text>
              </Text>
              <TextInput
                multiline numberOfLines={2}
                value={v.needs}
                maxLength={200}
                onChangeText={(text) => set("needs", text)}
                className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                placeholder="e.g. vegetarian meal, step-free access"
              />
            </View>
          )}

          {opp.apply.cv !== "none" && (
            <>
              <FileField
                id="apply-cv"
                label="CV / Résumé"
                optional={opp.apply.cv === "optional"}
                hint="Keep it to 1–2 pages."
                files={cv}
                max={1}
                extensions={["pdf", "doc", "docx"]}
                error={errors.cv}
                initialProblems={
                  uploadError
                    ? [
                        "cv_final_v3.pages isn’t supported. Use PDF, DOC, DOCX.",
                        "portfolio_all_projects.pdf is 9.2 MB. Files must be 5 MB or smaller.",
                      ]
                    : []
                }
                onChange={setCvFiles}
              />
              <FileField
                id="apply-extra"
                label="Supporting documents"
                optional
                hint="Transcript, certificates or a portfolio."
                files={extra}
                max={2}
                extensions={["pdf", "jpg", "png"]}
                onChange={setExtra}
              />
            </>
          )}
        </View>
        <View className="mt-6 flex items-start gap-2 text-[13px] leading-5 text-slate-500">
          <Pencil className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          You’ll review everything on the next screen before it’s sent.
        </View>
      </PageLayout>
    </Form>
  );
}

function ReviewSection({
  title,
  onEdit,
  disabled,
  children,
}: {
  title: string;
  onEdit: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Card className="p-4">
      <View className="flex items-start justify-between gap-3">
        <Text className="text-[15px] leading-5 font-semibold text-slate-900">{title}</Text>
        <Pressable
          onPress={onEdit}
          disabled={disabled}
          className="-mt-1 -mr-2 flex h-9 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[13.5px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
        >
          <Pencil className="size-3.5" aria-hidden />
          Edit
        </Pressable>
      </View>
      <View className="mt-1.5">{children}</View>
    </Card>
  );
}
