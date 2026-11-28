import { useState } from "react";
import { ChevronRight, Lock, Radar, Search, SearchX, SlidersHorizontal, UserX } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FilterGroup, Sheet, ToggleChip } from "@/components/Sheet";
import { InitialsAvatar } from "@/components/ui";
import { short } from "@/features/command/student/date";
import { skillCats } from "@/features/intelligence/student/data";
import {
  academicLine,
  adminMatch,
  applyFilters,
  completionOf,
  departmentLabel,
  groupLabel,
  groups,
  noFilters,
  openOpportunities,
  programName,
  reviewItems,
  scopeSummary,
  typeLabel,
  yearLabel,
  yearOf,
  type AStudent,
  type Filters,
} from "@/features/intelligence/admin/data";
import { useSx } from "@/features/intelligence/admin/store";
import { EmptyState, ErrorState, Frame, LevelBar, ListSkeleton, LockedNote, Metric, Pill, Ring, ScopeNote, StudentRow, VerifyBadge, card, useGate } from "@/features/intelligence/admin/ui";
import { Pressable, Text, View } from "@/components/native";

export function StudentsScreen() {
  const { students, go, preset, toast } = useSx();
  const gate = useGate("studentsLoading", "studentsError");
  const [q, setQ] = useState(preset === "studentsNoResults" ? "zzz" : "");
  const [filters, setFilters] = useState<Filters>(preset === "studentsFiltered" ? { ...noFilters, group: "AI", completion: "incomplete" } : noFilters);
  const [sheet, setSheet] = useState(preset === "studentsFilter");

  const scoped = preset === "scopeEmpty" ? [] : students;
  const term = q.trim().toLowerCase();
  const list = applyFilters(scoped, filters).filter((s) => !term || s.name.toLowerCase().includes(term) || s.id.includes(term));
  const active = Object.entries(filters).filter(([, v]) => v !== "all");

  return (
    <Frame title="Students">
      <TextField label="Search students" icon={Search} placeholder="Name or university ID" value={q} onChangeText={(text) => setQ(text)} />
      <View className="-mt-2 flex items-center gap-2">
        <Pressable
          onPress={() => setSheet(true)}
          className="flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[13.5px] font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          Filters{active.length ? ` · ${active.length}` : ""}
        </Pressable>
        {active.length > 0 && (
          <Pressable onPress={() => setFilters(noFilters)} className="text-[13px] font-semibold text-brand-700">Clear</Pressable>
        )}
        <Text className="ml-auto text-[12.5px] text-slate-500">{list.length} {list.length === 1 ? "student" : "students"}</Text>
      </View>
      {active.length > 0 && (
        <View className="-mt-2 flex flex-wrap gap-2">
          {active.map(([k, v]) => (
            <View key={k} className="rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-medium text-brand-800 ring-1 ring-brand-200 ring-inset">
              {k === "year" ? `General · ${yearLabel(Number(v))}` : k === "completion" ? (v === "complete" ? "Complete" : "Incomplete") : groupLabel(v as never)}
            </View>
          ))}
        </View>
      )}
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load student profiles" onRetry={gate.retry} retrying={gate.retrying}>
          Profiles are safe. Check your connection and try again.
        </ErrorState>
      ) : scoped.length === 0 ? (
        <View className={card}>
          <EmptyState icon={UserX} title="No profiles in your scope">Students appear once they create an intelligence profile.</EmptyState>
        </View>
      ) : list.length === 0 ? (
        <View className={card}>
          <EmptyState icon={SearchX} title="No matching students" action={<Button variant="secondary" className="h-11" onPress={() => { setQ(""); setFilters(noFilters); }}>Clear search and filters</Button>}>
            Only students in your authorized scope are searched. Try a different name or ID.
          </EmptyState>
        </View>
      ) : (
        <View className={`${card} divide-y divide-slate-100`}>
          {list.map((s) => {
            const pending = reviewItems(s).filter((i) => i.status === "pending").length;
            const pct = completionOf(s).pct;
            return (
              <View key={s.id}>
                <StudentRow
                  s={s}
                  onClick={() => go({ v: "student", id: s.id })}
                  right={
                    <View className="flex shrink-0 items-center gap-2">
                      {pending > 0 && <Pill tone="sky">{pending} to review</Pill>}
                      <Text className={`text-[12.5px] font-semibold tabular-nums ${pct >= 70 ? "text-emerald-700" : "text-slate-500"}`}>{pct}%</Text>
                      <ChevronRight className="size-4 text-slate-300" aria-hidden />
                    </View>
                  }
                />
              </View>
            );
          })}
        </View>
      )}
      <ScopeNote />
      {sheet && <FilterSheet value={filters} onClose={() => setSheet(false)} onApply={(f) => { setFilters(f); setSheet(false); toast("Filters applied"); }} />}
    </Frame>
  );
}

