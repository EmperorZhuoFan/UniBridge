import type { TextInputRef } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Search, SearchX, SlidersHorizontal, X } from "@/components/icons";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  categories,
  daysLeft,
  formatLabel,
  isEligible,
  isOpen,
  opportunities,
  type Application,
  type Format,
  type OppCategory,
  type Opportunity,
} from "@/features/career/student/data";
import type { BrowseInit } from "@/features/career/student/CareerHome";
import { OpportunityCard, PageLayout, Skeleton } from "@/features/career/student/ui";
import { Pressable, Text, View } from "@/components/native";

type Filters = {
  status: "all" | "open" | "closed";
  formats: Format[];
  paid: boolean;
  closing: "any" | "week" | "month";
  eligible: boolean;
};

const none: Filters = { status: "all", formats: [], paid: false, closing: "any", eligible: false };

const countActive = (f: Filters) =>
  (f.status !== "all" ? 1 : 0) +
  f.formats.length +
  (f.paid ? 1 : 0) +
  (f.closing !== "any" ? 1 : 0) +
  (f.eligible ? 1 : 0);

export function BrowseScreen({
  preset,
  init,
  applications,
  onBack,
  onOpen,
}: {
  preset: string;
  init?: BrowseInit;
  applications: Application[];
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "browseLoading" ? "loading" : preset === "browseError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "browseNoResults" ? "robotics" : "");
  const [category, setCategory] = useState<OppCategory | "all">(
    init?.category ?? (preset === "browseCategory" ? "internship" : "all"),
  );
  const [filters, setFilters] = useState<Filters>(() =>
    preset === "browseFiltered"
      ? { ...none, formats: ["online"], status: "open" }
      : init?.closingSoon
        ? { ...none, closing: "week" }
        : none,
  );
  const [sheet, setSheet] = useState(preset === "browseFilterSheet");
  const searchRef = useRef<TextInputRef>(null);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);
  useEffect(() => {
    if (init?.focusSearch) searchRef.current?.focus();
  }, [init?.focusSearch]);

  const applied = new Set(applications.map((a) => a.opportunityId));
  const q = query.trim().toLowerCase();

  const passes = (o: Opportunity, ignoreCategory = false) => {
    const n = daysLeft(o.deadline);
    return (
      (ignoreCategory || category === "all" || o.category === category) &&
      (!q ||
        [o.title, o.org, o.summary, o.location, ...o.skills].some((v) =>
          v.toLowerCase().includes(q),
        )) &&
      (filters.status === "all" || (filters.status === "open") === isOpen(o)) &&
      (!filters.formats.length || filters.formats.includes(o.format)) &&
      (!filters.paid || o.paid) &&
      (filters.closing === "any" || (n >= 0 && n <= (filters.closing === "week" ? 7 : 30))) &&
      (!filters.eligible || isEligible(o))
    );
  };

  const visible = opportunities.filter((o) => passes(o));
  const open = visible.filter(isOpen).sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline));
  const closed = visible
    .filter((o) => !isOpen(o))
    .sort((a, b) => daysLeft(b.deadline) - daysLeft(a.deadline));
  const filterCount = countActive(filters);
  const busy = state !== "ready";

  const removable: { key: string; label: string; remove: () => void }[] = [
    ...(filters.status !== "all"
      ? [
          {
            key: "status",
            label: filters.status === "open" ? "Open only" : "Closed only",
            remove: () => setFilters((f) => ({ ...f, status: "all" as const })),
          },
        ]
      : []),
    ...filters.formats.map((fm) => ({
      key: fm,
      label: formatLabel[fm],
      remove: () => setFilters((f) => ({ ...f, formats: f.formats.filter((x) => x !== fm) })),
    })),
    ...(filters.paid
      ? [{ key: "paid", label: "Paid", remove: () => setFilters((f) => ({ ...f, paid: false })) }]
      : []),
    ...(filters.closing !== "any"
      ? [
          {
            key: "closing",
            label: filters.closing === "week" ? "Closing this week" : "Closing in 30 days",
            remove: () => setFilters((f) => ({ ...f, closing: "any" as const })),
          },
        ]
      : []),
    ...(filters.eligible
      ? [
          {
            key: "eligible",
            label: "I’m eligible",
            remove: () => setFilters((f) => ({ ...f, eligible: false })),
          },
        ]
      : []),
  ];

  function clearAll() {
    setQuery("");
    setCategory("all");
    setFilters(none);
  }

  return (
    <PageLayout
      title="Browse opportunities"
      onBack={onBack}
      backLabel="Back to Career & Development"
    >
      <View className="sticky top-0 z-10 -mx-5 -mt-2 bg-slate-50 px-5 pt-2 pb-2">
        <View className="flex items-end gap-2">
          <View className="min-w-0 flex-1">
            <TextField
              ref={searchRef}
              label="Search opportunities"
              icon={Search}
              type="search"
              placeholder="Role, event, organization, or skill"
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
          aria-label="Filter by category"
          className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {[{ id: "all" as const, label: "All" }, ...categories].map((c) => {
            const on = category === c.id;
            const n = opportunities.filter(
              (o) => (c.id === "all" || o.category === c.id) && passes(o, true),
            ).length;
            return (
              <Pressable
                key={c.id}
                role="tab"
                aria-selected={on}
                disabled={busy}
                onPress={() => setCategory(c.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {c.label}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {busy ? "–" : n}
                </View>
              </Pressable>
            );
          })}
        </View>

        {removable.length > 0 && !busy && (
          <View aria-label="Active filters" className="mt-2 flex flex-wrap gap-2">
            {removable.map((f) => (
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
      </View>

      <View className="pt-2">
        {state === "loading" ? (
          <View
            className="animate-pulse space-y-2.5"
            role="status"
            aria-label="Loading opportunities"
          >
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[176px] rounded-2xl" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load opportunities"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              timer.id = setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Check your connection and try again.
          </ErrorState>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No opportunities found"
            action={
              <Button variant="secondary" className="h-11 w-auto" onPress={clearAll}>
                Clear search and filters
              </Button>
            }
          >
            {q
              ? `Nothing matches “${query.trim()}”. Try a broader word, or browse a category.`
              : "No opportunities fit these filters. Try removing one."}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            <Text className="sr-only" role="status">
              {visible.length} opportunities shown
            </Text>
            {open.length > 0 && (
              <Group title="Open for applications" count={open.length}>
                {open.map((o) => (
                  <View key={o.id}>
                    <OpportunityCard
                      opp={o}
                      applied={applied.has(o.id)}
                      onClick={() => onOpen(o.id)}
                    />
                  </View>
                ))}
              </Group>
            )}
            {closed.length > 0 && (
              <Group title="Closed" count={closed.length}>
                {closed.map((o) => (
                  <View key={o.id}>
                    <OpportunityCard
                      opp={o}
                      applied={applied.has(o.id)}
                      onClick={() => onOpen(o.id)}
                    />
                  </View>
                ))}
              </Group>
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

function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <View aria-label={title}>
      <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
        <View className="rounded-full bg-slate-200/70 px-1.5 py-px text-[11px] tracking-normal text-slate-600">
          {count}
        </View>
      </View>
      <View className="space-y-2.5">{children}</View>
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
  const [d, setD] = useState(value);
  const total = countActive(d);
  return (
    <Sheet
      title="Filter opportunities"
      titleId="opp-filter-title"
      onClose={onClose}
      action={
        <Pressable
          onPress={() => setD(none)}
          disabled={!total}
          className="rounded-md text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
        >
          Reset
        </Pressable>
      }
      footer={
        <Button onPress={() => onApply(d)}>
          {total
            ? `Apply ${total} ${total === 1 ? "filter" : "filters"}`
            : "Show all opportunities"}
        </Button>
      }
    >
      <FilterGroup title="Availability">
        {(["open", "closed"] as const).map((s) => (
          <ToggleChip
            key={s}
            on={d.status === s}
            onClick={() => setD((x) => ({ ...x, status: x.status === s ? "all" : s }))}
          >
            {s === "open" ? "Open for applications" : "Closed"}
          </ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Deadline">
        {(
          [
            ["week", "Closing this week"],
            ["month", "Within 30 days"],
          ] as const
        ).map(([id, label]) => (
          <ToggleChip
            key={id}
            on={d.closing === id}
            onClick={() => setD((x) => ({ ...x, closing: x.closing === id ? "any" : id }))}
          >
            {label}
          </ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Format">
        {(Object.keys(formatLabel) as Format[]).map((fm) => (
          <ToggleChip
            key={fm}
            on={d.formats.includes(fm)}
            onClick={() =>
              setD((x) => ({
                ...x,
                formats: x.formats.includes(fm)
                  ? x.formats.filter((v) => v !== fm)
                  : [...x.formats, fm],
              }))
            }
          >
            {formatLabel[fm]}
          </ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="More">
        <ToggleChip on={d.paid} onClick={() => setD((x) => ({ ...x, paid: !x.paid }))}>
          Paid
        </ToggleChip>
        <ToggleChip on={d.eligible} onClick={() => setD((x) => ({ ...x, eligible: !x.eligible }))}>
          I meet the requirements
        </ToggleChip>
      </FilterGroup>
    </Sheet>
  );
}
