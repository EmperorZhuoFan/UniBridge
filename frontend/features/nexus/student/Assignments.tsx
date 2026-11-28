import { useEffect, useRef, useState } from "react";
import {
  Upload,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileCheck2,
  Hourglass,
  MessageSquareText,
  RotateCw,
  Search,
  SearchX,
  SlidersHorizontal,
  TriangleAlert,
  Lock,
} from "@/components/icons";
import { PageLayout, Skeleton } from "@/components/PageLayout";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { TextField } from "@/components/Field";
import { Alert } from "@/components/Feedback";
import { FileField } from "@/components/FileField";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { Card } from "@/components/app";
import { EmptyState, ErrorState } from "@/components/ui";
import type { Attachment } from "@/services/mock/requests";
import { daysFromToday, short, time12, withWeekday } from "@/features/command/student/date";
import {
  TODAY,
  courseById,
  courses,
  dueLabel,
  gradePct,
  statusOf,
  type Assignment,
  type AssignmentStatus,
} from "@/features/nexus/student/data";
import {
  AssignBadge,
  AssignmentCard,
  CourseChip,
  NexusScreen,
  ReadOnlyNote,
  assignStatusMeta,
  dueRelative,
  FileTile,
} from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, TextInput, View } from "@/components/native";

type Filter = "all" | AssignmentStatus;
const order: AssignmentStatus[] = ["overdue", "pending", "submitted", "graded"];
const groupTitle: Record<AssignmentStatus, string> = {
  overdue: "Overdue",
  pending: "Pending",
  submitted: "Submitted, awaiting grade",
  graded: "Graded",
};

