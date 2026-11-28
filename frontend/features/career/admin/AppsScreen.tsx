import { useEffect, useState } from "react";
import { Inbox, Search, SearchX, ShieldCheck, SlidersHorizontal, X } from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet } from "@/components/Sheet";
import { EmptyState, ErrorState, SelectField } from "@/components/ui";
import {
  appStatusMeta,
  appStatusOrder,
  type AdminApplication,
  type AdminOpp,
  type AppStatus,
} from "@/features/career/admin/data";
import { ApplicantRow } from "@/features/career/admin/ui";
import { Option, Pressable, Text, View } from "@/components/native";

type Filter = "all" | AppStatus;

export function AppsScreen({
  preset,
  initialOpp,
  initialStatus,
  unread,
  opps,
  applications,
  onModules,
  onNotifications,
  onOpen,
}: {
  preset: string;
  initialOpp?: string;
  initialStatus?: AppStatus;
  unread: number;
  opps: AdminOpp[];
  applications: AdminApplication[];
  onModules: () => void;
  onNotifications: () => void;
  onOpen: (id: string) => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [status, setStatus] = useState<Filter>(initialStatus ?? "all");
  const [oppId, setOppId] = useState(initialOpp ?? (preset === "filtered" ? "CD-1002" : ""));
  const [query, setQuery] = useState(preset === "noResults" ? "khoury" : "");
  const [sheet, setSheet] = useState(preset === "filterSheet");
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const oppOf = (id: string) => opps.find((o) => o.id === id);
  const all = preset === "empty" ? [] : applications;
  const q = query.trim().toLowerCase();
  const scoped = all.filter(
    (a) =>
      (!oppId || a.oppId === oppId) &&
      (!q ||
        [a.applicant.name, a.applicant.studentId, a.id, oppOf(a.oppId)?.title ?? ""].some((v) =>
          v.toLowerCase().includes(q),
        )),
  );
  const visible = scoped
    .filter((a) => status === "all" || a.status === status)
    .sort((a, b) => a.age - b.age);
  const count = (f: Filter) =>
    f === "all" ? scoped.length : scoped.filter((a) => a.status === f).length;
  const busy = state !== "ready";
  const filterCount = oppId ? 1 : 0;
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...appStatusOrder.map((s) => ({ id: s as Filter, label: appStatusMeta[s].label })),
  ];
  // Only opportunities that have applications can be picked.
  const pickable = opps.filter((o) => applications.some((a) => a.oppId === o.id));

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Applications</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="space-y-3 px-5 pt-1">
          <View className="flex items-start gap-2 text-[12.5px] leading-[18px] text-slate-500">
            <ShieldCheck className="mt-px size-4 shrink-0 text-brand-600" aria-hidden />
            Applications to opportunities in your scope only.
          </View>
          <View className="flex items-end gap-2">
            <View className="min-w-0 flex-1">
              <TextField
                label="Search applications"
                icon={Search}
                type="search"
                placeholder="Applicant, student ID, or opportunity"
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
                    className={`size-2 rounded-full ${appStatusMeta[c.id].dot}`}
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

        {oppId && !busy && (
          <View className="mt-2.5 flex items-center gap-2 px-5 text-[12.5px] text-slate-500">
            Opportunity
            <View className="inline-flex h-7 max-w-[230px] items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 font-semibold text-brand-800">
              <Text className="truncate">{oppOf(oppId)?.title}</Text>
              <Pressable
                onPress={() => setOppId("")}
                aria-label="Remove opportunity filter"
                className="grid size-5 shrink-0 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
              >
                <X className="size-3" aria-hidden />
              </Pressable>
            </View>
          </View>
        )}

        <View className="px-5 pt-3">
          {state === "loading" ? (
            <View
              className="animate-pulse space-y-2.5"
              role="status"
              aria-label="Loading applications"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <View key={i} className="h-[112px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
          ) : state === "error" ? (
            <ErrorState
              title="Couldn’t load applications"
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
            <EmptyState icon={Inbox} title="No applications yet">
              When students apply to your published opportunities, their applications appear here
              for review.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching applications"
              action={
                <Button
                  variant="secondary"
                  className="h-11 w-auto"
                  onPress={() => {
                    setQuery("");
                    setOppId("");
                    setStatus("all");
                  }}
                >
                  Clear search and filters
                </Button>
              }
            >
              {q
                ? `No applicant or opportunity matches “${query.trim()}”.`
                : "No applications fit these filters."}
            </EmptyState>
          ) : (
            <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
              {visible.map((a) => (
                <View key={a.id}>
                  <ApplicantRow
                    application={a}
                    oppTitle={oppOf(a.oppId)?.title ?? "Opportunity"}
                    onClick={() => onOpen(a.id)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {sheet && (
        <Sheet
          title="Filter applications"
          titleId="admin-app-filter"
          onClose={() => setSheet(false)}
          action={
            <Pressable
              onPress={() => setOppId("")}
              disabled={!oppId}
              className="rounded-md text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300"
            >
              Reset
            </Pressable>
          }
          footer={<Button onPress={() => setSheet(false)}>Done</Button>}
        >
          <SelectField
            label="Opportunity"
            value={oppId}
            onChangeText={(text) => setOppId(text)}
            hint="Only opportunities in your scope that received applications."
          >
            <Option value="">All opportunities</Option>
            {pickable.map((o) => (
              <Option key={o.id} value={o.id}>
                {o.title}
              </Option>
            ))}
          </SelectField>
          <FilterGroup title="Status">
            {appStatusOrder.map((s) => (
              <Pressable
                key={s}
                aria-selected={status === s}
                onPress={() => setStatus(status === s ? "all" : s)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${status === s ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                <View
                  className={`size-2 rounded-full ${appStatusMeta[s].dot}`}
                  aria-hidden
                />
                {appStatusMeta[s].label}
              </Pressable>
            ))}
          </FilterGroup>
        </Sheet>
      )}
    </View>
  );
}
