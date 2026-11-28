import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  Download,
  FileText,
  Inbox,
  MessageSquareQuote,
  Plus,
  Star,
  UserX,
  type LucideIcon,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert, Toast } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { courseById, findStudent, pendingReview, rosters, type Assignment } from "@/features/professor/data";
import { AssignmentRow } from "@/features/professor/CoursesScreen";
import { CourseCode, EmptyState, InitialsAvatar, Segmented } from "@/features/professor/ui";
import { Pressable, Text, TextInput, View } from "@/components/native";

/* ---------------- list (tab) ---------------- */

type ListFilter = "review" | "open" | "closed";

export function AssignmentsScreen({
  preset,
  unread,
  assignments,
  onOpen,
  onCreate,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  assignments: Assignment[];
  onOpen: (id: string) => void;
  onCreate: () => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [filter, setFilter] = useState<ListFilter>(preset === "closed" ? "closed" : "review");
  const list = preset === "empty" ? [] : assignments;
  const groups: Record<ListFilter, Assignment[]> = {
    review: list.filter((a) => pendingReview(a) > 0),
    open: list.filter((a) => a.status === "open"),
    closed: list.filter((a) => a.status === "closed"),
  };
  const visible = groups[filter];
  const empty: Record<ListFilter, { icon: LucideIcon; title: string; text: string }> = {
    review: {
      icon: Inbox,
      title: "Nothing to review",
      text: "Every submission has been graded. Nice work.",
    },
    open: {
      icon: CalendarClock,
      title: "No open assignments",
      text: "Create an assignment to collect work from a course.",
    },
    closed: {
      icon: Inbox,
      title: "No closed assignments",
      text: "Assignments appear here once their deadline passes.",
    },
  };
  const e = empty[filter];

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Assignments</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-6 [scrollbar-width:none]">
        <View className="pt-1">
          <Button icon={<Plus className="size-[18px]" aria-hidden />} onPress={onCreate}>
            New assignment
          </Button>
        </View>
        <View className="mt-4">
          <Segmented
            label="Filter assignments"
            value={filter}
            onChange={setFilter}
            options={[
              { id: "review", label: "To review", count: groups.review.length },
              { id: "open", label: "Open", count: groups.open.length },
              { id: "closed", label: "Closed", count: groups.closed.length },
            ]}
          />
        </View>
        {visible.length ? (
          <View className="mt-4 space-y-2.5">
            {visible.map((a) => (
              <View key={a.id}>
                <AssignmentRow
                  assignment={a}
                  enrolled={courseById[a.courseId].enrolled}
                  onClick={() => onOpen(a.id)}
                  showCourse
                />
              </View>
            ))}
          </View>
        ) : (
          <EmptyState icon={e.icon} title={e.title}>
            {e.text}
          </EmptyState>
        )}
      </View>
    </View>
  );
}

/* ---------------- detail ---------------- */

export type DetailTab = "submitted" | "missing";

