import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Clock,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "@/components/icons";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { ErrorState, InitialsAvatar, SelectField, Segmented } from "@/components/ui";
import { daysFromToday } from "@/features/command/student/date";
import { courseById, courses, findStudent, pendingReview, rosters } from "@/features/professor/data";
import { dueIso, subState, useNx, type NxAssignment } from "@/features/nexus/professor/store";
import {
  Area,
  ConfirmSheet,
  CourseChips,
  CourseTag,
  EmptyState,
  Frame,
  ListSkeleton,
  Metric,
  Pill,
  Stack,
  cardCls,
  useGate,
} from "@/features/nexus/professor/ui";
import { Option, Pressable, Text, View } from "@/components/native";

/** Deadline wording; expired assignments are visually quiet, upcoming ones carry urgency. */
function dueInfo(a: NxAssignment) {
  const n = daysFromToday(dueIso(a.due));
  if (a.status === "closed")
    return { text: n === 0 ? "Closed today" : `Closed ${-n} ${-n === 1 ? "day" : "days"} ago`, tone: "text-slate-500", bar: "bg-slate-300" };
  const text = n <= 0 ? "Due today" : n === 1 ? "Due tomorrow" : `Due in ${n} days`;
  return { text, tone: n <= 1 ? "text-red-600" : n <= 3 ? "text-amber-700" : "text-slate-600", bar: n <= 1 ? "bg-red-500" : "bg-brand-500" };
}

