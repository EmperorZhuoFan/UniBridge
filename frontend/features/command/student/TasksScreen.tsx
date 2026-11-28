import { useState } from "react";
import { ChevronDown, ListChecks, Plus, Search, SearchX, SlidersHorizontal, X } from "@/components/icons";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { EmptyState, ErrorState, SelectField } from "@/components/ui";
import { TODAY, isOverdue, priorityMeta, type Priority, type Task } from "@/features/command/student/data";
import { addDays } from "@/features/command/student/date";
import { Group, SectionScreen, TaskRow } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Option, Pressable, Select, Text, View } from "@/components/native";

type Due = "any" | "overdue" | "today" | "week" | "none";
type Sort = "due" | "priority" | "newest";
type Filters = { priorities: Priority[]; project: string; due: Due };
const none: Filters = { priorities: [], project: "", due: "any" };

const sorters: Record<Sort, (a: Task, b: Task) => number> = {
  due: (a, b) =>
    (a.due || "9999").localeCompare(b.due || "9999") ||
    priorityMeta[a.priority].rank - priorityMeta[b.priority].rank,
  priority: (a, b) =>
    priorityMeta[a.priority].rank - priorityMeta[b.priority].rank ||
    (a.due || "9999").localeCompare(b.due || "9999"),
  newest: (a, b) => b.createdOn.localeCompare(a.createdOn) || b.id.localeCompare(a.id),
};