export function AssignmentDetailScreen({
  assignment: a,
  initialTab = "submitted",
  toast,
  onBack,
  onReview,
}: {
  assignment: Assignment;
  initialTab?: DetailTab;
  toast?: string;
  onBack: () => void;
  onReview: (studentId: string) => void;
}) {
  const course = courseById[a.courseId];
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const roster = rosters[a.courseId];
  const submittedIds = new Set(a.submissions.map((s) => s.studentId));
  const missing = roster.filter((s) => !submittedIds.has(s.id));
  const pending = pendingReview(a);
  const graded = a.submissions.length - pending;
  const sorted = [...a.submissions].sort(
    (x, y) => Number(x.grade !== undefined) - Number(y.grade !== undefined),
  );

  return (
    <AuthLayout onBack={onBack} headerTitle="Assignment">
      <View className="pt-1">
        <View className="flex items-center gap-2 text-[12.5px] text-slate-500">
          <CourseCode course={course} />
          {a.type}
          <View
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${a.status === "open" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
          >
            {a.status === "open" ? "Open" : "Closed"}
          </View>
        </View>
        <Text className="mt-2 text-[24px] leading-8 font-bold tracking-tight text-slate-900">
          {a.title}
        </Text>
        <View className="mt-1 flex items-center gap-3 text-[13px] text-slate-500">
          <View className="flex items-center gap-1">
            <CalendarClock className="size-3.5" aria-hidden />
            {a.status === "open" ? `Due ${a.due}` : `Closed ${a.due}`}
          </View>
          <View className="flex items-center gap-1">
            <Star className="size-3.5" aria-hidden />
            {a.points} pts
          </View>
        </View>
        <Text className="mt-3 text-[14px] leading-[22px] text-slate-700">{a.description}</Text>
      </View>

      <View className="mt-5 grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-slate-200 py-3">
        <Metric label="Submitted" value={`${a.submissions.length}/${course.enrolled}`} />
        <Metric label="Graded" value={graded} />
        <Metric label="To review" value={pending} accent={pending > 0} />
      </View>

      <View className="sticky top-0 z-10 -mx-6 mt-5 bg-white px-6 pb-3">
        <Segmented
          label="Submission status"
          value={tab}
          onChange={setTab}
          options={[
            { id: "submitted", label: "Submitted", count: a.submissions.length },
            { id: "missing", label: "Not submitted", count: missing.length },
          ]}
        />
      </View>

      {tab === "submitted" ? (
        sorted.length ? (
          <View className="divide-y divide-slate-100">
            {sorted.map((s) => {
              const st = findStudent(a.courseId, s.studentId);
              return (
                <View key={s.studentId}>
                  <Pressable
                    onPress={() => onReview(s.studentId)}
                    className="flex w-full items-center gap-3 rounded-xl py-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <InitialsAvatar name={st.name} />
                    <View className="min-w-0 flex-1">
                      <Text className="block truncate text-[14.5px] font-semibold text-slate-900">
                        {st.name}
                      </Text>
                      <View className="flex items-center gap-1.5 text-[12.5px] text-slate-500">
                        {s.submittedAt}
                        {s.late && (
                          <View className="rounded bg-amber-50 px-1 text-[11px] font-semibold text-amber-800">
                            Late
                          </View>
                        )}
                      </View>
                    </View>
                    {s.grade !== undefined ? (
                      <Text className="text-right">
                        <Text className="block text-[14.5px] font-semibold text-slate-900 tabular-nums">
                          {s.grade}
                          <Text className="font-normal text-slate-400">/{a.points}</Text>
                        </Text>
                        <Text className="block text-[11.5px] text-emerald-700">Graded</Text>
                      </Text>
                    ) : (
                      <View className="rounded-lg bg-brand-700 px-3 py-1.5 text-[12.5px] font-semibold text-white">
                        Review
                      </View>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : (
          <EmptyState icon={Inbox} title="No submissions yet">
            Registered students in {course.code} can submit until {a.due}.
          </EmptyState>
        )
      ) : missing.length ? (
        <View className="divide-y divide-slate-100">
          {missing.map((st) => (
            <View key={st.id} className="flex items-center gap-3 py-3">
              <InitialsAvatar name={st.name} />
              <View className="min-w-0 flex-1">
                <Text className="truncate text-[14.5px] font-semibold text-slate-900">{st.name}</Text>
                <Text className="text-[12.5px] text-slate-500 tabular-nums">{st.id}</Text>
              </View>
              <View
                className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${a.status === "open" ? "bg-slate-100 text-slate-600" : "bg-red-50 text-red-700"}`}
              >
                {a.status === "open" ? "Pending" : "Missing"}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState icon={UserX} title="Everyone has submitted">
          All {course.enrolled} registered students turned in this assignment.
        </EmptyState>
      )}
      {toast && <Toast>{toast}</Toast>}
    </AuthLayout>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <View className="text-center">
      <View
        className={`text-[19px] leading-6 font-bold tabular-nums ${accent ? "text-rose-600" : "text-slate-900"}`}
      >
        {value}
      </View>
      <View className="text-[12px] text-slate-500">{label}</View>
    </View>
  );
}

/* ---------------- review & grade ---------------- */

const FEEDBACK_MAX = 500;

export function ReviewSubmissionScreen({
  assignment: a,
  studentId,
  preset,
  toast,
  onBack,
  onSave,
  onOpenFile,
}: {
  assignment: Assignment;
  studentId: string;
  preset: string;
  toast?: string;
  onBack: () => void;
  onSave: (grade: number, feedback: string, next?: string) => void;
  /** Lets a host (Nexus) open the submitted file; without it the tile is inert. */
  onOpenFile?: (file: string) => void;
}) {
  const course = courseById[a.courseId];
  const student = findStudent(a.courseId, studentId);
  const sub = a.submissions.find((s) => s.studentId === studentId)!;
  const nextPending = a.submissions.find(
    (s) => s.grade === undefined && s.studentId !== studentId,
  )?.studentId;

  const [grade, setGrade] = useState(
    preset === "gradeError"
      ? String(a.points + 20)
      : sub.grade !== undefined
        ? String(sub.grade)
        : "",
  );
  const [feedback, setFeedback] = useState(sub.feedback ?? "");
  const [error, setError] = useState<string | undefined>(
    preset === "gradeError" ? `Enter a grade between 0 and ${a.points}.` : undefined,
  );
  const [submitted, setSubmitted] = useState(preset === "gradeError");
  const [saving, setSaving] = useState(false);
  const gradeRef = useRef<TextInputRef>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function check(v: string) {
    if (!v.trim()) return "Enter a grade before saving.";
    const n = Number(v);
    if (Number.isNaN(n) || n < 0 || n > a.points) return `Enter a grade between 0 and ${a.points}.`;
    return undefined;
  }

  function submit(e: SubmitEvent, advance: boolean) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    const err = check(grade) ?? (feedback.length > FEEDBACK_MAX ? "feedback" : undefined);
    setError(err === "feedback" ? undefined : err);
    if (err) return gradeRef.current?.focus();
    setSaving(true);
    timer.current = setTimeout(
      () => onSave(Number(grade), feedback.trim(), advance ? nextPending : undefined),
      900,
    );
  }

  const pct = grade && !check(grade) ? Math.round((Number(grade) / a.points) * 100) : null;
  const regrade = sub.grade !== undefined;

  return (
    <AuthLayout
      onBack={onBack}
      headerTitle="Review submission"
      onSubmit={(e) => submit(e, Boolean(nextPending) && !regrade)}
      footer={
        <Button type="submit" loading={saving} loadingText="Saving grade…">
          {regrade ? "Update grade" : nextPending ? "Save & next submission" : "Save grade"}
        </Button>
      }
    >
      <View className="flex items-center gap-3 pt-1">
        <InitialsAvatar name={student.name} size={52} />
        <View className="min-w-0">
          <Text className="truncate text-[19px] font-bold tracking-tight">{student.name}</Text>
          <Text className="text-[13px] text-slate-500">
            {student.id} · {course.code}
          </Text>
        </View>
      </View>

      <View className="mt-5 rounded-2xl border border-slate-200 p-3.5">
        <Text className="text-[12px] text-slate-500">
          {a.type} · {a.title}
        </Text>
        <View className="mt-1 flex items-center gap-2 text-[13px] text-slate-700">
          Submitted {sub.submittedAt}
          {sub.late && (
            <View className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Late
            </View>
          )}
        </View>
        <Pressable
          onPress={(e) => {
            e.preventDefault();
            onOpenFile?.(sub.file);
          }}
          className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <View className="grid size-10 place-items-center rounded-lg bg-rose-50 text-rose-600">
            <FileText className="size-5" aria-hidden />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="block truncate text-[14px] font-semibold text-slate-900">
              {sub.file}
            </Text>
            <Text className="block text-[12px] text-slate-500">PDF · 1.4 MB · 6 pages</Text>
          </View>
          <Download className="size-[18px] text-slate-500" aria-label="Download" />
        </Pressable>
        {sub.note && (
          <View className="mt-3 flex gap-2 text-[13.5px] leading-5 text-slate-600">
            <MessageSquareQuote
              className="mt-0.5 size-4 shrink-0 text-slate-400"
              aria-hidden
            />
            <Text>“{sub.note}”</Text>
          </View>
        )}
      </View>

      {sub.late && (
        <View className="mt-4">
          <Alert tone="warning" title="Submitted after the deadline">
            Apply your course’s late-work policy when grading.
          </Alert>
        </View>
      )}

      <View className="mt-6 space-y-5">
        <TextField
          ref={gradeRef}
          label={`Grade (out of ${a.points})`}
          icon={Star}
          inputMode="decimal"
          placeholder={`0–${a.points}`}
          value={grade}
          disabled={saving}
          onChangeText={(text) => {
            setGrade(text);
            if (submitted) setError(check(text));
          }}
          error={error}
          trailing={
            pct !== null ? (
              <Text className="text-[13px] font-semibold text-slate-500 tabular-nums">{pct}%</Text>
            ) : undefined
          }
        />
        <View>
          <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
            Feedback for student <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={4}
            value={feedback}
            disabled={saving}
            placeholder="What went well, and what to improve"
            onChangeText={(text) => setFeedback(text)}
            className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${feedback.length > FEEDBACK_MAX ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
          />
          <Text
            className={`mt-1 text-right text-[12.5px] ${feedback.length > FEEDBACK_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
          >
            {feedback.length}/{FEEDBACK_MAX}
          </Text>
        </View>
        <Text className="text-[12.5px] leading-[18px] text-slate-500">
          Only you and this student can see the grade and feedback.
        </Text>
      </View>
      {toast && <Toast>{toast}</Toast>}
    </AuthLayout>
  );
}
