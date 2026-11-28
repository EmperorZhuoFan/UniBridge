import { useFilePicker } from "@/hooks/useFilePicker";
import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CircleCheckBig,
  Clock,
  Paperclip,
  Star,
  Type,
  Users,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert, IconBadge } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { courseById, courses, type Assignment } from "@/features/professor/data";
import { SelectField } from "@/features/professor/ui";
import { Option, Pressable, Text, TextInput, View } from "@/components/native";

export type CreatePreset = "default" | "errors" | "publishing" | "published";

const DESC_MIN = 20;

function todayInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type Draft = {
  courseId: string;
  title: string;
  description: string;
  date: string;
  time: string;
  points: string;
};
type Errors = Partial<Record<keyof Draft, string>>;

function validate(d: Draft): Errors {
  const e: Errors = {};
  if (!d.courseId) e.courseId = "Select the course this assignment is for.";
  else if (!courseById[d.courseId])
    e.courseId = "You can only create assignments for your assigned courses.";
  if (!d.title.trim()) e.title = "Give the assignment a title.";
  else if (d.title.length > 80) e.title = "Keep the title under 80 characters.";
  if (!d.description.trim()) e.description = "Add instructions so students know what to submit.";
  else if (d.description.trim().length < DESC_MIN)
    e.description = `Instructions should be at least ${DESC_MIN} characters.`;
  if (!d.date) e.date = "Choose a due date.";
  if (!d.time) e.time = "Choose a time.";
  if (d.date && d.time && new Date(`${d.date}T${d.time}`) <= new Date())
    e.date = "The deadline must be in the future.";
  const p = Number(d.points);
  if (!d.points || Number.isNaN(p) || p <= 0 || p > 1000)
    e.points = "Enter points between 1 and 1000.";
  return e;
}

