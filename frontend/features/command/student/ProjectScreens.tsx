import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import { FolderKanban, Pencil, Plus, Search, SearchX, Trash2 } from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { EmptyState, ErrorState, ProgressBar, SelectField } from "@/components/ui";
import { Card } from "@/components/app";
import {
  TODAY,
  healthMeta,
  projectHealth,
  projectProgress,
  projectStatusMeta,
  tasksOf,
  type ProjectStatus,
} from "@/features/command/student/data";
import { daysFromToday, diffDays, short, withWeekday } from "@/features/command/student/date";
import { DeleteSheet, Group, HealthBadge, ProjectCard, Ring, SectionScreen, TaskRow } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Option, Pressable, Text, TextInput, View } from "@/components/native";

type Filter = "all" | ProjectStatus;

export function ProjectsScreen({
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
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "projectsLoading" ? "loading" : preset === "projectsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState(preset === "projectsNoResults" ? "thesis" : "");
  const q = query.trim().toLowerCase();
  const scoped = ws.projects.filter(
    (p) => !q || [p.name, p.description].some((v) => v.toLowerCase().includes(q)),
  );
  const visible = scoped
    .filter((p) => filter === "all" || p.status === filter)
    .sort(
      (a, b) =>
        ["active", "on_hold", "completed"].indexOf(a.status) -
          ["active", "on_hold", "completed"].indexOf(b.status) || a.target.localeCompare(b.target),
    );
  const count = (f: Filter) =>
    f === "all" ? scoped.length : scoped.filter((p) => p.status === f).length;
  const busy = state !== "ready";
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "on_hold", label: "On hold" },
    { id: "completed", label: "Completed" },
  ];
  return (
    <SectionScreen
      title="Projects"
      current="projects"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <Button
          onPress={() => go("projectForm", { projectId: undefined })}
          className="h-12"
          icon={<Plus className="size-5" aria-hidden />}
        >
          New project
        </Button>
        <TextField
          label="Search projects"
          icon={Search}
          type="search"
          placeholder="Name or description"
          value={query}
          disabled={busy}
          onChangeText={(text) => setQuery(text)}
        />
      </View>
      <View
        role="tablist"
        aria-label="Filter by status"
        className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
      >
        {chips.map((c) => {
          const on = c.id === filter;
          return (
            <Pressable
              key={c.id}
              role="tab"
              aria-selected={on}
              disabled={busy}
              onPress={() => setFilter(c.id)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {c.label}
              <View
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {busy ? "–" : count(c.id)}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View className="px-5 pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading projects">
            {[0, 1, 2].map((i) => (
              <View key={i} className="h-[132px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your projects"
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
        ) : ws.projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            action={
              <Button
                className="h-11 w-auto"
                onPress={() => go("projectForm", { projectId: undefined })}
              >
                Create your first project
              </Button>
            }
          >
            Group related tasks under a project and watch your progress grow.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching projects"
            action={
              <Button
                variant="secondary"
                className="h-11 w-auto"
                onPress={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Clear search and filters
              </Button>
            }
          >
            {q ? `Nothing matches “${query.trim()}”.` : "No projects have this status."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
            {visible.map((p) => (
              <View key={p.id}>
                <ProjectCard
                  project={p}
                  ws={ws}
                  onClick={() => go("project", { projectId: p.id })}
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </SectionScreen>
  );
}

export function ProjectDetailScreen({ preset }: { preset: string }) {
  const { ws, sel, go, back, deleteProject, setTaskStatus, toast } = useCommand();
  const p = ws.projects.find((x) => x.id === sel.projectId);
  const [confirm, setConfirm] = useState(preset === "projectDelete");
  const [showDone, setShowDone] = useState(false);
  if (!p)
    return (
      <AuthLayout onBack={() => back()} headerTitle="Project">
        <View className="pt-10">
          <EmptyState icon={SearchX} title="Project not found">
            It may have been deleted.
          </EmptyState>
        </View>
      </AuthLayout>
    );
  const { done, total, pct } = projectProgress(ws, p);
  const { health, reasons } = projectHealth(ws, p);
  const tasks = tasksOf(ws, p.id);
  const group = (s: "pending" | "in_progress" | "done") =>
    tasks.filter((t) => t.status === s).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
  const span = Math.max(1, diffDays(p.target, p.start));
  const elapsed = Math.min(100, Math.max(0, Math.round((diffDays(TODAY, p.start) / span) * 100)));
  const left = daysFromToday(p.target);
  const rows = (list: typeof tasks) => (
    <View className="space-y-2.5">
      {list.map((t) => (
        <View key={t.id}>
          <TaskRow
            task={t}
            showProject={false}
            onOpen={() => go("task", { taskId: t.id })}
            onToggle={() => setTaskStatus(t.id, t.status === "done" ? "pending" : "done")}
          />
        </View>
      ))}
    </View>
  );
  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle="Project"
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
              onPress={() => go("projectForm", { projectId: p.id })}
              icon={<Pencil className="size-[18px]" aria-hidden />}
            >
              Edit project
            </Button>
          </View>
        }
      >
        <View className="pt-1">
          <View className="flex flex-wrap items-center gap-2">
            <View
              className={`inline-flex h-6 items-center rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${projectStatusMeta[p.status].pill}`}
            >
              {projectStatusMeta[p.status].label}
            </View>
            <HealthBadge health={health} />
          </View>
          <Text className="mt-3 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
            {p.name}
          </Text>
          <Text className="mt-2 text-[14.5px] leading-[22px] text-slate-600">
            {p.description || "No description."}
          </Text>
        </View>

        <Card className="mt-5 p-4">
          <View className="flex items-center gap-4">
            <Ring
              pct={pct}
              size={84}
              stroke={9}
              color={`var(--color-${health === "off_track" ? "red-500" : health === "at_risk" ? "amber-400" : "emerald-500"})`}
              label={`${pct}% complete`}
            >
              <Text className="text-[20px] leading-none font-bold tabular-nums">{pct}%</Text>
            </Ring>
            <View className="min-w-0 flex-1">
              <Text className="text-[15px] font-semibold text-slate-900">
                {done} of {total} tasks complete
              </Text>
              <View className="mt-1.5 space-y-1 text-[13px] text-slate-600">
                {reasons.map((r) => (
                  <View key={r} className="flex items-center gap-2">
                    <View
                      className={`size-1.5 shrink-0 rounded-full ${healthMeta[health].dot}`}
                      aria-hidden
                    />
                    {r}
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View className="mt-4 border-t border-slate-100 pt-3.5">
            <View className="flex justify-between text-[12.5px] text-slate-500">
              <Text>Start {short(p.start)}</Text>
              <Text>Target {short(p.target)}</Text>
            </View>
            <View className="mt-2">
              <ProgressBar value={elapsed} max={100} color="bg-slate-400" label="Time elapsed" />
            </View>
            <Text className="mt-1.5 text-[12.5px] text-slate-500">
              {p.status === "completed"
                ? "Completed"
                : left < 0
                  ? `${-left} days past target`
                  : left === 0
                    ? "Target is today"
                    : `${left} days left · ${elapsed}% of time used`}
            </Text>
          </View>
        </Card>

        <View className="mt-6 space-y-6">
          <View className="flex items-center justify-between">
            <Text className="text-[17px] font-semibold tracking-tight text-slate-900">Tasks</Text>
            <Pressable
              onPress={() => go("taskForm", { taskId: undefined, prefill: { projectId: p.id } })}
              className="flex h-9 items-center gap-1 rounded-lg px-2.5 text-[13.5px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <Plus className="size-4" aria-hidden />
              Add task
            </Pressable>
          </View>
          {tasks.length === 0 && (
            <View className="-mt-3 rounded-2xl border border-dashed border-slate-300 p-4 text-[13.5px] text-slate-500">
              No tasks yet. Add one, or ask the assistant to break this project into steps.
            </View>
          )}
          {group("pending").length > 0 && (
            <Group title="Pending" count={group("pending").length}>
              {rows(group("pending"))}
            </Group>
          )}
          {group("in_progress").length > 0 && (
            <Group title="In progress" count={group("in_progress").length}>
              {rows(group("in_progress"))}
            </Group>
          )}
          {group("done").length > 0 && (
            <Group
              title="Completed"
              count={group("done").length}
              action={
                <Pressable
                  aria-expanded={showDone}
                  onPress={() => setShowDone((v) => !v)}
                  className="rounded-md text-[13px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  {showDone ? "Hide" : "Show"}
                </Pressable>
              }
            >
              {showDone ? rows(group("done")) : null}
            </Group>
          )}
        </View>
      </AuthLayout>
      {confirm && (
        <DeleteSheet
          title="Delete this project?"
          name={p.name}
          onConfirm={() => {
            deleteProject(p.id);
            toast("Project deleted");
            back();
          }}
          onClose={() => setConfirm(false)}
        >
          Its {tasks.length} {tasks.length === 1 ? "task stays" : "tasks stay"} in your task list
          without a project. Linked goals keep their other links. This can’t be undone.
        </DeleteSheet>
      )}
    </>
  );
}

type Errors = { name?: string; start?: string; target?: string };

export function ProjectFormScreen({ preset }: { preset: string }) {
  const { ws, sel, back, saveProject, toast } = useCommand();
  const existing = ws.projects.find((p) => p.id === sel.projectId);
  const filled = preset === "projectFormFilled";
  const [name, setName] = useState(
    existing?.name ??
      (filled ? "Machine Learning Study Group" : preset === "projectFormErrors" ? "ML" : ""),
  );
  const [description, setDescription] = useState(
    existing?.description ??
      (filled
        ? "Weekly sessions working through the CS229 problem sets with three classmates."
        : ""),
  );
  const [start, setStart] = useState(
    existing?.start ??
      (filled ? "2025-12-01" : preset === "projectFormErrors" ? "2025-12-20" : TODAY),
  );
  const [target, setTarget] = useState(
    existing?.target ??
      (filled ? "2026-02-15" : preset === "projectFormErrors" ? "2025-12-01" : ""),
  );
  const [status, setStatus] = useState<ProjectStatus>(existing?.status ?? "active");
  const check = (n = name, s = start, t = target): Errors => {
    const e: Errors = {};
    if (!n.trim()) e.name = "Give the project a name.";
    else if (n.trim().length < 3) e.name = "Use at least 3 characters.";
    if (!s) e.start = "Choose a start date.";
    if (!t) e.target = "Choose a target date.";
    else if (s && t < s) e.target = "The target date must be on or after the start date.";
    return e;
  };
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "projectFormErrors" ? check("ML", "2025-12-20", "2025-12-01") : {},
  );
  const [show, setShow] = useState(preset === "projectFormErrors");
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const nameRef = useRef<TextInputRef>(null);
  const re = (n = name, s = start, t = target) => show && setErrors(check(n, s, t));
  const count = Object.keys(errors).length;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setShow(true);
    const errs = check();
    setErrors(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.start || errs.target) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      const id = saveProject(
        { name: name.trim(), description: description.trim(), start, target, status },
        existing?.id,
      );
      toast(existing ? "Project updated" : "Project created");
      back();
      void id;
    }, 700);
  }

  return (
    <AuthLayout
      onBack={() => back()}
      headerTitle={existing ? "Edit project" : "New project"}
      onSubmit={submit}
      footer={
        <Button type="submit" loading={saving} loadingText="Saving…">
          {existing ? "Save changes" : "Create project"}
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
          ref={nameRef}
          label="Project name *"
          placeholder="e.g. Finals Revision Plan"
          value={name}
          onChangeText={(text) => {
            setName(text);
            re(text);
          }}
          error={errors.name}
        />
        <View>
          <Text
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Description <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={4}
            value={description}
            onChangeText={(text) => setDescription(text)}
            placeholder="What is this project about?"
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
          />
        </View>
        <View className="grid grid-cols-2 gap-3">
          <TextField
            label="Start date *"
            type="date"
            value={start}
            onChangeText={(text) => {
              setStart(text);
              re(name, text);
            }}
            error={errors.start}
          />
          <TextField
            label="Target date *"
            type="date"
            value={target}
            onChangeText={(text) => {
              setTarget(text);
              re(name, start, text);
            }}
            error={errors.target}
          />
        </View>
        {start && target && target >= start && (
          <Text className="-mt-2 text-[12.5px] text-slate-500">
            {withWeekday(start)} to {withWeekday(target)} · {diffDays(target, start)} days
          </Text>
        )}
        <SelectField
          label="Status"
          value={status}
          onChangeText={(text) => setStatus(text as ProjectStatus)}
          hint="Projects on hold don’t count towards health warnings."
        >
          {(Object.keys(projectStatusMeta) as ProjectStatus[]).map((s) => (
            <Option key={s} value={s}>
              {projectStatusMeta[s].label}
            </Option>
          ))}
        </SelectField>
      </View>
    </AuthLayout>
  );
}
