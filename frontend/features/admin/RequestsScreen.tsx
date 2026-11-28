import { useBackPress } from "@/hooks/useBackPress";
import type { ViewRef } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CalendarClock,
  ClipboardList,
  Lock,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
  Tag,
  Building2,
  UserRoundX,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Toast } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import {
  AttachmentsGrid,
  KindBadge,
  PriorityLabel,
  StatusBadge,
  Timeline,
  priorityMeta,
  statusMeta,
} from "@/components/requests";
import { EmptyState, ErrorState, InitialsAvatar } from "@/components/ui";
import { priorityRank, statusOrder, type Priority, type RequestStatus } from "@/services/mock/requests";
import {
  categories,
  deptById,
  departments,
  isUnassigned,
  openLoad,
  staffById,
  type AdminRequest,
  type DeptId,
} from "@/features/admin/data";
import { AdminRequestCard, StaffAvatar, WorkloadBar } from "@/features/admin/ui";
import { Pressable, Text, View } from "@/components/native";

export type StatusFilter = "all" | "unassigned" | RequestStatus;
type Filters = { departments: DeptId[]; categories: string[]; priorities: Priority[] };
const emptyFilters: Filters = { departments: [], categories: [], priorities: [] };
const priorities: Priority[] = ["urgent", "high", "medium", "low"];