function formatDue(date: string, time: string) {
  const d = new Date(`${date}T${time}`);
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const t = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} · ${t}`;
}

export function CreateAssignmentScreen({
  preset,
  courseId,
  onBack,
  onPublish,
  onView,
}: {
  preset: CreatePreset;
  courseId?: string;
  onBack: () => void;
  onPublish: (a: Omit<Assignment, "id" | "submissions">) => string;
  onView: (id: string) => void;
}) {
  const filled: Draft = {
    courseId: "cs341",
    title: "Indexing & Query Plans",
    description:
      "Analyze the query plans for the five provided SQL queries using EXPLAIN ANALYZE, propose indexes, and report the measured speedup for each.",
    date: "2025-12-04",
    time: "23:59",
    points: "100",
  };
  const [draft, setDraft] = useState<Draft>(() =>
    preset === "errors"
      ? {
          courseId: "",
          title: "",
          description: "Read ch. 14",
          date: "2025-11-20",
          time: "23:59",
          points: "100",
        }
      : preset === "publishing" || preset === "published"
        ? filled
        : {
            courseId: courseId ?? "",
            title: "",
            description: "",
            date: "",
            time: "23:59",
            points: "100",
          },
  );
  const [errors, setErrors] = useState<Errors>(() => (preset === "errors" ? validate(draft) : {}));
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [status, setStatus] = useState<"idle" | "publishing" | "done">(
    preset === "publishing" ? "publishing" : preset === "published" ? "done" : "idle",
  );
  const [createdId, setCreatedId] = useState<string>();
  const [file, setFile] = useState<string>();
  const pickFile = useFilePicker();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const course = draft.courseId ? courseById[draft.courseId] : undefined;

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    const next = { ...draft, [k]: v };
    setDraft(next);
    if (submitted) setErrors(validate(next));
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (status !== "idle") return;
    setSubmitted(true);
    const errs = validate(draft);
    setErrors(errs);
    const first = (Object.keys(errs) as (keyof Draft)[])[0];
    if (first) {
      return;
    }
    setStatus("publishing");
    timer.current = setTimeout(() => {
      const id = onPublish({
        courseId: draft.courseId,
        title: draft.title.trim(),
        type: "Assignment",
        description: draft.description.trim(),
        due: formatDue(draft.date, draft.time),
        status: "open",
        points: Number(draft.points),
      });
      setCreatedId(id);
      setStatus("done");
    }, 1300);
  }

  if (status === "done") {
    return (
      <AuthLayout
        footer={
          <View className="space-y-3">
            <Button onPress={() => (createdId ? onView(createdId) : onBack())}>
              View assignment
            </Button>
            <Button variant="secondary" onPress={onBack}>
              Done
            </Button>
          </View>
        }
      >
        <View className="flex flex-col items-center pt-14 text-center">
          <IconBadge icon={CircleCheckBig} tone="success" size="lg" />
          <Text className="mt-8 text-[26px] leading-8 font-bold tracking-tight">
            Assignment published
          </Text>
          <Text className="mt-3 text-[15px] leading-6 text-slate-600">
            <Text className="font-semibold text-slate-900">{draft.title}</Text> is now visible to
            the {course?.enrolled} students registered in {course?.code}.
          </Text>
          <View className="mt-6 w-full rounded-2xl border border-slate-200 p-4 text-left text-[14px]">
            <Row label="Course" value={`${course?.code} · ${course?.name}`} />
            <Row label="Due" value={formatDue(draft.date, draft.time)} />
            <Row label="Points" value={draft.points} />
          </View>
        </View>
      </AuthLayout>
    );
  }

  const busy = status === "publishing";
  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <AuthLayout
      onBack={onBack}
      headerTitle="New assignment"
      onSubmit={submit}
      footer={
        <Button type="submit" loading={busy} loadingText="Publishing…">
          Publish assignment
        </Button>
      }
    >
      {errorCount > 0 && (
        <View className="mb-5">
          <Alert
            tone="error"
            title={`${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} attention`}
          >
            Fix the highlighted fields to publish.
          </Alert>
        </View>
      )}

      <View className="space-y-5">
        <SelectField
          id="f-courseId"
          label="Course"
          icon={BookOpen}
          required
          value={draft.courseId}
          disabled={busy}
          onChangeText={(text) => set("courseId", text)}
          error={errors.courseId}
          hint={
            course ? (
              <View className="flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden />
                Assigned to the {course.enrolled} students registered in {course.code} ·{" "}
                {course.section}
              </View>
            ) : (
              "Only your assigned courses are listed."
            )
          }
        >
          <Option value="" disabled>
            Select a course
          </Option>
          {courses.map((c) => (
            <Option key={c.id} value={c.id}>
              {c.code} · {c.name} ({c.enrolled} students)
            </Option>
          ))}
        </SelectField>

        <TextField
          id="f-title"
          label="Title"
          icon={Type}
          placeholder="e.g. Indexing & Query Plans"
          value={draft.title}
          disabled={busy}
          onChangeText={(text) => set("title", text)}
          error={errors.title}
        />

        <View>
          <Text
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Description & instructions
          </Text>
          <TextInput
            multiline numberOfLines={5}
            value={draft.description}
            disabled={busy}
            placeholder="Describe the task, deliverables, and grading criteria"
            onChangeText={(text) => set("description", text)}
            className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${errors.description ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
          />
          <Text
            className={`mt-1 text-[13px] ${errors.description ? "text-red-600" : "text-slate-400"}`}
          >
            {errors.description ?? `${draft.description.trim().length} characters`}
          </Text>
        </View>

        <View className="grid grid-cols-[1.4fr_1fr] gap-3">
          <TextField
            id="f-date"
            label="Due date"
            icon={CalendarDays}
            type="date"
            min={todayInputValue()}
            value={draft.date}
            disabled={busy}
            onChangeText={(text) => set("date", text)}
            error={errors.date}
          />
          <TextField
            id="f-time"
            label="Time"
            icon={Clock}
            type="time"
            value={draft.time}
            disabled={busy}
            onChangeText={(text) => set("time", text)}
            error={errors.time}
          />
        </View>

        <TextField
          id="f-points"
          label="Points"
          icon={Star}
          inputMode="numeric"
          value={draft.points}
          disabled={busy}
          onChangeText={(text) => set("points", text)}
          error={errors.points}
        />

        <View>
          <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
            Attachment <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          {file ? (
            <View className="flex items-center gap-3 rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <Paperclip className="size-4 text-slate-500" aria-hidden />
              <View className="min-w-0 flex-1 truncate text-[14px] font-medium text-slate-800">
                {file}
              </View>
              <Pressable
                onPress={() => setFile(undefined)}
                aria-label="Remove attachment"
                className="grid size-8 place-items-center rounded-full text-slate-500 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden />
              </Pressable>
            </View>
          ) : (
            <Pressable
              disabled={busy}
              onPress={async () => {
                const [f] = await pickFile();
                if (f) setFile(f.name);
              }}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-slate-300 text-[14px] font-medium text-slate-600 hover:border-brand-400 hover:bg-brand-50/50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <Paperclip className="size-4" aria-hidden />
              Attach a file
            </Pressable>
          )}
        </View>

        <Alert tone="info" title="Visible to registered students only">
          Only students registered in the selected course can view and submit this assignment.
        </Alert>
      </View>
    </AuthLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex justify-between gap-4 py-1.5">
      <Text className="text-slate-500">{label}</Text>
      <Text className="text-right font-medium text-slate-900">{value}</Text>
    </View>
  );
}
