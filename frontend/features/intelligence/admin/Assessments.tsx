import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, CircleAlert, Clock, ListChecks, Pencil, Plus, ScrollText, Trash2, Users, X } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { Sheet } from "@/components/Sheet";
import { TagInput } from "@/components/TagInput";
import { ErrorState, SelectField, Segmented } from "@/components/ui";
import type { Difficulty, Question } from "@/features/intelligence/student/data";
import { PASS_PCT, academicShort, participation } from "@/features/intelligence/admin/data";
import { useSx, type AAssessment } from "@/features/intelligence/admin/store";
import { Area, Columns, EmptyState, Frame, ListSkeleton, LockedNote, Metric, Pill, Ring, StudentRow, card, useGate } from "@/features/intelligence/admin/ui";
import { Option, Pressable, Text, TextInput, View } from "@/components/native";

const diffTone: Record<Difficulty, "emerald" | "amber" | "red"> = { Beginner: "emerald", Intermediate: "amber", Advanced: "red" };
export const MIN_PUBLISH = 5;

export function AssessmentsScreen() {
  const { assessments, students, go, preset } = useSx();
  const gate = useGate("assessLoading", "assessError");
  const [tab, setTab] = useState<"all" | "published" | "draft">(preset === "assessDrafts" ? "draft" : "all");
  const list = (preset === "assessEmpty" ? [] : assessments).filter((a) => tab === "all" || a.status === tab);
  const count = (s: "published" | "draft") => assessments.filter((a) => a.status === s).length;

  return (
    <Frame
      title="Assessments"
      footer={!gate.loading && !gate.errored && <Button icon={<Plus className="size-[18px]" aria-hidden />} onPress={() => go({ v: "assessForm" })}>New assessment</Button>}
    >
      <Segmented
        label="Assessment status"
        value={tab}
        onChange={setTab}
        options={[{ id: "all", label: "All", count: assessments.length }, { id: "published", label: "Published", count: count("published") }, { id: "draft", label: "Drafts", count: count("draft") }]}
      />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load assessments" onRetry={gate.retry} retrying={gate.retrying}>Assessments and results are safe. Try again.</ErrorState>
      ) : list.length === 0 ? (
        <View className={card}>
          <EmptyState icon={ScrollText} title={tab === "draft" ? "No drafts" : "No assessments yet"} action={<Button className="h-11" onPress={() => go({ v: "assessForm" })}>Create an assessment</Button>}>
            Create a technical assessment students can take to verify a skill.
          </EmptyState>
        </View>
      ) : (
        <View className="space-y-3">
          {list.map((a) => {
            const p = participation(students, a.id);
            return (
              <View key={a.id}>
                <Pressable onPress={() => go({ v: "assessment", id: a.id })} className={`${card} w-full p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
                  <View className="flex items-center justify-between gap-2">
                    <Pill tone={diffTone[a.difficulty]}>{a.difficulty}</Pill>
                    <Pill tone={a.status === "published" ? "emerald" : "slate"}>{a.status === "published" ? "Published" : "Draft"}</Pill>
                  </View>
                  <Text className="mt-2 block text-[15.5px] leading-5 font-semibold text-slate-900">{a.title}</Text>
                  <Text className="mt-0.5 line-clamp-2 block text-[13px] leading-[18px] text-slate-500">{a.description}</Text>
                  <View className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[12.5px] text-slate-500">
                    <View className="flex items-center gap-3">
                      <View className="flex items-center gap-1"><ListChecks className="size-3.5" aria-hidden />{a.questions.length} questions</View>
                      <View className="flex items-center gap-1"><Users className="size-3.5" aria-hidden />{p.n} taken</View>
                    </View>
                    <View className="flex items-center gap-1 font-semibold text-slate-700">{p.n ? `Avg ${p.avg}%` : "No results"}<ChevronRight className="size-4 text-slate-300" aria-hidden /></View>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </Frame>
  );
}

export function AssessmentScreen({ id }: { id: string }) {
  const { assessments, students, go, setAssessmentStatus, removeQuestion, toast, preset } = useSx();
  const gate = useGate("assessDetailLoading", "assessDetailError");
  const a = assessments.find((x) => x.id === id);
  const [q, setQ] = useState<{ index?: number } | undefined>(preset === "questionForm" || preset === "questionErrors" || preset === "questionFail" ? {} : undefined);
  const [more, setMore] = useState(false);
  if (!a)
    return (
      <Frame title="Assessment"><View className={card}><EmptyState icon={ScrollText} title="Assessment not found">It may have been removed.</EmptyState></View></Frame>
    );
  const p = participation(students, a.id);
  const canPublish = a.questions.length >= MIN_PUBLISH;
  const shown = more ? p.rows : p.rows.slice(0, 5);

  return (
    <Frame title="Assessment">
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load this assessment" onRetry={gate.retry} retrying={gate.retrying}>Results didn’t load. Try again.</ErrorState>
      ) : (
        <>
          <View className={`${card} p-4`}>
            <View className="flex items-center justify-between gap-2">
              <Pill tone={diffTone[a.difficulty]}>{a.difficulty}</Pill>
              <Pill tone={a.status === "published" ? "emerald" : "slate"}>{a.status === "published" ? "Published" : "Draft"}</Pill>
            </View>
            <Text className="mt-2 text-[19px] leading-6 font-bold tracking-tight text-slate-900">{a.title}</Text>
            <Text className="mt-1.5 text-[13.5px] leading-5 text-slate-600">{a.description}</Text>
            <View className="mt-3 flex flex-wrap gap-1.5">{a.topics.map((t) => <View key={t} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-medium text-slate-600">{t}</View>)}</View>
            <View className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-slate-500">
              <View className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{a.minutes} min</View>
              <Text>Verifies {a.skill}</Text>
              <Text>Pass mark {PASS_PCT}%</Text>
            </View>
            <View className="mt-4 grid grid-cols-2 gap-2.5">
              <Button variant="secondary" className="h-11" icon={<Pencil className="size-4" aria-hidden />} onPress={() => go({ v: "assessForm", id: a.id })}>Edit details</Button>
              {a.status === "published" ? (
                <Button variant="secondary" className="h-11" onPress={() => { setAssessmentStatus(a.id, "draft"); toast("Moved to drafts. Students can’t start it."); }}>Unpublish</Button>
              ) : (
                <Button className="h-11" disabled={!canPublish} onPress={() => { setAssessmentStatus(a.id, "published"); toast("Assessment published"); }}>Publish</Button>
              )}
            </View>
            {a.status === "draft" && !canPublish && (
              <View className="mt-3"><Alert tone="warning" title={`Add ${MIN_PUBLISH - a.questions.length} more ${MIN_PUBLISH - a.questions.length === 1 ? "question" : "questions"} to publish`}>An assessment needs at least {MIN_PUBLISH} questions before students can take it.</Alert></View>
            )}
          </View>

          <View aria-label="Participation">
            <SectionHeader title="Participation" />
            {p.n === 0 ? (
              <View className={card}><EmptyState icon={Users} title="No attempts yet">Results appear here once students complete it.</EmptyState></View>
            ) : (
              <>
                <View className="grid grid-cols-3 gap-3">
                  <Metric label="Students" value={p.n} />
                  <Metric label="Average" value={`${p.avg}%`} />
                  <Metric label="Pass rate" value={`${p.pass}%`} tone={p.pass >= 60 ? "text-emerald-700" : "text-amber-700"} />
                </View>
                <View className={`${card} mt-3 p-4`}>
                  <Text className="mb-3 text-[13px] font-semibold text-slate-800">Score distribution</Text>
                  <Columns label="Score distribution" items={["0–19", "20–39", "40–59", "60–79", "80+"].map((l, i) => ({ label: l, value: p.buckets[i] }))} />
                </View>
                <View className={`${card} mt-3 divide-y divide-slate-100`}>
                  {shown.map((r) => (
                    <View key={r.s.id}>
                      <StudentRow
                        s={r.s}
                        sub={`${academicShort(r.s.academic)} · ${r.takenOn}`}
                        onClick={() => go({ v: "responses", id: a.id, studentId: r.s.id })}
                        right={<View className="flex items-center gap-1"><Text className={`text-[14px] font-semibold tabular-nums ${r.pct >= PASS_PCT ? "text-emerald-700" : "text-amber-700"}`}>{r.pct}%</Text><ChevronRight className="size-4 text-slate-300" aria-hidden /></View>}
                      />
                    </View>
                  ))}
                </View>
                {p.rows.length > 5 && (
                  <Pressable onPress={() => setMore((m) => !m)} className="mt-2 w-full text-center text-[13px] font-semibold text-brand-700">{more ? "Show fewer" : `Show all ${p.rows.length} results`}</Pressable>
                )}
              </>
            )}
          </View>

          <View aria-label="Questions">
            <SectionHeader title="Questions" meta={String(a.questions.length)} action={<Pressable onPress={() => setQ({})} className="flex items-center gap-1 text-[13px] font-semibold text-brand-700"><Plus className="size-3.5" aria-hidden />Add</Pressable>} />
            {p.n > 0 && <View className="mb-3"><LockedNote>{p.n} students have taken this assessment. Edits apply to new attempts only. Past answers and results stay exactly as submitted.</LockedNote></View>}
            {a.questions.length === 0 ? (
              <View className={card}><EmptyState icon={ListChecks} title="No questions yet" action={<Button className="h-11" onPress={() => setQ({})}>Add the first question</Button>}>Add multiple-choice questions with one correct answer.</EmptyState></View>
            ) : (
              <View className={`${card} divide-y divide-slate-100`}>
                {a.questions.map((x, i) => (
                  <View key={i}>
                    <Pressable onPress={() => setQ({ index: i })} className="flex w-full items-start gap-3 p-3.5 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                      <View className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-bold text-slate-600">{i + 1}</View>
                      <View className="min-w-0 flex-1">
                        <Text className="line-clamp-2 block text-[14px] leading-5 font-medium text-slate-900">{x.q}</Text>
                        <Text className="mt-1 block truncate text-[12.5px] text-slate-500">{x.topic} · Answer: {x.options[x.answer]}</Text>
                      </View>
                      <ChevronRight className="mt-1 size-4 text-slate-300" aria-hidden />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      )}
      {q && (
        <QuestionSheet
          a={a}
          index={q.index}
          attempts={p.n}
          onClose={() => setQ(undefined)}
          onRemove={(i) => { removeQuestion(a.id, i); toast("Question removed"); setQ(undefined); }}
        />
      )}
    </Frame>
  );
}

function QuestionSheet({ a, index, attempts, onClose, onRemove }: { a: AAssessment; index?: number; attempts: number; onClose: () => void; onRemove: (i: number) => void }) {
  const { saveQuestion, toast, preset } = useSx();
  const existing = index === undefined ? undefined : a.questions[index];
  const filled = preset === "questionFail";
  const [d, setD] = useState<Question>(() => existing ?? { topic: a.topics[0] ?? "", q: filled ? "Which index type speeds up equality lookups?" : "", options: filled ? ["Hash", "Bitmap", "None", "Full-text"] : ["", "", "", ""], answer: filled ? 0 : -1 });
  const [show, setShow] = useState(preset === "questionErrors");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(preset === "questionFail");
  const failOnce = useRef(preset === "questionFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const opts = d.options.map((o) => o.trim());
  const errors = {
    q: d.q.trim().length < 10 ? "Write the question in at least 10 characters." : undefined,
    options: opts.some((o) => !o) ? "Fill in all four options." : new Set(opts.map((o) => o.toLowerCase())).size < 4 ? "Options must be different from each other." : undefined,
    answer: d.answer < 0 ? "Mark the correct answer." : undefined,
    topic: !d.topic ? "Choose a topic." : undefined,
  };
  const has = Object.values(errors).some(Boolean);

  function save() {
    setShow(true);
    if (has) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      saveQuestion(a.id, index, { ...d, q: d.q.trim(), options: opts });
      toast(existing ? "Question updated" : "Question added");
      onClose();
    }, 800);
  }

  return (
    <Sheet title={existing ? `Question ${index! + 1}` : "New question"} titleId="sx-question" onClose={onClose} dismissible={!busy} footer={<Button loading={busy} loadingText="Saving…" onPress={save}>{failed ? "Try again" : existing ? "Save question" : "Add question"}</Button>}>
      {failed && <Alert tone="error" title="Couldn’t save the question">Nothing was changed. Try again.</Alert>}
      {existing && attempts > 0 && <Alert tone="info" title="Applies to new attempts">Students who already answered keep their original answers and scores.</Alert>}
      <SelectField label="Topic" value={d.topic} disabled={busy} error={show ? errors.topic : undefined} onChangeText={(text) => setD((x) => ({ ...x, topic: text }))}>
        <Option value="" disabled>Choose a topic</Option>
        {a.topics.map((t) => <Option key={t} value={t}>{t}</Option>)}
      </SelectField>
      <Area id="sx-q" label="Question" rows={3} value={d.q} disabled={busy} onChange={(v) => setD((x) => ({ ...x, q: v }))} error={show ? errors.q : undefined} />
      <View>
        <Text className="mb-2 text-[13px] font-medium text-slate-700">Answer options · select the correct one</Text>
        <View role="radiogroup" className="space-y-2.5">
          {d.options.map((o, i) => (
            <View key={i} className="flex items-center gap-2.5">
              <Pressable
                role="radio"
                aria-checked={d.answer === i}
                aria-label={`Option ${String.fromCharCode(65 + i)} is correct`}
                disabled={busy}
                onPress={() => setD((x) => ({ ...x, answer: i }))}
                className={`grid size-10 shrink-0 place-items-center rounded-full border transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${d.answer === i ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 text-slate-400"}`}
              >
                {d.answer === i ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <Text className="text-[12.5px] font-bold">{String.fromCharCode(65 + i)}</Text>}
              </Pressable>
              <TextInput
                aria-label={`Option ${String.fromCharCode(65 + i)}`}
                value={o}
                disabled={busy}
                onChangeText={(text) => setD((x) => ({ ...x, options: x.options.map((v, n) => (n === i ? text : v)) }))}
                className="h-11 min-w-0 flex-1 rounded-[10px] border border-slate-300 px-3.5 text-[14.5px] outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
              />
            </View>
          ))}
        </View>
        {show && (errors.options || errors.answer) && <View role="alert" className="mt-2 flex items-start gap-1.5 text-[13px] text-red-600"><CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />{errors.options ?? errors.answer}</View>}
      </View>
      {existing && (
        attempts > 0 ? (
          <View className="rounded-xl bg-slate-100 px-3 py-2.5 text-[12.5px] leading-[18px] text-slate-600">Questions can’t be deleted once students have answered them. Unpublish the assessment instead.</View>
        ) : (
          <Pressable onPress={() => onRemove(index!)} disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-[14px] font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none disabled:opacity-60">
            <Trash2 className="size-4" aria-hidden /> Delete question
          </Pressable>
        )
      )}
    </Sheet>
  );
}

export function AssessFormScreen({ id }: { id?: string }) {
  const { assessments, saveAssessment, replace, back, toast, preset } = useSx();
  const a = id ? assessments.find((x) => x.id === id) : undefined;
  const filled = preset === "assessSaving" || preset === "assessFail";
  const [d, setD] = useState({
    title: a?.title ?? (filled ? "Networking Basics" : ""),
    description: a?.description ?? (filled ? "Core networking concepts: layers, addressing and common protocols." : ""),
    topics: a?.topics ?? (filled ? ["Layers", "Addressing"] : []),
    difficulty: (a?.difficulty ?? "Beginner") as Difficulty,
    minutes: String(a?.minutes ?? (filled ? 15 : "")),
    skill: a?.skill ?? (filled ? "Networking" : ""),
  });
  const [show, setShow] = useState(preset === "assessFormErrors");
  const [busy, setBusy] = useState(preset === "assessSaving");
  const [failed, setFailed] = useState(preset === "assessFail");
  const failOnce = useRef(preset === "assessFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const min = Number(d.minutes);
  const e = {
    title: !d.title.trim() ? "Give the assessment a title." : d.title.length > 60 ? "Keep it under 60 characters." : undefined,
    description: d.description.trim().length < 20 ? "Describe what it covers in at least 20 characters." : undefined,
    topics: d.topics.length < 1 ? "Add at least one topic." : undefined,
    minutes: !d.minutes || Number.isNaN(min) || min < 5 || min > 90 ? "Enter a duration between 5 and 90 minutes." : undefined,
    skill: !d.skill.trim() ? "Name the skill this assessment verifies." : undefined,
  };
  const shown: Partial<typeof e> = show ? e : {};
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((x) => ({ ...x, [k]: v }));

  function save() {
    setShow(true);
    if (Object.values(e).some(Boolean)) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      const saved = saveAssessment({ id: a?.id, title: d.title.trim(), description: d.description.trim(), topics: d.topics, difficulty: d.difficulty, minutes: min, skill: d.skill.trim() });
      if (a) {
        toast("Assessment updated");
        back();
      } else {
        toast("Draft saved. Add questions to publish.");
        replace({ v: "assessment", id: saved });
      }
    }, 1000);
  }

  return (
    <Frame title={a ? "Edit assessment" : "New assessment"} footer={<Button loading={busy} loadingText="Saving…" onPress={save}>{failed ? "Try again" : a ? "Save changes" : "Save draft"}</Button>}>
      {failed && <Alert tone="error" title="Couldn’t save">Nothing was saved. Check your connection and try again.</Alert>}
      <TextField label="Title" value={d.title} disabled={busy} onChangeText={(text) => set("title", text)} error={shown.title} />
      <Area id="sx-as-desc" label="Description" rows={3} value={d.description} disabled={busy} onChange={(v) => set("description", v)} error={shown.description} />
      <View>
        <TagInput label="Topics" placeholder="e.g. Joins" items={d.topics} disabled={busy} onChange={(v) => set("topics", v)} max={6} />
        {shown.topics && <Text role="alert" className="mt-1.5 text-[13px] text-red-600">{shown.topics}</Text>}
      </View>
      <View>
        <Text className="mb-2 text-[13px] font-medium text-slate-700">Difficulty</Text>
        <Segmented label="Difficulty" value={d.difficulty} onChange={(v) => !busy && set("difficulty", v)} options={[{ id: "Beginner", label: "Beginner" }, { id: "Intermediate", label: "Intermediate" }, { id: "Advanced", label: "Advanced" }]} />
      </View>
      <View className="grid grid-cols-2 gap-3">
        <TextField label="Duration (min)" inputMode="numeric" value={d.minutes} disabled={busy} onChangeText={(text) => set("minutes", text.replace(/\D/g, ""))} error={shown.minutes} />
        <TextField label="Skill it verifies" value={d.skill} disabled={busy} onChangeText={(text) => set("skill", text)} error={shown.skill} />
      </View>
      <Text className="text-[12.5px] leading-[18px] text-slate-500">The pass mark is fixed at {PASS_PCT}% for every assessment. You’ll add questions after saving.</Text>
    </Frame>
  );
}

/** Read-only review of one student's original answers. */
export function ResponsesScreen({ id, studentId }: { id: string; studentId: string }) {
  const { assessments, students, go } = useSx();
  const a = assessments.find((x) => x.id === id);
  const s = students.find((x) => x.id === studentId);
  const r = s?.results[id];
  if (!a || !s || !r)
    return (
      <Frame title="Responses"><View className={card}><EmptyState icon={ScrollText} title="No result to show">This student hasn’t taken this assessment, or isn’t in your scope.</EmptyState></View></Frame>
    );
  const n = a.questions.length;
  const correct = Math.round((r.pct / 100) * n);
  // Deterministic answers consistent with the recorded score.
  const order = a.questions.map((_, i) => ({ i, k: (i * 7 + Number(studentId.slice(-3)) * 13) % 97 })).sort((x, y) => x.k - y.k);
  const wrong = new Set(order.slice(0, n - correct).map((o) => o.i));
  const given = a.questions.map((q, i) => (wrong.has(i) ? (q.answer + 1 + (i % 3)) % 4 : q.answer));

  return (
    <Frame title="Student responses">
      <Pressable onPress={() => go({ v: "student", id: s.id })} className={`${card} flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
        <Ring pct={r.pct} size={56} stroke={6} tone={r.pct >= PASS_PCT ? "stroke-emerald-500" : "stroke-amber-500"} label={`Score ${r.pct}%`}><Text className="text-[13px] font-bold text-slate-900">{r.pct}%</Text></Ring>
        <View className="min-w-0 flex-1">
          <Text className="block truncate text-[15px] font-semibold text-slate-900">{s.name}</Text>
          <Text className="block truncate text-[12.5px] text-slate-500">{a.title} · {r.takenOn}</Text>
          <Text className={`block text-[12.5px] font-semibold ${r.pct >= PASS_PCT ? "text-emerald-700" : "text-amber-700"}`}>{r.pct >= PASS_PCT ? "Passed" : "Below pass mark"} · {correct} of {n} correct</Text>
        </View>
      </Pressable>
      <LockedNote>Original answers and scores are read-only. Admins can’t change a student’s assessment answers.</LockedNote>
      <View className="space-y-3">
        {a.questions.map((q, i) => {
          const ok = given[i] === q.answer;
          return (
            <View key={i} className={`${card} p-3.5`}>
              <View className="flex items-center justify-between text-[12px] text-slate-500">
                <Text>Question {i + 1} · {q.topic}</Text>
                <View className={`flex items-center gap-1 font-semibold ${ok ? "text-emerald-700" : "text-red-600"}`}>{ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}{ok ? "Correct" : "Incorrect"}</View>
              </View>
              <Text className="mt-1.5 text-[14.5px] leading-5 font-semibold text-slate-900">{q.q}</Text>
              <View className="mt-2.5 space-y-1.5">
                {q.options.map((o, k) => (
                  <View key={o} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] ${k === q.answer ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 ring-inset" : k === given[i] ? "bg-red-50 text-red-800 ring-1 ring-red-200 ring-inset" : "text-slate-600"}`}>
                    <View className="w-4 font-bold">{String.fromCharCode(65 + k)}</View>
                    <View className="flex-1">{o}</View>
                    {k === given[i] && <Text className="text-[11.5px] font-semibold">Student’s answer</Text>}
                    {k === q.answer && k !== given[i] && <Text className="text-[11.5px] font-semibold">Correct answer</Text>}
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </Frame>
  );
}
