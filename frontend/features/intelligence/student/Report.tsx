import { ArrowRight, BadgeCheck, Lightbulb, Radar, Sparkles, TrendingUp, TriangleAlert } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { EmptyState, ErrorState, ProgressBar } from "@/components/ui";
import { opportunities, isOpen } from "@/features/career/student/data";
import {
  PASS,
  allMatches,
  assessmentById,
  skillCats,
  student,
  type Skill,
  type Verify,
} from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { CompletionRing, GuidanceNote, ListSkeleton, Metric, SSScreen, card, useGate } from "@/features/intelligence/student/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const norm = (s: string) => s.toLowerCase();

export function ReportScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { user } = useSession();
  const { skills, entries, interests, results, completion, go, jump, preset } = useSS();
  const gate = useGate("ssReportLoading", "ssReportError");
  const sparse = preset === "ssReportEmpty" || preset === "ssEmpty" || (skills.length === 0 && entries.length === 0);

  const verified = skills.filter((s) => s.status === "verified");
  const unverified = skills.filter((s) => s.status === "unverified" || s.status === "rejected");
  const matches = allMatches(skills, interests);
  const uplift = allMatches(
    skills.map((s): Skill => (s.status === "rejected" ? s : { ...s, status: "verified" })),
    interests,
  );

  // What open opportunities ask for that the student doesn't list yet.
  const open = opportunities.filter(isOpen);
  const missing = new Map<string, number>();
  for (const o of open)
    for (const need of o.skills) {
      const has = skills.some((s) => s.status !== "rejected" && (norm(need).includes(norm(s.name)) || norm(s.name).includes(norm(need))));
      if (!has) missing.set(need, (missing.get(need) ?? 0) + 1);
    }
  const gaps = [...missing].filter(([n]) => !/laptop|cv|draft|any |experience|available|interest|team player|chess/i.test(n)).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const blockers = open.flatMap((o) => o.eligibility.filter((e) => !e.met).map((e) => ({ text: e.text, opp: o.title }))).slice(0, 3);

  const statusCount = (v: Verify) => entries.filter((e) => e.status === v).length;
  const total = entries.length || 1;

  const strengths: string[] = [];
  if (student.gpa >= 3.5) strengths.push(`Strong academics: ${student.gpa.toFixed(2)} GPA, ${student.standing.split(" · ")[1] ?? "good standing"}`);
  if (verified.length) strengths.push(`${verified.length} verified skills, led by ${[...verified].sort((a, b) => b.level - a.level).slice(0, 2).map((s) => s.name).join(" and ")}`);
  const passed = Object.values(results).filter((r) => r.pct >= PASS);
  if (passed.length) strengths.push(`Passed ${passed.length} technical ${passed.length === 1 ? "assessment" : "assessments"}, best ${Math.max(...passed.map((r) => r.pct))}%`);
  if (entries.some((e) => e.kind === "activity" && e.status === "verified")) strengths.push("Verified leadership outside the classroom");
  if (entries.some((e) => e.kind === "project" && e.status === "verified")) strengths.push("A verified project shows hands-on experience");

  const dev: string[] = [];
  if (unverified.length) dev.push(`${unverified.length} skills are unverified. Submit evidence or take an assessment.`);
  const redo = [...skills, ...entries].filter((x) => x.status === "rejected");
  if (redo.length) dev.push(`${redo.length} ${redo.length === 1 ? "submission needs" : "submissions need"} new evidence.`);
  const untested = Object.keys(assessmentById).filter((id) => !results[id]);
  if (untested.length) dev.push(`${untested.length} assessments not taken yet.`);
  if (!entries.some((e) => e.kind === "certification" && e.status === "verified")) dev.push("No verified certification yet.");

  return (
    <SSScreen current="ssReport" unread={unread} onModules={onModules} onNotifications={onNotifications}>
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t build your report" onRetry={gate.retry} retrying={gate.retrying}>
          Your profile is safe. We couldn’t generate the report right now.
        </ErrorState>
      ) : sparse ? (
        <View className={card}>
          <EmptyState icon={Radar} title="Not enough to report on yet" action={<Button className="h-11" onPress={() => jump("ssSkills")}>Add skills</Button>}>
            Add skills, projects or take an assessment and your report will fill in.
          </EmptyState>
        </View>
      ) : (
        <>
          <View className={`${card} p-4`}>
            <View className="flex items-center gap-4">
              <View className="min-w-0 flex-1">
                <Text className="text-[12px] font-semibold tracking-[0.08em] text-brand-700 uppercase">Intelligence report</Text>
                <Text className="mt-1 text-[18px] leading-6 font-bold tracking-tight text-slate-900">{user?.fullName ?? student.name}</Text>
                <Text className="text-[12.5px] text-slate-500">{student.track}</Text>
                <Text className="mt-1 text-[12px] text-slate-400">Updated 24 Nov 2025</Text>
              </View>
              <CompletionRing pct={completion.pct} />
            </View>
            <View className="mt-4 grid grid-cols-3 gap-2">
              <Metric label="GPA" value={student.gpa.toFixed(2)} />
              <Metric label="Verified skills" value={verified.length} tone="text-emerald-700" />
              <Metric label="Matches" value={matches.length} />
            </View>
          </View>

          <View aria-label="Strengths">
            <SectionHeader title="Strengths" />
            <View className="space-y-2">
              {strengths.map((s) => (
                <View key={s} className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13.5px] leading-5 text-emerald-950">
                  <BadgeCheck className="mt-0.5 size-4.5 shrink-0 text-emerald-600" aria-hidden />{s}
                </View>
              ))}
              {strengths.length === 0 && <View className={`${card} p-4 text-[13.5px] text-slate-500`}>Strengths appear once you verify skills or complete assessments.</View>}
            </View>
          </View>

          <View aria-label="Areas for development">
            <SectionHeader title="Areas for development" />
            <View className="space-y-2">
              {dev.map((s) => (
                <View key={s} className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[13.5px] leading-5 text-amber-950">
                  <TriangleAlert className="mt-0.5 size-4.5 shrink-0 text-amber-600" aria-hidden />{s}
                </View>
              ))}
              {dev.length === 0 && <View className={`${card} p-4 text-[13.5px] text-slate-500`}>Nothing needs attention right now.</View>}
            </View>
          </View>

          <View aria-label="Skills by category">
            <SectionHeader title="Skills by category" />
            <View className={`${card} space-y-4 p-4`}>
              {skillCats.map((c) => {
                const list = skills.filter((s) => s.cat === c.id);
                const avg = list.length ? list.reduce((n, s) => n + s.level, 0) / list.length : 0;
                const v = list.filter((s) => s.status === "verified").length;
                return (
                  <View key={c.id}>
                    <View className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px]">
                      <Text className="font-semibold text-slate-800">{c.label}</Text>
                      <View className="shrink-0 text-slate-500">{list.length ? `${v} of ${list.length} verified` : "None yet"}</View>
                    </View>
                    <ProgressBar value={avg} max={4} label={`${c.label} average level`} color={v === list.length && list.length ? "bg-emerald-500" : "bg-brand-500"} />
                  </View>
                );
              })}
            </View>
          </View>

          <View aria-label="Assessment results">
            <SectionHeader title="Assessment results" action={<Pressable onPress={() => jump("ssAssess")} className="text-[13px] font-semibold text-brand-700">All</Pressable>} />
            <View className={`${card} divide-y divide-slate-100`}>
              {Object.values(results).map((r) => (
                <View key={r.assessmentId}>
                  <Pressable onPress={() => go("ssAssessResult", { assessmentId: r.assessmentId })} className="block w-full p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                    <View className="flex items-baseline justify-between text-[14px]">
                      <Text className="font-semibold text-slate-900">{assessmentById[r.assessmentId].title}</Text>
                      <Text className={`font-semibold tabular-nums ${r.pct >= PASS ? "text-emerald-700" : "text-amber-700"}`}>{r.pct}%</Text>
                    </View>
                    <View className="mt-2 block"><ProgressBar value={r.pct} max={100} label="Score" color={r.pct >= PASS ? "bg-emerald-500" : "bg-amber-500"} /></View>
                  </Pressable>
                </View>
              ))}
              {Object.keys(results).length === 0 && <View className="p-4 text-[13.5px] text-slate-500">No assessments completed yet.</View>}
            </View>
          </View>

          <View aria-label="Achievements">
            <SectionHeader title="Achievements & evidence" meta={String(entries.length)} />
            <View className={`${card} p-4`}>
              <View className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${statusCount("verified")} verified, ${statusCount("pending")} under review, ${statusCount("unverified")} unverified, ${statusCount("rejected")} need resubmission`}>
                <Text className="bg-emerald-500" style={{ width: `${(statusCount("verified") / total) * 100}%` }} />
                <Text className="bg-sky-500" style={{ width: `${(statusCount("pending") / total) * 100}%` }} />
                <Text className="bg-slate-400" style={{ width: `${(statusCount("unverified") / total) * 100}%` }} />
                <Text className="bg-red-400" style={{ width: `${(statusCount("rejected") / total) * 100}%` }} />
              </View>
              <View className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-slate-500">
                <Text>{statusCount("verified")} verified</Text><Text>{statusCount("pending")} under review</Text><Text>{statusCount("unverified")} unverified</Text><Text>{statusCount("rejected")} need resubmission</Text>
              </View>
            </View>
          </View>

          <View aria-label="Unlock more opportunities">
            <SectionHeader title="Unlock more opportunities" />
            <View className="rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <View className="flex items-center gap-2 text-[14px] font-semibold text-brand-950"><TrendingUp className="size-4" aria-hidden />If your skills were all verified</View>
              <Text className="mt-1 text-[13px] leading-5 text-brand-950/85">
                You’d have {uplift.length} matched {uplift.length === 1 ? "opportunity" : "opportunities"} instead of {matches.length}, and higher scores on the rest.
              </Text>
            </View>
            {gaps.length > 0 && (
              <View className={`${card} mt-3 divide-y divide-slate-100`}>
                {gaps.map(([name, n]) => (
                  <View key={name} className="flex items-center gap-3 p-3.5">
                    <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700"><Lightbulb className="size-4.5" aria-hidden /></View>
                    <View className="min-w-0 flex-1">
                      <Text className="block text-[14px] font-semibold text-slate-900">Add {name}</Text>
                      <Text className="block text-[12.5px] text-slate-500">Asked for in {n} open {n === 1 ? "opportunity" : "opportunities"}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
            {blockers.length > 0 && (
              <View className={`${card} mt-3 p-4`}>
                <Text className="text-[13.5px] font-semibold text-slate-900">Eligibility you don’t meet yet</Text>
                <View className="mt-2 space-y-1.5 text-[13px] leading-5 text-slate-600">
                  {blockers.map((b) => <View key={b.text + b.opp}>• {b.text} <Text className="text-slate-400">({b.opp})</Text></View>)}
                </View>
              </View>
            )}
            <View className="mt-3 flex gap-3">
              <Button variant="secondary" className="h-11" onPress={() => jump("ssSkills")}>Update skills</Button>
              <Button className="h-11" icon={<ArrowRight className="size-4" aria-hidden />} onPress={() => jump("ssMatches")}>See matches</Button>
            </View>
          </View>

          <View aria-label="Next steps">
            <SectionHeader title="Profile checklist" meta={`${completion.done}/${completion.steps.length}`} />
            <View className={`${card} divide-y divide-slate-100`}>
              {completion.steps.filter((s) => !s.done).map((s) => (
                <View key={s.id}>
                  <Pressable onPress={() => jump(s.to)} className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                    <Sparkles className="size-4 text-brand-600" aria-hidden />
                    <View className="min-w-0 flex-1"><Text className="block text-[14px] font-semibold text-slate-900">{s.label}</Text><Text className="block text-[12.5px] text-slate-500">{s.hint}</Text></View>
                    <ArrowRight className="size-4 text-slate-300" aria-hidden />
                  </Pressable>
                </View>
              ))}
              {completion.steps.every((s) => s.done) && <View className="p-4 text-[13.5px] text-slate-500">Every step is done.</View>}
            </View>
          </View>
          <GuidanceNote />
        </>
      )}
    </SSScreen>
  );
}
