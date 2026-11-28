import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Building2, Calendar, Check, CircleAlert, Globe, MapPin, Send } from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { Sheet } from "@/components/Sheet";
import { TagInput } from "@/components/TagInput";
import { Segmented } from "@/components/ui";
import {
  categories,
  categoryById,
  dateLabel,
  formatDay,
  todayIso,
  type AdminOpp,
  type Attachment,
  type Format,
  type OppCategory,
} from "@/features/career/admin/data";
import { Pressable, Text, TextInput, View } from "@/components/native";

export type FormPreset =
  | "default"
  | "formErrors"
  | "formFilled"
  | "formConfirm"
  | "formPublishing"
  | "formFailed"
  | "formUploadError";

export type OppValues = Pick<
  AdminOpp,
  | "title"
  | "org"
  | "category"
  | "summary"
  | "details"
  | "eligibility"
  | "skills"
  | "deadline"
  | "format"
  | "location"
  | "instructions"
  | "attachments"
>;

export type SaveAction = "draft" | "publish" | "save";

type Errors = Partial<Record<keyof Omit<OppValues, "attachments" | "format">, string>>;
type Mode = "draft" | "publish";

const SUMMARY_MAX = 160;
const DETAILS_MAX = 2000;

const blank: OppValues = {
  title: "",
  org: "",
  category: "",
  summary: "",
  details: "",
  eligibility: "",
  skills: [],
  deadline: "",
  format: "onsite",
  location: "",
  instructions: "",
  attachments: [],
};

const sample: OppValues = {
  title: "Introduction to MLOps Workshop",
  org: "GDSC UniBridge",
  category: "workshop",
  summary: "A hands-on evening on taking a machine learning model from notebook to production.",
  details:
    "Learn how teams version data and models, package a model behind an API, and monitor it after release. The session is lab-based with a short project at the end.\n\nLed by two ML engineers from the Amman developer community. Certificates are issued to everyone who completes the lab.",
  eligibility: "Open to all UniBridge students\nBasic Python experience\nBring your own laptop",
  skills: ["Python", "Git", "Command line"],
  deadline: "2025-12-10",
  format: "onsite",
  location: "Building C · Lab C-302",
  instructions: "Reserve a seat with the short form.\nA setup guide is emailed after confirmation.",
  attachments: [],
};

function validate(v: OppValues, mode: Mode): Errors {
  const e: Errors = {};
  const title = v.title.trim();
  if (!title) e.title = "Give the opportunity a title.";
  else if (title.length < 5) e.title = "Use at least 5 characters.";
  else if (title.length > 90) e.title = "Keep the title under 90 characters.";
  if (v.summary.length > SUMMARY_MAX)
    e.summary = `Keep the short description under ${SUMMARY_MAX} characters.`;
  if (v.details.length > DETAILS_MAX)
    e.details = `Keep the details under ${DETAILS_MAX} characters.`;
  if (mode === "draft") return e;

  if (!v.org.trim()) e.org = "Name the organization or unit hosting this opportunity.";
  if (!v.category) e.category = "Choose a category.";
  if (!v.summary.trim()) e.summary = "Add a one or two sentence summary students see in the list.";
  if (!v.details.trim()) e.details = "Describe the opportunity in full.";
  if (!v.eligibility.trim()) e.eligibility = "List who can apply, one requirement per line.";
  if (!v.skills.length) e.skills = "Add at least one required skill or qualification.";
  if (!v.deadline) e.deadline = "Set the application deadline.";
  else if (v.deadline < todayIso) e.deadline = "The deadline must be today or later.";
  if (!v.location.trim())
    e.location =
      v.format === "online" ? "Add the platform or meeting link." : "Add the venue or city.";
  if (!v.instructions.trim()) e.instructions = "Tell students how to apply.";
  return e;
}

const order: (keyof Errors)[] = [
  "title",
  "org",
  "category",
  "summary",
  "details",
  "eligibility",
  "skills",
  "deadline",
  "location",
  "instructions",
];
function Err({ id, text }: { id: string; text?: string }) {
  return text ? (
    <View className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600">
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
      {text}
    </View>
  ) : null;
}

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <View className="mt-8 min-w-0 space-y-5" aria-label={title}>
      <View className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        <Text className="text-brand-600">{n}</Text>
        {title}
      </View>
      {children}
    </View>
  );
}

