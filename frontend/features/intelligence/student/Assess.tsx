import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  ListChecks,
  Lock,
  Play,
  RotateCcw,
  ScrollText,
  Trophy,
  X,
} from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { EmptyState, ErrorState, ProgressBar } from "@/components/ui";
import { PASS, assessmentById, assessments, levelLabels, type Assessment, type Difficulty } from "@/features/intelligence/student/data";
import { useSS, type Attempt } from "@/features/intelligence/student/store";
import { ListSkeleton, LockedNote, PageLayout, Ring, SSScreen, card, useGate } from "@/features/intelligence/student/ui";
import { Pressable, Text, View } from "@/components/native";

const diffTone: Record<Difficulty, string> = {
  Beginner: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Intermediate: "bg-amber-50 text-amber-800 ring-amber-200",
  Advanced: "bg-rose-50 text-rose-700 ring-rose-200",
};
const DiffPill = ({ d }: { d: Difficulty }) => (
  <View className={`inline-flex h-6 items-center rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${diffTone[d]}`}>{d}</View>
);
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function AssessScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { results, attempts, go, preset } = useSS();
  const gate = useGate("ssAssessLoading", "ssAssessError");
  const list = preset === "ssAssessEmpty" ? [] : assessments;
  const locked = (a: Assessment) => Boolean(a.prereq && !((results[a.prereq]?.pct ?? 0) >= PASS));
  const bucket = (a: Assessment) =>
    attempts[a.id] ? "progress" : results[a.id] ? "done" : locked(a) ? "locked" : "available";
  const groups = [
    { id: "progress", title: "In progress" },
    { id: "available", title: "Available" },
    { id: "done", title: "Completed" },
    { id: "locked", title: "Locked" },
  ] as const;

  return (
    <SSScreen current="ssAssess" unread={unread} onModules={onModules} onNotifications={onNotifications}>
      <Text className="text-[13.5px] leading-5 text-slate-500">
        Short technical assessments verify your skills. Score {PASS}% or more and the skill is marked verified on your profile.
      </Text>
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load assessments" onRetry={gate.retry} retrying={gate.retrying}>
          The assessment list didn’t load. Your results are safe.
        </ErrorState>
      ) : list.length === 0 ? (
        <View className={card}>
          <EmptyState icon={ScrollText} title="No assessments available">New assessments are published by the university. Check back soon.</EmptyState>
        </View>
      ) : (
        groups.map((g) => {
          const items = list.filter((a) => bucket(a) === g.id);
          if (!items.length) return null;
          return (
            <View key={g.id} aria-label={g.title}>
              <SectionHeader title={g.title} meta={String(items.length)} />
              <View className="space-y-3">
                {items.map((a) => {
                  const r = results[a.id];
                  const att = attempts[a.id];
                  const answered = att?.answers.filter((x) => x !== undefined).length ?? 0;
                  return (
                    <View key={a.id}>
                      <Pressable
                        onPress={() => go(r && !att ? "ssAssessResult" : "ssAssessIntro", { assessmentId: a.id })}
                        className={`${card} w-full p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${g.id === "locked" ? "opacity-80" : ""}`}
                      >
                        <View className="flex items-center justify-between gap-2">
                          <DiffPill d={a.difficulty} />
                          {r ? (
                            <View className={`flex items-center gap-1 text-[13px] font-semibold tabular-nums ${r.pct >= PASS ? "text-emerald-700" : "text-amber-700"}`}>
                              {r.pct >= PASS ? <BadgeCheck className="size-4" aria-hidden /> : null}
                              {r.pct}% · {r.pct >= PASS ? "Passed" : "Below pass mark"}
                            </View>
                          ) : g.id === "locked" ? (
                            <Lock className="size-4 text-slate-400" aria-label="Locked" />
                          ) : null}
                        </View>
                        <Text className="mt-2 block text-[15.5px] leading-5 font-semibold text-slate-900">{a.title}</Text>
                        <Text className="mt-0.5 block text-[13px] leading-[18px] text-slate-500">{a.blurb}</Text>
                        <View className="mt-2 flex flex-wrap gap-1.5">
                          {a.topics.map((t) => <View key={t} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-medium text-slate-600">{t}</View>)}
                        </View>
                        {att && (
                          <View className="mt-3 block">
                            <ProgressBar value={answered} max={a.questions.length} label={`${a.title} progress`} color="bg-amber-500" />
                            <Text className="mt-1 block text-[12px] text-slate-500">{answered} of {a.questions.length} answered</Text>
                          </View>
                        )}
                        <View className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[12.5px] text-slate-500">
                          <View className="flex items-center gap-3">
                            <View className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{a.minutes} min</View>
                            <View className="flex items-center gap-1"><ListChecks className="size-3.5" aria-hidden />{a.questions.length} questions</View>
                          </View>
                          <View className="flex items-center gap-1 font-semibold text-brand-700">
                            {att ? "Resume" : r ? "View results" : g.id === "locked" ? "Details" : "Start"}
                            <ChevronRight className="size-4" aria-hidden />
                          </View>
                        </View>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })
      )}
    </SSScreen>
  );
}

export function IntroScreen() {
  const { sel, results, attempts, back, go, saveAttempt } = useSS();
  const a = assessmentById[sel.assessmentId];
  const gate = useGate("ssIntroLoading", "ssIntroError");
  const r = results[a.id];
  const att = attempts[a.id];
  const prereq = a.prereq ? assessmentById[a.prereq] : undefined;
  const isLocked = Boolean(prereq && !((results[prereq.id]?.pct ?? 0) >= PASS));
  const passed = r && r.pct >= PASS;

  function start() {
    if (!att) saveAttempt(a.id, { answers: Array(a.questions.length).fill(undefined), idx: 0, left: a.minutes * 60 });
    go("ssAssessRun");
  }

  return (
    <PageLayout
      title="Assessment"
      onBack={back}
      footer={
        isLocked ? (
          <Button disabled icon={<Lock className="size-[18px]" aria-hidden />}>Locked</Button>
        ) : passed ? (
          <Button variant="secondary" onPress={() => go("ssAssessResult")}>View results</Button>
        ) : (
          <Button icon={att ? <Play className="size-[18px]" aria-hidden /> : undefined} onPress={start}>
            {att ? "Resume assessment" : r ? "Retake assessment" : "Start assessment"}
          </Button>
        )
      }
    >
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load this assessment" onRetry={gate.retry} retrying={gate.retrying}>The details didn’t load. Try again.</ErrorState>
      ) : (
        <View className="space-y-5">
          <View className={`${card} p-4`}>
            <DiffPill d={a.difficulty} />
            <Text className="mt-2 text-[20px] leading-6 font-bold tracking-tight text-slate-900">{a.title}</Text>
            <Text className="mt-1.5 text-[13.5px] leading-5 text-slate-600">{a.blurb}</Text>
            <View className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ["Duration", `${a.minutes} min`],
                ["Questions", String(a.questions.length)],
                ["Pass mark", `${PASS}%`],
              ].map(([k, v]) => (
                <View key={k} className="rounded-xl bg-slate-50 py-2.5">
                  <View className="text-[16px] font-bold text-slate-900">{v}</View>
                  <View className="text-[11.5px] text-slate-500">{k}</View>
                </View>
              ))}
            </View>
          </View>

          {isLocked && prereq && <Alert tone="warning" title="Complete a prerequisite first">Pass “{prereq.title}” with {PASS}% or more to unlock this assessment.</Alert>}
          {att && <Alert tone="info" title="You have an attempt in progress">{att.answers.filter((x) => x !== undefined).length} of {a.questions.length} answered · {mmss(att.left)} left. Your answers are saved.</Alert>}
          {r && !passed && <Alert tone="warning" title={`Last attempt: ${r.pct}%`}>You were below the {PASS}% pass mark. You can retake this assessment now.</Alert>}
          {passed && <Alert tone="success" title={`Passed with ${r.pct}%`}>“{a.skill}” is verified on your profile. Passed assessments can’t be retaken.</Alert>}

          <View aria-label="Topics covered">
            <SectionHeader title="Topics covered" />
            <View className={`${card} divide-y divide-slate-100`}>
              {a.topics.map((t) => (
                <View key={t} className="flex items-center gap-3 px-3.5 py-3 text-[14px] text-slate-800">
                  <CheckCircle2 className="size-4 text-brand-600" aria-hidden />{t}
                  <Text className="ml-auto text-[12px] text-slate-400">{a.questions.filter((q) => q.topic === t).length} questions</Text>
                </View>
              ))}
            </View>
          </View>

          <View aria-label="Before you start">
            <SectionHeader title="Before you start" />
            <View className={`${card} space-y-2.5 p-4 text-[13.5px] leading-5 text-slate-600`}>
              <View>• One question at a time with four options. Only one answer is correct.</View>
              <View>• The timer starts when you begin. You can leave and resume; time keeps counting.</View>
              <View>• You can go back and change answers until you submit.</View>
              <View>• Scoring {PASS}% or more verifies {a.skill} on your profile.</View>
            </View>
            <View className="mt-3"><LockedNote>Results are recorded by the system and can’t be edited.</LockedNote></View>
          </View>
        </View>
      )}
    </PageLayout>
  );
}