export function AssignmentsScreen({
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const { assignments, go } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "assignsLoading" ? "loading" : preset === "assignsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState(preset === "assignsNoResults" ? "robotics" : "");
  const [courseIds, setCourseIds] = useState<string[]>([]);
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);

  const all = preset === "assignsEmpty" || preset === "nexusEmpty" ? [] : assignments;
  const q = query.trim().toLowerCase();
  const scoped = all.filter(
    (a) =>
      (!courseIds.length || courseIds.includes(a.courseId)) &&
      (!q ||
        [a.title, a.type, courseById[a.courseId].code, courseById[a.courseId].name].some((v) =>
          v.toLowerCase().includes(q),
        )),
  );
  const counts: Record<Filter, number> = {
    all: scoped.length,
    pending: scoped.filter((a) => statusOf(a) === "pending").length,
    submitted: scoped.filter((a) => statusOf(a) === "submitted").length,
    overdue: scoped.filter((a) => statusOf(a) === "overdue").length,
    graded: scoped.filter((a) => statusOf(a) === "graded").length,
  };
  const list = scoped.filter((a) => filter === "all" || statusOf(a) === filter);
  const sorted = (st: AssignmentStatus) =>
    list
      .filter((a) => statusOf(a) === st)
      .sort((a, b) =>
        st === "graded" || st === "submitted"
          ? b.dueDate.localeCompare(a.dueDate)
          : a.dueDate.localeCompare(b.dueDate),
      );
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "submitted", label: "Submitted" },
    { id: "overdue", label: "Overdue" },
    { id: "graded", label: "Graded" },
  ];
  const filtering = Boolean(q || courseIds.length);

  return (
    <NexusScreen
      title="Assignments"
      current="nxAssignments"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <View className="flex items-end gap-2">
          <View className="min-w-0 flex-1">
            <TextField
              label="Search assignments"
              icon={Search}
              type="search"
              placeholder="Title, type or course"
              value={query}
              disabled={state !== "ready"}
              onChangeText={(text) => setQuery(text)}
            />
          </View>
          <Pressable
            aria-label={
              courseIds.length
                ? `Filter by course, ${courseIds.length} selected`
                : "Filter by course"
            }
            disabled={state !== "ready"}
            onPress={() => {
              setDraft(courseIds);
              setSheet(true);
            }}
            className={`relative grid size-[50px] shrink-0 place-items-center rounded-[10px] border transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${courseIds.length ? "border-brand-700 bg-brand-50 text-brand-800" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {courseIds.length > 0 && (
              <View className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white">
                {courseIds.length}
              </View>
            )}
          </Pressable>
        </View>
        <View
          role="group"
          aria-label="Filter by status"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {chips.map((c) => (
            <ToggleChip key={c.id} on={filter === c.id} onClick={() => setFilter(c.id)}>
              {c.label}
              {state === "ready" && (
                <Text
                  className={`text-[12px] tabular-nums ${filter === c.id ? "text-white/80" : "text-slate-400"}`}
                >
                  {counts[c.id]}
                </Text>
              )}
            </ToggleChip>
          ))}
        </View>
      </View>

      <View className="px-5 pt-3">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading assignments">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[124px] rounded-2xl" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load assignments"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Your submissions are safe. Check your connection and try again.
          </ErrorState>
        ) : all.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No assignments yet">
            Assignments from your professors will appear here as soon as they’re posted.
          </EmptyState>
        ) : list.length === 0 ? (
          <EmptyState
            icon={filtering ? SearchX : CheckCircle2}
            title={
              filtering
                ? "No matching assignments"
                : filter === "overdue"
                  ? "Nothing overdue"
                  : `No ${filter} assignments`
            }
            action={
              filtering ? (
                <Button
                  variant="secondary"
                  className="h-10 w-auto text-[14px]"
                  onPress={() => {
                    setQuery("");
                    setCourseIds([]);
                    setFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          >
            {filtering
              ? "Try a different search or clear the filters."
              : filter === "overdue"
                ? "You’re up to date. Keep it that way."
                : "Nothing here right now."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            {order.map((st) => {
              const items = sorted(st);
              if (!items.length) return null;
              return (
                <View key={st} aria-label={groupTitle[st]}>
                  {filter === "all" && (
                    <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                      <View
                        className={`size-2 rounded-full ${assignStatusMeta[st].dot}`}
                        aria-hidden
                      />
                      {groupTitle[st]} · {items.length}
                    </View>
                  )}
                  <View className="space-y-2.5">
                    {items.map((a) => (
                      <View key={a.id}>
                        <AssignmentCard
                          a={a}
                          onClick={() =>
                            go("nxAssignment", { assignmentId: a.id, courseId: a.courseId })
                          }
                        />
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {sheet && (
        <Sheet
          title="Filter by course"
          titleId="assign-filter"
          onClose={() => setSheet(false)}
          action={
            <Pressable
              onPress={() => setDraft([])}
              className="text-[14px] font-semibold text-brand-700"
            >
              Clear
            </Pressable>
          }
          footer={
            <Button
              onPress={() => {
                setCourseIds(draft);
                setSheet(false);
              }}
            >
              Show assignments
            </Button>
          }
        >
          <FilterGroup title="My courses">
            {courses.map((c) => (
              <ToggleChip
                key={c.id}
                on={draft.includes(c.id)}
                onClick={() =>
                  setDraft((d) => (d.includes(c.id) ? d.filter((x) => x !== c.id) : [...d, c.id]))
                }
              >
                {c.code}
              </ToggleChip>
            ))}
          </FilterGroup>
        </Sheet>
      )}
    </NexusScreen>
  );
}

/* ---------- detail ---------- */

const bannerTone: Record<AssignmentStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  submitted: "border-sky-200 bg-sky-50 text-sky-900",
  overdue: "border-red-200 bg-red-50 text-red-800",
  graded: "border-emerald-200 bg-emerald-50 text-emerald-900",
};

/** Whether the student can still send work, and how. */
function submitRule(a: Assignment) {
  const st = statusOf(a);
  const open = a.dueDate >= TODAY;
  if (st === "graded")
    return {
      can: false as const,
      label: "",
      note: "This assignment has been graded. Submissions are closed.",
    };
  if (st === "submitted")
    return open
      ? {
          can: true as const,
          label: "Resubmit",
          note: "You can replace your work until the deadline.",
        }
      : {
          can: false as const,
          label: "",
          note: "Submitted and waiting to be graded. The deadline has passed.",
        };
  if (st === "overdue") {
    return a.lateUntil && a.lateUntil >= TODAY
      ? {
          can: true as const,
          label: "Submit late work",
          note: `Late work is accepted until ${withWeekday(a.lateUntil)}. A late penalty may apply.`,
        }
      : {
          can: false as const,
          label: "",
          note: "The deadline has passed and late work isn’t accepted. Contact your professor if you have a valid reason.",
        };
  }
  return { can: true as const, label: "Submit assignment", note: "" };
}

export function AssignmentDetailScreen({ preset }: { preset: string }) {
  const { assignments, sel, back, go, toast } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "assignLoading" ? "loading" : preset === "assignError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const a = assignments.find((x) => x.id === sel.assignmentId);
  const c = a && courseById[a.courseId];

  if (!a || !c) {
    return (
      <PageLayout title="Assignment" onBack={() => back()} backLabel="Back">
        <EmptyState icon={Lock} title="Assignment not available">
          You can only open assignments from courses you’re registered in.
        </EmptyState>
      </PageLayout>
    );
  }

  const st = statusOf(a);
  const rule = submitRule(a);
  const n = daysFromToday(a.dueDate);
  const history = [...a.submissions].reverse();
  const pct = gradePct(a);

  const bannerText =
    st === "pending"
      ? {
          title: dueRelative(a),
          body: `${dueLabel(a)}. ${n <= 1 ? "Submit soon to avoid missing the deadline." : "You haven’t submitted yet."}`,
          icon: Hourglass,
        }
      : st === "overdue"
        ? { title: dueRelative(a), body: rule.can ? rule.note : rule.note, icon: TriangleAlert }
        : st === "submitted"
          ? {
              title: "Submitted",
              body: `Received ${a.submissions[a.submissions.length - 1].at}. Waiting for ${c.professor.name} to grade it.`,
              icon: FileCheck2,
            }
          : {
              title: `Graded · ${a.grade!.score}/${a.points}`,
              body: `Marked on ${short(a.grade!.gradedOn)}.`,
              icon: CheckCircle2,
            };
  const BannerIcon = bannerText.icon;

  return (
    <PageLayout
      title="Assignment"
      onBack={() => back()}
      backLabel="Back"
      footer={
        state === "ready" ? (
          rule.can ? (
            <View className="space-y-2">
              {st !== "pending" && rule.note && (
                <Text className="text-center text-[12.5px] text-slate-500">{rule.note}</Text>
              )}
              <Button
                variant={st === "submitted" ? "secondary" : "primary"}
                icon={<Upload className="size-5" aria-hidden />}
                onPress={() => go("nxSubmit")}
              >
                {rule.label}
              </Button>
            </View>
          ) : st === "graded" ? undefined : (
            <View className="flex items-start gap-2 text-[13px] leading-[18px] text-slate-600">
              <Lock className="mt-px size-4 shrink-0 text-slate-400" aria-hidden />
              {rule.note}
            </View>
          )
        ) : undefined
      }
    >
      {state === "loading" ? (
        <View className="animate-pulse space-y-4" role="status" aria-label="Loading assignment">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </View>
      ) : state === "error" ? (
        <ErrorState
          title="Couldn’t load this assignment"
          retrying={retrying}
          onRetry={() => {
            setRetrying(true);
            setTimeout(() => {
              setRetrying(false);
              setState("ready");
            }, 1200);
          }}
        >
          Check your connection and try again.
        </ErrorState>
      ) : (
        <View className="animate-[fade-in_0.25s_ease-out] space-y-4">
          <View>
            <View className="flex items-center gap-2">
              <CourseChip course={c} />
              <Text className="text-[12.5px] text-slate-500">{a.type}</Text>
            </View>
            <Text className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              {a.title}
            </Text>
            <Text className="mt-1 text-[13.5px] text-slate-600">
              {c.name} · {c.professor.name}
            </Text>
          </View>

          <View className={`flex gap-3 rounded-2xl border p-3.5 ${bannerTone[st]}`}>
            <BannerIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
            <View className="min-w-0 text-[13.5px] leading-5">
              <Text className="text-[15px] font-semibold">{bannerText.title}</Text>
              <Text className="mt-0.5 opacity-90">{bannerText.body}</Text>
            </View>
          </View>

          <Card className="grid grid-cols-3 divide-x divide-slate-100 p-0">
            {[
              { k: "Deadline", v: withWeekday(a.dueDate), s: time12(a.dueTime) },
              { k: "Points", v: `${a.points}`, s: "marks" },
              { k: "Weight", v: a.weight.split(" ")[0], s: "of final" },
            ].map((x) => (
              <View key={x.k} className="px-3 py-3 text-center">
                <Text className="text-[11.5px] font-medium text-slate-500">{x.k}</Text>
                <Text className="mt-0.5 text-[15px] font-bold text-slate-900">{x.v}</Text>
                <Text className="text-[11.5px] text-slate-500">{x.s}</Text>
              </View>
            ))}
          </Card>

          {st === "graded" && a.grade && (
            <Card className="p-4">
              <View className="flex items-center gap-4">
                <View className="grid size-16 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
                  <Text className="text-center leading-none">
                    <Text className="block text-[22px] font-bold tabular-nums">
                      {a.grade.score}
                    </Text>
                    <Text className="mt-0.5 block text-[11px] font-medium">of {a.points}</Text>
                  </Text>
                </View>
                <View>
                  <Text className="text-[18px] font-bold text-slate-900">{pct}%</Text>
                  <Text className="text-[12.5px] text-slate-500">
                    Graded {short(a.grade.gradedOn)} by {c.professor.name}
                  </Text>
                </View>
              </View>
              <View className="mt-3 flex gap-2.5 rounded-xl bg-slate-50 p-3">
                <MessageSquareText
                  className="mt-0.5 size-4 shrink-0 text-slate-400"
                  aria-hidden
                />
                <View>
                  <Text className="text-[12px] font-semibold text-slate-500">Professor’s feedback</Text>
                  <Text className="mt-0.5 text-[14px] leading-5 text-slate-800">{a.grade.feedback}</Text>
                </View>
              </View>
              <View className="mt-3">
                <ReadOnlyNote>
                  Grades are set by your professor and can’t be edited here.
                </ReadOnlyNote>
              </View>
            </Card>
          )}

          <Card className="p-4">
            <Text className="text-[15px] font-semibold text-slate-900">Instructions</Text>
            <Text className="mt-1.5 text-[14px] leading-[22px] text-slate-700">{a.description}</Text>
            <Text className="mt-4 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Requirements
            </Text>
            <View className="mt-2 space-y-2">
              {a.requirements.map((r) => (
                <View
                  key={r}
                  className="flex items-start gap-2.5 text-[14px] leading-5 text-slate-700"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                  {r}
                </View>
              ))}
            </View>
            {a.brief && (
              <Pressable
                onPress={() => toast(`Saved “${a.brief!.name}”`)}
                aria-label={`Download ${a.brief.name}`}
                className="mt-4 block w-full text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <FileTile name={a.brief.name} size={`${a.brief.size} · Tap to download`} />
              </Pressable>
            )}
          </Card>

          <Card className="p-4">
            <Text className="text-[15px] font-semibold text-slate-900">Submission history</Text>
            {history.length === 0 ? (
              <View className="mt-2 flex items-start gap-2 text-[13.5px] leading-5 text-slate-500">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
                You haven’t submitted anything for this assignment.
              </View>
            ) : (
              <View className="mt-3 space-y-3">
                {history.map((s, i) => (
                  <View key={s.id} className="rounded-xl border border-slate-200 p-3">
                    <View className="flex items-center justify-between gap-2">
                      <Text className="text-[13.5px] font-semibold text-slate-900">{s.at}</Text>
                      <View className="flex items-center gap-1.5">
                        {s.late && (
                          <View className="rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                            Late
                          </View>
                        )}
                        {i === 0 && (
                          <View className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            Current
                          </View>
                        )}
                      </View>
                    </View>
                    <View className="mt-2 space-y-1.5">
                      {s.files.map((f) => (
                        <View key={f.name}>
                          <FileTile name={f.name} size={f.size} />
                        </View>
                      ))}
                    </View>
                    {s.comment && (
                      <Text className="mt-2 text-[13px] leading-5 text-slate-600">“{s.comment}”</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </Card>
        </View>
      )}
    </PageLayout>
  );
}

/* ---------- submit ---------- */

const COMMENT_MAX = 300;

export function SubmitScreen({ preset }: { preset: string }) {
  const { assignments, sel, back, go, submit } = useNexus();
  const a = assignments.find((x) => x.id === sel.assignmentId);
  const c = a && courseById[a.courseId];
  const [files, setFiles] = useState<Attachment[]>(
    preset === "submitFilled" || preset === "submitFailed"
      ? [{ name: "haddad_schema_normalization.pdf", kind: "pdf", size: "1.6 MB" }]
      : [],
  );
  const [comment, setComment] = useState("");
  const [own, setOwn] = useState(preset === "submitFilled" || preset === "submitFailed");
  const [errors, setErrors] = useState<{ files?: string; own?: string }>(
    preset === "submitErrors"
      ? { files: "Attach at least one file to submit.", own: "Confirm this is your own work." }
      : {},
  );
  const [phase, setPhase] = useState<"idle" | "sending" | "failed">(
    preset === "submitSending" ? "sending" : "idle",
  );
  const failNext = useRef(preset === "submitFailed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!a || !c) {
    return (
      <PageLayout title="Submit" onBack={() => back()} backLabel="Back">
        <EmptyState icon={Lock} title="Assignment not available">
          You can only submit work for courses you’re registered in.
        </EmptyState>
      </PageLayout>
    );
  }
  const late = a.dueDate < TODAY;
  const resubmit = a.submissions.length > 0;
  const closed = late && !(a.lateUntil && a.lateUntil >= TODAY);

  const send = () => {
    const next = {
      files: files.length ? undefined : "Attach at least one file to submit.",
      own: own ? undefined : "Confirm this is your own work.",
    };
    setErrors(next);
    if (next.files || next.own) return;
    setPhase("sending");
    timer.current = setTimeout(() => {
      if (failNext.current) {
        failNext.current = false;
        setPhase("failed");
        return;
      }
      submit(
        a.id,
        files.map((f) => ({ name: f.name, size: f.size, kind: f.kind })),
        comment.trim(),
      );
      go("nxSubmitted");
    }, 1400);
  };

  return (
    <PageLayout
      title={resubmit ? "Resubmit work" : "Submit work"}
      onBack={() => phase !== "sending" && back()}
      backLabel="Back"
      footer={
        <Button
          loading={phase === "sending"}
          loadingText="Submitting…"
          disabled={closed}
          onPress={send}
          icon={phase === "failed" ? <RotateCw className="size-5" aria-hidden /> : undefined}
        >
          {phase === "failed"
            ? "Try again"
            : resubmit
              ? "Replace my submission"
              : late
                ? "Submit late work"
                : "Submit assignment"}
        </Button>
      }
    >
      <View className="space-y-5">
        <Card className="p-3.5">
          <View className="flex items-center justify-between gap-2">
            <View className="flex items-center gap-2">
              <CourseChip course={c} />
              <Text className="text-[12.5px] text-slate-500">{a.type}</Text>
            </View>
            <AssignBadge status={statusOf(a)} />
          </View>
          <Text className="mt-2 text-[16px] leading-5 font-semibold text-slate-900">{a.title}</Text>
          <View className="mt-1 flex items-center gap-1.5 text-[12.5px] text-slate-500">
            <CalendarClock className="size-3.5" aria-hidden />
            {dueLabel(a)} · {dueRelative(a).toLowerCase()}
          </View>
        </Card>

        {late && !closed && (
          <Alert tone="warning" title="This will be marked as late">
            The deadline was {withWeekday(a.dueDate)}. Your professor may apply a late penalty.
          </Alert>
        )}
        {resubmit && !late && (
          <Alert tone="info" title="You’ve already submitted">
            Sending new files replaces your current submission. Earlier versions stay in your
            history.
          </Alert>
        )}
        {phase === "failed" && (
          <Alert tone="error" title="Your submission didn’t go through">
            The upload was interrupted. Your files and comment are still here. Check your connection
            and try again.
          </Alert>
        )}

        <FileField
          id="nx-files"
          label="Your files"
          hint={a.requirements.find((r) => /^Submit/i.test(r)) ?? "Attach your completed work."}
          files={files}
          max={3}
          extensions={["pdf", "docx", "zip"]}
          error={errors.files}
          onChange={(f) => {
            setFiles(f);
            setErrors((e) => ({ ...e, files: undefined }));
          }}
        />

        <View>
          <Text
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Comment for your professor{" "}
            <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={3}
            maxLength={COMMENT_MAX}
            value={comment}
            disabled={phase === "sending"}
            onChangeText={(text) => setComment(text)}
            placeholder="Anything your professor should know about this submission"
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
          />
          <Text className="mt-1 text-right text-[12px] text-slate-400 tabular-nums">
            {comment.length}/{COMMENT_MAX}
          </Text>
        </View>

        <View>
          <Checkbox
            label="This is my own work and follows the academic integrity policy."
            checked={own}
            onChange={(v) => {
              setOwn(v);
              setErrors((e) => ({ ...e, own: undefined }));
            }}
          />
          {errors.own && (
            <Text role="alert" className="mt-1 text-[12.5px] text-red-600">
              {errors.own}
            </Text>
          )}
        </View>
        {closed && (
          <Alert tone="error" title="Submissions are closed">
            The deadline has passed and late work isn’t accepted for this assignment.
          </Alert>
        )}
      </View>
    </PageLayout>
  );
}

/* ---------- confirmation ---------- */

export function SubmittedScreen() {
  const { assignments, sel, go, jump, back } = useNexus();
  const a = assignments.find((x) => x.id === sel.assignmentId);
  const c = a && courseById[a.courseId];
  const s = a?.submissions[a.submissions.length - 1];
  if (!a || !c || !s) {
    return (
      <PageLayout title="Submission" onBack={() => back()} backLabel="Back">
        <EmptyState icon={ClipboardList} title="Nothing to show">
          Open an assignment to see your submission.
        </EmptyState>
      </PageLayout>
    );
  }
  return (
    <PageLayout
      tone="white"
      footer={
        <View className="space-y-2.5">
          <Button onPress={() => jump("nxAssignments")}>Back to assignments</Button>
          <Button variant="secondary" onPress={() => go("nxAssignment")}>
            View assignment
          </Button>
        </View>
      }
    >
      <View className="flex animate-[fade-in_0.3s_ease-out] flex-col items-center pt-6 text-center">
        <View className="grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <CheckCircle2 className="size-10" aria-hidden />
        </View>
        <Text className="mt-5 text-[22px] font-bold tracking-tight text-slate-900">
          {s.late ? "Late work submitted" : "Submission received"}
        </Text>
        <View className="mt-1.5 max-w-[290px] text-[14.5px] leading-[22px] text-slate-600">
          {c.professor.name} can now see your work for {a.title}.
        </View>
      </View>
      <Card className="mt-6 p-4">
        <View className="space-y-3 text-[14px]">
          {[
            ["Receipt", sel.ref ?? "SUB-4821"],
            ["Course", `${c.code} · ${c.name}`],
            ["Submitted", s.at],
            ["Status", s.late ? "Late" : "On time"],
          ].map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4">
              <View className="text-slate-500">{k}</View>
              <View
                className={`text-right font-semibold ${k === "Status" && s.late ? "text-red-700" : "text-slate-900"}`}
              >
                {v}
              </View>
            </View>
          ))}
        </View>
        <View className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
          {s.files.map((f) => (
            <FileTile key={f.name} name={f.name} size={f.size} />
          ))}
        </View>
      </Card>
      <Text className="mt-4 text-center text-[12.5px] leading-[18px] text-slate-500">
        {a.dueDate >= TODAY
          ? "You can replace your files until the deadline."
          : "Your professor will grade it and you’ll be notified."}
      </Text>
    </PageLayout>
  );
}
