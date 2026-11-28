import { useEffect, useState, type ReactNode } from "react";
import { ClipboardList, Plus, Search, SearchX, SlidersHorizontal, X } from "@/components/icons";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { statusMeta } from "@/components/requests";
import { EmptyState, ErrorState } from "@/components/ui";
import { statusOrder, type RequestStatus } from "@/services/mock/requests";
import { categories, categoryById, isActive, type CategoryId, type StudentRequest } from "@/features/services/student/data";
import { FilterGroup, Sheet, ToggleChip as Toggle } from "@/components/Sheet";
import { PageLayout, RequestItem, Skeleton } from "@/features/services/student/ui";
import { Pressable, Text, View } from "@/components/native";

export type ListInit = { status?: RequestStatus; category?: CategoryId };
type StatusFilter = "all" | RequestStatus;
type Filters = { status: StatusFilter; category: CategoryId | "all" };

export function MyRequestsScreen({
  preset,
  init,
  requests,
  onBack,
  onOpen,
  onNewRequest,
}: {
  preset: string;
  init?: ListInit;
  requests: StudentRequest[];
  onBack: () => void;
  onOpen: (id: string) => void;
  onNewRequest: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "reqLoading" ? "loading" : preset === "reqError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "reqNoResults" ? "parking permit" : "");
  const [filters, setFilters] = useState<Filters>(() => ({
    status: init?.status ?? (preset === "reqFiltered" ? "in_progress" : "all"),
    category: init?.category ?? (preset === "reqFiltered" ? "facilities" : "all"),
  }));
  const [sheet, setSheet] = useState(preset === "reqFilterSheet");
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const q = query.trim().toLowerCase();
  const matches = (r: StudentRequest, f: Filters) =>
    (f.category === "all" || r.category === f.category) &&
    (!q ||
      [r.id, r.title, categoryById[r.category].label, r.department ?? ""].some((v) =>
        v.toLowerCase().includes(q),
      ));
  // Status chip counts reflect the active search and category.
  const inScope = requests.filter((r) => matches(r, filters));
  const visible = inScope
    .filter((r) => filters.status === "all" || r.status === filters.status)
    .sort((a, b) => a.age - b.age);
  const active = visible.filter(isActive);
  const resolved = visible.filter((r) => !isActive(r));
  const count = (s: StatusFilter) =>
    s === "all" ? inScope.length : inScope.filter((r) => r.status === s).length;

  const filterCount = (filters.category !== "all" ? 1 : 0) + (filters.status !== "all" ? 1 : 0);
  const hasFilters = filterCount > 0 || q.length > 0;

  function clearAll() {
    setQuery("");
    setFilters({ status: "all", category: "all" });
  }
  function retry() {
    setRetrying(true);
    timer.id = setTimeout(() => {
      setRetrying(false);
      setState("ready");
    }, 1200);
  }

  const chips: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    ...statusOrder.map((s) => ({ id: s as StatusFilter, label: statusMeta[s].label })),
  ];

  return (
    <PageLayout title="My requests" onBack={onBack} backLabel="Back to University Services">
      <View className="-mx-5 -mt-2 sticky top-0 z-10 bg-slate-50 px-5 pt-2 pb-2">
        <View className="flex items-end gap-2">
          <View className="min-w-0 flex-1">
            <TextField
              label="Search your requests"
              icon={Search}
              type="search"
              placeholder="Title, ID, or department"
              value={query}
              onChangeText={(text) => setQuery(text)}
              disabled={state !== "ready"}
            />
          </View>
          <Pressable
            onPress={() => setSheet(true)}
            disabled={state !== "ready"}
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
          className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {chips.map((c) => {
            const on = c.id === filters.status;
            return (
              <Pressable
                key={c.id}
                role="tab"
                aria-selected={on}
                onPress={() => setFilters((f) => ({ ...f, status: c.id }))}
                disabled={state !== "ready"}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {c.id !== "all" && (
                  <View
                    className={`size-2 rounded-full ${statusMeta[c.id].dot}`}
                    aria-hidden
                  />
                )}
                {c.label}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {state === "ready" ? count(c.id) : "–"}
                </View>
              </Pressable>
            );
          })}
        </View>

        {filters.category !== "all" && state === "ready" && (
          <View className="mt-2 flex items-center gap-2 text-[12.5px] text-slate-500">
            Category
            <View className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 font-semibold text-brand-800">
              {categoryById[filters.category].label}
              <Pressable
                onPress={() => setFilters((f) => ({ ...f, category: "all" }))}
                aria-label={`Remove ${categoryById[filters.category].label} filter`}
                className="grid size-5 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
              >
                <X className="size-3" aria-hidden />
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <View className="pt-2">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading requests">
            <Skeleton className="h-4 w-24" />
            {[0, 1, 2, 3].map((i) => (
              <View key={i} className="h-[126px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState title="Couldn’t load your requests" retrying={retrying} onRetry={retry}>
            Check your connection and try again.
          </ErrorState>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="You haven’t submitted any requests"
            action={
              <Button
                onPress={onNewRequest}
                className="h-11 w-auto"
                icon={<Plus className="size-[18px]" aria-hidden />}
              >
                Submit a New Request
              </Button>
            }
          >
            Report a problem or ask for a service. You can track it here.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching requests"
            action={
              hasFilters ? (
                <Button variant="secondary" onPress={clearAll} className="h-11 w-auto">
                  Clear search and filters
                </Button>
              ) : undefined
            }
          >
            {q
              ? `Nothing matches “${query.trim()}”. Try a request ID like SR-2048 or a different word.`
              : "No requests fit these filters. Try a different status or category."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            <Text className="sr-only" role="status">
              {visible.length} requests shown
            </Text>
            {active.length > 0 && (
              <Group title="Active" count={active.length} items={active} onOpen={onOpen} />
            )}
            {resolved.length > 0 && (
              <Group title="Resolved" count={resolved.length} items={resolved} onOpen={onOpen} />
            )}
          </View>
        )}
      </View>

      {sheet && (
        <FilterSheet
          value={filters}
          onClose={() => setSheet(false)}
          onApply={(f) => {
            setFilters(f);
            setSheet(false);
          }}
        />
      )}
    </PageLayout>
  );
}

function Group({
  title,
  count,
  items,
  onOpen,
}: {
  title: string;
  count: number;
  items: StudentRequest[];
  onOpen: (id: string) => void;
}) {
  return (
    <View aria-label={`${title} requests`}>
      <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
        <View className="rounded-full bg-slate-200/70 px-1.5 py-px text-[11px] tracking-normal text-slate-600">
          {count}
        </View>
      </View>
      <View className="space-y-2.5">
        {items.map((r) => (
          <View key={r.id}>
            <RequestItem request={r} onClick={() => onOpen(r.id)} />
          </View>
        ))}
      </View>
    </View>
  );
}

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
  const total = (draft.status !== "all" ? 1 : 0) + (draft.category !== "all" ? 1 : 0);
  return (
    <Sheet
      title="Filter requests"
      titleId="req-filter-title"
      onClose={onClose}
      action={
        <Pressable
          onPress={() => setDraft({ status: "all", category: "all" })}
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
      <FilterGroup title="Status">
        {statusOrder.map((s) => (
          <Toggle
            key={s}
            on={draft.status === s}
            onClick={() => setDraft((d) => ({ ...d, status: d.status === s ? "all" : s }))}
          >
            <View className={`size-2 rounded-full ${statusMeta[s].dot}`} aria-hidden />
            {statusMeta[s].label}
          </Toggle>
        ))}
      </FilterGroup>
      <FilterGroup title="Category">
        {categories.map((c) => (
          <Toggle
            key={c.id}
            on={draft.category === c.id}
            onClick={() =>
              setDraft((d) => ({ ...d, category: d.category === c.id ? "all" : c.id }))
            }
          >
            {c.label}
          </Toggle>
        ))}
      </FilterGroup>
    </Sheet>
  );
}
