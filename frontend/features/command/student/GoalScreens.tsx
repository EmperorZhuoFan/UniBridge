import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CircleCheck,
  CircleDashed,
  Flag,
  Link2,
  Pencil,
  Plus,
  SearchX,
  Target,
  Trash2,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { Sheet } from "@/components/Sheet";
import { Card } from "@/components/app";
import { EmptyState, ErrorState, ProgressBar, Segmented } from "@/components/ui";
import { TODAY, goalDone, goalProgress, projectProgress, type Goal, type Milestone } from "@/features/command/student/data";
import { daysFromToday, short, withWeekday } from "@/features/command/student/date";
import { DeleteSheet, Ring, SectionScreen } from "@/features/command/student/ui";
import { newId } from "@/features/command/student/data";
import { useCommand } from "@/features/command/student/workspace";
import { Form, Pressable, Text, TextInput, View } from "@/components/native";

const goalTone = (g: Goal) => {
  const n = daysFromToday(g.target);
  return goalDone(g)
    ? "text-emerald-700"
    : n < 0
      ? "text-red-600"
      : n <= 14
        ? "text-amber-700"
        : "text-slate-500";
};
const targetText = (g: Goal) => {
  const n = daysFromToday(g.target);
  if (goalDone(g)) return `Completed · target was ${short(g.target)}`;
  return n < 0
    ? `${-n} days past target`
    : n === 0
      ? "Target is today"
      : `Target ${short(g.target)} · ${n} days left`;
};

