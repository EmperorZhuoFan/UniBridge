import { useEffect, useState } from "react";
import { ChevronRight, FolderOpen, Search, SearchX } from "@/components/icons";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  appStatusMeta,
  appStatusOrder,
  opportunityById,
  type AppStatus,
  type Application,
} from "@/features/career/student/data";
import { AppStatusBadge, CategoryTag, OrgMark, PageLayout, Skeleton } from "@/features/career/student/ui";
import { Pressable, Text, View } from "@/components/native";

type Filter = "all" | AppStatus;

export function MyApplicationsScreen({
  preset,
  applications,
  onBack,
  onOpen,
  onBrowse,
}: {
  preset: string;
  applications: Application[];
  onBack: () => void;
  onOpen: (id: string) => void;
  onBrowse: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "appsLoading" ? "loading" : preset === "appsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [filter, setFilter] = useState<Filter>(preset === "appsFiltered" ? "shortlisted" : "all");
  const [query, setQuery] = useState(preset === "appsNoResults" ? "nursing" : "");
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const list = preset === "appsEmpty" ? [] : applications;
  const q = query.trim().toLowerCase();
  const scoped = list.filter((a) => {
    const o = opportunityById[a.opportunityId];
    return !q || [a.id, o.title, o.org].some((v) => v.toLowerCase().includes(q));
  });
  const visible = scoped
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => a.age - b.age);
  const count = (f: Filter) =>
    f === "all" ? scoped.length : scoped.filter((a) => a.status === f).length;
  const busy = state !== "ready";

  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...appStatusOrder.map((s) => ({ id: s as Filter, label: appStatusMeta[s].label })),
  ];

  return (
    <PageLayout title="My applications" onBack={onBack} backLabel="Back to Career & Development">
      {list.length > 0 && (
        <View className="sticky top-0 z-10 -mx-5 -mt-2 bg-slate-50 px-5 pt-2 pb-2">
          <TextField
            label="Search your applications"
            icon={Search}
            type="search"
            placeholder="Title, organization, or ID"
            value={query}
            disabled={busy}
            onChangeText={(text) => setQuery(text)}
          />
          <View
            role="tablist"
            aria-label="Filter by status"
            className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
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
        </View>
      )}

      <View className="pt-2">
        {state === "loading" ? (
          <View
            className="animate-pulse space-y-2.5"
            role="status"
            aria-label="Loading applications"
          >
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[122px] rounded-2xl" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your applications"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              timer.id = setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Check your connection and try again. Your applications are safe.
          </ErrorState>
        ) : list.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No applications yet"
            action={
              <Button onPress={onBrowse} className="h-11 w-auto">
                Browse opportunities
              </Button>
            }
          >
            When you apply for an internship, job or event, you’ll track its status here.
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
                  setFilter("all");
                }}
              >
                Clear search and filters
              </Button>
            }
          >
            {q
              ? `None of your applications match “${query.trim()}”.`
              : `You have no ${appStatusMeta[filter as AppStatus].label.toLowerCase()} applications.`}
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
            {visible.map((a) => (
              <View key={a.id}>
                <ApplicationCard application={a} onClick={() => onOpen(a.id)} />
              </View>
            ))}
          </View>
        )}
      </View>
    </PageLayout>
  );
}

function ApplicationCard({
  application: a,
  onClick,
}: {
  application: Application;
  onClick: () => void;
}) {
  const o = opportunityById[a.opportunityId];
  const latest = a.updates[a.updates.length - 1];
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${o.title} at ${o.org}, ${appStatusMeta[a.status].label}${a.unread ? ", new update" : ""}. Open application`}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${appStatusMeta[a.status].dot}`}
        aria-hidden
      />
      <View className="flex items-center justify-between gap-2">
        <CategoryTag id={o.category} />
        <AppStatusBadge status={a.status} />
      </View>
      <View className="mt-2.5 flex items-start gap-3">
        <OrgMark opp={o} size={40} />
        <View className="min-w-0 flex-1">
          <Text className="line-clamp-2 text-[15px] leading-5 font-semibold text-slate-900">
            {o.title}
          </Text>
          <Text className="mt-0.5 truncate text-[12.5px] text-slate-500">{o.org}</Text>
        </View>
      </View>
      {a.unread && latest && (
        <View className="mt-2.5 flex items-center gap-2 rounded-lg bg-brand-50 px-2.5 py-1.5 text-[12.5px] font-semibold text-brand-800">
          <View className="size-2 shrink-0 rounded-full bg-brand-600" aria-hidden />
          <Text className="truncate">New: {latest.title}</Text>
        </View>
      )}
      <View className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
        <Text>Applied {a.submittedShort === "Today" ? "today" : a.submittedShort}</Text>
        <Text aria-hidden>·</Text>
        <Text className="tabular-nums">{a.id}</Text>
        <ChevronRight className="ml-auto -mr-1 size-4 text-slate-300" aria-hidden />
      </View>
    </Pressable>
  );
}
