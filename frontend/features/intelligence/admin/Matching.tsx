import { useState } from "react";
import { Check, ChevronRight, CircleAlert, Info, Lightbulb, Target, UserX, X } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Sheet, ToggleChip } from "@/components/Sheet";
import { Segmented } from "@/components/ui";
import { daysLeft, deadlineLabel, formatDay } from "@/features/career/student/data";
import { CategoryTag, OrgMark } from "@/features/career/student/ui";
import { matchTone } from "@/features/intelligence/student/data";
import { STRONG, MATCH_WEIGHTS, MIN_RANKED, adminMatch, academicLine, academicShort, groupOf, groups, openOpportunities, opportunities, rankStudents } from "@/features/intelligence/admin/data";
import { useSx } from "@/features/intelligence/admin/store";
import { BarRow, EmptyState, ErrorState, Frame, GuidanceNote, ListSkeleton, Metric, Ring, ScopeNote, StudentRow, VerifyBadge, card, useGate } from "@/features/intelligence/admin/ui";
import { Pressable, Text, View } from "@/components/native";

function Score({ score, size = 48 }: { score: number; size?: number }) {
  const t = matchTone(score);
  return (
    <Ring pct={score} size={size} stroke={5} tone={t.ring} label={`${score}% match, ${t.label}`}>
      <Text className={`${size > 60 ? "text-[17px]" : "text-[12.5px]"} leading-none font-bold tabular-nums ${t.text}`}>{score}%</Text>
    </Ring>
  );
}

function HowItWorks({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="How match scores work" titleId="sx-how" onClose={onClose} footer={<Button onPress={onClose}>Got it</Button>}>
      <Text className="text-[14px] leading-[22px] text-slate-600">Each student gets a score from 0 to 100 for every open opportunity. It’s built from four factors:</Text>
      <View className="space-y-3">
        {[
          ["Skills", MATCH_WEIGHTS.skills, "How many required skills the student has. Verified skills count fully, unverified ones count 60%."],
          ["Interests", MATCH_WEIGHTS.interests, "Overlap between the student’s interests and the opportunity."],
          ["Academic performance", MATCH_WEIGHTS.academic, "GPA on a 2.0 to 4.0 scale."],
          ["Verified achievements", MATCH_WEIGHTS.achievements, "Verified projects, certifications and awards."],
        ].map(([l, w, d]) => (
          <View key={l as string} className="rounded-xl border border-slate-200 p-3">
            <View className="flex items-baseline justify-between text-[14px] font-semibold text-slate-900">{l}<Text className="text-brand-700">{w}%</Text></View>
            <Text className="mt-0.5 text-[13px] leading-5 text-slate-500">{d}</Text>
          </View>
        ))}
      </View>
      <View className="space-y-1.5 text-[13px] leading-5 text-slate-600">
        <View>• Students who don’t meet an eligibility requirement aren’t ranked. They’re listed separately with the reason.</View>
        <View>• Only scores of {MIN_RANKED} or more appear in a ranking, and scores never reach 100.</View>
        <View>• Scores are guidance. They can’t be edited, and they don’t decide who is selected.</View>
      </View>
    </Sheet>
  );
}

