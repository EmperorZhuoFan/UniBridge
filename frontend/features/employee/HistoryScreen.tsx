import { useState } from "react";
import { ArchiveX, CalendarCheck2, Clock3, Search, SearchX, Timer } from "@/components/icons";
import { Card, HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { EmptyState, ErrorState } from "@/components/ui";
import { KindBadge, PriorityLabel, StatusBadge } from "@/components/requests";
import type { ServiceRequest } from "@/features/employee/data";
import { Pressable, Text, View } from "@/components/native";

type Period = "all" | "week" | "month";
const WEEK = 7 * 1440;
const MONTH = 30 * 1440;

const periods: { id: Period; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "month", label: "Last 30 days" },
  { id: "week", label: "Last 7 days" },
];

function resolutionNote(r: ServiceRequest) {
  return r.timeline.find((t) => t.tone === "resolve")?.body;
}

export function HistoryScreen({
  preset,
  unread,
  requests,
  onOpen,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  requests: ServiceRequest[];
  onOpen: (id: string) => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "noResults" ? "elevator" : "");
  const [period, setPeriod] = useState<Period>(preset === "week" ? "week" : "all");

  const all = preset === "empty" ? [] : requests.filter((r) => r.status === "resolved");
  const q = query.trim().toLowerCase();
  const inPeriod = (r: ServiceRequest, p: Period) =>
    p === "all" || (r.resolvedAge ?? 0) <= (p === "week" ? WEEK : MONTH);
  const searched = all.filter(
    (r) =>
      !q ||
      [r.id, r.title, r.category, r.location, r.requester.name].some((v) =>
        v.toLowerCase().includes(q),
      ),
  );
  const visible = searched
    .filter((r) => inPeriod(r, period))
    .sort((a, b) => (a.resolvedAge ?? 0) - (b.resolvedAge ?? 0));
  const recent = visible.filter((r) => (r.resolvedAge ?? 0) <= WEEK);
  const earlier = visible.filter((r) => (r.resolvedAge ?? 0) > WEEK);
  const lastWeek = all.filter((r) => (r.resolvedAge ?? 0) <= WEEK).length;
  const busy = state !== "ready";

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Request history</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="px-5 pt-1">
          <TextField
            label="Search history"
            icon={Search}
            type="search"
            placeholder="ID, title, location, or student"
            value={query}
            disabled={busy}
            onChangeText={(text) => setQuery(text)}
          />
        </View>

        <View
          role="tablist"
          aria-label="Resolved within"
          className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {periods.map((p) => {
            const on = p.id === period;
            return (
              <Pressable
                key={p.id}
                role="tab"
                aria-selected={on}
                disabled={busy}
                onPress={() => setPeriod(p.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {p.label}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {busy ? "–" : searched.filter((r) => inPeriod(r, p.id)).length}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View className="px-5 pt-4">
          {state === "loading" ? (
            <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading history">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[150px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
          ) : state === "error" ? (
            <ErrorState
              title="Couldn’t load history"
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
          ) : all.length === 0 ? (
            <Card>
              <EmptyState icon={ArchiveX} title="No processed requests yet">
                Requests you resolve are kept here, with their resolution notes and dates.
              </EmptyState>
            </Card>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching requests"
              action={
                <Button
                  variant="secondary"
                  className="h-11 w-auto"
                  onPress={() => {
                    setQuery("");
                    setPeriod("all");
                  }}
                >
                  Clear search and filters
                </Button>
              }
            >
              {q
                ? `Nothing in your history matches “${query.trim()}”.`
                : "You haven’t resolved any requests in this period."}
            </EmptyState>
          ) : (
            <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
              {period === "all" && !q && (
                <View className="flex items-center gap-2 text-[13px] text-slate-600">
                  <CalendarCheck2 className="size-4 text-emerald-600" aria-hidden />
                  <Text>
                    <Text className="font-semibold text-slate-900">{lastWeek} resolved</Text> in the
                    last 7 days · {all.length} in total
                  </Text>
                </View>
              )}
              {recent.length > 0 && <Group title="Last 7 days" items={recent} onOpen={onOpen} />}
              {earlier.length > 0 && <Group title="Earlier" items={earlier} onOpen={onOpen} />}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

function Group({
  title,
  items,
  onOpen,
}: {
  title: string;
  items: ServiceRequest[];
  onOpen: (id: string) => void;
}) {
  return (
    <View aria-label={title}>
      <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
        <View className="rounded-full bg-slate-200/70 px-1.5 py-px text-[11px] tracking-normal text-slate-600">
          {items.length}
        </View>
      </View>
      <View className="space-y-2.5">
        {items.map((r) => (
          <View key={r.id}>
            <HistoryCard request={r} onClick={() => onOpen(r.id)} />
          </View>
        ))}
      </View>
    </View>
  );
}

function HistoryCard({ request: r, onClick }: { request: ServiceRequest; onClick: () => void }) {
  const note = resolutionNote(r);
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${r.id}, ${r.title}, resolved ${r.resolvedShort}. Open details`}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View className="absolute inset-y-0 left-0 w-1 bg-emerald-400" aria-hidden />
      <View className="flex items-center gap-2">
        <Text className="text-[12px] font-semibold text-slate-500 tabular-nums">{r.id}</Text>
        <KindBadge kind={r.kind} />
        <View className="ml-auto">
          <StatusBadge status={r.status} />
        </View>
      </View>
      <Text className="mt-1.5 line-clamp-2 text-[15px] leading-5 font-semibold text-slate-900">
        {r.title}
      </Text>
      {note && (
        <View className="mt-1.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[12.5px] leading-[18px] text-slate-600">
          {note}
        </View>
      )}
      <View className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
        <View className="flex items-center gap-1 font-medium text-emerald-700">
          <CalendarCheck2 className="size-3.5" aria-hidden />
          Resolved {r.resolvedShort}
        </View>
        {r.resolutionTime && (
          <View className="flex items-center gap-1">
            <Timer className="size-3.5" aria-hidden />
            {r.resolutionTime}
            <Text className="sr-only"> to resolve</Text>
          </View>
        )}
        <Text className="truncate">{r.category}</Text>
        <View className="ml-auto flex items-center gap-1">
          <Clock3 className="size-3" aria-hidden />
          {r.submittedShort}
          <Text className="sr-only"> submitted</Text>
        </View>
        <PriorityLabel priority={r.priority} />
      </View>
    </Pressable>
  );
}