function FilterSheet({ value, onClose, onApply }: { value: Filters; onClose: () => void; onApply: (f: Filters) => void }) {
  const [f, setF] = useState(value);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }));
  const general = groups.filter((g) => g.program === "general");
  const credit = groups.filter((g) => g.program === "credit");
  return (
    <Sheet
      title="Filter profiles"
      titleId="sx-filters"
      onClose={onClose}
      action={<Pressable onPress={() => setF(noFilters)} className="text-[13.5px] font-semibold text-brand-700">Reset</Pressable>}
      footer={<Button onPress={() => onApply(f)}>Show results</Button>}
    >
      <FilterGroup title="General Program">
        <ToggleChip on={f.group === "all"} onClick={() => set("group", "all")}>All students</ToggleChip>
        {general.map((g) => (
          <ToggleChip key={g.key} on={f.group === g.key} onClick={() => set("group", g.key)}>{g.key === "G12" ? "Years 1–2 (no department)" : g.label}</ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Credit Program">
        {credit.map((g) => (
          <ToggleChip key={g.key} on={f.group === g.key} onClick={() => set("group", g.key)}>{g.label}</ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Academic year (General Program only)">
        <ToggleChip on={f.year === "all"} onClick={() => set("year", "all")}>All</ToggleChip>
        {[1, 2, 3, 4].map((y) => (
          <ToggleChip key={y} on={f.year === String(y)} onClick={() => set("year", String(y))}>{yearLabel(y)}</ToggleChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Profile completion">
        {([["all", "Any"], ["complete", "Complete (70%+)"], ["incomplete", "Incomplete"]] as const).map(([id, label]) => (
          <ToggleChip key={id} on={f.completion === id} onClick={() => set("completion", id)}>{label}</ToggleChip>
        ))}
      </FilterGroup>
      <Text className="text-[12.5px] leading-[18px] text-slate-500">Departments are chosen after Year 2, so Years 1–2 have none. The Credit Program has specializations instead of years.</Text>
    </Sheet>
  );
}

export function StudentScreen({ id }: { id: string }) {
  const { students, go, preset } = useSx();
  const gate = useGate("studentLoading", "studentError");
  const s = students.find((x) => x.id === id);
  if (!s || preset === "studentNoAccess")
    return (
      <Frame title="Student profile">
        <View className={card}>
          <EmptyState icon={Lock} title="Outside your scope">
            This student isn’t in a faculty you administer, so their profile can’t be opened. Ask the administrator for that faculty.
          </EmptyState>
        </View>
      </Frame>
    );
  const comp = completionOf(s);
  const verifiedAll = [...s.skills, ...s.entries].filter((x) => x.status === "verified").length;
  const total = s.skills.length + s.entries.length;
  const items = reviewItems(s);
  const top = openOpportunities.map((o) => adminMatch(o, s)).filter((m) => m.eligible).sort((a, b) => b.score - a.score).slice(0, 3);
  const results = Object.entries(s.results);

  return (
    <Frame title="Student profile">
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load this profile" onRetry={gate.retry} retrying={gate.retrying}>The profile didn’t load. Try again.</ErrorState>
      ) : (
        <>
          <View className={`${card} p-4`}>
            <View className="flex items-center gap-3">
              <InitialsAvatar name={s.name} size={56} />
              <View className="min-w-0 flex-1">
                <Text className="truncate text-[18px] font-bold tracking-tight text-slate-900">{s.name}</Text>
                <Text className="text-[13px] text-slate-500 tabular-nums">ID {s.id}</Text>
                <Text className="truncate text-[12.5px] text-slate-500">{academicLine(s.academic)}</Text>
              </View>
              <Ring pct={comp.pct} size={58} stroke={6} label={`Profile ${comp.pct}% complete`}><Text className="text-[13px] font-bold text-slate-900">{comp.pct}%</Text></Ring>
            </View>
            <View className="mt-4 grid grid-cols-3 gap-2">
              <Metric label="GPA" value={s.gpa.toFixed(2)} />
              <Metric label="Verified" value={`${verifiedAll}/${total}`} tone="text-emerald-700" />
              <Metric label="To review" value={items.filter((i) => i.status === "pending").length} tone="text-sky-700" />
            </View>
            <Button variant="secondary" className="mt-3 h-11" icon={<Radar className="size-4" aria-hidden />} onPress={() => go({ v: "report", id: s.id })}>Intelligence report</Button>
          </View>
          <LockedNote>Profile content belongs to the student. You can review evidence and record verification decisions, but you can’t edit or add achievements.</LockedNote>

          <View aria-label="Academic information">
            <SectionHeader title="Academic information" />
            <View className={`${card} grid grid-cols-2 gap-x-3 gap-y-3 p-4`}>
              {[["Program", programName(s.academic)], [s.academic.program === "credit" ? "Specialization" : "Department", departmentLabel(s.academic)], ...(yearOf(s) ? [["Year", `${yearLabel(yearOf(s)!)} of 4`]] : []), ["GPA", `${s.gpa.toFixed(2)} · Registrar record`]].map(([k, v]) => (
                <View key={k}><View className="text-[12px] text-slate-400">{k}</View><View className="text-[13.5px] font-medium text-slate-800">{v}</View></View>
              ))}
            </View>
          </View>

          <View aria-label="Skills">
            <SectionHeader title="Skills" meta={String(s.skills.length)} />
            {s.skills.length === 0 ? (
              <View className={card}><EmptyState icon={SearchX} title="No skills added">This student hasn’t listed any skills yet.</EmptyState></View>
            ) : (
              <View className={`${card} divide-y divide-slate-100`}>
                {skillCats.map((c) => {
                  const list = s.skills.filter((k) => k.cat === c.id);
                  if (!list.length) return null;
                  return (
                    <View key={c.id} className="p-3.5">
                      <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">{c.label}</Text>
                      <View className="space-y-2.5">
                        {list.map((k) => (
                          <View key={k.id}>
                            <Pressable
                              disabled={!k.evidence}
                              onPress={() => go({ v: "review", ref: `${s.id}|skill|${k.id}` })}
                              className="flex w-full items-center justify-between gap-2 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                            >
                              <View className="min-w-0">
                                <Text className="block truncate text-[14px] font-semibold text-slate-900">{k.name}</Text>
                                <LevelBar level={k.level} status={k.status} />
                              </View>
                              <View className="flex items-center gap-1">
                                <VerifyBadge status={k.status} />
                                {k.evidence && <ChevronRight className="size-4 text-slate-300" aria-hidden />}
                              </View>
                            </Pressable>
                          </View>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {(["project", "certification", "activity"] as const).map((k) => {
            const list = s.entries.filter((e) => (k === "activity" ? e.kind === "activity" || e.kind === "award" : e.kind === k));
            const title = k === "project" ? "Projects" : k === "certification" ? "Certifications" : "Activities & awards";
            return (
              <View key={k} aria-label={title}>
                <SectionHeader title={title} meta={String(list.length)} />
                <View className={`${card} divide-y divide-slate-100`}>
                  {list.length === 0 && <View className="p-4 text-[13px] text-slate-500">Nothing added yet.</View>}
                  {list.map((e) => {
                    const ref = `${s.id}|entry|${e.id}`;
                    const reviewable = Boolean(e.evidence);
                    return (
                      <View key={e.id}>
                        <Pressable disabled={!reviewable} onPress={() => go({ v: "review", ref })} className="flex w-full items-center gap-3 p-3.5 text-left enabled:hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                          <View className="min-w-0 flex-1">
                            <Text className="block truncate text-[14px] font-semibold text-slate-900">{e.title}</Text>
                            <Text className="block truncate text-[12.5px] text-slate-500">{[e.kind === "award" ? "Award" : null, e.org, e.period].filter(Boolean).join(" · ")}</Text>
                          </View>
                          <VerifyBadge status={e.status} />
                          {reviewable && <ChevronRight className="size-4 text-slate-300" aria-hidden />}
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View aria-label="Assessments">
            <SectionHeader title="Assessment results" meta={String(results.length)} />
            <View className={`${card} divide-y divide-slate-100`}>
              {results.length === 0 && <View className="p-4 text-[13px] text-slate-500">No assessments taken.</View>}
              {results.map(([aid, r]) => (
                <View key={aid}>
                  <Pressable onPress={() => go({ v: "responses", id: aid, studentId: s.id })} className="flex w-full items-center gap-3 p-3.5 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                    <View className="min-w-0 flex-1">
                      <Text className="block text-[14px] font-semibold text-slate-900">{aid.toUpperCase()}</Text>
                      <Text className="block text-[12.5px] text-slate-500">Taken {r.takenOn}</Text>
                    </View>
                    <Text className={`text-[14px] font-semibold tabular-nums ${r.pct >= 70 ? "text-emerald-700" : "text-amber-700"}`}>{r.pct}%</Text>
                    <ChevronRight className="size-4 text-slate-300" aria-hidden />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          <View aria-label="Matches">
            <SectionHeader title="Top matches" />
            <View className={`${card} divide-y divide-slate-100`}>
              {top.map((m) => (
                <View key={m.opp.id}>
                  <Pressable onPress={() => go({ v: "inspect", oppId: m.opp.id, studentId: s.id })} className="flex w-full items-center gap-3 p-3.5 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                    <View className="min-w-0 flex-1">
                      <Text className="block truncate text-[14px] font-semibold text-slate-900">{m.opp.title}</Text>
                      <Text className="block truncate text-[12.5px] text-slate-500">{m.opp.org} · closes {short(m.opp.deadline)}</Text>
                    </View>
                    <Text className="text-[14px] font-semibold tabular-nums text-brand-700">{m.score}%</Text>
                    <ChevronRight className="size-4 text-slate-300" aria-hidden />
                  </Pressable>
                </View>
              ))}
              {top.length === 0 && <View className="p-4 text-[13px] text-slate-500">No eligible matches yet.</View>}
            </View>
          </View>
          <Text className="text-center text-[12px] text-slate-400">{typeLabel.skill} evidence and achievements are reviewed under Verification.</Text>
        </>
      )}
    </Frame>
  );
}

export type { AStudent };