export function MatchingScreen() {
  const { students, go, preset } = useSx();
  const gate = useGate("matchingLoading", "matchingError");
  const [sort, setSort] = useState<"soon" | "matches">("soon");
  const [how, setHow] = useState(preset === "matchingHow");
  const open = preset === "matchingEmpty" ? [] : openOpportunities;
  const rows = open
    .map((o) => {
      const r = rankStudents(o, students);
      const top = r.ranked.slice(0, 10);
      return { o, ranked: r.ranked.length, strong: r.ranked.filter((m) => m.score >= STRONG).length, best: r.ranked[0]?.score ?? 0, avg: top.length ? Math.round(top.reduce((n, m) => n + m.score, 0) / top.length) : 0 };
    })
    .sort((a, b) => (sort === "soon" ? daysLeft(a.o.deadline) - daysLeft(b.o.deadline) : b.ranked - a.ranked));

  return (
    <Frame title="Matching">
      <Text className="text-[13.5px] leading-5 text-slate-500">Open opportunities and the students in your scope who fit them best.</Text>
      <Pressable onPress={() => setHow(true)} className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-700"><Info className="size-4" aria-hidden />How scores work</Pressable>
      <GuidanceNote />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load matching results" onRetry={gate.retry} retrying={gate.retrying}>Matches are recalculated from profiles. Try again in a moment.</ErrorState>
      ) : rows.length === 0 ? (
        <View className={card}><EmptyState icon={Target} title="No open opportunities">Matching results appear when Career Services publishes opportunities.</EmptyState></View>
      ) : (
        <>
          <Segmented label="Sort opportunities" value={sort} onChange={setSort} options={[{ id: "soon", label: "Closing soon" }, { id: "matches", label: "Most matches" }]} />
          <View className="space-y-3">
            {rows.map(({ o, ranked, strong, best, avg }) => (
              <View key={o.id}>
                <Pressable onPress={() => go({ v: "opp", id: o.id })} className={`${card} w-full p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
                  <View className="flex items-start gap-3">
                    <OrgMark opp={o} size={42} />
                    <View className="min-w-0 flex-1">
                      <CategoryTag id={o.category} />
                      <Text className="mt-1 block text-[14.5px] leading-5 font-semibold text-slate-900">{o.title}</Text>
                      <Text className="block truncate text-[12.5px] text-slate-500">{o.org}</Text>
                    </View>
                    <ChevronRight className="mt-1 size-4 text-slate-300" aria-hidden />
                  </View>
                  <View className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
                    <Text><Text className="block text-[17px] font-bold tabular-nums text-slate-900">{ranked}</Text><Text className="text-[11.5px] text-slate-500">eligible matches</Text></Text>
                    <Text><Text className="block text-[17px] font-bold tabular-nums text-emerald-700">{strong}</Text><Text className="text-[11.5px] text-slate-500">strong ({STRONG}%+)</Text></Text>
                    <Text><Text className="block text-[17px] font-bold tabular-nums text-slate-900">{best ? `${best}%` : "—"}</Text><Text className="text-[11.5px] text-slate-500">top score</Text></Text>
                  </View>
                  <Text className={`mt-2.5 block text-[12px] font-medium ${daysLeft(o.deadline) <= 3 ? "text-red-600" : "text-slate-500"}`}>{deadlineLabel(o.deadline)} · avg of top 10: {avg || "—"}{avg ? "%" : ""}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </>
      )}
      <ScopeNote />
      {how && <HowItWorks onClose={() => setHow(false)} />}
    </Frame>
  );
}

export function OppScreen({ id }: { id: string }) {
  const { students, go, preset } = useSx();
  const gate = useGate("oppLoading", "oppError");
  const opp = opportunities.find((o) => o.id === id);
  const [dept, setDept] = useState("all");
  const [more, setMore] = useState(false);
  const [how, setHow] = useState(false);
  if (!opp)
    return <Frame title="Opportunity"><View className={card}><EmptyState icon={Target} title="Opportunity not found">It may have closed or been removed.</EmptyState></View></Frame>;
  const all = rankStudents(opp, students);
  const ranked = (preset === "oppEmpty" ? [] : all.ranked).filter((m) => dept === "all" || groupOf(m.student) === dept);
  const shown = more ? ranked : ranked.slice(0, 10);
  const left = daysLeft(opp.deadline);

  return (
    <Frame title="Ranked students">
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load the ranking" onRetry={gate.retry} retrying={gate.retrying}>The ranking is recalculated from profiles. Try again.</ErrorState>
      ) : (
        <>
          <View className={`${card} p-4`}>
            <View className="flex items-start gap-3">
              <OrgMark opp={opp} size={44} />
              <View className="min-w-0 flex-1">
                <CategoryTag id={opp.category} />
                <Text className="mt-1 text-[17px] leading-6 font-bold tracking-tight text-slate-900">{opp.title}</Text>
                <Text className="text-[13px] text-slate-500">{opp.org}</Text>
              </View>
            </View>
            <Text className={`mt-3 text-[13px] font-semibold ${left <= 3 ? "text-red-600" : "text-slate-700"}`}>{deadlineLabel(opp.deadline)} · Apply by {formatDay(opp.deadline)}</Text>
            <View className="mt-3 flex flex-wrap gap-1.5">{opp.skills.map((s) => <View key={s} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-medium text-slate-600">{s}</View>)}</View>
            <View className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-[12.5px] leading-[18px] text-slate-600">
              {opp.eligibility.map((e) => <View key={e.text}>• {e.text}</View>)}
            </View>
          </View>

          <View className="grid grid-cols-3 gap-3">
            <Metric label="Eligible matches" value={all.ranked.length} />
            <Metric label={`Strong (${STRONG}%+)`} value={all.ranked.filter((m) => m.score >= STRONG).length} tone="text-emerald-700" />
            <Metric label="Not eligible" value={all.ineligible.length} />
          </View>
          <Pressable onPress={() => setHow(true)} className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-700"><Info className="size-4" aria-hidden />How scores work</Pressable>

          <View role="group" aria-label="Department or specialization" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            <ToggleChip on={dept === "all"} onClick={() => setDept("all")}>All students</ToggleChip>
            {groups.map((g) => <ToggleChip key={g.key} on={dept === g.key} onClick={() => setDept(g.key)}>{g.key === "G12" ? "Years 1–2" : g.key}</ToggleChip>)}
          </View>

          <View aria-label="Ranked students">
            <SectionHeader title="Ranked by match" meta={String(ranked.length)} />
            {ranked.length === 0 ? (
              <View className={card}><EmptyState icon={UserX} title="No eligible matches">No student in this view meets the requirements with a score of {MIN_RANKED}% or more.</EmptyState></View>
            ) : (
              <>
                <View className={`${card} divide-y divide-slate-100`}>
                  {shown.map((m, i) => (
                    <View key={m.student.id}>
                      <StudentRow
                        s={m.student}
                        sub={`${academicShort(m.student.academic)} · GPA ${m.student.gpa.toFixed(2)}`}
                        onClick={() => go({ v: "inspect", oppId: opp.id, studentId: m.student.id })}
                        right={
                          <View className="flex shrink-0 items-center gap-2">
                            <Text className="text-[12px] font-semibold text-slate-400 tabular-nums">#{i + 1}</Text>
                            <Score score={m.score} size={44} />
                          </View>
                        }
                      />
                    </View>
                  ))}
                </View>
                {ranked.length > 10 && <Pressable onPress={() => setMore((v) => !v)} className="mt-2 w-full text-center text-[13px] font-semibold text-brand-700">{more ? "Show top 10" : `Show all ${ranked.length}`}</Pressable>}
              </>
            )}
          </View>

          {all.ineligible.length > 0 && (
            <View aria-label="Not eligible">
              <SectionHeader title="Not eligible" meta={String(all.ineligible.length)} />
              <View className={`${card} divide-y divide-slate-100`}>
                {all.ineligible.slice(0, 5).map((m) => (
                  <View key={m.student.id}>
                    <StudentRow s={m.student} sub={m.blockers[0]} onClick={() => go({ v: "inspect", oppId: opp.id, studentId: m.student.id })} right={<ChevronRight className="size-4 text-slate-300" aria-hidden />} />
                  </View>
                ))}
              </View>
            </View>
          )}
          <GuidanceNote />
        </>
      )}
      {how && <HowItWorks onClose={() => setHow(false)} />}
    </Frame>
  );
}

export function InspectScreen({ oppId, studentId }: { oppId: string; studentId: string }) {
  const { students, go } = useSx();
  const opp = opportunities.find((o) => o.id === oppId);
  const s = students.find((x) => x.id === studentId);
  if (!opp || !s)
    return <Frame title="Match details"><View className={card}><EmptyState icon={Target} title="Not available">This match can’t be shown for your scope.</EmptyState></View></Frame>;
  const m = adminMatch(opp, s);
  const t = matchTone(m.score);
  const unverified = m.matched.filter((x) => !x.verified).length;
  const uplift = opp.skills.length ? Math.round(((unverified * 0.4) / opp.skills.length) * MATCH_WEIGHTS.skills) : 0;

  return (
    <Frame title="Match details">
      <View className={`${card} p-4`}>
        <Pressable onPress={() => go({ v: "student", id: s.id })} className="flex w-full items-center gap-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
          <View className="min-w-0 flex-1">
            <Text className="block truncate text-[16px] font-bold text-slate-900">{s.name}</Text>
            <Text className="block truncate text-[12.5px] text-slate-500 tabular-nums">ID {s.id} · {academicLine(s.academic)}</Text>
          </View>
          <ChevronRight className="size-4 text-slate-300" aria-hidden />
        </Pressable>
        <Text className="mt-3 border-t border-slate-100 pt-3 text-[13px] text-slate-600">for <Text className="font-semibold text-slate-900">{opp.title}</Text> · {opp.org}</Text>
        <View className="mt-3 flex items-center gap-4 rounded-xl bg-slate-50 p-3">
          <Score score={m.score} size={76} />
          <View className="min-w-0">
            <Text className={`text-[15px] font-bold ${m.eligible ? t.text : "text-red-700"}`}>{m.eligible ? t.label : "Not eligible"}</Text>
            <Text className="text-[12.5px] leading-[18px] text-slate-600">{m.eligible ? "Guidance only. It doesn’t decide selection." : "Shown for reference. Not ranked for this opportunity."}</Text>
          </View>
        </View>
      </View>

      <View aria-label="Contributing factors">
        <SectionHeader title="What contributes to the score" />
        <View className={`${card} space-y-4 p-4`}>
          {m.factors.map((f) => (
            <BarRow key={f.key} label={`${f.label} · ${f.weight}% weight`} value={f.pct} display={`${f.pct}% → +${f.points} pts`} color={f.pct >= 70 ? "bg-emerald-500" : f.pct >= 40 ? "bg-brand-500" : "bg-amber-400"} note={f.note} />
          ))}
          <View className="flex justify-between border-t border-slate-100 pt-3 text-[13.5px] font-semibold text-slate-900"><Text>Total</Text><Text className="tabular-nums">{m.score} / 100</Text></View>
        </View>
      </View>

      <View aria-label="Skills comparison">
        <SectionHeader title="Required skills" />
        <View className={`${card} divide-y divide-slate-100`}>
          {opp.skills.map((need) => {
            const have = m.matched.find((x) => need.toLowerCase().includes(x.name.toLowerCase()) || x.name.toLowerCase().includes(need.toLowerCase()));
            return (
              <View key={need} className="flex items-center gap-3 px-3.5 py-3">
                <View className={`grid size-6 shrink-0 place-items-center rounded-full ${have ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>{have ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" aria-hidden />}</View>
                <View className="min-w-0 flex-1"><Text className="block text-[14px] font-medium text-slate-900">{need}</Text><Text className="block text-[12px] text-slate-500">{have ? "On the profile" : "Not on the profile"}</Text></View>
                {have && <VerifyBadge status={have.verified ? "verified" : "unverified"} />}
              </View>
            );
          })}
        </View>
      </View>

      <View aria-label="Eligibility">
        <SectionHeader title="Eligibility" />
        <View className={`${card} divide-y divide-slate-100`}>
          {opp.eligibility.map((e) => {
            const fail = m.blockers.length > 0 && /GPA|Year|junior|Graduating|student|program/i.test(e.text) && m.blockers.some((b) => (/GPA/.test(b) && /GPA/i.test(e.text)) || (/Year 3/.test(b) && /Year 3|junior/i.test(e.text)) || (/2026/.test(b) && /2026/.test(e.text)) || (/programs/.test(b) && /student|program|field/i.test(e.text)));
            return (
              <View key={e.text} className="flex items-start gap-3 px-3.5 py-3">
                <View className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${fail ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>{fail ? <CircleAlert className="size-3.5" aria-hidden /> : <Check className="size-3.5" strokeWidth={3} aria-hidden />}</View>
                <Text className="text-[13.5px] leading-5 text-slate-700">{e.text}<Text className="sr-only">{fail ? ", not met" : ", met"}</Text></Text>
              </View>
            );
          })}
        </View>
        {m.blockers.map((b) => <Text key={b} className="mt-2 text-[12.5px] text-red-600">{b}</Text>)}
      </View>

      {m.eligible && (unverified > 0 || m.missing.length > 0) && (
        <View className="rounded-2xl border border-amber-200 bg-amber-50 p-4" aria-label="Notes">
          <View className="flex items-center gap-2 text-[14px] font-semibold text-amber-950"><Lightbulb className="size-4" aria-hidden />Notes for follow-up</View>
          <View className="mt-1.5 space-y-1 text-[13px] leading-5 text-amber-950/85">
            {unverified > 0 && <View>• {unverified} matched {unverified === 1 ? "skill is" : "skills are"} unverified. Verification could add up to {uplift} points.</View>}
            {m.missing.length > 0 && <View>• Not on the profile: {m.missing.slice(0, 3).join(", ")}.</View>}
          </View>
        </View>
      )}
      <GuidanceNote />
    </Frame>
  );
}
