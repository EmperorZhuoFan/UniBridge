import { useEffect, useState } from "react";
import {
  Award,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  Target,
  TrendingUp,
} from "@/components/icons";
import { Card, SectionHeader } from "@/components/app";
import { EmptyState, ErrorState, ProgressBar, Segmented } from "@/components/ui";
import { Skeleton } from "@/components/PageLayout";
import { Ring } from "@/features/command/student/ui";
import { short } from "@/features/command/student/date";
import {
  academic,
  courses,
  gradePct,
  otherAssessments,
  pastSemesters,
  semester,
  statusOf,
  type Course,
} from "@/features/nexus/student/data";
import { NexusScreen, ReadOnlyNote, CourseChip } from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";

const letterTone = (letter: string) =>
  letter.startsWith("A")
    ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
    : letter.startsWith("B")
      ? "bg-sky-50 text-sky-800 ring-sky-200"
      : "bg-amber-50 text-amber-800 ring-amber-200";

function LetterBadge({ letter }: { letter: string }) {
  return (
    <View
      className={`grid h-8 min-w-9 shrink-0 place-items-center rounded-lg px-1.5 text-[14px] font-bold ring-1 ring-inset ${letterTone(letter)}`}
    >
      {letter}
    </View>
  );
}

type Row = { id: string; title: string; score: number; max: number; date: string };

function GpaChart({ current }: { current: string }) {
  const bars = [
    { id: "f2024", label: "Fall 24", gpa: pastSemesters.find((s) => s.id === "f2024")!.gpa },
    { id: "s2025", label: "Spr 25", gpa: pastSemesters.find((s) => s.id === "s2025")!.gpa },
    { id: "now", label: "Fall 25", gpa: academic.termGpaProjected, projected: true },
  ];
  const floor = 3;
  return (
    <View aria-label="GPA by semester">
      <View className="flex h-[132px] items-end justify-around gap-4 border-b border-slate-200 px-2">
        {bars.map((b) => {
          const on = (current === "now" && b.id === "now") || current === b.id;
          const h = ((b.gpa - floor) / (4 - floor)) * 100;
          return (
            <View
              key={b.id}
              className="flex h-full w-full max-w-16 flex-col items-center justify-end"
            >
              <Text className="mb-1 text-[12.5px] font-semibold tabular-nums text-slate-700">
                {b.gpa.toFixed(2)}
              </Text>
              <View
                className={`w-full rounded-t-lg ${b.projected ? "border-2 border-dashed border-brand-300 bg-brand-50" : on ? "bg-brand-700" : "bg-brand-200"}`}
                style={{ height: `${Math.max(h, 8)}%` }}
              />
            </View>
          );
        })}
      </View>
      <View className="flex justify-around gap-4 px-2 pt-1.5">
        {bars.map((b) => (
          <View key={b.id} className="w-full max-w-16 text-center text-[11.5px] text-slate-500">
            {b.label}
            {b.projected ? "*" : ""}
          </View>
        ))}
      </View>
      <Text className="mt-2 text-[11.5px] text-slate-500">
        Scale starts at 3.00. *Projected from your current grades.
      </Text>
    </View>
  );
}