export function AdminRequestsScreen({
  preset,
  initialStatus,
  unread,
  requests,
  onOpen,
  onModules,
  onNotifications,
}: {
  preset: string;
  initialStatus?: StatusFilter;
  unread: number;
  requests: AdminRequest[];
  onOpen: (id: string) => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [status, setStatus] = useState<StatusFilter>(initialStatus ?? "all");
  const [query, setQuery] = useState(preset === "noResults" ? "Building Q" : "");
  const [filters, setFilters] = useState<Filters>(
    preset === "filtered"
      ? { departments: ["facilities"], categories: [], priorities: ["urgent", "high"] }
      : emptyFilters,
  );
  const [sheet, setSheet] = useState(preset === "filterSheet");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  const q = query.trim().toLowerCase();
  const base = requests.filter(
    (r) =>
      (!q ||
        [r.id, r.title, r.location, r.category, r.requester.name, r.requester.id].some((v) =>
          v.toLowerCase().includes(q),
        )) &&
      (!filters.departments.length || filters.departments.includes(r.department)) &&
      (!filters.categories.length || filters.categories.includes(r.category)) &&
      (!filters.priorities.length || filters.priorities.includes(r.priority)),
  );
  const match = (r: AdminRequest, f: StatusFilter) =>
    f === "all" ? true : f === "unassigned" ? isUnassigned(r) : r.status === f;
  const visible = base
    .filter((r) => match(r, status))
    .sort(
      (a, b) =>
        statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
        Number(!!a.assigneeId) - Number(!!b.assigneeId) ||
        priorityRank[a.priority] - priorityRank[b.priority] ||
        a.age - b.age,
    );
  const activeCount =
    filters.departments.length + filters.categories.length + filters.priorities.length;
  const chips: { id: StatusFilter; label: string; dot?: string }[] = [
    { id: "all", label: "All" },
    { id: "unassigned", label: "Unassigned", dot: "bg-amber-600" },
    ...statusOrder.map((s) => ({
      id: s as StatusFilter,
      label: statusMeta[s].label,
      dot: statusMeta[s].dot,
    })),
  ];
  const activeTags = [
    ...filters.departments.map((d) => ({
      key: `d-${d}`,
      label: deptById[d].short,
      remove: () =>
        setFilters((f) => ({ ...f, departments: f.departments.filter((x) => x !== d) })),
    })),
    ...filters.categories.map((c) => ({
      key: `c-${c}`,
      label: c,
      remove: () => setFilters((f) => ({ ...f, categories: f.categories.filter((x) => x !== c) })),
    })),
    ...filters.priorities.map((p) => ({
      key: `p-${p}`,
      label: `${priorityMeta[p].label} priority`,
      remove: () => setFilters((f) => ({ ...f, priorities: f.priorities.filter((x) => x !== p) })),
    })),
  ];

  return (
    <View className="relative flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Requests</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="flex items-end gap-2 px-5 pt-1">
          <View className="min-w-0 flex-1">
            <TextField
              label="Search requests"
              icon={Search}
              placeholder="ID, title, student, or location"
              value={query}
              onChangeText={(text) => setQuery(text)}
            />
          </View>
          <Pressable
            onPress={() => setSheet(true)}
            aria-label={activeCount ? `Filters, ${activeCount} active` : "Filters"}
            className={`relative grid size-[52px] shrink-0 place-items-center rounded-[10px] border transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${activeCount ? "border-brand-700 bg-brand-50 text-brand-800" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {activeCount > 0 && (
              <View className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white ring-2 ring-slate-50">
                {activeCount}
              </View>
            )}
          </Pressable>
        </View>

        <View
          role="tablist"
          aria-label="Filter by status"
          className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {chips.map((c) => {
            const on = c.id === status;
            const n = base.filter((r) => match(r, c.id)).length;
            return (
              <Pressable
                key={c.id}
                role="tab"
                aria-selected={on}
                onPress={() => setStatus(c.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {c.dot && <View className={`size-2 rounded-full ${c.dot}`} aria-hidden />}
                {c.label}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {n}
                </View>
              </Pressable>
            );
          })}
        </View>

        {activeTags.length > 0 && (
          <View className="flex flex-wrap items-center gap-2 px-5 pt-3">
            {activeTags.map((t) => (
              <View
                key={t.key}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-50 pr-1 pl-3 text-[12.5px] font-semibold text-brand-800"
              >
                {t.label}
                <Pressable
                  onPress={t.remove}
                  aria-label={`Remove filter ${t.label}`}
                  className="grid size-6 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                >
                  <X className="size-3.5" aria-hidden />
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={() => setFilters(emptyFilters)}
              className="text-[12.5px] font-semibold text-slate-500 underline-offset-4 hover:underline"
            >
              Clear all
            </Pressable>
          </View>
        )}

        <Text className="px-5 pt-3 text-[12.5px] text-slate-500">
          {visible.length} {visible.length === 1 ? "request" : "requests"} · your division only
        </Text>

        <View className="px-5 pt-2.5">
          {state === "loading" ? (
            <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading requests">
              {[0, 1, 2].map((i) => (
                <View key={i} className="h-[180px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
          ) : state === "error" ? (
            <ErrorState
              title="Couldn’t load requests"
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
          ) : visible.length ? (
            <View className="space-y-2.5">
              {visible.map((r) => (
                <View key={r.id}>
                  <AdminRequestCard request={r} onClick={() => onOpen(r.id)} />
                </View>
              ))}
            </View>
          ) : q || activeCount ? (
            <EmptyState
              icon={SearchX}
              title="No matching requests"
              action={
                <Button
                  variant="secondary"
                  className="w-auto px-5"
                  onPress={() => {
                    setQuery("");
                    setFilters(emptyFilters);
                  }}
                >
                  Clear search & filters
                </Button>
              }
            >
              Nothing in your division matches these filters{q ? ` and “${query.trim()}”` : ""}.
            </EmptyState>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title={status === "unassigned" ? "Every request is assigned" : "No requests here"}
            >
              {status === "unassigned"
                ? "New submissions that need an owner will appear here."
                : "Try another status."}
            </EmptyState>
          )}
        </View>
      </View>

      {sheet && (
        <FilterSheet
          value={filters}
          onClose={() => setSheet(false)}
          onApply={(f) => (setFilters(f), setSheet(false))}
        />
      )}
    </View>
  );
}

/* ---------------- filter sheet ---------------- */

function FilterSheet({
  value,
  onClose,
  onApply,
}: {
  value: Filters;
  onClose: () => void;
  onApply: (f: Filters) => void;
}) {
  const [draft, setDraft] = useState(value);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // Android back dismisses the sheet (the native counterpart of Escape).
  useBackPress(() => closeRef.current());

  function toggle<K extends keyof Filters>(k: K, v: Filters[K][number]) {
    setDraft((d) => {
      const list = d[k] as string[];
      return { ...d, [k]: list.includes(v as string) ? list.filter((x) => x !== v) : [...list, v] };
    });
  }
  const total = draft.departments.length + draft.categories.length + draft.priorities.length;

  return (
    <View className="absolute inset-0 z-50 flex flex-col justify-end">
      <Pressable
        aria-label="Close filters"
        onPress={onClose}
        className="absolute inset-0 animate-[fade-in_0.2s_ease-out] bg-slate-950/45"
      />
      <View
        role="dialog"
        aria-modal
        className="relative flex max-h-[86%] animate-[sheet-up_0.32s_cubic-bezier(0.2,0.8,0.2,1)] flex-col rounded-t-[28px] bg-white shadow-2xl outline-none"
      >
        <View className="px-5 pt-2.5">
          <View className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" aria-hidden />
          <View className="mt-4 flex items-center justify-between">
            <Text className="text-[19px] font-bold tracking-tight">
              Filter requests
            </Text>
            <Pressable
              onPress={() => setDraft(emptyFilters)}
              disabled={!total}
              className="text-[14px] font-semibold text-brand-700 disabled:text-slate-300"
            >
              Reset
            </Pressable>
          </View>
        </View>
        <View className="flex-1 space-y-5 overflow-y-auto px-5 pt-4 pb-4 [scrollbar-width:none]">
          <Group title="Department">
            {departments.map((d) => (
              <ToggleChip
                key={d.id}
                on={draft.departments.includes(d.id)}
                onClick={() => toggle("departments", d.id)}
              >
                <View className={`size-2 rounded-full ${d.dot}`} aria-hidden />
                {d.short}
              </ToggleChip>
            ))}
            <View className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-slate-200 px-3 text-[13px] text-slate-400">
              <Lock className="size-3.5" aria-hidden />
              Other departments · outside your scope
            </View>
          </Group>
          <Group title="Priority">
            {priorities.map((p) => (
              <ToggleChip
                key={p}
                on={draft.priorities.includes(p)}
                onClick={() => toggle("priorities", p)}
              >
                {priorityMeta[p].label}
              </ToggleChip>
            ))}
          </Group>
          <Group title="Category">
            {categories.map((c) => (
              <ToggleChip
                key={c}
                on={draft.categories.includes(c)}
                onClick={() => toggle("categories", c)}
              >
                {c}
              </ToggleChip>
            ))}
          </Group>
        </View>
        <View className="border-t border-slate-100 px-5 pt-3 pb-8">
          <Button onPress={() => onApply(draft)}>
            {total ? `Apply ${total} ${total === 1 ? "filter" : "filters"}` : "Show all requests"}
          </Button>
        </View>
      </View>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text className="mb-2.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
      </Text>
      <View className="flex flex-wrap gap-2">{children}</View>
    </View>
  );
}

function ToggleChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      aria-selected={on}
      onPress={onClick}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
    >
      {children}
    </Pressable>
  );
}

/* ---------------- detail ---------------- */

export function AdminRequestDetailScreen({
  request: r,
  requests,
  toast,
  onBack,
  onAssign,
}: {
  request: AdminRequest;
  requests: AdminRequest[];
  toast?: string;
  onBack: () => void;
  onAssign: () => void;
}) {
  const assignee = r.assigneeId ? staffById[r.assigneeId] : undefined;
  const resolved = r.status === "resolved";
  return (
    <AuthLayout
      onBack={onBack}
      headerTitle={r.id}
      footer={
        resolved ? (
          <View className="flex items-center justify-center gap-1.5 text-[13px] text-slate-500">
            <Lock className="size-3.5" aria-hidden />
            Resolved requests can’t be reassigned
          </View>
        ) : (
          <Button onPress={onAssign}>
            {assignee || r.queued ? "Change assignment" : "Assign request"}
          </Button>
        )
      }
    >
      <View className="pt-1">
        <View className="flex flex-wrap items-center gap-2">
          <KindBadge kind={r.kind} />
          <PriorityLabel priority={r.priority} />
        </View>
        <Text className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
          {r.title}
        </Text>
        <View className="mt-3 flex items-center gap-2">
          <Text className="text-[13px] text-slate-500">Status</Text>
          <StatusBadge status={r.status} size="md" />
        </View>
      </View>

      {/* Assignment */}
      <View aria-label="Assignment" className="mt-5">
        {r.queued && !assignee ? (
          <View className="flex items-start gap-3 rounded-2xl border border-slate-200 p-3.5">
            <Building2 className="mt-0.5 size-5 shrink-0 text-slate-500" aria-hidden />
            <Text className="text-[13.5px] leading-5 text-slate-700">
              <Text className="block font-semibold text-slate-900">
                {deptById[r.department].name} queue
              </Text>
              The next available team member will pick this up.
            </Text>
          </View>
        ) : assignee ? (
          <View className="rounded-2xl border border-slate-200 p-3.5">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Assigned to
            </Text>
            <View className="mt-2.5 flex items-center gap-3">
              <StaffAvatar member={assignee} size={44} />
              <View className="min-w-0 flex-1">
                <Text className="text-[15px] font-semibold text-slate-900">{assignee.name}</Text>
                <Text className="truncate text-[12.5px] text-slate-500">
                  {assignee.title} · {deptById[assignee.dept].short}
                </Text>
              </View>
            </View>
            <View className="mt-3">
              <View className="mb-1.5 flex justify-between text-[12px] text-slate-500">
                <Text>Current workload</Text>
                <Text className="font-semibold text-slate-700 tabular-nums">
                  {openLoad(assignee, requests)} of {assignee.capacity} open
                </Text>
              </View>
              <WorkloadBar
                load={openLoad(assignee, requests)}
                capacity={assignee.capacity}
                label={`${assignee.name} workload`}
              />
            </View>
          </View>
        ) : (
          <View className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
            <UserRoundX className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden />
            <Text className="text-[13.5px] leading-5 text-amber-950">
              <Text className="block font-semibold">Unassigned</Text>
              {r.attention ?? "This request needs an owner."} Assign it to an employee or a
              department queue.
            </Text>
          </View>
        )}
      </View>

      <View className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3.5">
        <Detail icon={Tag} label="Category" value={r.category} />
        <Detail icon={Building2} label="Department" value={deptById[r.department].name} />
        <Detail icon={MapPin} label="Location" value={r.location} />
        <Detail icon={CalendarClock} label="Submitted" value={r.submitted} />
      </View>

      <View className="mt-6" aria-label="Student">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Submitted by
        </Text>
        <View className="mt-2.5 flex items-center gap-3">
          <InitialsAvatar name={r.requester.name} size={44} />
          <View className="min-w-0">
            <Text className="text-[15px] font-semibold text-slate-900">{r.requester.name}</Text>
            <Text className="truncate text-[12.5px] text-slate-500">
              Student · {r.requester.id} · {r.requester.program}
            </Text>
          </View>
        </View>
        <View className="mt-3 rounded-2xl bg-slate-50 p-3.5 text-[14px] leading-[22px] text-slate-700">
          {r.description}
        </View>
      </View>

      <View className="mt-6" aria-label="Attachments">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Attachments <Text className="text-slate-400">· {r.attachments.length}</Text>
        </Text>
        <AttachmentsGrid items={r.attachments} />
      </View>

      <View className="mt-6" aria-label="Activity">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Activity
        </Text>
        <Timeline entries={r.timeline} />
      </View>
      {toast && <Toast>{toast}</Toast>}
    </AuthLayout>
  );
}

function Detail({ icon: Icon, label, value }: { icon: typeof Tag; label: string; value: string }) {
  return (
    <View className="flex items-start gap-3 py-2.5 text-[14px]">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
      <View className="w-24 shrink-0 text-slate-500">{label}</View>
      <View className="min-w-0 flex-1 font-medium text-slate-900">{value}</View>
    </View>
  );
}
