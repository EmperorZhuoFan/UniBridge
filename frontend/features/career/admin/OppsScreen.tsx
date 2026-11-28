import { useEffect, useState } from "react";
import {
  Briefcase,
  Lock,
  Plus,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  categories,
  categoryById,
  deadlineDays,
  oppStatusMeta,
  oppStatusOrder,
  outOfScopeUnits,
  scopeUnits,
  type AdminApplication,
  type AdminOpp,
  type OppCategory,
  type OppStatus,
} from "@/features/career/admin/data";
import { OppAdminCard } from "@/features/career/admin/ui";
import { Pressable, Text, View } from "@/components/native";

type StatusFilter = "all" | OppStatus;

export function OppsScreen({
  preset,
  initialStatus,
  unread,
  opps,
  applications,
  onModules,
  onNotifications,
  onOpen,
  onCreate,
}: {
  preset: string;
  initialStatus?: OppStatus;
  unread: number;
  opps: AdminOpp[];
  applications: AdminApplication[];
  onModules: () => void;
  onNotifications: () => void;
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [status, setStatus] = useState<StatusFilter>(
    initialStatus ?? (preset === "filtered" ? "published" : "all"),
  );
  const [query, setQuery] = useState(preset === "noResults" ? "robotics" : "");
  const [cats, setCats] = useState<OppCategory[]>(
    preset === "filtered" ? ["internship", "job"] : [],
  );
  const [sheet, setSheet] = useState(preset === "filterSheet");
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const all = preset === "empty" ? [] : opps;
  const q = query.trim().toLowerCase();
  const scoped = all.filter(
    (o) =>
      (!q || [o.title, o.org, o.id, o.location].some((v) => v.toLowerCase().includes(q))) &&
      (!cats.length || (o.category !== "" && cats.includes(o.category))),
  );
  const rank = (o: AdminOpp) => oppStatusOrder.indexOf(o.status);
  const visible = scoped
    .filter((o) => status === "all" || o.status === status)
    .sort((a, b) => rank(a) - rank(b) || (deadlineDays(a) ?? 9999) - (deadlineDays(b) ?? 9999));
  const count = (s: StatusFilter) =>
    s === "all" ? scoped.length : scoped.filter((o) => o.status === s).length;
  const applicantsOf = (id: string) => applications.filter((a) => a.oppId === id).length;
  const busy = state !== "ready";
  const chips: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    ...oppStatusOrder.map((s) => ({ id: s as StatusFilter, label: oppStatusMeta[s].label })),
  ];

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Opportunities</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="space-y-3 px-5 pt-1">
          <View className="flex items-start gap-2 text-[12.5px] leading-[18px] text-slate-500">
            <ShieldCheck className="mt-px size-4 shrink-0 text-brand-600" aria-hidden />
            <Text>
              Showing opportunities managed by{" "}
              <Text className="font-semibold text-slate-700">{scopeUnits.join(" and ")}</Text>.
            </Text>
          </View>
          <Button
            onPress={onCreate}
            className="h-12"
            icon={<Plus className="size-5" aria-hidden />}
          >
            New opportunity
          </Button>
          <View className="flex items-end gap-2">
            <View className="min-w-0 flex-1">
              <TextField
                label="Search opportunities"
                icon={Search}
                type="search"
                placeholder="Title, organization, or ID"
                value={query}
                disabled={busy}
                onChangeText={(text) => setQuery(text)}
              />
            </View>
            <Pressable
              onPress={() => setSheet(true)}
              disabled={busy}
              aria-label={cats.length ? `Filters, ${cats.length} active` : "Filters"}
              className={`relative grid size-[52px] shrink-0 place-items-center rounded-[10px] border transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${cats.length ? "border-brand-700 bg-brand-50 text-brand-800" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              <SlidersHorizontal className="size-5" aria-hidden />
              {cats.length > 0 && (
                <View className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white ring-2 ring-slate-50">
                  {cats.length}
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View
          role="tablist"
          aria-label="Filter by status"
          className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {chips.map((c) => {
            const on = c.id === status;
            return (
              <Pressable
                key={c.id}
                role="tab"
                aria-selected={on}
                disabled={busy}
                onPress={() => setStatus(c.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {c.id !== "all" && (
                  <View
                    className={`size-2 rounded-full ${oppStatusMeta[c.id].dot}`}
                    aria-hidden
                  />
                )}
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

        {cats.length > 0 && !busy && (
          <View aria-label="Active filters" className="mt-2.5 flex flex-wrap gap-2 px-5">
            {cats.map((c) => (
              <View key={c}>
                <View className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 text-[12.5px] font-semibold text-brand-800">
                  {categoryById[c].singular}
                  <Pressable
                    onPress={() => setCats((l) => l.filter((x) => x !== c))}
                    aria-label={`Remove ${categoryById[c].singular} filter`}
                    className="grid size-5 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                  >
                    <X className="size-3" aria-hidden />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        <View className="px-5 pt-3">
          {state === "loading" ? (
            <View
              className="animate-pulse space-y-2.5"
              role="status"
              aria-label="Loading opportunities"
            >
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[150px] rounded-2xl border border-slate-200 bg-white" />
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
          ) : all.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No opportunities yet"
              action={
                <Button onPress={onCreate} className="h-11 w-auto">
                  Create the first opportunity
                </Button>
              }
            >
              Publish internships, jobs and events for students to discover and apply to.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching opportunities"
              action={
                <Button
                  variant="secondary"
                  className="h-11 w-auto"
                  onPress={() => {
                    setQuery("");
                    setCats([]);
                    setStatus("all");
                  }}
                >
                  Clear search and filters
                </Button>
              }
            >
              {q
                ? `Nothing in your scope matches “${query.trim()}”.`
                : "No opportunities fit these filters."}
            </EmptyState>
          ) : (
            <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
              {visible.map((o) => (
                <View key={o.id}>
                  <OppAdminCard
                    opp={o}
                    applicants={applicantsOf(o.id)}
                    onClick={() => onOpen(o.id)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {sheet && (
        <Sheet
          title="Filter opportunities"
          titleId="admin-opp-filter"
          onClose={() => setSheet(false)}
          action={
            <Pressable
              onPress={() => setCats([])}
              disabled={!cats.length}
              className="rounded-md text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
            >
              Reset
            </Pressable>
          }
          footer={
            <Button onPress={() => setSheet(false)}>
              {cats.length ? `Show ${visible.length} results` : "Done"}
            </Button>
          }
        >
          <FilterGroup title="Category">
            {categories.map((c) => (
              <ToggleChip
                key={c.id}
                on={cats.includes(c.id)}
                onClick={() =>
                  setCats((l) => (l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id]))
                }
              >
                {c.label}
              </ToggleChip>
            ))}
          </FilterGroup>
          <FilterGroup title="Managing unit">
            {scopeUnits.map((u) => (
              <View
                key={u}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 text-[13.5px] font-medium text-brand-800"
              >
                <ShieldCheck className="size-3.5" aria-hidden />
                {u}
              </View>
            ))}
            {outOfScopeUnits.map((u) => (
              <View
                key={u}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-slate-200 px-3 text-[13px] text-slate-400"
              >
                <Lock className="size-3.5" aria-hidden />
                {u} · outside your scope
              </View>
            ))}
          </FilterGroup>
        </Sheet>
      )}
    </View>
  );
}
