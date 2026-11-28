import { useEffect, useState } from "react";
import { BellRing, CircleCheck, Inbox, Radio, ShieldCheck, type LucideIcon } from "@/components/icons";
import { Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { ErrorState } from "@/components/ui";
import { Donut } from "@/features/admin/ReportsScreen";
import {
  appStatusMeta,
  appStatusOrder,
  categories,
  deadlineDays,
  oppStatusMeta,
  oppStatusOrder,
  type AdminApplication,
  type AdminOpp,
  type OppStatus,
} from "@/features/career/admin/data";
import { Pressable, Text, View } from "@/components/native";

const ringColor: Record<OppStatus, string> = {
  published: "var(--color-emerald-500)",
  draft: "var(--color-amber-400)",
  closed: "var(--color-slate-500)",
  archived: "var(--color-slate-300)",
};

export function InsightsScreen({
  preset,
  unread,
  opps,
  applications,
  onModules,
  onNotifications,
  onOpenOpps,
  onOpenOpp,
}: {
  preset: string;
  unread: number;
  opps: AdminOpp[];
  applications: AdminApplication[];
  onModules: () => void;
  onNotifications: () => void;
  onOpenOpps: (status?: OppStatus) => void;
  onOpenOpp: (id: string) => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const published = opps.filter((o) => o.status === "published");
  const closingSoon = published.filter((o) => {
    const n = deadlineDays(o);
    return n !== undefined && n >= 0 && n <= 7;
  }).length;
  const awaiting = applications.filter((a) => a.status === "submitted").length;
  const decided = applications.filter(
    (a) => a.status === "accepted" || a.status === "not_selected",
  );
  const accepted = applications.filter((a) => a.status === "accepted").length;
  const acceptRate = decided.length ? Math.round((accepted / decided.length) * 100) : 0;

  const perOpp = opps
    .map((o) => ({ o, n: applications.filter((a) => a.oppId === o.id).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);

  // Applications received per day for the last 7 days (oldest to newest).
  const days = Array.from({ length: 7 }, (_, i) => 6 - i).map((d) => ({
    label:
      d === 0
        ? "Today"
        : d === 1
          ? "Yest."
          : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][(1 - d + 14) % 7],
    n: applications.filter((a) => Math.floor(a.age / 1440) === d).length,
  }));
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const catRows = categories
    .map((c) => ({
      c,
      opps: opps.filter((o) => o.category === c.id).length,
      apps: applications.filter((a) => opps.find((o) => o.id === a.oppId)?.category === c.id)
        .length,
    }))
    .sort((a, b) => b.opps - a.opps || b.apps - a.apps);
  const maxCat = Math.max(1, ...catRows.map((r) => r.opps));

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Career overview</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-8 [scrollbar-width:none]">
        <View className="flex items-start gap-2 pt-1 text-[12.5px] leading-[18px] text-slate-500">
          <ShieldCheck className="mt-px size-4 shrink-0 text-brand-600" aria-hidden />
          Career Services Office and Student Activities Office · as of today
        </View>

        {state === "loading" ? (
          <View className="mt-4 animate-pulse space-y-4" role="status" aria-label="Loading overview">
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
              title="Overview is unavailable"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                timer.id = setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              We couldn’t generate statistics right now. Try again in a moment.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7 pt-4">
            <View aria-label="Key figures" className="grid grid-cols-2 gap-2.5">
              <Tile
                icon={Radio}
                label="Published"
                value={published.length}
                note="live for students"
                onClick={() => onOpenOpps("published")}
              />
              <Tile
                icon={Inbox}
                label="Applications"
                value={applications.length}
                note="received in total"
              />
              <Tile
                icon={CircleCheck}
                label="Awaiting review"
                value={awaiting}
                note="not yet reviewed"
                warn={awaiting > 0}
              />
              <Tile
                icon={BellRing}
                label="Closing this week"
                value={closingSoon}
                note="published deadlines"
                warn={closingSoon > 0}
                onClick={() => onOpenOpps("published")}
              />
            </View>

            <View aria-label="Opportunities by status">
              <SectionHeader title="Opportunities by status" />
              <Card className="flex items-center gap-5 p-4">
                <Donut
                  segments={oppStatusOrder.map((s) => ({
                    value: opps.filter((o) => o.status === s).length,
                    color: ringColor[s],
                  }))}
                  center={String(opps.length)}
                  sub="total"
                  label={oppStatusOrder
                    .map(
                      (s) =>
                        `${oppStatusMeta[s].label} ${opps.filter((o) => o.status === s).length}`,
                    )
                    .join(", ")}
                />
                <View className="flex-1 space-y-1">
                  {oppStatusOrder.map((s) => (
                    <View key={s}>
                      <Pressable
                        onPress={() => onOpenOpps(s)}
                        className="flex h-9 w-full items-center gap-2 rounded-lg text-[13.5px] hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                      >
                        <View
                          className={`size-2.5 rounded-full ${oppStatusMeta[s].dot}`}
                          aria-hidden
                        />
                        <View className="flex-1 text-left text-slate-600">
                          {oppStatusMeta[s].label}
                        </View>
                        <Text className="font-semibold text-slate-900 tabular-nums">
                          {opps.filter((o) => o.status === s).length}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </Card>
            </View>

            <View aria-label="Opportunities by category">
              <SectionHeader title="By category" />
              <Card className="space-y-3.5 p-4">
                {catRows.map(({ c, opps: n, apps }) => {
                  const Icon = c.icon;
                  return (
                    <View key={c.id}>
                      <View className="flex items-center justify-between gap-3 text-[13px]">
                        <View className="flex items-center gap-2 font-medium text-slate-700">
                          <View className={`grid size-6 place-items-center rounded-md ${c.tint}`}>
                            <Icon className="size-3.5" aria-hidden />
                          </View>
                          {c.label}
                        </View>
                        <Text className="font-semibold text-slate-900 tabular-nums">
                          {n}
                          <Text className="ml-1.5 font-normal text-slate-400">
                            · {apps} applications
                          </Text>
                        </Text>
                      </View>
                      <View
                        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                        aria-hidden
                      >
                        <View
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${(n / maxCat) * 100}%` }}
                        />
                      </View>
                    </View>
                  );
                })}
              </Card>
            </View>

            <View aria-label="Application status distribution">
              <SectionHeader title="Application status" />
              <Card className="p-4">
                {applications.length ? (
                  <>
                    <View
                      className="flex h-3 overflow-hidden rounded-full bg-slate-100"
                      role="img"
                      aria-label={appStatusOrder
                        .map(
                          (s) =>
                            `${appStatusMeta[s].label} ${applications.filter((a) => a.status === s).length}`,
                        )
                        .join(", ")}
                    >
                      {appStatusOrder.map((s) => (
                        <Text
                          key={s}
                          className={appStatusMeta[s].dot}
                          style={{
                            width: `${(applications.filter((a) => a.status === s).length / applications.length) * 100}%`,
                          }}
                        />
                      ))}
                    </View>
                    <View className="mt-4 space-y-2.5">
                      {appStatusOrder.map((s) => {
                        const n = applications.filter((a) => a.status === s).length;
                        return (
                          <View key={s} className="flex items-center gap-2 text-[13.5px]">
                            <View
                              className={`size-2.5 rounded-full ${appStatusMeta[s].dot}`}
                              aria-hidden
                            />
                            <View className="flex-1 text-slate-600">{appStatusMeta[s].label}</View>
                            <Text className="font-semibold text-slate-900 tabular-nums">{n}</Text>
                            <View className="w-10 text-right text-[12.5px] text-slate-400 tabular-nums">
                              {Math.round((n / applications.length) * 100)}%
                            </View>
                          </View>
                        );
                      })}
                    </View>
                    <Text className="mt-3 border-t border-slate-100 pt-3 text-[12.5px] text-slate-500">
                      {decided.length} decided · {acceptRate}% accepted
                    </Text>
                  </>
                ) : (
                  <Text className="text-[13.5px] text-slate-500">No applications received yet.</Text>
                )}
              </Card>
            </View>

            <View aria-label="Applications over the last 7 days">
              <SectionHeader title="Applications this week" />
              <Card className="p-4">
                <View
                  className="flex h-36 items-end gap-2"
                  role="img"
                  aria-label={days.map((d) => `${d.label}: ${d.n}`).join("; ")}
                >
                  {days.map((d) => (
                    <View
                      key={d.label}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                      aria-hidden
                    >
                      <Text className="text-[11px] font-semibold text-slate-600 tabular-nums">
                        {d.n || ""}
                      </Text>
                      <View
                        className={`w-full max-w-7 rounded-t-[5px] ${d.label === "Today" ? "bg-brand-600" : "bg-brand-300"}`}
                        style={{ height: `${Math.max((d.n / maxDay) * 100 * 0.78, d.n ? 6 : 2)}%` }}
                      />
                    </View>
                  ))}
                </View>
                <View className="mt-2 flex gap-2" aria-hidden>
                  {days.map((d) => (
                    <View key={d.label} className="flex-1 text-center text-[11px] text-slate-500">
                      {d.label}
                    </View>
                  ))}
                </View>
              </Card>
            </View>

            <View aria-label="Most applied opportunities">
              <SectionHeader title="Most applied to" />
              <Card className="divide-y divide-slate-100">
                {perOpp.map(({ o, n }, i) => (
                  <Pressable
                    key={o.id}
                    onPress={() => onOpenOpp(o.id)}
                    className="block w-full p-3.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <View className="flex items-center justify-between gap-3 text-[13.5px]">
                      <View className="flex min-w-0 items-center gap-2.5">
                        <View className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-bold text-slate-600">
                          {i + 1}
                        </View>
                        <Text className="truncate font-medium text-slate-800">{o.title}</Text>
                      </View>
                      <View className="shrink-0 font-semibold text-slate-900 tabular-nums">
                        {n}
                      </View>
                    </View>
                    <View
                      className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-100"
                      aria-hidden
                    >
                      <View
                        className="block h-full rounded-full bg-brand-500"
                        style={{ width: `${(n / perOpp[0].n) * 100}%` }}
                      />
                    </View>
                  </Pressable>
                ))}
              </Card>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  note,
  warn,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  note: string;
  warn?: boolean;
  onClick?: () => void;
}) {
  const body = (
    <>
      <View className="flex items-center gap-1.5 text-[12px] text-slate-500">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </View>
      <Text
        className={`mt-1.5 text-[26px] leading-8 font-bold tracking-tight tabular-nums ${warn ? "text-amber-700" : "text-slate-900"}`}
      >
        {value}
      </Text>
      <Text className="mt-0.5 text-[11.5px] text-slate-500">{note}</Text>
    </>
  );
  const cls =
    "rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)]";
  return onClick ? (
    <Pressable
      onPress={onClick}
      className={`${cls} hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
    >
      {body}
    </Pressable>
  ) : (
    <View className={cls}>{body}</View>
  );
}
