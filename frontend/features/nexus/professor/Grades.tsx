import { useState } from "react";
import { ChevronRight, ClipboardList } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { ErrorState, InitialsAvatar, ProgressBar } from "@/components/ui";
import { courseById, courses, pendingReview, rosters } from "@/features/professor/data";
import { courseAverage, useNx } from "@/features/nexus/professor/store";
import { CourseChips, CourseTag, EmptyState, Frame, ListSkeleton, Metric, Pill, Stack, cardCls, useGate } from "@/features/nexus/professor/ui";
import { Pressable, Text, View } from "@/components/native";

/** Gradebook: grading progress per assignment and the students who need attention. */
export function GradesScreen({ courseId }: { courseId?: string }) {
  const { assignments, go, preset } = useNx();
  const gate = useGate("gradesLoading", "gradesError");
  const [course, setCourse] = useState(courseId ?? "all");

  const list = preset === "gradesEmpty" ? [] : assignments.filter((a) => course === "all" || a.courseId === course);
  const gradedCount = list.reduce((n, a) => n + a.submissions.filter((s) => s.grade !== undefined).length, 0);
  const waiting = list.reduce((n, a) => n + pendingReview(a), 0);
  let got = 0;
  let max = 0;
  for (const a of list)
    for (const s of a.submissions)
      if (s.grade !== undefined) {
        got += s.grade;
        max += a.points;
      }
  const avg = max ? Math.round((got / max) * 100) : undefined;

  const watch = (course === "all" ? courses : [courseById[course]])
    .flatMap((c) => rosters[c.id].map((s) => ({ s, c, avg: courseAverage(assignments, c.id, s.id) })))
    .filter((x): x is typeof x & { avg: number } => x.avg !== undefined && x.avg < 70)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 5);

  const sorted = [...list].sort((a, b) => pendingReview(b) - pendingReview(a));

  return (
    <Frame title="Gradebook">
      <Stack>
        <CourseChips value={course} onChange={setCourse} />
        {gate.loading ? (
          <ListSkeleton />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load the gradebook" onRetry={gate.retry} retrying={gate.retrying}>
            Grades are safe. We just couldn’t fetch them right now.
          </ErrorState>
        ) : list.length === 0 ? (
          <View className={cardCls}>
            <EmptyState icon={ClipboardList} title="Nothing to grade yet">
              Grades appear here after students submit work for your assignments.
            </EmptyState>
          </View>
        ) : (
          <>
            <View className="grid grid-cols-3 gap-3">
              <Metric label="Class average" value={avg === undefined ? "—" : `${avg}%`} />
              <Metric label="Graded" value={gradedCount} tone="text-emerald-700" />
              <Metric label="To grade" value={waiting} tone={waiting ? "text-amber-700" : undefined} />
            </View>
            <View aria-label="Grading progress">
              <SectionHeader title="Grading progress" />
              <View className="space-y-2.5">
                {sorted.map((a) => {
                  const graded = a.submissions.filter((s) => s.grade !== undefined);
                  const scored = graded.length ? Math.round((graded.reduce((n, s) => n + (s.grade ?? 0), 0) / (graded.length * a.points)) * 100) : undefined;
                  const pending = pendingReview(a);
                  return (
                    <View key={a.id}>
                      <Pressable
                        onPress={() => go({ v: "assign", id: a.id, tab: pending ? "grade" : "graded" })}
                        className={`${cardCls} w-full p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                      >
                        <View className="flex items-center justify-between gap-2">
                          <View className="flex min-w-0 items-center gap-2">
                            <CourseTag id={a.courseId} />
                            <Text className="truncate text-[12px] text-slate-500">{a.type}</Text>
                          </View>
                          {pending > 0 ? <Pill tone="amber">{pending} to grade</Pill> : <Pill tone="emerald">All graded</Pill>}
                        </View>
                        <Text className="mt-1.5 block text-[14.5px] font-semibold text-slate-900">{a.title}</Text>
                        <View className="mt-2.5 block">
                          <ProgressBar value={graded.length} max={a.submissions.length} label={`${a.title} graded`} color="bg-emerald-500" />
                        </View>
                        <View className="mt-1.5 flex items-center justify-between text-[12.5px] text-slate-500">
                          <Text>{graded.length} of {a.submissions.length} graded</Text>
                          <View className="flex items-center gap-1">
                            {scored === undefined ? "No average yet" : `Average ${scored}%`}
                            <ChevronRight className="size-4 text-slate-300" aria-hidden />
                          </View>
                        </View>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
            <View aria-label="Students to watch">
              <SectionHeader title="Students to watch" />
              {watch.length === 0 ? (
                <View className={cardCls}>
                  <EmptyState icon={ClipboardList} title="No one is below 70%">Course averages are healthy for graded work so far.</EmptyState>
                </View>
              ) : (
                <View className={`${cardCls} divide-y divide-slate-100`}>
                  {watch.map((x) => (
                    <View key={`${x.c.id}-${x.s.id}`}>
                      <Pressable
                        onPress={() => go({ v: "student", courseId: x.c.id, studentId: x.s.id })}
                        className="flex w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <InitialsAvatar name={x.s.name} size={36} />
                        <View className="min-w-0 flex-1">
                          <Text className="block truncate text-[14px] font-semibold text-slate-900">{x.s.name}</Text>
                          <Text className="block text-[12px] text-slate-500">{x.c.code} · ID {x.s.id}</Text>
                        </View>
                        <Text className="text-[14px] font-semibold text-red-600 tabular-nums">{x.avg}%</Text>
                        <ChevronRight className="size-4 text-slate-300" aria-hidden />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        )}
      </Stack>
    </Frame>
  );
}
