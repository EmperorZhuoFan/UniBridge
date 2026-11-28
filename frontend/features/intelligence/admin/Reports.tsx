import { useMemo, useState } from "react";
import { BadgeCheck, ChevronRight, Radar } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { ToggleChip } from "@/components/Sheet";
import { Segmented, SelectField } from "@/components/ui";
import { skillCats } from "@/features/intelligence/student/data";
import {
  STRONG,
  adminMatch,
  groupLabel,
  groupOf,
  groups,
  academicLine,
  yearOf,
  avg,
  best,
  completionOf,
  openOpportunities,
  PASS_PCT,
  participation,
  reviewItems,
  verifiedCount,
  yearLabel,
  type AStudent,
  type GroupKey,
} from "@/features/intelligence/admin/data";
import { useSx } from "@/features/intelligence/admin/store";
import { BarRow, Columns, EmptyState, ErrorState, Frame, ListSkeleton, CompletionRing, Metric, ScopeNote, VerifyBadge, card, useGate } from "@/features/intelligence/admin/ui";
import { Option, Pressable, Text, View } from "@/components/native";

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function stats(list: AStudent[], students: AStudent[]) {
  const comps = list.map((s) => completionOf(s).pct);
  const items = list.flatMap((s) => [...s.skills, ...s.entries]);
  const skills = list.flatMap((s) => s.skills);
  const bests = list.map(best);
  const results = list.flatMap((s) => Object.values(s.results));
  return {
    n: list.length,
    gpa: avg(list.map((s) => s.gpa)),
    completion: Math.round(avg(comps)),
    verifiedShare: pct(items.filter((i) => i.status === "verified").length, items.length),
    verifiedPer: avg(list.map(verifiedCount)),
    passRate: pct(results.filter((r) => r.pct >= PASS_PCT).length, results.length),
    strongRate: pct(bests.filter((b) => b >= STRONG).length, list.length),
    avgBest: Math.round(avg(bests)),
    comps,
    skills,
    items,
    students,
  };
}

export function ReportsScreen({ tab: initial }: { tab?: "cohort" | "compare" }) {
  const { students, preset } = useSx();
  const gate = useGate("reportsLoading", "reportsError");
  const [tab, setTab] = useState<"cohort" | "compare">(initial ?? (preset === "reportsCompare" ? "compare" : "cohort"));
  return (
    <Frame title="Reports">
      <Segmented label="Report view" value={tab} onChange={setTab} options={[{ id: "cohort", label: "Cohort" }, { id: "compare", label: "Compare" }]} />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t build the report" onRetry={gate.retry} retrying={gate.retrying}>Records are safe. The report couldn’t be generated right now.</ErrorState>
      ) : tab === "cohort" ? (
        <Cohort students={preset === "reportsEmpty" || preset === "scopeEmpty" ? [] : students} />
      ) : (
        <Compare students={students} />
      )}
      <ScopeNote />
    </Frame>
  );
}

