import { useState } from "react";
import { Briefcase, CircleCheck, ClipboardList, Clock3, ShieldCheck, TrendingUp, UsersRound } from "@/components/icons";
import { Card, SectionHeader } from "@/components/app";
import { ErrorState, Segmented } from "@/components/ui";
import {
  deptStats,
  initialDepartments,
  opportunityTotals,
  reports,
  roleOrder,
  roleTotals,
  totalUsers,
  type Period,
} from "@/features/superadmin/data";
import { AreaChart, BarChart, Donut, Kpi, StackBar, TitleHeader, roleMeta, useLoadState } from "@/features/superadmin/ui";
import { Text, View } from "@/components/native";

const roleColor: Record<string, string> = {
  student: "var(--color-sky-500)",
  professor: "var(--color-violet-500)",
  employee: "var(--color-teal-500)",
  admin: "var(--color-amber-500)",
  super: "var(--color-brand-900)",
};

export function SuperReportsScreen({
  preset,
  unread,
  onNotifications,
}: {
  preset: string;
  unread: number;
  onNotifications: () => void;
}) {
  const [period, setPeriod] = useState<Period>(preset === "month" ? "month" : preset === "semester" ? "semester" : "week");
  const load = useLoadState(preset);
  const r = reports[period];
  const stages = r.applicationStages;
  const stageTotal = stages.reduce((n, s) => n + s.value, 0);

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TitleHeader title="Reports" unread={unread} onNotifications={onNotifications} />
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
          <Text className="mt-2.5 text-[12.5px] text-slate-500">{r.label} · All departments</Text>
        </View>

        {load.state === "loading" ? (
          <View className="mt-4 animate-pulse space-y-4" role="status" aria-label="Loading reports">
            <View className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[112px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
            <View className="h-44 rounded-2xl border border-slate-200 bg-white" />
            <View className="h-52 rounded-2xl border border-slate-200 bg-white" />
          </View>
        ) : load.state === "error" ? (
          <View className="mt-6">
            <ErrorState title="Reports are unavailable" retrying={load.retrying} onRetry={load.retry}>
              We couldn’t generate platform statistics right now. Try again in a moment.
            </ErrorState>
          </View>
        ) : (
          <View key={period} className="animate-[fade-in_0.3s_ease-out] space-y-7 pt-4">
            <View aria-label="Key figures" className="grid grid-cols-2 gap-2.5">
              <Kpi icon={UsersRound} label="Active users" value={r.activeUsers.toLocaleString()} note={r.activeDelta} tone="brand" />
              <Kpi icon={ClipboardList} label="Requests submitted" value={r.submitted.toLocaleString()} note={r.submittedDelta} tone="amber" />
              <Kpi icon={CircleCheck} label="Resolution rate" value={`${r.resolutionRate}%`} note={`Avg ${r.avgResolution}`} tone="emerald" />
              <Kpi icon={ShieldCheck} label="Within target time" value={`${r.slaMet}%`} note="Target 90%" tone={r.slaMet < 90 ? "rose" : "slate"} />
            </View>

            <View aria-label="Platform usage">
              <SectionHeader title="Platform usage" meta="active users" />
              <Card className="p-4">
                <AreaChart data={r.usageTrend} />
                <View className="mt-4 border-t border-slate-100 pt-3">
                  <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Module share of sessions</Text>
                  <View className="mt-2.5">
                    <StackBar className="h-2.5" parts={r.moduleUsage.map((m) => ({ value: m.share, className: m.color }))} />
                  </View>
                  <View className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                    {r.moduleUsage.map((m) => (
                      <View key={m.name} className="flex items-center gap-2 text-[12.5px]">
                        <View className={`size-2.5 shrink-0 rounded-full ${m.color}`} aria-hidden />
                        <View className="flex-1 truncate text-slate-600">{m.name}</View>
                        <Text className="font-semibold tabular-nums">{m.share}%</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Card>
            </View>

            <View aria-label="Users by role">
              <SectionHeader title="Users by role" meta={totalUsers.toLocaleString()} />
              <Card className="flex items-center gap-5 p-4">
                <Donut
                  segments={roleOrder.map((x) => ({ value: roleTotals[x], color: roleColor[x] }))}
                  center={`${Math.round((roleTotals.student / totalUsers) * 100)}%`}
                  sub="students"
                  label={roleOrder.map((x) => `${roleMeta[x].plural} ${roleTotals[x]}`).join(", ")}
                />
                <View className="flex-1 space-y-2.5">
                  {roleOrder.map((x) => (
                    <View key={x} className="flex items-center gap-2 text-[13px]">
                      <View className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: roleColor[x] }} aria-hidden />
                      <View className="flex-1 text-slate-600">{roleMeta[x].plural}</View>
                      <Text className="font-semibold tabular-nums">{roleTotals[x].toLocaleString()}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            </View>

            <View aria-label="Service request trend">
              <SectionHeader title="Request trend" />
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
                <BarChart data={r.requestTrend} />
              </Card>
            </View>

            <View aria-label="Resolution statistics">
              <SectionHeader title="Resolution by department" meta="% on time" />
              <Card className="divide-y divide-slate-100">
                {[...initialDepartments]
                  .sort((a, b) => deptStats[b.id].sla - deptStats[a.id].sla)
                  .map((d) => {
                    const s = deptStats[d.id];
                    const low = s.sla < 90;
                    return (
                      <View key={d.id} className="p-3.5">
                        <View className="flex items-center justify-between gap-3 text-[13.5px]">
                          <View className="flex items-center gap-2 font-semibold text-slate-900">
                            <View className={`size-2.5 rounded-full ${d.dot}`} aria-hidden />
                            {d.short}
                          </View>
                          <Text className={`font-semibold tabular-nums ${low ? "text-amber-700" : "text-emerald-700"}`}>{s.sla}%</Text>
                        </View>
                        <View className="relative mt-2 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                          <View className={`h-full rounded-full ${low ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${s.sla}%` }} />
                          <View className="absolute inset-y-0 left-[90%] w-px bg-slate-500/50" />
                        </View>
                        <View className="mt-1.5 flex justify-between text-[12px] text-slate-500">
                          <Text>{s.total.toLocaleString()} requests</Text>
                          <View className="flex items-center gap-1">
                            <Clock3 className="size-3" aria-hidden />
                            Avg {s.avgResolution}
                          </View>
                        </View>
                      </View>
                    );
                  })}
                <Text className="p-3.5 text-[12px] text-slate-500">Marker shows the 90% target.</Text>
              </Card>
            </View>

            <View aria-label="Opportunities and applications">
              <SectionHeader title="Opportunities & applications" />
              <View className="grid grid-cols-2 gap-2.5">
                <Kpi icon={Briefcase} label="New opportunities" value={String(r.newOpportunities)} note={`${opportunityTotals.published} published in total`} tone="brand" />
                <Kpi icon={TrendingUp} label="New applications" value={r.newApplications.toLocaleString()} note={`${opportunityTotals.applications.toLocaleString()} in total`} tone="emerald" />
              </View>
              <Card className="mt-2.5 p-4">
                <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Application outcomes</Text>
                <View className="mt-2.5">
                  <StackBar className="h-3" parts={stages.map((s) => ({ value: s.value, className: s.color }))} />
                </View>
                <View className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                  {stages.map((s) => (
                    <View key={s.label} className="flex items-center gap-2 text-[12.5px]">
                      <View className={`size-2.5 shrink-0 rounded-full ${s.color}`} aria-hidden />
                      <View className="flex-1 text-slate-600">{s.label}</View>
                      <Text className="font-semibold tabular-nums">{Math.round((s.value / stageTotal) * 100)}%</Text>
                    </View>
                  ))}
                </View>
                <View className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Opportunities by type</Text>
                  {r.opportunityTypes.map((t) => {
                    const max = Math.max(...r.opportunityTypes.map((x) => x.count));
                    return (
                      <View key={t.name}>
                        <View className="flex justify-between text-[13px]">
                          <Text className="font-medium text-slate-700">{t.name}</Text>
                          <Text className="font-semibold tabular-nums">{t.count}</Text>
                        </View>
                        <View className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                          <View className="h-full rounded-full bg-brand-500" style={{ width: `${(t.count / max) * 100}%` }} />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </Card>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