export function GoalsScreen({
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
  const { ws, go } = useCommand();
  const [tab, setTab] = useState<"active" | "done">(
    preset === "goalsCompleted" ? "done" : "active",
  );
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "goalsLoading" ? "loading" : preset === "goalsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const active = ws.goals
    .filter((g) => !goalDone(g))
    .sort((a, b) => a.target.localeCompare(b.target));
  const done = ws.goals.filter(goalDone);
  const list = tab === "active" ? active : done;
  return (
    <SectionScreen
      title="Goals"
      current="goals"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <Button
          onPress={() => go("goalForm", { goalId: undefined })}
          className="h-12"
          icon={<Plus className="size-5" aria-hidden />}
        >
          New goal
        </Button>
        <Segmented<"active" | "done">
          label="Goal status"
          value={tab}
          onChange={setTab}
          options={[
            { id: "active", label: "Active", count: active.length },
            { id: "done", label: "Completed", count: done.length },
          ]}
        />
      </View>
      <View className="px-5 pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading goals">
            {[0, 1, 2].map((i) => (
              <View key={i} className="h-[128px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your goals"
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
        ) : ws.goals.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No goals yet"
            action={
              <Button className="h-11 w-auto" onPress={() => go("goalForm", { goalId: undefined })}>
                Set your first goal
              </Button>
            }
          >
            Pick something you want to achieve, break it into milestones and track your progress.
          </EmptyState>
        ) : list.length === 0 ? (
          <EmptyState
            icon={tab === "active" ? CircleCheck : Target}
            title={tab === "active" ? "All goals completed" : "No completed goals yet"}
          >
            {tab === "active"
              ? "Nice work. Set a new goal when you’re ready."
              : "Goals appear here once every milestone is done."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
            {list.map((g) => {
              const p = goalProgress(g);
              return (
                <View key={g.id}>
                  <Pressable
                    onPress={() => go("goal", { goalId: g.id })}
                    aria-label={`${g.title}, ${p.pct}% complete. Open goal`}
                    className="flex w-full items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <Ring
                      pct={p.pct}
                      size={64}
                      stroke={9}
                      color={goalDone(g) ? "var(--color-emerald-500)" : "var(--color-brand-600)"}
                      label={`${p.pct}% complete`}
                    >
                      <Text className="text-[14px] font-bold tabular-nums">{p.pct}%</Text>
                    </Ring>
                    <View className="min-w-0 flex-1">
                      <Text className="block text-[15px] leading-5 font-semibold text-slate-900">
                        {g.title}
                      </Text>
                      <Text className={`mt-1 block text-[12.5px] font-medium ${goalTone(g)}`}>
                        {targetText(g)}
                      </Text>
                      <Text className="mt-1 block text-[12.5px] text-slate-500">
                        {p.done} of {p.total} milestones · {g.projectIds.length + g.taskIds.length}{" "}
                        linked
                      </Text>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </SectionScreen>
  );
}

export function GoalDetailScreen({ preset }: { preset: string }) {
  const { ws, sel, go, back, toggleMilestone, addMilestone, linkToGoal, deleteGoal, toast } =
    useCommand();
  const g = ws.goals.find((x) => x.id === sel.goalId);
  const [confirm, setConfirm] = useState(preset === "goalDelete");
  const [link, setLink] = useState(preset === "goalLink");
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState<string>();
  if (!g)
    return (
      <AuthLayout onBack={() => back()} headerTitle="Goal">
        <View className="pt-10">
          <EmptyState icon={SearchX} title="Goal not found">
            It may have been deleted.
          </EmptyState>
        </View>
      </AuthLayout>
    );
  const p = goalProgress(g);
  const projects = g.projectIds
    .map((id) => ws.projects.find((x) => x.id === id))
    .filter(Boolean) as typeof ws.projects;
  const tasks = g.taskIds
    .map((id) => ws.tasks.find((x) => x.id === id))
    .filter(Boolean) as typeof ws.tasks;
  const complete = goalDone(g);

  function add() {
    const t = draft.trim();
    if (!t) return setErr("Describe the milestone first.");
    if (t.length > 80) return setErr("Keep it under 80 characters.");
    addMilestone(g!.id, t);
    setDraft("");
    setErr(undefined);
  }

  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle="Goal"
        footer={
          <View className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onPress={() => setConfirm(true)}
              icon={<Trash2 className="size-[18px]" aria-hidden />}
            >
              Delete
            </Button>
            <Button
              className="flex-[1.4]"
              onPress={() => go("goalForm", { goalId: g.id })}
              icon={<Pencil className="size-[18px]" aria-hidden />}
            >
              Edit goal
            </Button>
          </View>
        }
      >
        <View className="pt-1">
          <Text className="text-[22px] leading-7 font-bold tracking-tight text-slate-900">
            {g.title}
          </Text>
          {g.description && (
            <Text className="mt-2 text-[14.5px] leading-[22px] text-slate-600">{g.description}</Text>
          )}
        </View>
        {complete && (
          <View className="mt-4">
            <Alert tone="success" title="Goal complete">
              Every milestone is done. Well done.
            </Alert>
          </View>
        )}
        <Card className="mt-5 flex items-center gap-4 p-4">
          <Ring
            pct={p.pct}
            size={84}
            stroke={9}
            color={complete ? "var(--color-emerald-500)" : "var(--color-brand-600)"}
            label={`${p.pct}% complete`}
          >
            <Text className="text-[20px] leading-none font-bold tabular-nums">{p.pct}%</Text>
          </Ring>
          <View className="min-w-0 flex-1">
            <Text className="text-[15px] font-semibold text-slate-900">
              {p.done} of {p.total} milestones
            </Text>
            <View className={`mt-1 flex items-center gap-1.5 text-[13px] font-medium ${goalTone(g)}`}>
              <Flag className="size-3.5" aria-hidden />
              {targetText(g)}
            </View>
            <Text className="mt-0.5 text-[12.5px] text-slate-500">{withWeekday(g.target)}</Text>
          </View>
        </Card>

        <View className="mt-6" aria-label="Milestones">
          <Text className="text-[17px] font-semibold tracking-tight text-slate-900">Milestones</Text>
          <View className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {g.milestones.map((m: Milestone) => (
              <View key={m.id}>
                <Pressable
                  role="checkbox"
                  aria-checked={m.done}
                  onPress={() => toggleMilestone(g.id, m.id)}
                  className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:bg-slate-50 focus-visible:outline-none"
                >
                  <View
                    className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 transition-colors ${m.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white"}`}
                  >
                    {m.done && <Check className="size-3.5" strokeWidth={3.5} aria-hidden />}
                  </View>
                  <Text
                    className={`text-[14.5px] leading-5 ${m.done ? "text-slate-400 line-through" : "font-medium text-slate-900"}`}
                  >
                    {m.title}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
          <Form
            className="mt-2.5 flex items-start gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <View className="min-w-0 flex-1">
              <TextField
                label="Add a milestone"
                placeholder="e.g. Complete mock interview"
                value={draft}
                onChangeText={(text) => {
                  setDraft(text);
                  setErr(undefined);
                }}
                error={err}
              />
            </View>
            <Pressable
              type="submit"
              aria-label="Add milestone"
              className="mt-[27px] grid size-[52px] shrink-0 place-items-center rounded-[10px] bg-brand-700 text-white hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
            >
              <Plus className="size-5" aria-hidden />
            </Pressable>
          </Form>
        </View>

        <View className="mt-7" aria-label="Linked work">
          <View className="flex items-center justify-between">
            <Text className="text-[17px] font-semibold tracking-tight text-slate-900">Linked work</Text>
            <Pressable
              onPress={() => setLink(true)}
              className="flex h-9 items-center gap-1 rounded-lg px-2.5 text-[13.5px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <Link2 className="size-4" aria-hidden />
              Link
            </Pressable>
          </View>
          {projects.length + tasks.length === 0 && (
            <View className="mt-2.5 rounded-2xl border border-dashed border-slate-300 p-4 text-[13.5px] text-slate-500">
              Link projects and tasks that move this goal forward.
            </View>
          )}
          {projects.length > 0 && (
            <View className="mt-2.5 space-y-2">
              {projects.map((pr) => {
                const pp = projectProgress(ws, pr);
                return (
                  <View key={pr.id}>
                    <Pressable
                      onPress={() => go("project", { projectId: pr.id })}
                      className="block w-full rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className="flex items-center justify-between gap-3 text-[14px] font-semibold text-slate-900">
                        <Text className="truncate">{pr.name}</Text>
                        <View className="shrink-0 text-[13px] tabular-nums">{pp.pct}%</View>
                      </View>
                      <View className="mt-2 block">
                        <ProgressBar
                          value={pp.done}
                          max={Math.max(pp.total, 1)}
                          color="bg-brand-600"
                          label={`${pr.name} progress`}
                        />
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
          {tasks.length > 0 && (
            <View className="mt-2.5 space-y-2">
              {tasks.map((t) => (
                <View key={t.id}>
                  <Pressable
                    onPress={() => go("task", { taskId: t.id })}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left text-[14px] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    {t.status === "done" ? (
                      <CircleCheck
                        className="size-4 shrink-0 text-emerald-600"
                        aria-hidden
                      />
                    ) : (
                      <CircleDashed className="size-4 shrink-0 text-slate-400" aria-hidden />
                    )}
                    <Text
                      className={`truncate font-medium ${t.status === "done" ? "text-slate-400 line-through" : "text-slate-900"}`}
                    >
                      {t.title}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </AuthLayout>

      {link && (
        <Sheet
          title="Link projects & tasks"
          titleId="goal-link"
          onClose={() => setLink(false)}
          footer={
            <Button
              onPress={() => {
                setLink(false);
                toast("Links updated");
              }}
            >
              Done
            </Button>
          }
        >
          <View>
            <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Projects
            </Text>
            <View className="space-y-2">
              {ws.projects
                .filter((x) => x.status !== "completed")
                .map((x) => {
                  const on = g.projectIds.includes(x.id);
                  return (
                    <View key={x.id}>
                      <Pick
                        on={on}
                        label={x.name}
                        onClick={() =>
                          linkToGoal(g.id, {
                            projectIds: on
                              ? g.projectIds.filter((i) => i !== x.id)
                              : [...g.projectIds, x.id],
                          })
                        }
                      />
                    </View>
                  );
                })}
            </View>
          </View>
          <View>
            <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Open tasks
            </Text>
            <View className="space-y-2">
              {ws.tasks
                .filter((x) => x.status !== "done")
                .map((x) => {
                  const on = g.taskIds.includes(x.id);
                  return (
                    <View key={x.id}>
                      <Pick
                        on={on}
                        label={x.title}
                        onClick={() =>
                          linkToGoal(g.id, {
                            taskIds: on
                              ? g.taskIds.filter((i) => i !== x.id)
                              : [...g.taskIds, x.id],
                          })
                        }
                      />
                    </View>
                  );
                })}
            </View>
          </View>
        </Sheet>
      )}
      {confirm && (
        <DeleteSheet
          title="Delete this goal?"
          name={g.title}
          onConfirm={() => {
            deleteGoal(g.id);
            toast("Goal deleted");
            back();
          }}
          onClose={() => setConfirm(false)}
        >
          Linked projects and tasks stay exactly as they are. This can’t be undone.
        </DeleteSheet>
      )}
    </>
  );
}

function Pick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      onPress={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 bg-brand-50/50 ring-1 ring-brand-600" : "border-slate-200 bg-white hover:bg-slate-50"}`}
    >
      <View
        aria-hidden
        className={`grid size-5 shrink-0 place-items-center rounded-md border ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}
      >
        {on && <Check className="size-3.5" strokeWidth={3.5} />}
      </View>
      <View className="min-w-0 flex-1 text-[14px] leading-5 font-medium text-slate-800">
        {label}
      </View>
    </Pressable>
  );
}

type Errors = { title?: string; target?: string; milestones?: string };

export function GoalFormScreen({ preset }: { preset: string }) {
  const { ws, sel, back, saveGoal, toast } = useCommand();
  const existing = ws.goals.find((g) => g.id === sel.goalId);
  const filled = preset === "goalFormFilled";
  const [title, setTitle] = useState(
    existing?.title ?? (filled ? "Read three machine learning papers" : ""),
  );
  const [description, setDescription] = useState(existing?.description ?? "");
  const [target, setTarget] = useState(existing?.target ?? (filled ? "2026-01-31" : ""));
  const [ms, setMs] = useState<Milestone[]>(
    existing?.milestones ??
      (filled
        ? [
            { id: "x1", title: "Pick the papers", done: false },
            { id: "x2", title: "Summarise paper one", done: false },
            { id: "x3", title: "Discuss with Dr. Nasser", done: false },
          ]
        : [{ id: "x0", title: "", done: false }]),
  );
  const [projectIds, setProjectIds] = useState<string[]>(existing?.projectIds ?? []);
  const check = (t = title, d = target, m = ms): Errors => ({
    ...(t.trim().length < 3
      ? { title: t.trim() ? "Use at least 3 characters." : "Give the goal a title." }
      : {}),
    ...(!d
      ? { target: "Choose a target date." }
      : d < TODAY && !existing
        ? { target: "The target date must be today or later." }
        : {}),
    ...(m.filter((x) => x.title.trim()).length === 0
      ? { milestones: "Add at least one measurable milestone." }
      : {}),
  });
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "goalFormErrors" ? check("", "", [{ id: "x0", title: "", done: false }]) : {},
  );
  const [show, setShow] = useState(preset === "goalFormErrors");
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const titleRef = useRef<TextInputRef>(null);
  const re = (t = title, d = target, m = ms) => show && setErrors(check(t, d, m));
  const count = Object.keys(errors).length;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setShow(true);
    const errs = check();
    setErrors(errs);
    if (errs.title) return titleRef.current?.focus();
    if (errs.target || errs.milestones) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      saveGoal(
        {
          title: title.trim(),
          description: description.trim(),
          target,
          milestones: ms
            .filter((m) => m.title.trim())
            .map((m) => ({ ...m, title: m.title.trim() })),
          projectIds,
          taskIds: existing?.taskIds ?? [],
        },
        existing?.id,
      );
      toast(existing ? "Goal updated" : "Goal created");
      back();
    }, 700);
  }

  return (
    <AuthLayout
      onBack={() => back()}
      headerTitle={existing ? "Edit goal" : "New goal"}
      onSubmit={submit}
      footer={
        <Button type="submit" loading={saving} loadingText="Saving…">
          {existing ? "Save changes" : "Create goal"}
        </Button>
      }
    >
      {show && count > 0 && (
        <View className="mt-1 mb-5">
          <Alert tone="error" title="Please fix the highlighted fields">
            {count === 1 ? "One field needs" : `${count} fields need`} your attention.
          </Alert>
        </View>
      )}
      <View disabled={saving} className="min-w-0 space-y-5 pt-1">
        <TextField
          ref={titleRef}
          label="Goal *"
          placeholder="e.g. Finish Fall with a 3.7+ GPA"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            re(text);
          }}
          error={errors.title}
        />
        <View>
          <Text
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Why it matters <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={3}
            value={description}
            onChangeText={(text) => setDescription(text)}
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
            placeholder="A sentence to keep you motivated"
          />
        </View>
        <TextField
          label="Target date *"
          type="date"
          value={target}
          onChangeText={(text) => {
            setTarget(text);
            re(title, text);
          }}
          error={errors.target}
        />

        <View>
          <Text className="mb-1.5 text-[13px] font-medium text-slate-700">Milestones *</Text>
          <View className="space-y-2">
            {ms.map((m, i) => (
              <View key={m.id} className="flex items-center gap-2">
                <TextInput
                  aria-label={`Milestone ${i + 1}`}
                  value={m.title}
                  placeholder={`Milestone ${i + 1}`}
                  onChangeText={(text) => {
                    const next = ms.map((x) =>
                      x.id === m.id ? { ...x, title: text } : x,
                    );
                    setMs(next);
                    re(title, target, next);
                  }}
                  className="h-[52px] min-w-0 flex-1 rounded-[10px] border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
                <Pressable
                  disabled={ms.length === 1}
                  onPress={() => {
                    const next = ms.filter((x) => x.id !== m.id);
                    setMs(next);
                    re(title, target, next);
                  }}
                  aria-label={`Remove milestone ${i + 1}`}
                  className="grid size-11 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-30"
                >
                  <X className="size-4" aria-hidden />
                </Pressable>
              </View>
            ))}
          </View>
          {errors.milestones ? (
            <Text className="mt-1.5 text-[13px] text-red-600">{errors.milestones}</Text>
          ) : (
            <Text className="mt-1.5 text-[13px] text-slate-500">
              Small, checkable steps that show progress.
            </Text>
          )}
          <Pressable
            onPress={() => setMs((l) => [...l, { id: newId("x"), title: "", done: false }])}
            className="mt-1 flex h-10 items-center gap-1.5 text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <Plus className="size-4" aria-hidden />
            Add milestone
          </Pressable>
        </View>

        <View>
          <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
            Linked projects <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <View className="flex flex-wrap gap-2">
            {ws.projects
              .filter((p) => p.status !== "completed")
              .map((p) => {
                const on = projectIds.includes(p.id);
                return (
                  <Pressable
                    key={p.id}
                    aria-selected={on}
                    onPress={() =>
                      setProjectIds((l) => (on ? l.filter((x) => x !== p.id) : [...l, p.id]))
                    }
                    className={`inline-flex h-10 max-w-full items-center rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                  >
                    <Text className="truncate">{p.name.split(":")[0]}</Text>
                  </Pressable>
                );
              })}
          </View>
          <Text className="mt-1.5 text-[13px] text-slate-500">
            You can link individual tasks from the goal screen.
          </Text>
        </View>
      </View>
    </AuthLayout>
  );
}
