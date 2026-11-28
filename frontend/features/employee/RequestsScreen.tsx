import { useState } from "react";
import { CheckCheck, Search, SearchX, SlidersHorizontal, X } from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button, TextLink } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  priorityRank,
  statusOrder,
  type Priority,
  type RequestStatus,
  type ServiceRequest,
} from "@/features/employee/data";
import { RequestCard, priorityMeta, statusMeta } from "@/components/requests";
import { Pressable, Text, View } from "@/components/native";

type OpenStatus = Exclude<RequestStatus, "resolved">;
type Filter = "all" | OpenStatus;
type Filters = { categories: string[]; priorities: Priority[] };

const openStatuses = statusOrder.filter((s): s is OpenStatus => s !== "resolved");
const priorities = Object.keys(priorityRank) as Priority[];
const noFilters: Filters = { categories: [], priorities: [] };

export function RequestsScreen({
  preset,
  initialFilter,
  unread,
  requests,
  onOpen,
  onHistory,
  onModules,
  onNotifications,
}: {
  preset: string;
  initialFilter?: RequestStatus;
  unread: number;
  requests: ServiceRequest[];
  onOpen: (id: string) => void;
  onHistory: () => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [status, setStatus] = useState<Filter>(
    initialFilter && initialFilter !== "resolved" ? initialFilter : "all",
  );
  const [query, setQuery] = useState(preset === "noResults" ? "Building Z" : "");
  const [filters, setFilters] = useState<Filters>(
    preset === "filtered" ? { categories: [], priorities: ["urgent", "high"] } : noFilters,
  );
  const [sheet, setSheet] = useState(preset === "filterSheet");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  // Resolved requests live in History; this queue only holds open work.
  const open = preset === "empty" ? [] : requests.filter((r) => r.status !== "resolved");
  const categories = [...new Set(open.map((r) => r.category))].sort();
  const q = query.trim().toLowerCase();
  const scoped = open.filter(
    (r) =>
      (!q ||
        [r.id, r.title, r.location, r.category, r.requester.name].some((v) =>
          v.toLowerCase().includes(q),
        )) &&
      (!filters.categories.length || filters.categories.includes(r.category)) &&
      (!filters.priorities.length || filters.priorities.includes(r.priority)),
  );
  const visible = scoped
    .filter((r) => status === "all" || r.status === status)
    .sort(
      (a, b) =>
        priorityRank[a.priority] - priorityRank[b.priority] ||
        statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
        a.age - b.age,
    );
  const count = (f: Filter) =>
    f === "all" ? scoped.length : scoped.filter((r) => r.status === f).length;
  const filterCount = filters.categories.length + filters.priorities.length;
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...openStatuses.map((s) => ({ id: s as Filter, label: statusMeta[s].label })),
  ];
  const busy = state !== "ready";

  function clearAll() {
    setQuery("");
    setFilters(noFilters);
    setStatus("all");
  }

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Assigned requests</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="relative flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="flex items-end gap-2 px-5 pt-1">
          <View className="min-w-0 flex-1">
            <TextField
              label="Search your requests"
              icon={Search}
              type="search"
              placeholder="ID, title, location, or student"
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

        <View
          role="tablist"
          aria-label="Filter by status"
          className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {chips.map((f) => {
            const on = f.id === status;
            return (
              <Pressable
                key={f.id}
                role="tab"
                aria-selected={on}
                disabled={busy}
                onPress={() => setStatus(f.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {f.id !== "all" && (
                  <View
                    className={`size-2 rounded-full ${statusMeta[f.id].dot}`}
                    aria-hidden
                  />
                )}
                {f.label}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {busy ? "–" : count(f.id)}
                </View>
              </Pressable>
            );
          })}
        </View>

        {filterCount > 0 && !busy && (
          <View aria-label="Active filters" className="mt-2.5 flex flex-wrap gap-2 px-5">
            {[
              ...filters.priorities.map((p) => ({
                key: p,
                label: `${priorityMeta[p].label} priority`,
                remove: () =>
                  setFilters((f) => ({ ...f, priorities: f.priorities.filter((x) => x !== p) })),
              })),
              ...filters.categories.map((c) => ({
                key: c,
                label: c,
                remove: () =>
                  setFilters((f) => ({ ...f, categories: f.categories.filter((x) => x !== c) })),
              })),
            ].map((f) => (
              <View key={f.key}>
                <View className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 text-[12.5px] font-semibold text-brand-800">
                  {f.label}
                  <Pressable
                    onPress={f.remove}
                    aria-label={`Remove ${f.label} filter`}
                    className="grid size-5 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                  >
                    <X className="size-3" aria-hidden />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {!busy && open.length > 0 && (
          <View className="flex items-center justify-between gap-3 px-5 pt-3 text-[12.5px] text-slate-500">
            <Text>Open requests assigned to you · urgent first</Text>
            <TextLink className="text-[12.5px]" onPress={onHistory}>
              History
            </TextLink>
          </View>
        )}

        <View className="px-5 pt-3">
          {state === "loading" ? (
            <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading requests">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[138px] rounded-2xl border border-slate-200 bg-white" />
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
          ) : open.length === 0 ? (
            <EmptyState
              icon={CheckCheck}
              title="You’re all caught up"
              action={
                <Button variant="secondary" className="h-11 w-auto" onPress={onHistory}>
                  View request history
                </Button>
              }
            >
              No open requests are assigned to you. New assignments from your supervisor appear here
              automatically.
            </EmptyState>
          ) : visible.length ? (
            <View className="space-y-2.5">
              {visible.map((r) => (
                <View key={r.id}>
                  <RequestCard
                    request={r}
                    onClick={() => onOpen(r.id)}
                    showAttention={r.status !== "resolved"}
                  />
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching requests"
              action={
                <Button variant="secondary" className="h-11 w-auto" onPress={clearAll}>
                  Clear search and filters
                </Button>
              }
            >
              {q
                ? `None of your open requests match “${query.trim()}”. Try an ID like SR-2048 or a building name.`
                : "No open requests fit these filters."}
            </EmptyState>
          )}
        </View>
      </View>

      {sheet && (
        <FilterSheet
          value={filters}
          categories={categories}
          onClose={() => setSheet(false)}
          onApply={(f) => {
            setFilters(f);
            setSheet(false);
          }}
        />
      )}
    </View>
  );
}

function FilterSheet({
  value,
  categories,
  onClose,
  onApply,
}: {
  value: Filters;
  categories: string[];
  onClose: () => void;
  onApply: (f: Filters) => void;
}) {
  const [draft, setDraft] = useState(value);
  const total = draft.categories.length + draft.priorities.length;
  const toggle = <T extends string>(list: T[], v: T) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
  return (
    <Sheet
      title="Filter requests"
      titleId="emp-filter-title"
      onClose={onClose}
      action={
        <Pressable
          onPress={() => setDraft(noFilters)}
          disabled={!total}
          className="rounded-md text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
        >
          Reset
        </Pressable>
      }
      footer={
        <Button onPress={() => onApply(draft)}>
          {total ? `Apply ${total} ${total === 1 ? "filter" : "filters"}` : "Show all requests"}
        </Button>
      }
    >
      <FilterGroup title="Priority">
        {priorities.map((p) => (
          <ToggleChip
            key={p}
            on={draft.priorities.includes(p)}
            onClick={() => setDraft((d) => ({ ...d, priorities: toggle(d.priorities, p) }))}
          >
            <View className={`size-2 rounded-full ${priorityMeta[p].accent}`} aria-hidden />
            {priorityMeta[p].label}
          </ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Category">
        {categories.map((c) => (
          <ToggleChip
            key={c}
            on={draft.categories.includes(c)}
            onClick={() => setDraft((d) => ({ ...d, categories: toggle(d.categories, c) }))}
          >
            {c}
          </ToggleChip>
        ))}
      </FilterGroup>
    </Sheet>
  );
}