export function TasksScreen({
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
  const { ws, go, setTaskStatus } = useCommand();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "tasksLoading" ? "loading" : preset === "tasksError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "tasksNoResults" ? "chemistry" : "");
  const [filters, setFilters] = useState<Filters>(
    preset === "tasksFiltered" ? { priorities: ["high"], project: "p1", due: "any" } : none,
  );
  const [sort, setSort] = useState<Sort>("due");
  const [sheet, setSheet] = useState(preset === "tasksFilterSheet");
  const [showDone, setShowDone] = useState(false);

  const q = query.trim().toLowerCase();
  const weekEnd = addDays(TODAY, 6);
  const matches = (t: Task) =>
    (!q || [t.title, t.description].some((v) => v.toLowerCase().includes(q))) &&
    (!filters.priorities.length || filters.priorities.includes(t.priority)) &&
    (!filters.project ||
      (filters.project === "none" ? !t.projectId : t.projectId === filters.project)) &&
    (filters.due === "any" ||
      (filters.due === "overdue" && isOverdue(t)) ||
      (filters.due === "today" && t.due === TODAY) ||
      (filters.due === "week" && Boolean(t.due) && t.due >= TODAY && t.due <= weekEnd) ||
      (filters.due === "none" && !t.due));
  const visible = ws.tasks.filter(matches).sort(sorters[sort]);
  const pending = visible.filter((t) => t.status === "pending");
  const progress = visible.filter((t) => t.status === "in_progress");
  const done = visible
    .filter((t) => t.status === "done")
    .sort((a, b) => (b.completedOn ?? "").localeCompare(a.completedOn ?? ""));
  const filterCount =
    filters.priorities.length + (filters.project ? 1 : 0) + (filters.due !== "any" ? 1 : 0);
  const busy = state !== "ready";
  const project = (id?: string) => ws.projects.find((p) => p.id === id);

  const rows = (list: Task[]) => (
    <View className="space-y-2.5">
      {list.map((t) => (
        <View key={t.id}>
          <TaskRow
            task={t}
            project={project(t.projectId)}
            onOpen={() => go("task", { taskId: t.id })}
            onToggle={() => setTaskStatus(t.id, t.status === "done" ? "pending" : "done")}
          />
        </View>
      ))}
    </View>
  );

  return (
    <SectionScreen
      title="Tasks"
      current="tasks"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <Button
          onPress={() => go("taskForm", { taskId: undefined })}
          className="h-12"
          icon={<Plus className="size-5" aria-hidden />}
        >
          New task
        </Button>
        <View className="flex items-end gap-2">
          <View className="min-w-0 flex-1">
            <TextField
              label="Search tasks"
              icon={Search}
              type="search"
              placeholder="Title or description"
              value={query}
              disabled={busy}
              onChangeText={(text) => setQuery(text)}
            />
          </View>
          <Pressable
            onPress={() => setSheet(true)}
            disabled={busy}
            aria-label={filterCount ? `Filters, ${filterCount} active` : "Filters"}
            className={`relative grid size-[52px] shrink-0 place-items-center rounded-[10px] border transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${filterCount ? "border-brand-700 bg-brand-50 text-brand-800" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {filterCount > 0 && (
              <View className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white ring-2 ring-slate-50">
                {filterCount}
              </View>
            )}
          </Pressable>
        </View>
        <View className="flex items-center justify-between gap-3">
          <Text className="text-[12.5px] text-slate-500">
            {busy ? "" : `${visible.length} ${visible.length === 1 ? "task" : "tasks"}`}
          </Text>
          <Pressable className="relative flex items-center gap-1.5 text-[13px] text-slate-500">
            Sort
            <View className="relative">
              <Select
                value={sort}
                disabled={busy}
                onValueChange={(text) => setSort(text as Sort)}
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pr-7 pl-3 text-[13.5px] font-semibold text-slate-800 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                <Option value="due">Due date</Option>
                <Option value="priority">Priority</Option>
                <Option value="newest">Newest</Option>
              </Select>
              <ChevronDown
                className="pointer-events-none absolute top-2.5 right-2 size-4 text-slate-400"
                aria-hidden
              />
            </View>
          </Pressable>
        </View>

        {filterCount > 0 && !busy && (
          <View aria-label="Active filters" className="flex flex-wrap gap-2">
            {[
              ...filters.priorities.map((p) => ({
                k: p,
                l: `${priorityMeta[p].label} priority`,
                r: () =>
                  setFilters((f) => ({ ...f, priorities: f.priorities.filter((x) => x !== p) })),
              })),
              ...(filters.project
                ? [
                    {
                      k: "pr",
                      l:
                        filters.project === "none"
                          ? "No project"
                          : (project(filters.project)?.name.split(":")[0] ?? "Project"),
                      r: () => setFilters((f) => ({ ...f, project: "" })),
                    },
                  ]
                : []),
              ...(filters.due !== "any"
                ? [
                    {
                      k: "due",
                      l: {
                        overdue: "Overdue",
                        today: "Due today",
                        week: "Due this week",
                        none: "No due date",
                        any: "",
                      }[filters.due],
                      r: () => setFilters((f) => ({ ...f, due: "any" as Due })),
                    },
                  ]
                : []),
            ].map((f) => (
              <View key={f.k}>
                <View className="inline-flex h-7 max-w-[220px] items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 text-[12.5px] font-semibold text-brand-800">
                  <Text className="truncate">{f.l}</Text>
                  <Pressable
                    onPress={f.r}
                    aria-label={`Remove ${f.l} filter`}
                    className="grid size-5 shrink-0 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                  >
                    <X className="size-3" aria-hidden />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View className="px-5 pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading tasks">
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} className="h-[72px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your tasks"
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
        ) : ws.tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            action={
              <Button className="h-11 w-auto" onPress={() => go("taskForm", { taskId: undefined })}>
                Create your first task
              </Button>
            }
          >
            Capture what you need to do, add a due date, and the assistant will help you plan it.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching tasks"
            action={
              <Button
                variant="secondary"
                className="h-11 w-auto"
                onPress={() => {
                  setQuery("");
                  setFilters(none);
                }}
              >
                Clear search and filters
              </Button>
            }
          >
            {q ? `Nothing matches “${query.trim()}”.` : "No tasks fit these filters."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            {pending.length > 0 && (
              <Group title="Pending" count={pending.length}>
                {rows(pending)}
              </Group>
            )}
            {progress.length > 0 && (
              <Group title="In progress" count={progress.length}>
                {rows(progress)}
              </Group>
            )}
            {done.length > 0 && (
              <Group
                title="Completed"
                count={done.length}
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
                {showDone ? rows(done) : null}
              </Group>
            )}
          </View>
        )}
      </View>

      {sheet && (
        <Sheet
          title="Filter tasks"
          titleId="task-filter"
          onClose={() => setSheet(false)}
          action={
            <Pressable
              onPress={() => setFilters(none)}
              disabled={!filterCount}
              className="rounded-md text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
            >
              Reset
            </Pressable>
          }
          footer={
            <Button onPress={() => setSheet(false)}>
              Show {visible.length} {visible.length === 1 ? "task" : "tasks"}
            </Button>
          }
        >
          <FilterGroup title="Priority">
            {(Object.keys(priorityMeta) as Priority[]).map((p) => (
              <ToggleChip
                key={p}
                on={filters.priorities.includes(p)}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    priorities: f.priorities.includes(p)
                      ? f.priorities.filter((x) => x !== p)
                      : [...f.priorities, p],
                  }))
                }
              >
                <View className={`size-2 rounded-full ${priorityMeta[p].dot}`} aria-hidden />
                {priorityMeta[p].label}
              </ToggleChip>
            ))}
          </FilterGroup>
          <FilterGroup title="Due">
            {(
              [
                ["overdue", "Overdue"],
                ["today", "Today"],
                ["week", "Next 7 days"],
                ["none", "No date"],
              ] as const
            ).map(([id, label]) => (
              <ToggleChip
                key={id}
                on={filters.due === id}
                onClick={() => setFilters((f) => ({ ...f, due: f.due === id ? "any" : id }))}
              >
                {label}
              </ToggleChip>
            ))}
          </FilterGroup>
          <SelectField
            label="Project"
            value={filters.project}
            onChangeText={(text) => setFilters((f) => ({ ...f, project: text }))}
          >
            <Option value="">All projects</Option>
            <Option value="none">No project</Option>
            {ws.projects.map((p) => (
              <Option key={p.id} value={p.id}>
                {p.name}
              </Option>
            ))}
          </SelectField>
        </Sheet>
      )}
    </SectionScreen>
  );
}