export function AssignmentsScreen({ courseId }: { courseId?: string }) {
  const { assignments, go, preset } = useNx();
  const gate = useGate("assignsLoading", "assignsError");
  const [filter, setFilter] = useState<"open" | "closed">(preset === "assignsExpired" ? "closed" : "open");
  const [course, setCourse] = useState(courseId ?? "all");

  const scoped = preset === "assignsEmpty" ? [] : assignments.filter((a) => course === "all" || a.courseId === course);
  const open = scoped.filter((a) => a.status === "open");
  const closed = scoped.filter((a) => a.status === "closed");
  const list = filter === "open" ? open : closed;

  return (
    <Frame
      title={courseId ? `${courseById[courseId].code} assignments` : "Assignments"}
      footer={
        !gate.loading && !gate.errored && (
          <Button
            icon={<Plus className="size-[18px]" aria-hidden />}
            onPress={() => go({ v: "assignForm", courseId: course === "all" ? undefined : course })}
          >
            New assignment
          </Button>
        )
      }
    >
      <Stack>
        {!courseId && <CourseChips value={course} onChange={setCourse} />}
        <Segmented
          label="Deadline"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "open", label: "Upcoming", count: open.length },
            { id: "closed", label: "Expired", count: closed.length },
          ]}
        />
        {gate.loading ? (
          <ListSkeleton />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load assignments" onRetry={gate.retry} retrying={gate.retrying}>
            Check your connection and try again.
          </ErrorState>
        ) : list.length === 0 ? (
          <View className={cardCls}>
            <EmptyState icon={ClipboardList} title={filter === "open" ? "No upcoming deadlines" : "No expired assignments"}>
              {filter === "open"
                ? "Create an assignment and it will be sent to the students registered in the course."
                : "Assignments move here once their deadline passes."}
            </EmptyState>
          </View>
        ) : (
          <View className="space-y-3">
            {list.map((a) => {
              const d = dueInfo(a);
              const pending = pendingReview(a);
              return (
                <View key={a.id}>
                  <Pressable
                    onPress={() => go({ v: "assign", id: a.id })}
                    className={`${cardCls} relative w-full overflow-hidden p-3.5 pl-4.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                  >
                    <View className={`absolute inset-y-0 left-0 w-1 ${d.bar}`} aria-hidden />
                    <View className="flex items-center justify-between gap-2">
                      <View className="flex items-center gap-2">
                        <CourseTag id={a.courseId} />
                        <Text className="text-[12px] text-slate-500">{a.type}</Text>
                      </View>
                      <Pill tone={a.status === "open" ? "sky" : "slate"}>{a.status === "open" ? "Upcoming" : "Expired"}</Pill>
                    </View>
                    <Text className="mt-2 block text-[15px] leading-5 font-semibold text-slate-900">{a.title}</Text>
                    <View className={`mt-1 flex items-center gap-1.5 text-[12.5px] font-semibold ${d.tone}`}>
                      <CalendarClock className="size-4" aria-hidden />
                      {d.text} · {a.due}
                    </View>
                    <View className="mt-2.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-[12.5px] text-slate-500">
                      <Text>
                        {a.submissions.length} of {courseById[a.courseId].enrolled} submitted
                      </Text>
                      {pending > 0 ? <Pill tone="amber">{pending} to grade</Pill> : <Pill tone="emerald">All graded</Pill>}
                      <ChevronRight className="size-4 text-slate-300" aria-hidden />
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </Stack>
    </Frame>
  );
}

export function AssignmentScreen({ id, tab: initialTab }: { id: string; tab?: "grade" | "graded" | "missing" }) {
  const { assignments, go, back, removeAssignment, toast, preset } = useNx();
  const a = assignments.find((x) => x.id === id);
  const gate = useGate("assignLoading", "assignError");
  const [tab, setTab] = useState<"grade" | "graded" | "missing">(initialTab ?? "grade");
  const [removing, setRemoving] = useState(preset === "assignDelete");
  const [busy, setBusy] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  if (!a)
    return (
      <Frame title="Assignment">
        <EmptyState icon={ClipboardList} title="Assignment not found">
          It may have been removed.
        </EmptyState>
      </Frame>
    );
  const course = courseById[a.courseId];
  const roster = rosters[a.courseId];
  const rows = roster.map((s) => ({ s, st: subState(a, s.id), sub: a.submissions.find((x) => x.studentId === s.id) }));
  const toGrade = rows.filter((r) => r.st === "toGrade");
  const graded = rows.filter((r) => r.st === "graded");
  const missing = rows.filter((r) => r.st === "missing");
  const shown = tab === "grade" ? toGrade : tab === "graded" ? graded : missing;
  const d = dueInfo(a);

  function confirmRemove() {
    setBusy(true);
    t.current = setTimeout(() => {
      removeAssignment(a!.id);
      toast("Assignment removed");
      back();
    }, 700);
  }

  return (
    <Frame title="Assignment">
      <Stack>
        {gate.loading ? (
          <ListSkeleton rows={3} />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load this assignment" onRetry={gate.retry} retrying={gate.retrying}>
            Submissions for this assignment didn’t load.
          </ErrorState>
        ) : (
          <>
            <View className={`${cardCls} p-4`}>
              <View className="flex items-center justify-between gap-2">
                <View className="flex items-center gap-2">
                  <CourseTag id={a.courseId} />
                  <Text className="text-[12px] text-slate-500">{a.type}</Text>
                </View>
                <Pill tone={a.status === "open" ? "sky" : "slate"}>{a.status === "open" ? "Upcoming" : "Expired"}</Pill>
              </View>
              <Text className="mt-2 text-[18px] leading-6 font-bold tracking-tight text-slate-900">{a.title}</Text>
              <View className={`mt-1 flex items-center gap-1.5 text-[13px] font-semibold ${d.tone}`}>
                <Clock className="size-4" aria-hidden />
                {d.text} · {a.due}
              </View>
              <Text className="mt-3 text-[13.5px] leading-5 text-slate-600">{a.description}</Text>
              {a.attachments.length > 0 && (
                <View className="mt-3 space-y-1.5">
                  {a.attachments.map((f) => (
                    <View key={f.name} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-[12.5px] text-slate-700 ring-1 ring-slate-200 ring-inset">
                      <Paperclip className="size-4 shrink-0 text-slate-400" aria-hidden />
                      <View className="min-w-0 flex-1 truncate">{f.name}</View>
                      <Text className="text-slate-400">{f.size}</Text>
                    </View>
                  ))}
                </View>
              )}
              <View className="mt-3 flex items-center gap-1.5 text-[12.5px] text-slate-500">
                <Users className="size-4 text-slate-400" aria-hidden />
                Sent to {course.enrolled} students registered in {course.code} · {a.points} points
              </View>
              <View className="mt-4 grid grid-cols-2 gap-2.5">
                <Button variant="secondary" className="h-11" icon={<Pencil className="size-4" aria-hidden />} onPress={() => go({ v: "assignForm", id: a.id })}>
                  Edit
                </Button>
                <Button variant="secondary" className="h-11 text-red-600" icon={<Trash2 className="size-4" aria-hidden />} onPress={() => setRemoving(true)}>
                  Remove
                </Button>
              </View>
            </View>

            <View className="grid grid-cols-3 gap-3">
              <Metric label="To grade" value={toGrade.length} tone={toGrade.length ? "text-amber-700" : undefined} />
              <Metric label="Graded" value={graded.length} tone="text-emerald-700" />
              <Metric label="Missing" value={missing.length} />
            </View>

            <Segmented
              label="Submissions"
              value={tab}
              onChange={setTab}
              options={[
                { id: "grade", label: "To grade", count: toGrade.length },
                { id: "graded", label: "Graded", count: graded.length },
                { id: "missing", label: "Missing", count: missing.length },
              ]}
            />
            {shown.length === 0 ? (
              <View className={cardCls}>
                <EmptyState icon={ClipboardList} title={tab === "grade" ? "Nothing left to grade" : tab === "graded" ? "No graded submissions yet" : "No missing submissions"}>
                  {tab === "grade" ? "Every submission so far has a grade." : tab === "graded" ? "Graded work will be listed here." : "Everyone registered has submitted."}
                </EmptyState>
              </View>
            ) : (
              <View className={`${cardCls} divide-y divide-slate-100`}>
                {shown.map(({ s, sub }) => (
                  <View key={s.id}>
                    <Pressable
                      disabled={!sub}
                      onPress={() => go({ v: "grade", id: a.id, studentId: s.id })}
                      className="flex w-full items-center gap-3 px-3.5 py-3 text-left enabled:hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <InitialsAvatar name={s.name} size={40} />
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{s.name}</Text>
                        <Text className="block truncate text-[12.5px] text-slate-500">
                          {sub ? `${sub.late ? "Late · " : ""}${sub.submittedAt} · ${sub.file}` : `ID ${s.id} · No submission`}
                        </Text>
                      </View>
                      {sub?.grade !== undefined ? (
                        <Text className="text-[14px] font-semibold text-emerald-700 tabular-nums">{sub.grade}/{a.points}</Text>
                      ) : sub ? (
                        <Pill tone="amber">Review</Pill>
                      ) : (
                        <Pill tone="slate">Missing</Pill>
                      )}
                      {sub && <ChevronRight className="size-4 text-slate-300" aria-hidden />}
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </Stack>
      {removing && (
        <ConfirmSheet title="Remove this assignment?" confirmLabel="Remove assignment" busy={busy} onConfirm={confirmRemove} onClose={() => setRemoving(false)}>
          “{a.title}” will be withdrawn from {course.enrolled} students.
          {a.submissions.length > 0 && ` Its ${a.submissions.length} submissions and any grades will be deleted too.`} This can’t be undone.
        </ConfirmSheet>
      )}
    </Frame>
  );
}

/* ---------- create / edit ---------- */

const NOW = new Date(2025, 10, 24, 8, 30);
type Draft = { courseId: string; title: string; type: string; description: string; date: string; time: string; points: string; files: { name: string; kind: "pdf" | "image"; size: string }[] };
type Errors = Partial<Record<keyof Draft, string>>;

function toTime(due: string) {
  const m = due.match(/(\d+):(\d+) (AM|PM)/);
  if (!m) return "23:59";
  const h = (Number(m[1]) % 12) + (m[3] === "PM" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}
function formatDue(date: string, time: string) {
  const d = new Date(`${date}T${time}`);
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${day} · ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export function AssignmentFormScreen({ courseId, id }: { courseId?: string; id?: string }) {
  const { assignments, saveAssignment, replace, back, toast, preset } = useNx();
  const editing = id ? assignments.find((a) => a.id === id) : undefined;
  const filled = preset === "assignSaving" || preset === "assignFail";
  const [d, setD] = useState<Draft>(() =>
    editing
      ? {
          courseId: editing.courseId,
          title: editing.title,
          type: editing.type,
          description: editing.description,
          date: dueIso(editing.due),
          time: toTime(editing.due),
          points: String(editing.points),
          files: editing.attachments.map((f) => ({ ...f, kind: "pdf" as const })),
        }
      : {
          courseId: courseId ?? "",
          title: filled ? "Query Plans Lab" : "",
          type: "Assignment",
          description: filled ? "Run EXPLAIN on the five provided queries and propose an index for each." : "",
          date: filled ? "2025-12-02" : "",
          time: "23:59",
          points: filled ? "50" : "",
          files: [],
        },
  );
  const [showErrors, setShowErrors] = useState(preset === "assignErrors");
  const [busy, setBusy] = useState(preset === "assignSaving");
  const [failed, setFailed] = useState(preset === "assignFail");
  const failOnce = useRef(preset === "assignFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const unchanged = editing && d.date === dueIso(editing.due) && d.time === toTime(editing.due);
  const e: Errors = {};
  if (!d.courseId) e.courseId = "Select the course this assignment is for.";
  else if (!courseById[d.courseId]) e.courseId = "You can only create assignments for your assigned courses.";
  if (!d.title.trim()) e.title = "Give the assignment a title.";
  else if (d.title.length > 80) e.title = "Keep the title under 80 characters.";
  if (d.description.trim().length < 20) e.description = "Instructions should be at least 20 characters.";
  if (!d.date) e.date = "Choose a due date.";
  else if (!d.time) e.time = "Choose a time.";
  else if (!unchanged && new Date(`${d.date}T${d.time}`) <= NOW) e.date = "The deadline must be in the future.";
  const p = Number(d.points);
  if (!d.points || Number.isNaN(p) || p <= 0 || p > 1000) e.points = "Enter points between 1 and 1000.";
  const shown = showErrors ? e : {};
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const course = courseById[d.courseId];

  function submit() {
    setShowErrors(true);
    if (Object.keys(e).length) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      const saved = saveAssignment({
        id: editing?.id,
        courseId: d.courseId,
        title: d.title.trim(),
        type: d.type.trim() || "Assignment",
        description: d.description.trim(),
        due: formatDue(d.date, d.time),
        status: new Date(`${d.date}T${d.time}`) > NOW ? "open" : "closed",
        points: p,
        attachments: d.files.map((f) => ({ name: f.name, size: f.size })),
      });
      if (editing) {
        toast("Assignment updated");
        back();
      } else {
        toast(`Sent to ${course.enrolled} students in ${course.code}`);
        replace({ v: "assign", id: saved });
      }
    }, 1100);
  }

  return (
    <Frame
      title={editing ? "Edit assignment" : "New assignment"}
      footer={
        <Button loading={busy} loadingText={editing ? "Saving…" : "Publishing…"} onPress={submit}>
          {failed ? "Try again" : editing ? "Save changes" : "Publish assignment"}
        </Button>
      }
    >
      <Stack>
        {failed && (
          <Alert tone="error" title="Couldn’t publish">
            The assignment wasn’t saved and students haven’t seen it. Try again.
          </Alert>
        )}
        <SelectField
          label="Course"
          value={d.courseId}
          disabled={busy || Boolean(editing)}
          required
          onChangeText={(text) => set("courseId", text)}
          error={shown.courseId}
          hint={editing ? "The course can’t be changed after publishing." : undefined}
        >
          <Option value="" disabled>
            Choose one of your courses
          </Option>
          {courses.map((c) => (
            <Option key={c.id} value={c.id}>
              {c.code} · {c.name}
            </Option>
          ))}
        </SelectField>
        <View className="grid grid-cols-[1fr_1.4fr] gap-3">
          <TextField label="Type" value={d.type} disabled={busy} onChangeText={(text) => set("type", text)} placeholder="Lab" />
          <TextField label="Title" value={d.title} disabled={busy} onChangeText={(text) => set("title", text)} error={shown.title} />
        </View>
        <Area id="nx-as-desc" label="Description & instructions" value={d.description} disabled={busy} onChange={(v) => set("description", v)} error={shown.description} rows={5} placeholder="Describe the task, deliverables and grading criteria" />
        <View className="grid grid-cols-[1.4fr_1fr] gap-3">
          <TextField label="Due date" icon={CalendarDays} type="date" min="2025-11-24" value={d.date} disabled={busy} onChangeText={(text) => set("date", text)} error={shown.date} />
          <TextField label="Time" type="time" value={d.time} disabled={busy} onChangeText={(text) => set("time", text)} error={shown.time} />
        </View>
        <TextField label="Points" inputMode="numeric" value={d.points} disabled={busy} onChangeText={(text) => set("points", text.replace(/\D/g, ""))} error={shown.points} />
        <FileField id="nx-as-files" label="Attachments" optional hint="Briefs, datasets or templates." files={d.files} max={3} extensions={["pdf", "doc", "docx"]} onChange={(f) => set("files", f)} />
        {course && (
          <Alert tone="info" title={`Visible to ${course.enrolled} students`}>
            Only students registered in {course.code} receive this assignment.
          </Alert>
        )}
      </Stack>
    </Frame>
  );
}

export { findStudent };