export function RunScreen() {
  const { sel, attempts, saveAttempt, submitAttempt, jump, back, preset } = useSS();
  const a = assessmentById[sel.assessmentId];
  const gate = useGate("ssRunLoading", "ssRunError");
  const initial: Attempt = attempts[a.id] ?? { answers: Array(a.questions.length).fill(undefined), idx: 0, left: a.minutes * 60 };
  const [answers, setAnswers] = useState(initial.answers);
  const [idx, setIdx] = useState(initial.idx);
  const [left, setLeft] = useState(initial.left);
  const [sheet, setSheet] = useState<"exit" | "submit" | undefined>(preset === "ssRunSubmit" ? "submit" : undefined);
  const [scoring, setScoring] = useState(false);
  const live = useRef({ answers, idx, left });
  live.current = { answers, idx, left };
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const done = useRef(false);

  // Persist progress when leaving the screen so Resume restores it.
  useEffect(
    () => () => {
      clearTimeout(t.current);
      if (!done.current) saveAttempt(a.id, live.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const freeze = preset === "ssRunSubmit" || preset === "ssRunLoading" || preset === "ssRunError";
  useEffect(() => {
    if (scoring || freeze) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [scoring, freeze]);

  const q = a.questions[idx];
  const answered = answers.filter((x) => x !== undefined).length;
  const last = idx === a.questions.length - 1;

  function submit() {
    setSheet(undefined);
    setScoring(true);
    t.current = setTimeout(() => {
      done.current = true;
      submitAttempt(a, answers, a.minutes * 60 - left);
      jump("ssAssessResult");
    }, 1300);
  }
  useEffect(() => {
    if (left === 0 && !scoring) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  if (scoring)
    return (
      <PageLayout title={a.title}>
        <View className="grid place-items-center py-24 text-center" role="status">
          <View className="size-12 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" aria-hidden />
          <Text className="mt-5 text-[16px] font-semibold text-slate-900">Scoring your answers…</Text>
          <Text className="mt-1 text-[13.5px] text-slate-500">This only takes a moment.</Text>
        </View>
      </PageLayout>
    );

  return (
    <PageLayout
      title={a.title}
      onBack={() => setSheet("exit")}
      backLabel="Leave assessment"
      footer={
        gate.loading || gate.errored ? undefined : (
          <View className="grid grid-cols-[1fr_1.4fr] gap-3">
            <Button variant="secondary" disabled={idx === 0} icon={<ArrowLeft className="size-[18px]" aria-hidden />} onPress={() => setIdx(idx - 1)}>Previous</Button>
            {last ? (
              <Button onPress={() => setSheet("submit")}>Review & submit</Button>
            ) : (
              <Button onPress={() => setIdx(idx + 1)}>
                Next <ArrowRight className="size-[18px]" aria-hidden />
              </Button>
            )}
          </View>
        )
      }
    >
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load the questions" onRetry={gate.retry} retrying={gate.retrying}>Your progress is saved. Check your connection and try again.</ErrorState>
      ) : (
        <View className="space-y-4">
          <View>
            <View className="mb-2 flex items-center justify-between text-[13px]">
              <Text className="font-semibold text-slate-800">Question {idx + 1} of {a.questions.length}</Text>
              <View className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold tabular-nums ${left <= 60 ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-700"}`}>
                <Clock className="size-3.5" aria-hidden />
                <Text role="timer" aria-label={`${mmss(left)} remaining`}>{mmss(left)}</Text>
              </View>
            </View>
            <ProgressBar value={answered} max={a.questions.length} label="Assessment progress" />
            <Text className="mt-1.5 text-[12px] text-slate-500">{answered} of {a.questions.length} answered</Text>
          </View>

          <View className={`${card} p-4`}>
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-brand-700 uppercase">{q.topic}</Text>
            <Text className="mt-1.5 text-[17px] leading-6 font-semibold text-slate-900">{q.q}</Text>
          </View>

          <View role="radiogroup" aria-label="Answer options" className="space-y-2.5">
            {q.options.map((o, i) => {
              const on = answers[idx] === i;
              return (
                <Pressable
                  key={o}
                  role="radio"
                  aria-checked={on}
                  onPress={() => setAnswers((x) => x.map((v, n) => (n === idx ? i : v)))}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-[14.5px] transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 bg-brand-50 text-brand-950" : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"}`}
                >
                  <View className={`grid size-7 shrink-0 place-items-center rounded-full border text-[12.5px] font-bold ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-500"}`}>
                    {String.fromCharCode(65 + i)}
                  </View>
                  <Text>{o}</Text>
                </Pressable>
              );
            })}
          </View>

          <View aria-label="Questions" className="flex flex-wrap gap-2 pt-1">
            {a.questions.map((_, i) => (
              <Pressable
                key={i}
                aria-label={`Question ${i + 1}${answers[i] !== undefined ? ", answered" : ", not answered"}`}
                onPress={() => setIdx(i)}
                className={`grid size-9 place-items-center rounded-full border text-[13px] font-semibold focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${i === idx ? "border-brand-700 bg-brand-700 text-white" : answers[i] !== undefined ? "border-brand-200 bg-brand-50 text-brand-800" : "border-slate-200 bg-white text-slate-500"}`}
              >
                {i + 1}
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {sheet === "exit" && (
        <Sheet
          title="Leave this assessment?"
          titleId="ss-exit"
          onClose={() => setSheet(undefined)}
          action={<Pressable aria-label="Close" onPress={() => setSheet(undefined)} className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100"><X className="size-5" aria-hidden /></Pressable>}
          footer={
            <View className="space-y-2.5">
              <Button onPress={() => setSheet(undefined)}>Keep going</Button>
              <Button variant="secondary" onPress={back}>Save & leave</Button>
            </View>
          }
        >
          <Text className="text-[14px] leading-[22px] text-slate-600">Your {answered} answers are saved and you can resume later. The timer keeps counting while you’re away.</Text>
        </Sheet>
      )}
      {sheet === "submit" && (
        <Sheet
          title="Submit your answers?"
          titleId="ss-submit"
          onClose={() => setSheet(undefined)}
          footer={
            <View className="space-y-2.5">
              <Button onPress={submit}>Submit assessment</Button>
              <Button variant="secondary" onPress={() => setSheet(undefined)}>Keep working</Button>
            </View>
          }
        >
          <Text className="text-[14px] leading-[22px] text-slate-600">You answered {answered} of {a.questions.length} questions. Once submitted, your result is final and can’t be changed.</Text>
          {answered < a.questions.length && (
            <Alert tone="warning" title={`${a.questions.length - answered} unanswered`}>Unanswered questions are marked incorrect.</Alert>
          )}
        </Sheet>
      )}
    </PageLayout>
  );
}

export function ResultScreen() {
  const { sel, results, skills, jump, go, back, saveAttempt } = useSS();
  const a = assessmentById[sel.assessmentId];
  const r = results[a.id];
  const gate = useGate("ssResultLoading", "ssResultError");
  if (!r)
    return (
      <PageLayout title="Results" onBack={back}>
        <View className={card}><EmptyState icon={Trophy} title="No result yet">Complete this assessment to see your performance summary.</EmptyState></View>
      </PageLayout>
    );
  const passed = r.pct >= PASS;
  const skill = skills.find((s) => s.name === a.skill);
  const strengths = r.topics.filter((t) => t.correct === t.total);
  const focus = r.topics.filter((t) => t.correct < t.total);

  return (
    <PageLayout
      title="Results"
      onBack={() => jump("ssAssess")}
      backLabel="Back to assessments"
      footer={
        passed ? (
          <Button onPress={() => jump("ssAssess")}>Back to assessments</Button>
        ) : (
          <View className="space-y-2.5">
            <Button
              icon={<RotateCcw className="size-[18px]" aria-hidden />}
              onPress={() => {
                saveAttempt(a.id, { answers: Array(a.questions.length).fill(undefined), idx: 0, left: a.minutes * 60 });
                go("ssAssessRun");
              }}
            >
              Retake assessment
            </Button>
            <Button variant="secondary" onPress={() => jump("ssAssess")}>Back to assessments</Button>
          </View>
        )
      }
    >
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your results" onRetry={gate.retry} retrying={gate.retrying}>Your result is safely recorded. Try again.</ErrorState>
      ) : (
        <View className="space-y-5">
          <View className={`${card} flex flex-col items-center p-5 text-center`}>
            <Ring pct={r.pct} size={120} stroke={10} tone={passed ? "stroke-emerald-500" : "stroke-amber-500"} label={`Score ${r.pct}%`}>
              <Text className="text-[30px] leading-8 font-bold tracking-tight text-slate-900 tabular-nums">{r.pct}%</Text>
              <Text className="text-[12px] text-slate-500">{r.correct} of {r.total}</Text>
            </Ring>
            <Text className="mt-3 text-[18px] font-bold tracking-tight text-slate-900">{a.title}</Text>
            <Text className={`mt-1 text-[14px] font-semibold ${passed ? "text-emerald-700" : "text-amber-700"}`}>{passed ? "Passed" : `Below the ${PASS}% pass mark`}</Text>
            <Text className="mt-1 text-[12.5px] text-slate-500">Taken {r.takenOn} · {mmss(r.seconds)} used of {a.minutes}:00</Text>
          </View>

          {passed ? (
            <Alert tone="success" title={`${a.skill} verified`}>
              {skill ? `Added to your profile at ${levelLabels[skill.level - 1]} level.` : "Added to your profile."} This helps your opportunity matches.
            </Alert>
          ) : (
            <Alert tone="warning" title="Skill not verified yet">You need {PASS}% to verify {a.skill}. Review the focus areas below, then retake when you’re ready.</Alert>
          )}

          <View aria-label="Performance by topic">
            <SectionHeader title="Performance by topic" />
            <View className={`${card} space-y-4 p-4`}>
              {r.topics.map((t) => {
                const pct = Math.round((t.correct / t.total) * 100);
                return (
                  <View key={t.topic}>
                    <View className="mb-1.5 flex items-baseline justify-between text-[13.5px]">
                      <Text className="font-semibold text-slate-800">{t.topic}</Text>
                      <Text className="text-slate-500 tabular-nums">{t.correct}/{t.total} · {pct}%</Text>
                    </View>
                    <ProgressBar value={t.correct} max={t.total} label={`${t.topic} score`} color={pct === 100 ? "bg-emerald-500" : pct >= 50 ? "bg-brand-500" : "bg-amber-500"} />
                  </View>
                );
              })}
            </View>
          </View>

          <View className="grid gap-3">
            {strengths.length > 0 && (
              <View className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <Text className="text-[13.5px] font-semibold text-emerald-900">Strengths</Text>
                <Text className="mt-1 text-[13px] leading-5 text-emerald-900/85">{strengths.map((s) => s.topic).join(", ")}</Text>
              </View>
            )}
            {focus.length > 0 && (
              <View className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <Text className="text-[13.5px] font-semibold text-amber-950">Focus areas</Text>
                <Text className="mt-1 text-[13px] leading-5 text-amber-950/85">{focus.map((s) => s.topic).join(", ")}</Text>
              </View>
            )}
          </View>
          <LockedNote>This result is recorded by the system. It can’t be edited or deleted.</LockedNote>
        </View>
      )}
    </PageLayout>
  );
}
