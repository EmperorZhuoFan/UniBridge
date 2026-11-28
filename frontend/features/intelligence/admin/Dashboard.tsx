import { useMemo } from "react";
import { ArrowRight, BadgeCheck, CircleCheck, Clock, ClipboardCheck, ScrollText, Target, Users, UserX, type LucideIcon } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { daysFromToday, short } from "@/features/command/student/date";
import { STRONG, allReviewItems, best, completionOf, openOpportunities, participation, scopeSummary, ssAdmin, COMPLETE_AT } from "@/features/intelligence/admin/data";
import { useSx } from "@/features/intelligence/admin/store";
import { EmptyState, ErrorState, Frame, ListSkeleton, CompletionRing, Metric, ScopeNote, card, useGate } from "@/features/intelligence/admin/ui";
import { Pressable, Text, View } from "@/components/native";

export function Dashboard() {
  const { students, history, assessments, go, jump, preset } = useSx();
  const gate = useGate("dashLoading", "dashError");

  const stats = useMemo(() => {
    const comp = students.map((s) => completionOf(s).pct);
    const complete = comp.filter((c) => c >= COMPLETE_AT).length;
    const claims = students.flatMap((s) => [...s.skills, ...s.entries]);
    const items = allReviewItems(students);
    const pending = items.filter((i) => i.status === "pending");
    const bests = students.map(best);
    return {
      complete,
      incomplete: students.length - complete,
      verified: claims.filter((e) => e.status === "verified").length,
      awaiting: pending.length,
      unverified: claims.filter((e) => e.status === "unverified" || e.status === "rejected").length,
      pending,
      oldest: Math.max(0, ...pending.map((i) => -daysFromToday(i.submittedAt ?? "2025-11-24"))),
      strong: bests.filter((b) => b >= STRONG).length,
      avgBest: bests.length ? Math.round(bests.reduce((a, b) => a + b, 0) / bests.length) : 0,
    };
  }, [students]);

  const published = assessments.filter((a) => a.status === "published");
  const attempts = published.reduce((n, a) => n + participation(students, a.id).n, 0);

  const activity = [
    ...history.slice(0, 6).map((h) => ({ id: h.id, at: h.at, text: `${h.by ?? "Reviewer"} ${h.action} “${h.title}” for ${students.find((s) => s.id === h.studentId)?.name ?? "a student"}`, tone: h.action })),
    ...stats.pending.slice(0, 6).map((i) => ({ id: i.ref, at: i.submittedAt ?? "2025-11-20", text: `${students.find((s) => s.id === i.studentId)?.name} submitted “${i.title}” for review`, tone: "submitted" as const })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  const quick: { label: string; hint: string; icon: LucideIcon; run: () => void }[] = [
    { label: "Student profiles", hint: `${students.length} in scope`, icon: Users, run: () => jump("students") },
    { label: "Verification", hint: `${stats.pending.length} waiting`, icon: ClipboardCheck, run: () => jump("verify") },
    { label: "Assessments", hint: `${published.length} published`, icon: ScrollText, run: () => jump("assessments") },
    { label: "Opportunity matching", hint: `${openOpportunities.length} open`, icon: Target, run: () => jump("matching") },
  ];

  return (
    <Frame title="Overview" badge={stats.pending.length}>
      {gate.loading ? (
        <ListSkeleton rows={4} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load the overview" onRetry={gate.retry} retrying={gate.retrying}>
          We couldn’t reach Performance Score. No records were changed.
        </ErrorState>
      ) : students.length === 0 || preset === "scopeEmpty" ? (
        <View className={card}>
          <EmptyState icon={UserX} title="No student profiles in your scope">
            Profiles appear here once students in the {scopeSummary} create their intelligence profile.
          </EmptyState>
        </View>
      ) : (
        <>
          <View className="rounded-2xl bg-brand-800 p-4 text-white">
            <Text className="text-[13px] text-brand-200">{ssAdmin.division}</Text>
            <Text className="text-[20px] leading-7 font-bold tracking-tight">Welcome back, {ssAdmin.name.split(" ")[0]}</Text>
            <Text className="mt-2 text-[13.5px] leading-5 text-white/85">
              {stats.pending.length} {stats.pending.length === 1 ? "submission is" : "submissions are"} waiting for verification
              {stats.oldest > 7 ? `, the oldest for ${stats.oldest} days` : ""}.
            </Text>
            <Pressable
              onPress={() => jump("verify")}
              className="mt-3 flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[14px] font-semibold text-brand-900 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-white/40 focus-visible:outline-none"
            >
              Review queue <ArrowRight className="size-4" aria-hidden />
            </Pressable>
          </View>
          <ScopeNote />

          <View aria-label="Profile completion" className={`${card} flex items-center gap-4 p-4`}>
            <CompletionRing pct={Math.round((stats.complete / students.length) * 100)} tone="stroke-emerald-500" label={`${stats.complete} of ${students.length} profiles complete`} />
            <View className="min-w-0 flex-1 space-y-2.5">
              <View>
                <Text className="text-[12px] text-slate-500">Registered profiles</Text>
                <Text className="text-[22px] leading-6 font-bold tabular-nums text-slate-900">{students.length}</Text>
              </View>
              <View className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-slate-600">
                <View className="flex items-center gap-1.5"><CircleCheck className="size-4 text-emerald-600" aria-hidden />{stats.complete} complete</View>
                <View className="flex items-center gap-1.5"><Clock className="size-4 text-amber-600" aria-hidden />{stats.incomplete} incomplete</View>
              </View>
              <Text className="text-[11.5px] text-slate-400">Complete means {COMPLETE_AT}% or more.</Text>
            </View>
          </View>

          <View aria-label="Verification status">
            <SectionHeader title="Skills & achievements" meta={String(stats.verified + stats.awaiting + stats.unverified)} />
            <View className="grid grid-cols-3 gap-3">
              <Metric label="Verified" value={stats.verified} tone="text-emerald-700" onClick={() => jump("students")} />
              <Metric label="Awaiting review" value={stats.awaiting} tone="text-sky-700" onClick={() => jump("verify")} />
              <Metric label="Unverified" value={stats.unverified} hint="incl. rejected" />
            </View>
          </View>

          <View aria-label="Assessments and matching" className="grid grid-cols-2 gap-3">
            <Pressable onPress={() => jump("assessments")} className={`${card} p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
              <ScrollText className="size-5 text-brand-700" aria-hidden />
              <Text className="mt-2 text-[22px] leading-6 font-bold tabular-nums text-slate-900">{published.length}</Text>
              <Text className="text-[12.5px] text-slate-500">Published assessments</Text>
              <Text className="mt-1 text-[11.5px] text-slate-400">{assessments.length - published.length} draft · {attempts} attempts</Text>
            </Pressable>
            <Pressable onPress={() => jump("matching")} className={`${card} p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
              <Target className="size-5 text-brand-700" aria-hidden />
              <Text className="mt-2 text-[22px] leading-6 font-bold tabular-nums text-slate-900">{stats.strong}</Text>
              <Text className="text-[12.5px] text-slate-500">With a strong match</Text>
              <Text className="mt-1 text-[11.5px] text-slate-400">{openOpportunities.length} open · best average {stats.avgBest}%</Text>
            </Pressable>
          </View>

          <View aria-label="Quick access" className="grid grid-cols-2 gap-3">
            {quick.map((q) => {
              const Icon = q.icon;
              return (
                <Pressable key={q.label} onPress={q.run} className={`${card} flex items-center gap-3 p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
                  <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="size-5" aria-hidden /></View>
                  <View className="min-w-0">
                    <Text className="block text-[14px] leading-4 font-semibold text-slate-900">{q.label}</Text>
                    <Text className="mt-0.5 block truncate text-[12px] text-slate-500">{q.hint}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View aria-label="Recent activity">
            <SectionHeader title="Recent activity" />
            <View className={`${card} divide-y divide-slate-100`}>
              {activity.map((a) => (
                <View key={a.id} className="flex items-start gap-3 p-3.5">
                  <View className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${a.tone === "verified" ? "bg-emerald-50 text-emerald-600" : a.tone === "rejected" ? "bg-red-50 text-red-600" : "bg-sky-50 text-sky-600"}`}>
                    {a.tone === "verified" ? <BadgeCheck className="size-4" aria-hidden /> : a.tone === "rejected" ? <UserX className="size-4" aria-hidden /> : <Clock className="size-4" aria-hidden />}
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="block text-[13.5px] leading-5 text-slate-700">{a.text}</Text>
                    <Text className="block text-[12px] text-slate-400">{a.at === "2025-11-24" ? "Today" : short(a.at)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <Pressable onPress={() => go({ v: "reports" })} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
            Open intelligence reports <ArrowRight className="size-4" aria-hidden />
          </Pressable>
        </>
      )}
    </Frame>
  );
}
