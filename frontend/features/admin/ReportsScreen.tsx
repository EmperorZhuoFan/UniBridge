import { useState } from "react";
import { CircleCheck, Clock3, Inbox, ShieldCheck, TrendingUp, type LucideIcon } from "@/components/icons";
import { HeaderActions, SectionHeader, TabHeader, Card } from "@/components/app";
import { ErrorState, Segmented } from "@/components/ui";
import { deptById, reports, type Period } from "@/features/admin/data";
import { Circle, Svg, Text, View } from "@/components/native";

export function ReportsScreen({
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
  const [period, setPeriod] = useState<Period>(preset === "month" ? "month" : "week");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const r = reports[period];
  const resolutionRate = Math.round((r.resolved / r.total) * 100);

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Reports</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-8 [scrollbar-width:none]">
        <View className="pt-1">
          <Segmented
            label="Report period"
            value={period}
            onChange={setPeriod}
            options={[
              { id: "week", label: "Week" },
              { id: "month", label: "Month" },
              { id: "semester", label: "Semester" },
            ]}
          />
          <Text className="mt-2.5 text-[12.5px] text-slate-500">
            {r.label} · Student Services Division
          </Text>
        </View>

        {state === "loading" ? (
          <View className="mt-4 animate-pulse space-y-4" role="status" aria-label="Loading reports">
            <View className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[104px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
            <View className="h-44 rounded-2xl border border-slate-200 bg-white" />
            <View className="h-52 rounded-2xl border border-slate-200 bg-white" />
          </View>
        ) : state === "error" ? (
          <View className="mt-6">
            <ErrorState
              title="Reports are unavailable"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              We couldn’t generate statistics right now. Try again in a moment.
            </ErrorState>
          </View>
        ) : (
          <View key={period} className="animate-[fade-in_0.3s_ease-out] space-y-7 pt-4">
            {/* KPIs */}
            <View aria-label="Key figures" className="grid grid-cols-2 gap-2.5">
              <Kpi
                icon={Inbox}
                label="Total requests"
                value={r.total.toLocaleString()}
                note={r.delta}
              />
              <Kpi
                icon={CircleCheck}
                label="Resolution rate"
                value={`${resolutionRate}%`}
                note={`${r.resolved.toLocaleString()} resolved`}
              />
              <Kpi
                icon={Clock3}
                label="Avg first response"
                value={r.firstResponse}
                note={`Resolution ${r.resolution}`}
              />
              <Kpi
                icon={ShieldCheck}
                label="Within target time"
                value={`${r.slaMet}%`}
                note="Target 90%"
                warn={r.slaMet < 90}
              />
            </View>

            {/* Status donut */}
            <View aria-label="Request statuses">
              <SectionHeader title="Request status" />
              <Card className="flex items-center gap-5 p-4">
                <Donut
                  segments={[
                    { value: r.pending, color: "var(--color-amber-400)" },
                    { value: r.inProgress, color: "var(--color-sky-500)" },
                    { value: r.resolved, color: "var(--color-emerald-500)" },
                  ]}
                  center={`${resolutionRate}%`}
                  sub="resolved"
                  label={`Pending ${r.pending}, in progress ${r.inProgress}, resolved ${r.resolved}`}
                />
                <View className="flex-1 space-y-2.5">
                  {[
                    { label: "Pending", value: r.pending, dot: "bg-amber-400" },
                    { label: "In progress", value: r.inProgress, dot: "bg-sky-500" },
                    { label: "Resolved", value: r.resolved, dot: "bg-emerald-500" },
                  ].map((s) => (
                    <View key={s.label} className="flex items-center gap-2 text-[13.5px]">
                      <View className={`size-2.5 rounded-full ${s.dot}`} aria-hidden />
                      <View className="flex-1 text-slate-600">{s.label}</View>
                      <Text className="font-semibold text-slate-900 tabular-nums">
                        {s.value.toLocaleString()}
                      </Text>
                    </View>
                  ))}
                  <View className="border-t border-slate-100 pt-2.5 text-[12.5px] text-slate-500">
                    {r.complaints.toLocaleString()} complaints ·{" "}
                    {(r.total - r.complaints).toLocaleString()} service requests
                  </View>
                </View>
              </Card>
            </View>

            {/* Trend */}
            <View aria-label="Submitted versus resolved">
              <SectionHeader title="Submitted vs resolved" />
              <Card className="p-4">
                <View className="mb-3 flex gap-4 text-[12px] text-slate-600" aria-hidden>
                  <View className="flex items-center gap-1.5">
                    <View className="size-2.5 rounded-sm bg-brand-600" />
                    Submitted
                  </View>
                  <View className="flex items-center gap-1.5">
                    <View className="size-2.5 rounded-sm bg-emerald-400" />
                    Resolved
                  </View>
                </View>
                <BarChart data={r.trend} />
              </Card>
            </View>

            {/* Categories */}
            <View aria-label="Complaint and request categories">
              <SectionHeader title="Top categories" />
              <Card className="space-y-3 p-4">
                {r.categories.map((c) => {
                  const max = Math.max(...r.categories.map((x) => x.count));
                  return (
                    <View key={c.name}>
                      <View className="flex justify-between text-[13px]">
                        <Text className="font-medium text-slate-700">{c.name}</Text>
                        <Text className="font-semibold text-slate-900 tabular-nums">
                          {c.count}{" "}
                          <Text className="font-normal text-slate-400">
                            · {Math.round((c.count / r.total) * 100)}%
                          </Text>
                        </Text>
                      </View>
                      <View
                        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                        aria-hidden
                      >
                        <View
                          className={`h-full rounded-full ${c.name === "Other" ? "bg-slate-300" : "bg-brand-500"}`}
                          style={{ width: `${(c.count / max) * 100}%` }}
                        />
                      </View>
                    </View>
                  );
                })}
              </Card>
            </View>

            {/* Departments */}
            <View aria-label="Performance by department">
              <SectionHeader title="By department" />
              <Card className="divide-y divide-slate-100">
                {r.departments.map((d) => {
                  const dept = deptById[d.id];
                  return (
                    <View key={d.id} className="p-4">
                      <View className="flex items-center justify-between gap-3">
                        <View className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
                          <View
                            className={`size-2.5 rounded-full ${dept.dot}`}
                            aria-hidden
                          />
                          {dept.short}
                        </View>
                        <View
                          className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${d.sla >= 90 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
                        >
                          {d.sla}% on time
                        </View>
                      </View>
                      <View
                        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                        aria-hidden
                      >
                        <View
                          className={`h-full rounded-full ${dept.dot}`}
                          style={{ width: `${(d.requests / r.total) * 100}%` }}
                        />
                      </View>
                      <View className="mt-1.5 flex justify-between text-[12.5px] text-slate-500">
                        <Text>
                          {d.requests.toLocaleString()} requests ·{" "}
                          {Math.round((d.requests / r.total) * 100)}%
                        </Text>
                        <Text>Avg {d.avg}</Text>
                      </View>
                    </View>
                  );
                })}
              </Card>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export function Kpi({
  icon: Icon,
  label,
  value,
  note,
  warn,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  warn?: boolean;
}) {
  return (
    <View className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <View className="flex items-center gap-1.5 text-[12px] text-slate-500">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </View>
      <Text
        className={`mt-1.5 text-[24px] leading-8 font-bold tracking-tight tabular-nums ${warn ? "text-amber-700" : "text-slate-900"}`}
      >
        {value}
      </Text>
      <View className="mt-0.5 flex items-center gap-1 text-[11.5px] text-slate-500">
        {note.startsWith("+") && (
          <TrendingUp className="size-3 text-emerald-600" aria-hidden />
        )}
        {note}
      </View>
    </View>
  );
}

export function Donut({
  segments,
  center,
  sub,
  label,
}: {
  segments: { value: number; color: string }[];
  center: string;
  sub: string;
  label: string;
}) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const r = 38;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <View className="relative size-[120px] shrink-0">
      <Svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={label}>
        <Circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--color-slate-100)"
          strokeWidth="12"
        />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <Circle
              key={i}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="12"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </Svg>
      <View className="absolute inset-0 flex flex-col items-center justify-center">
        <Text className="text-[22px] leading-none font-bold tracking-tight">{center}</Text>
        <Text className="mt-1 text-[11px] text-slate-500">{sub}</Text>
      </View>
    </View>
  );
}

function BarChart({ data }: { data: { label: string; submitted: number; resolved: number }[] }) {
  const max = Math.max(...data.flatMap((d) => [d.submitted, d.resolved]));
  const top = Math.ceil(max / 5) * 5;
  return (
    <View>
      <View
        className="relative h-40"
        role="img"
        aria-label={data
          .map((d) => `${d.label}: ${d.submitted} submitted, ${d.resolved} resolved`)
          .join("; ")}
      >
        {[0, 0.5, 1].map((t) => (
          <View
            key={t}
            className="absolute inset-x-0 flex items-center gap-2"
            style={{ bottom: `${t * 100}%` }}
            aria-hidden
          >
            <View className="w-6 -translate-y-1/2 text-right text-[10.5px] text-slate-400 tabular-nums">
              {Math.round(top * t)}
            </View>
            <View className="h-px flex-1 -translate-y-1/2 bg-slate-100" />
          </View>
        ))}
        <View
          className="absolute inset-y-0 right-0 left-8 flex items-end justify-around gap-1"
          aria-hidden
        >
          {data.map((d) => (
            <View key={d.label} className="flex h-full flex-1 items-end justify-center gap-1">
              <View
                className="w-full max-w-3.5 rounded-t-[4px] bg-brand-600"
                style={{ height: `${(d.submitted / top) * 100}%` }}
              />
              <View
                className="w-full max-w-3.5 rounded-t-[4px] bg-emerald-400"
                style={{ height: `${(d.resolved / top) * 100}%` }}
              />
            </View>
          ))}
        </View>
      </View>
      <View className="mt-2 ml-8 flex justify-around" aria-hidden>
        {data.map((d) => (
          <View key={d.label} className="flex-1 text-center text-[11px] text-slate-500">
            {d.label}
          </View>
        ))}
      </View>
    </View>
  );
}