export function GradesScreen({
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const { assignments } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "gradesLoading" ? "loading" : preset === "gradesError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [term, setTerm] = useState<string>(preset === "gradesPast" ? "s2025" : "now");
  const [open, setOpen] = useState<string | undefined>(
    preset === "gradesPast" ? undefined : "cs341",
  );
  const none = preset === "gradesEmpty" || preset === "nexusEmpty";
  useEffect(() => setOpen(undefined), [term]);

  const rowsFor = (c: Course): Row[] =>
    none
      ? []
      : [
          ...assignments
            .filter((a) => a.courseId === c.id && statusOf(a) === "graded")
            .map((a) => ({
              id: a.id,
              title: `${a.type} · ${a.title}`,
              score: a.grade!.score,
              max: a.points,
              date: a.grade!.gradedOn,
            })),
          ...otherAssessments
            .filter((x) => x.courseId === c.id)
            .map((x) => ({ id: x.id, title: x.title, score: x.score, max: x.max, date: x.date })),
        ].sort((a, b) => b.date.localeCompare(a.date));
  const ranked = [...courses].sort((a, b) => b.standing.pct - a.standing.pct);
  const best = ranked[0];
  const weakest = ranked[ranked.length - 1];
  const past = pastSemesters.find((s) => s.id === term);
  const totalGraded = courses.reduce((n, c) => n + rowsFor(c).length, 0);

  return (
    <NexusScreen
      title="Grades"
      current="nxGrades"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-4 px-5 pt-3"
          role="status"
          aria-label="Loading grades"
        >
          <Skeleton className="h-[160px] rounded-2xl" />
          <Skeleton className="h-11 rounded-xl" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[72px] rounded-2xl" />
          ))}
        </View>
      ) : state === "error" ? (
        <View className="px-5 pt-3">
          <ErrorState
            title="Couldn’t load your grades"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Your records are safe. Check your connection and try again.
          </ErrorState>
        </View>
      ) : (
        <View className="animate-[fade-in_0.25s_ease-out] space-y-6 px-5 pt-3">
          <Card className="p-4">
            <View className="flex items-center gap-4">
              <Ring
                pct={(academic.gpa / 4) * 100}
                size={96}
                stroke={10}
                label={`Cumulative GPA ${academic.gpa} out of 4.00`}
              >
                <Text>
                  <Text className="block text-[24px] leading-none font-bold tabular-nums">
                    {academic.gpa.toFixed(2)}
                  </Text>
                  <Text className="mt-0.5 block text-[10.5px] text-slate-500">cumulative</Text>
                </Text>
              </Ring>
              <View className="min-w-0 flex-1">
                <View className="flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-700">
                  <TrendingUp className="size-4" aria-hidden />+
                  {academic.gpaChange.toFixed(2)} since last semester
                </View>
                <Text className="mt-2 text-[12.5px] text-slate-500">Credits earned</Text>
                <Text className="text-[15px] font-semibold text-slate-900 tabular-nums">
                  {academic.creditsDone}{" "}
                  <Text className="font-normal text-slate-500">of {academic.creditsTotal}</Text>
                </Text>
                <View className="mt-1.5">
                  <ProgressBar
                    value={academic.creditsDone}
                    max={academic.creditsTotal}
                    label="Credits toward degree"
                  />
                </View>
              </View>
            </View>
          </Card>

          <View>
            <SectionHeader title="GPA by semester" />
            <Card className="p-4">
              <GpaChart current={term} />
            </Card>
          </View>

          <View className="space-y-3">
            <Segmented
              label="Semester"
              value={term}
              onChange={setTerm}
              options={[
                { id: "now", label: semester.name },
                { id: "s2025", label: "Spring 25" },
                { id: "f2024", label: "Fall 24" },
              ]}
            />

            {term === "now" ? (
              none ? (
                <EmptyState icon={ClipboardCheck} title="No grades yet">
                  Grades appear here once your professors mark your first assessments.
                </EmptyState>
              ) : (
                <>
                  <Text className="text-[12.5px] text-slate-500">
                    Current standing · {totalGraded} graded assessments so far. Final grades are
                    released after exams.
                  </Text>
                  <View className="space-y-2.5">
                    {courses.map((c) => {
                      const rows = rowsFor(c);
                      const isOpen = open === c.id;
                      const pendingCount = assignments.filter(
                        (a) => a.courseId === c.id && statusOf(a) !== "graded",
                      ).length;
                      return (
                        <View
                          key={c.id}
                          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]"
                        >
                          <Pressable
                            aria-expanded={isOpen}
                            onPress={() => setOpen(isOpen ? undefined : c.id)}
                            className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none focus-visible:ring-inset"
                          >
                            <View className="min-w-0 flex-1">
                              <View className="flex items-center gap-2">
                                <CourseChip course={c} />
                                <Text className="text-[12px] text-slate-500">
                                  {c.credits} credits
                                </Text>
                              </View>
                              <Text className="mt-1 block truncate text-[15px] font-semibold text-slate-900">
                                {c.name}
                              </Text>
                              <View className="mt-2 block">
                                <ProgressBar
                                  value={c.standing.pct}
                                  max={100}
                                  color={c.bar}
                                  label={`${c.name} standing`}
                                />
                              </View>
                            </View>
                            <View className="text-right">
                              <Text className="block text-[17px] font-bold text-slate-900 tabular-nums">
                                {c.standing.pct}%
                              </Text>
                              <LetterBadge letter={c.standing.letter} />
                            </View>
                            <ChevronDown
                              className={`size-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                              aria-hidden
                            />
                          </Pressable>
                          {isOpen && (
                            <View
                              className="border-t border-slate-100 bg-slate-50/60 px-3.5 py-2"
                            >
                              {rows.length === 0 ? (
                                <Text className="py-3 text-[13.5px] text-slate-500">
                                  Nothing has been graded in this course yet.
                                </Text>
                              ) : (
                                <View className="divide-y divide-slate-100">
                                  {rows.map((r) => (
                                    <View
                                      key={r.id}
                                      className="flex items-center justify-between gap-3 py-2.5"
                                    >
                                      <View className="min-w-0">
                                        <Text className="block truncate text-[13.5px] font-medium text-slate-800">
                                          {r.title}
                                        </Text>
                                        <Text className="text-[12px] text-slate-500">
                                          Graded {short(r.date)}
                                        </Text>
                                      </View>
                                      <View className="shrink-0 text-right">
                                        <Text className="block text-[14px] font-semibold text-slate-900 tabular-nums">
                                          {r.score}/{r.max}
                                        </Text>
                                        <Text className="text-[12px] text-slate-500 tabular-nums">
                                          {Math.round((r.score / r.max) * 100)}%
                                        </Text>
                                      </View>
                                    </View>
                                  ))}
                                </View>
                              )}
                              {pendingCount > 0 && (
                                <View className="border-t border-slate-100 py-2.5 text-[12.5px] text-slate-500">
                                  {pendingCount} more{" "}
                                  {pendingCount === 1 ? "assessment" : "assessments"} not graded
                                  yet.
                                </View>
                              )}
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </>
              )
            ) : past ? (
              <>
                <Card className="flex items-center justify-between p-4">
                  <Text>
                    <Text className="block text-[12.5px] text-slate-500">{past.name} GPA</Text>
                    <Text className="block text-[26px] leading-8 font-bold tabular-nums text-slate-900">
                      {past.gpa.toFixed(2)}
                    </Text>
                  </Text>
                  <Text className="text-right text-[13px] text-slate-600">
                    {past.credits} credits
                    {"\n"}
                    {past.courses.length} courses
                  </Text>
                </Card>
                <View className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                  {past.courses.map((c) => (
                    <View key={c.code} className="flex items-center gap-3 px-3.5 py-3">
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[14.5px] font-semibold text-slate-900">
                          {c.name}
                        </Text>
                        <Text className="text-[12.5px] text-slate-500">
                          {c.code} · {c.credits} credits
                        </Text>
                      </View>
                      <Text className="text-[13px] text-slate-500 tabular-nums">
                        {c.points.toFixed(1)}
                      </Text>
                      <LetterBadge letter={c.letter} />
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </View>

          {term === "now" && !none && (
            <View>
              <SectionHeader title="Performance overview" />
              <View className="space-y-2.5">
                <Card className="flex items-start gap-3 p-3.5">
                  <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Award className="size-5" aria-hidden />
                  </View>
                  <View>
                    <Text className="text-[12px] font-semibold text-slate-500">Strongest course</Text>
                    <Text className="text-[15px] font-semibold text-slate-900">{best.name}</Text>
                    <Text className="text-[13px] text-slate-600">
                      {best.standing.pct}% · {best.standing.letter}
                    </Text>
                  </View>
                </Card>
                <Card className="flex items-start gap-3 p-3.5">
                  <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <Target className="size-5" aria-hidden />
                  </View>
                  <View>
                    <Text className="text-[12px] font-semibold text-slate-500">Needs attention</Text>
                    <Text className="text-[15px] font-semibold text-slate-900">{weakest.name}</Text>
                    <Text className="text-[13px] text-slate-600">
                      {weakest.standing.pct}% · {weakest.standing.letter}. Quiz 3 and the midterm
                      cost the most marks.
                    </Text>
                  </View>
                </Card>
                <Card className="flex items-start gap-3 p-3.5">
                  <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <GraduationCap className="size-5" aria-hidden />
                  </View>
                  <View>
                    <Text className="text-[12px] font-semibold text-slate-500">Projected term GPA</Text>
                    <Text className="text-[15px] font-semibold text-slate-900 tabular-nums">
                      {academic.termGpaProjected.toFixed(2)}
                    </Text>
                    <Text className="text-[13px] text-slate-600">
                      Based on grades so far. Finals can change this.
                    </Text>
                  </View>
                </Card>
              </View>
            </View>
          )}

          <ReadOnlyNote>
            Grades are read-only. If you think a mark is wrong, contact your professor or open a
            request under University Services.
          </ReadOnlyNote>
        </View>
      )}
    </NexusScreen>
  );
}