function Cohort({ students }: { students: AStudent[] }) {
  const { go, assessments } = useSx();
  const [dept, setDept] = useState<"all" | GroupKey>("all");
  const [year, setYear] = useState("all");
  // Years exist only in the General Program, so choosing a year leaves Credit Program students out.
  const list = students.filter((s) => (dept === "all" || groupOf(s) === dept) && (year === "all" || String(yearOf(s)) === year));
  const st = useMemo(() => stats(list, students), [list, students]);

  const topSkills = useMemo(() => {
    const m = new Map<string, { n: number; v: number }>();
    for (const k of st.skills) {
      const e = m.get(k.name) ?? { n: 0, v: 0 };
      e.n++;
      if (k.status === "verified") e.v++;
      m.set(k.name, e);
    }
    return [...m].sort((a, b) => b[1].n - a[1].n).slice(0, 7);
  }, [st.skills]);
  const maxSkill = Math.max(1, ...topSkills.map(([, v]) => v.n));
  const statuses = (["verified", "pending", "unverified", "rejected"] as const).map((v) => ({ v, n: st.items.filter((i) => i.status === v).length }));
  const topOpps = openOpportunities
    .map((o) => ({ o, n: list.filter((s) => { const m = adminMatch(o, s); return m.eligible && m.score >= STRONG; }).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3);
  const published = assessments.filter((a) => a.status === "published");

  return (
    <>
      <View className="space-y-2.5">
        <View role="group" aria-label="Department or specialization" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          <ToggleChip on={dept === "all"} onClick={() => setDept("all")}>All students</ToggleChip>
          {groups.map((g) => <ToggleChip key={g.key} on={dept === g.key} onClick={() => setDept(g.key)}>{g.key === "G12" ? "Years 1–2" : g.key}</ToggleChip>)}
        </View>
        <View role="group" aria-label="Academic year (General Program)" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          <ToggleChip on={year === "all"} onClick={() => setYear("all")}>All years</ToggleChip>
          {[1, 2, 3, 4].map((y) => <ToggleChip key={y} on={year === String(y)} onClick={() => setYear(String(y))}>{yearLabel(y)}</ToggleChip>)}
        </View>
        <Text className="text-[12px] text-slate-500">Departments are chosen after Year 2. Years apply to the General Program only; the Credit Program has specializations.</Text>
      </View>
      {list.length === 0 ? (
        <View className={card}><EmptyState icon={Radar} title="No students in this view">Try a different department or year. Reports only cover your authorized scope.</EmptyState></View>
      ) : (
        <>
          <View className="grid grid-cols-2 gap-3">
            <Metric label="Students" value={st.n} />
            <Metric label="Average GPA" value={st.gpa.toFixed(2)} />
            <Metric label="Average completion" value={`${st.completion}%`} />
            <Metric label="Verified share" value={`${st.verifiedShare}%`} tone="text-emerald-700" hint="of skills and achievements" />
          </View>

          <View aria-label="Profile completion"><SectionHeader title="Profile completion" /><View className={`${card} p-4`}>
            <Columns label="Profile completion" items={["0–19", "20–39", "40–59", "60–79", "80+"].map((l, i) => ({ label: l, value: st.comps.filter((c) => Math.min(4, Math.floor(c / 20)) === i).length }))} color="bg-brand-500" />
          </View></View>

          <View aria-label="Top skills"><SectionHeader title="Most common skills" /><View className={`${card} space-y-3.5 p-4`}>
            {topSkills.map(([name, v]) => (
              <View key={name}>
                <View className="mb-1.5 flex items-baseline justify-between text-[13px]"><Text className="font-semibold text-slate-800">{name}</Text><Text className="tabular-nums text-slate-500">{v.n} students · {v.v} verified</Text></View>
                <View className="flex h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${name}: ${v.v} verified, ${v.n - v.v} unverified`}>
                  <Text className="bg-emerald-500" style={{ width: `${(v.v / maxSkill) * 100}%` }} />
                  <Text className="bg-slate-400" style={{ width: `${((v.n - v.v) / maxSkill) * 100}%` }} />
                </View>
              </View>
            ))}
            <View className="flex gap-4 text-[12px] text-slate-500"><View className="flex items-center gap-1.5"><View className="size-2 rounded-full bg-emerald-500" />Verified</View><View className="flex items-center gap-1.5"><View className="size-2 rounded-full bg-slate-400" />Unverified</View></View>
          </View></View>

          <View aria-label="Competency coverage"><SectionHeader title="Competency coverage" /><View className={`${card} space-y-4 p-4`}>
            {skillCats.map((c) => (
              <BarRow key={c.id} label={c.label} value={pct(list.filter((s) => s.skills.some((k) => k.cat === c.id)).length, list.length)} display={`${pct(list.filter((s) => s.skills.some((k) => k.cat === c.id)).length, list.length)}% of students`} color="bg-brand-500" />
            ))}
          </View></View>

          <View aria-label="Verification status"><SectionHeader title="Verification status" /><View className={`${card} p-4`}>
            <View className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={statuses.map((s) => `${s.n} ${s.v}`).join(", ")}>
              {statuses.map((s) => <Text key={s.v} className={{ verified: "bg-emerald-500", pending: "bg-sky-500", unverified: "bg-slate-400", rejected: "bg-red-400" }[s.v]} style={{ width: `${pct(s.n, st.items.length)}%` }} />)}
            </View>
            <View className="mt-3 grid grid-cols-2 gap-2">{statuses.map((s) => <View key={s.v} className="flex items-center justify-between text-[12.5px] text-slate-600"><VerifyBadge status={s.v} /><Text className="font-semibold tabular-nums text-slate-800">{s.n}</Text></View>)}</View>
          </View></View>

          <View aria-label="Assessments"><SectionHeader title="Assessment pass rates" /><View className={`${card} space-y-4 p-4`}>
            {published.map((a) => {
              const rows = list.filter((s) => s.results[a.id]).map((s) => s.results[a.id]);
              return <BarRow key={a.id} label={a.title} value={pct(rows.filter((r) => r.pct >= PASS_PCT).length, rows.length)} display={rows.length ? `${pct(rows.filter((r) => r.pct >= PASS_PCT).length, rows.length)}% of ${rows.length}` : "No attempts"} color="bg-emerald-500" />;
            })}
          </View></View>

          <View aria-label="Opportunity matching"><SectionHeader title="Opportunity matching" />
            <View className="grid grid-cols-2 gap-3"><Metric label="With a strong match" value={`${st.strongRate}%`} tone="text-emerald-700" /><Metric label="Average best score" value={`${st.avgBest}%`} /></View>
            <View className={`${card} mt-3 divide-y divide-slate-100`}>
              {topOpps.map(({ o, n }) => (
                <View key={o.id}>
                  <Pressable onPress={() => go({ v: "opp", id: o.id })} className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                    <View className="min-w-0 flex-1"><Text className="block truncate text-[14px] font-semibold text-slate-900">{o.title}</Text><Text className="block text-[12.5px] text-slate-500">{n} students with a strong match</Text></View>
                    <ChevronRight className="size-4 text-slate-300" aria-hidden />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </>
  );
}

function Compare({ students }: { students: AStudent[] }) {
  const [mode, setMode] = useState<"dept" | "student">("dept");
  const [a, setA] = useState<GroupKey>("CS");
  const [b, setB] = useState<GroupKey>("AI");
  const [sa, setSa] = useState(students[0]?.id ?? "");
  const [sb, setSb] = useState(students[1]?.id ?? "");

  const rows = (x: ReturnType<typeof stats>, y: ReturnType<typeof stats>) => [
    { l: "Students", a: x.n, b: y.n, max: Math.max(x.n, y.n, 1), f: (v: number) => String(v) },
    { l: "Average GPA", a: x.gpa, b: y.gpa, max: 4, f: (v: number) => v.toFixed(2) },
    { l: "Profile completion", a: x.completion, b: y.completion, max: 100, f: (v: number) => `${Math.round(v)}%` },
    { l: "Verified items per student", a: x.verifiedPer, b: y.verifiedPer, max: Math.max(x.verifiedPer, y.verifiedPer, 4), f: (v: number) => v.toFixed(1) },
    { l: "Assessment pass rate", a: x.passRate, b: y.passRate, max: 100, f: (v: number) => `${Math.round(v)}%` },
    { l: "Students with a strong match", a: x.strongRate, b: y.strongRate, max: 100, f: (v: number) => `${Math.round(v)}%` },
  ];

  const A = mode === "dept" ? stats(students.filter((s) => groupOf(s) === a), students) : stats(students.filter((s) => s.id === sa), students);
  const B = mode === "dept" ? stats(students.filter((s) => groupOf(s) === b), students) : stats(students.filter((s) => s.id === sb), students);
  const nameA = mode === "dept" ? groupLabel(a) : students.find((s) => s.id === sa)?.name ?? "";
  const nameB = mode === "dept" ? groupLabel(b) : students.find((s) => s.id === sb)?.name ?? "";
  const same = mode === "dept" ? a === b : sa === sb;

  return (
    <>
      <Segmented label="Compare" value={mode} onChange={setMode} options={[{ id: "dept", label: "Tracks" }, { id: "student", label: "Students" }]} />
      <View className="grid grid-cols-2 gap-3">
        {mode === "dept" ? (
          <>
            <SelectField label="Compare" value={a} onChangeText={(text) => setA(text as GroupKey)}>{groups.map((g) => <Option key={g.key} value={g.key}>{groupLabel(g.key)}</Option>)}</SelectField>
            <SelectField label="With" value={b} onChangeText={(text) => setB(text as GroupKey)}>{groups.map((g) => <Option key={g.key} value={g.key}>{groupLabel(g.key)}</Option>)}</SelectField>
          </>
        ) : (
          <>
            <SelectField label="Compare" value={sa} onChangeText={(text) => setSa(text)}>{students.map((s) => <Option key={s.id} value={s.id}>{s.name}</Option>)}</SelectField>
            <SelectField label="With" value={sb} onChangeText={(text) => setSb(text)}>{students.map((s) => <Option key={s.id} value={s.id}>{s.name}</Option>)}</SelectField>
          </>
        )}
      </View>
      {same ? (
        <View className={card}><EmptyState icon={Radar} title="Pick two different options">Choose a second {mode === "dept" ? "department" : "student"} to compare.</EmptyState></View>
      ) : (
        <View className={`${card} p-4`}>
          <View className="mb-3 flex gap-4 text-[12.5px] font-semibold"><View className="flex min-w-0 items-center gap-1.5 text-brand-800"><View className="size-2.5 shrink-0 rounded-full bg-brand-600" /><Text className="truncate">{nameA}</Text></View><View className="flex min-w-0 items-center gap-1.5 text-teal-800"><View className="size-2.5 shrink-0 rounded-full bg-teal-500" /><Text className="truncate">{nameB}</Text></View></View>
          <View className="space-y-4">
            {rows(A, B).map((r) => (
              <View key={r.l}>
                <Text className="mb-1.5 text-[13px] font-semibold text-slate-800">{r.l}</Text>
                {[{ v: r.a, c: "bg-brand-600" }, { v: r.b, c: "bg-teal-500" }].map((x, i) => (
                  <View key={i} className="mb-1 flex items-center gap-2">
                    <View className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><View className={`block h-full rounded-full ${x.c}`} style={{ width: `${Math.min(100, (x.v / r.max) * 100)}%` }} /></View>
                    <View className="w-12 text-right text-[12.5px] font-semibold tabular-nums text-slate-700">{r.f(x.v)}</View>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      )}
    </>
  );
}

export function StudentReportScreen({ id }: { id: string }) {
  const { students, go } = useSx();
  const s = students.find((x) => x.id === id);
  if (!s)
    return <Frame title="Student report"><View className={card}><EmptyState icon={Radar} title="Not available">This student isn’t in your authorized scope.</EmptyState></View></Frame>;
  const comp = completionOf(s);
  const dept = students.filter((x) => groupOf(x) === groupOf(s));
  const deptAvg = { gpa: avg(dept.map((x) => x.gpa)), comp: Math.round(avg(dept.map((x) => completionOf(x).pct))), ver: avg(dept.map(verifiedCount)) };
  const matches = openOpportunities.map((o) => adminMatch(o, s)).filter((m) => m.eligible).sort((a, b) => b.score - a.score).slice(0, 3);
  const verifiedEntries = s.entries.filter((e) => e.status === "verified");
  const pending = reviewItems(s).filter((i) => i.status === "pending").length;

  return (
    <Frame title="Student report">
      <View className={`${card} p-4`}>
        <View className="flex items-center gap-4">
          <View className="min-w-0 flex-1">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-brand-700 uppercase">Intelligence report</Text>
            <Text className="mt-1 truncate text-[18px] leading-6 font-bold tracking-tight text-slate-900">{s.name}</Text>
            <Text className="text-[12.5px] text-slate-500 tabular-nums">ID {s.id} · {academicLine(s.academic)}</Text>
          </View>
          <CompletionRing pct={comp.pct} />
        </View>
        <Pressable onPress={() => go({ v: "student", id: s.id })} className="mt-3 text-[13px] font-semibold text-brand-700">Open full profile</Pressable>
      </View>

      <View aria-label="Compared with group"><SectionHeader title={`Compared with ${groupLabel(groupOf(s))}`} /><View className={`${card} space-y-4 p-4`}>
        <BarRow label="GPA" value={s.gpa} max={4} display={`${s.gpa.toFixed(2)} · group ${deptAvg.gpa.toFixed(2)}`} color={s.gpa >= deptAvg.gpa ? "bg-emerald-500" : "bg-amber-500"} />
        <BarRow label="Profile completion" value={comp.pct} display={`${comp.pct}% · group ${deptAvg.comp}%`} color={comp.pct >= deptAvg.comp ? "bg-emerald-500" : "bg-amber-500"} />
        <BarRow label="Verified items" value={verifiedCount(s)} max={Math.max(verifiedCount(s), deptAvg.ver, 4)} display={`${verifiedCount(s)} · group ${deptAvg.ver.toFixed(1)}`} color={verifiedCount(s) >= deptAvg.ver ? "bg-emerald-500" : "bg-amber-500"} />
      </View></View>

      <View aria-label="Skills"><SectionHeader title="Skills by category" /><View className={`${card} space-y-4 p-4`}>
        {skillCats.map((c) => {
          const list = s.skills.filter((k) => k.cat === c.id);
          const v = list.filter((k) => k.status === "verified").length;
          return <BarRow key={c.id} label={c.label} value={list.length ? list.reduce((n, k) => n + k.level, 0) / list.length : 0} max={4} display={list.length ? `${v} of ${list.length} verified` : "None"} color={list.length && v === list.length ? "bg-emerald-500" : "bg-brand-500"} />;
        })}
      </View></View>

      <View aria-label="Assessments"><SectionHeader title="Assessments" /><View className={`${card} space-y-4 p-4`}>
        {Object.entries(s.results).map(([k, r]) => <BarRow key={k} label={k.toUpperCase()} value={r.pct} display={`${r.pct}%`} color={r.pct >= PASS_PCT ? "bg-emerald-500" : "bg-amber-500"} />)}
        {Object.keys(s.results).length === 0 && <Text className="text-[13px] text-slate-500">No assessments taken.</Text>}
      </View></View>

      <View aria-label="Verified achievements"><SectionHeader title="Verified achievements" meta={String(verifiedEntries.length)} />
        <View className={`${card} divide-y divide-slate-100`}>
          {verifiedEntries.map((e) => <View key={e.id} className="flex items-start gap-3 p-3.5"><BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden /><Text><Text className="block text-[14px] font-semibold text-slate-900">{e.title}</Text><Text className="block text-[12.5px] text-slate-500">{e.verifiedBy}</Text></Text></View>)}
          {verifiedEntries.length === 0 && <View className="p-4 text-[13px] text-slate-500">Nothing verified yet.{pending ? ` ${pending} waiting for review.` : ""}</View>}
        </View>
      </View>

      <View aria-label="Matches"><SectionHeader title="Opportunity matching" />
        <View className={`${card} divide-y divide-slate-100`}>
          {matches.map((m) => (
            <View key={m.opp.id}><Pressable onPress={() => go({ v: "inspect", oppId: m.opp.id, studentId: s.id })} className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"><View className="min-w-0 flex-1"><Text className="block truncate text-[14px] font-semibold text-slate-900">{m.opp.title}</Text><Text className="block truncate text-[12.5px] text-slate-500">{m.opp.org}</Text></View><Text className="text-[14px] font-semibold text-brand-700 tabular-nums">{m.score}%</Text><ChevronRight className="size-4 text-slate-300" aria-hidden /></Pressable></View>
          ))}
          {matches.length === 0 && <View className="p-4 text-[13px] text-slate-500">No eligible matches yet.</View>}
        </View>
        <Text className="mt-2 text-[12px] text-slate-400">Scores are guidance, not guaranteed acceptance.</Text>
      </View>
    </Frame>
  );
}