export function OppFormScreen({
  preset,
  opp,
  onBack,
  onSave,
}: {
  preset: string;
  opp?: AdminOpp;
  onBack: () => void;
  onSave: (values: OppValues, action: SaveAction) => void;
}) {
  const editing = Boolean(opp);
  const live = opp?.status === "published";
  const filled = ["formFilled", "formConfirm", "formPublishing", "formFailed"].includes(preset);
  const [v, setV] = useState<OppValues>(() =>
    opp
      ? {
          title: opp.title,
          org: opp.org,
          category: opp.category,
          summary: opp.summary,
          details: opp.details,
          eligibility: opp.eligibility,
          skills: opp.skills,
          deadline: opp.deadline,
          format: opp.format,
          location: opp.location,
          instructions: opp.instructions,
          attachments: opp.attachments,
        }
      : preset === "formErrors"
        ? { ...blank, title: "Intro" }
        : filled || preset === "formUploadError"
          ? sample
          : blank,
  );
  const [mode, setMode] = useState<Mode>("publish");
  const [showErrors, setShowErrors] = useState(preset === "formErrors");
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "formErrors" ? validate({ ...blank, title: "Intro" }, "publish") : {},
  );
  const [confirm, setConfirm] = useState(
    ["formConfirm", "formPublishing", "formFailed"].includes(preset),
  );
  const [sending, setSending] = useState(preset === "formPublishing");
  const [failed, setFailed] = useState(preset === "formFailed");
  const [savingDraft, setSavingDraft] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = <K extends keyof OppValues>(k: K, value: OppValues[K]) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (showErrors) setErrors(validate(next, mode));
  };

  function run(e: SubmitEvent | null, m: Mode) {
    e?.preventDefault();
    if (sending || savingDraft) return;
    setMode(m);
    setShowErrors(true);
    const errs = validate(v, m);
    setErrors(errs);
    const first = order.find((k) => errs[k]);
    if (first) return; // errors are shown inline; web focused the first invalid field
    if (m === "publish" && !live) return setConfirm(true);
    setSavingDraft(true);
    timer.current = setTimeout(() => onSave(v, m === "publish" ? "save" : "draft"), 900);
  }

  function publish() {
    if (sending) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => onSave(v, "publish"), 1300);
  }

  const errorCount = Object.keys(errors).length;
  const cat = v.category ? categoryById[v.category] : undefined;
  const area =
    "w-full resize-y rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4";
  const tone = (bad?: string) =>
    bad
      ? "border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-brand-600 focus:ring-brand-100";

  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle={editing ? "Edit opportunity" : "New opportunity"}
        onSubmit={(e) => run(e, "publish")}
        footer={
          editing && live ? (
            <View className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onPress={onBack}
                disabled={savingDraft}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-[1.5]"
                loading={savingDraft}
                loadingText="Saving…"
              >
                Save changes
              </Button>
            </View>
          ) : (
            <View className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onPress={() => run(null, "draft")}
                loading={savingDraft && mode === "draft"}
                loadingText="Saving…"
                disabled={savingDraft && mode !== "draft"}
              >
                Save as draft
              </Button>
              <Button type="submit" className="flex-[1.2]" disabled={savingDraft}>
                Publish
              </Button>
            </View>
          )
        }
      >
        <Text className="text-[14.5px] leading-[22px] text-slate-600">
          {editing
            ? live
              ? "Changes appear to students as soon as you save."
              : "Finish the details, then save your draft or publish."
            : "Save a draft at any time. Publishing requires every required field."}
        </Text>

        {showErrors && errorCount > 0 && (
          <View className="mt-5">
            <Alert tone="error" title="Please fix the highlighted fields">
              {mode === "draft"
                ? "A draft only needs a valid title."
                : `${errorCount === 1 ? "One field needs" : `${errorCount} fields need`} attention before this can be published.`}
            </Alert>
          </View>
        )}

        <View disabled={sending || savingDraft} className="min-w-0">
          <Section n="01" title="Basics">
            <TextField
              id="opp-title"
              label="Opportunity title *"
              placeholder="e.g. Summer Data Analyst Intern"
              value={v.title}
              onChangeText={(text) => set("title", text)}
              error={errors.title}
              maxLength={110}
            />
            <TextField
              id="opp-org"
              label="Hosting organization *"
              icon={Building2}
              placeholder="e.g. Northwind Analytics"
              value={v.org}
              onChangeText={(text) => set("org", text)}
              error={errors.org}
              hint="The company, club, or office students will apply to."
            />
            <View>
              <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
                Category *
              </Text>
              <View
                role="radiogroup"
                className="flex flex-wrap gap-2 outline-none"
              >
                {categories.map((c) => {
                  const on = v.category === c.id;
                  const Icon = c.icon;
                  return (
                    <Pressable
                      key={c.id}
                      role="radio"
                      aria-checked={on}
                      onPress={() => set("category", c.id as OppCategory)}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : errors.category ? "border-red-300 bg-white text-slate-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                    >
                      <Icon className="size-4" aria-hidden />
                      {c.singular}
                      {on && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                    </Pressable>
                  );
                })}
              </View>
              <Err id="opp-cat-msg" text={errors.category} />
            </View>
          </Section>

          <Section n="02" title="Description">
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Short description *
              </Text>
              <TextInput
                multiline numberOfLines={2}
                value={v.summary}
                onChangeText={(text) => set("summary", text)}
                placeholder="One or two sentences shown on the opportunity card"
                className={`${area} ${tone(errors.summary)}`}
              />
              <View
                className="mt-1 flex items-start justify-between gap-3 text-[12.5px]"
              >
                {errors.summary ? (
                  <View className="flex items-start gap-1.5 text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.summary}
                  </View>
                ) : (
                  <Text className="text-slate-500">Shown in lists and search results.</Text>
                )}
                <View
                  className={`shrink-0 tabular-nums ${v.summary.length > SUMMARY_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
                >
                  {v.summary.length}/{SUMMARY_MAX}
                </View>
              </View>
            </View>
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Full details *
              </Text>
              <TextInput
                multiline numberOfLines={6}
                value={v.details}
                onChangeText={(text) => set("details", text)}
                placeholder="Responsibilities, what students will learn, schedule, compensation…"
                className={`${area} ${tone(errors.details)}`}
              />
              <View
                className="mt-1 flex items-start justify-between gap-3 text-[12.5px]"
              >
                {errors.details ? (
                  <View className="flex items-start gap-1.5 text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.details}
                  </View>
                ) : (
                  <Text className="text-slate-500">Separate paragraphs with a blank line.</Text>
                )}
                <View
                  className={`shrink-0 tabular-nums ${v.details.length > DETAILS_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
                >
                  {v.details.length}/{DETAILS_MAX}
                </View>
              </View>
            </View>
          </Section>

          <Section n="03" title="Requirements">
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Eligibility requirements *
              </Text>
              <TextInput
                multiline numberOfLines={4}
                value={v.eligibility}
                onChangeText={(text) => set("eligibility", text)}
                placeholder={"Open to all UniBridge students\nMinimum GPA of 3.0"}
                className={`${area} ${tone(errors.eligibility)}`}
              />
              <View className="mt-1 text-[12.5px]">
                {errors.eligibility ? (
                  <View className="flex items-start gap-1.5 text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.eligibility}
                  </View>
                ) : (
                  <Text className="text-slate-500">
                    One requirement per line. Students see them as a checklist.
                  </Text>
                )}
              </View>
            </View>
            <View>
              <TagInput
                label="Required skills"
                placeholder="Add a skill, e.g. Python"
                items={v.skills}
                onChange={(s) => set("skills", s)}
              />
              <Err id="opp-skills-msg" text={errors.skills} />
            </View>
          </Section>

          <Section n="04" title="Deadline & location">
            <TextField
              id="opp-deadline"
              label="Application deadline *"
              icon={Calendar}
              type="date"
              min={todayIso}
              value={v.deadline}
              onChangeText={(text) => set("deadline", text)}
              error={errors.deadline}
              hint={
                v.deadline && v.deadline >= todayIso
                  ? `Applications close on ${formatDay(v.deadline)}.`
                  : "Students can apply until the end of this day."
              }
            />
            <View>
              <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
                Participation format *
              </Text>
              <Segmented<Format>
                label="Participation format"
                value={v.format}
                onChange={(f) => set("format", f)}
                options={[
                  { id: "onsite", label: "On-site" },
                  { id: "online", label: "Online" },
                  { id: "hybrid", label: "Hybrid" },
                ]}
              />
            </View>
            <TextField
              id="opp-location"
              label={v.format === "online" ? "Platform or link *" : "Venue and city *"}
              icon={v.format === "online" ? Globe : MapPin}
              placeholder={
                v.format === "online" ? "e.g. Microsoft Teams" : "e.g. Building C · Lab C-301"
              }
              value={v.location}
              onChangeText={(text) => set("location", text)}
              error={errors.location}
            />
          </Section>

          <Section n="05" title="How to apply">
            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Application instructions *
              </Text>
              <TextInput
                multiline numberOfLines={3}
                value={v.instructions}
                onChangeText={(text) => set("instructions", text)}
                placeholder={"Complete the application form.\nAttach your CV."}
                className={`${area} ${tone(errors.instructions)}`}
              />
              <View className="mt-1 text-[12.5px]">
                {errors.instructions ? (
                  <View className="flex items-start gap-1.5 text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.instructions}
                  </View>
                ) : (
                  <Text className="text-slate-500">
                    One step per line. Shown as numbered steps.
                  </Text>
                )}
              </View>
            </View>
            <FileField
              id="opp-attach"
              label="Image or supporting document"
              optional
              hint="A poster, brochure or job description."
              files={v.attachments as Attachment[]}
              max={2}
              extensions={["pdf", "jpg", "png"]}
              initialProblems={
                preset === "formUploadError"
                  ? [
                      "event_promo.gif isn’t supported. Use PDF, JPG, PNG.",
                      "full_brochure.pdf is 12.4 MB. Files must be 5 MB or smaller.",
                    ]
                  : []
              }
              onChange={(f) => set("attachments", f)}
            />
          </Section>
        </View>
      </AuthLayout>

      {confirm && (
        <Sheet
          title="Publish this opportunity?"
          titleId="publish-title"
          dismissible={!sending}
          onClose={() => setConfirm(false)}
          footer={
            <View className="space-y-2.5">
              <Button
                onPress={publish}
                loading={sending}
                loadingText="Publishing…"
                icon={<Send className="size-[18px]" aria-hidden />}
              >
                {failed ? "Try again" : "Publish now"}
              </Button>
              <Button variant="secondary" disabled={sending} onPress={() => setConfirm(false)}>
                Keep editing
              </Button>
            </View>
          }
        >
          {failed && (
            <Alert tone="error" title="Couldn’t publish">
              We couldn’t reach the server. Your opportunity is unchanged. Try again, or save it as
              a draft.
            </Alert>
          )}
          <View className="rounded-2xl border border-slate-200 p-3.5">
            {cat && (
              <View
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${cat.tint}`}
              >
                <cat.icon className="size-3" aria-hidden />
                {cat.singular}
              </View>
            )}
            <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">{v.title}</Text>
            <Text className="text-[12.5px] text-slate-500">{v.org}</Text>
            <Text className="mt-2 text-[13px] font-semibold text-slate-700">
              Deadline {v.deadline ? dateLabel(v.deadline) : "—"}
            </Text>
          </View>
          <View className="space-y-2 text-[13.5px] leading-5 text-slate-600">
            <View className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              Visible to all students immediately.
            </View>
            <View className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              Applications open until the deadline.
            </View>
            <View className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              You can edit, close or archive it later.
            </View>
          </View>
        </Sheet>
      )}
    </>
  );
}
