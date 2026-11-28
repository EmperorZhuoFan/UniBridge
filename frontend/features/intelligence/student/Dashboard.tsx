import { ArrowRight, BadgeCheck, ChevronRight, Clock, GraduationCap, Radar, ScrollText, Target, UserRound, type LucideIcon } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { ErrorState, ProgressBar } from "@/components/ui";
import { Skeleton } from "@/components/PageLayout";
import { allMatches, assessmentById, student, type View } from "@/features/intelligence/student/data";
import { MatchRow } from "@/features/intelligence/student/Matches";
import { useSS } from "@/features/intelligence/student/store";
import { CompletionRing, GuidanceNote, SSScreen, card, useGate, Metric } from "@/features/intelligence/student/ui";
import { EmptyState } from "@/components/ui";
import { Pressable, Text, View as NView } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function SSDashboard({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { user } = useSession();
  const { skills, entries, interests, results, attempts, completion, go, jump, preset } = useSS();
  const gate = useGate("ssLoading", "ssError");
  const matches = allMatches(skills, interests);
  const verifiedSkills = skills.filter((s) => s.status === "verified");
  const technical = skills.filter((s) => s.cat !== "soft");
  const todo = completion.steps.filter((s) => !s.done);
  const inProgress = Object.entries(attempts)[0];
  const verifiedEntries = entries.filter((e) => e.status === "verified").length;
  const pendingEntries = entries.filter((e) => e.status === "pending").length;
  const count = (k: string) => entries.filter((e) => e.kind === k).length;
  const brandNew = preset === "ssEmpty";

  const quick: { label: string; hint: string; icon: LucideIcon; to: View }[] = [
    { label: "Profile", hint: `${completion.pct}% complete`, icon: UserRound, to: "ssProfile" },
    { label: "Assessments", hint: `${Object.keys(results).length} completed`, icon: ScrollText, to: "ssAssess" },
    { label: "Matches", hint: `${matches.length} for you`, icon: Target, to: "ssMatches" },
    { label: "Report", hint: "Strengths & gaps", icon: Radar, to: "ssReport" },
  ];

  return (
    <SSScreen current="ss" unread={unread} onModules={onModules} onNotifications={onNotifications}>
      {gate.loading ? (
        <NView className="animate-pulse space-y-4" aria-busy aria-label="Loading">
          <Skeleton className="h-36 rounded-2xl" />
          <NView className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </NView>
          <Skeleton className="h-44 rounded-2xl" />
        </NView>
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your profile" onRetry={gate.retry} retrying={gate.retrying}>
          We couldn’t reach Performance Score. Nothing you entered was lost.
        </ErrorState>
      ) : (
        <>
          <NView className="rounded-2xl bg-brand-800 p-4 text-white">
            <NView className="flex items-center gap-4">
              <NView className="min-w-0 flex-1">
                <Text className="text-[13px] text-brand-200">Good morning</Text>
                <Text className="text-[21px] leading-7 font-bold tracking-tight">
                  {user?.fullName.trim().split(/\s+/)[0] || student.firstName}
                </Text>
                <Text className="mt-1 text-[13px] leading-5 text-brand-100">
                  {student.track}
                </Text>
              </NView>
              <CompletionRing pct={completion.pct} tone="stroke-accent-400" track="stroke-white/20" valueClass="text-white" captionClass="text-brand-200" />
            </NView>
            {todo.length > 0 ? (
              <Pressable
                onPress={() => jump(todo[0].to)}
                className="mt-4 flex w-full items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-left text-[13px] hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
              >
                <NView className="min-w-0 flex-1">
                  <Text className="block text-[11.5px] text-brand-200">Next step</Text>
                  <Text className="block truncate font-semibold">{todo[0].label}</Text>
                </NView>
                <ArrowRight className="size-4" aria-hidden />
              </Pressable>
            ) : (
              <NView className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-[13px]">
                <BadgeCheck className="size-4 text-accent-300" aria-hidden /> Your profile is complete.
              </NView>
            )}
          </NView>

          {brandNew && (
            <NView className={card}>
              <EmptyState icon={UserRound} title="Build your intelligence profile">
                Add skills, projects and interests so UniBridge can recommend opportunities that fit you.
              </EmptyState>
            </NView>
          )}

          <NView aria-label="Quick access" className="grid grid-cols-2 gap-3">
            {quick.map((q) => {
              const Icon = q.icon;
              return (
                <Pressable
                  key={q.label}
                  onPress={() => jump(q.to)}
                  className={`${card} flex items-center gap-3 p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                >
                  <NView className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" aria-hidden />
                  </NView>
                  <NView className="min-w-0">
                    <Text className="block text-[14px] leading-[18px] font-semibold text-slate-900">{q.label}</Text>
                    <Text className="mt-0.5 block text-[12px] leading-4 text-slate-500">{q.hint}</Text>
                  </NView>
                </Pressable>
              );
            })}
          </NView>

          <NView aria-label="Academic performance">
            <SectionHeader title="Academic performance" />
            <NView className={`${card} p-4`}>
              <NView className="flex items-end justify-between">
                <NView>
                  <Text className="text-[12px] text-slate-500">Cumulative GPA</Text>
                  <Text className="text-[30px] leading-9 font-bold tracking-tight text-slate-900 tabular-nums">
                    {student.gpa.toFixed(2)}
                    <Text className="ml-1 text-[14px] font-medium text-slate-400">/ 4.00</Text>
                  </Text>
                </NView>
                <NView className="mb-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-700">
                  +{student.gpaChange.toFixed(2)} this term
                </NView>
              </NView>
              <NView className="mt-3">
                <ProgressBar value={student.creditsDone} max={student.creditsTotal} label="Credits completed" />
                <NView className="mt-1.5 flex justify-between text-[12.5px] text-slate-500">
                  <Text>{student.creditsDone} of {student.creditsTotal} credits</Text>
                  <Text>{student.standing}</Text>
                </NView>
              </NView>
            </NView>
          </NView>

          <NView aria-label="Skills overview">
            <SectionHeader
              title="Skills"
              action={<Pressable onPress={() => jump("ssSkills")} className="text-[13px] font-semibold text-brand-700">Manage</Pressable>}
            />
            <NView className={`${card} p-4`}>
              <NView className="grid grid-cols-3 gap-2 text-center">
                <NView><Text className="text-[20px] font-bold text-emerald-700 tabular-nums">{verifiedSkills.length}</Text><Text className="text-[12px] text-slate-500">Verified</Text></NView>
                <NView><Text className="text-[20px] font-bold text-sky-700 tabular-nums">{skills.filter((s) => s.status === "pending").length}</Text><Text className="text-[12px] text-slate-500">Under review</Text></NView>
                <NView><Text className="text-[20px] font-bold text-slate-700 tabular-nums">{skills.filter((s) => s.status === "unverified" || s.status === "rejected").length}</Text><Text className="text-[12px] text-slate-500">Unverified</Text></NView>
              </NView>
              {technical.length > 0 ? (
                <NView className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {[...technical].sort((a, b) => Number(b.status === "verified") - Number(a.status === "verified") || b.level - a.level).slice(0, 8).map((s) => (
                    <NView key={s.id} className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium ring-1 ring-inset ${s.status === "verified" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-50 text-slate-600 ring-slate-200"}`}>
                      {s.status === "verified" && <BadgeCheck className="size-3.5" aria-hidden />}
                      {s.name}
                      {s.status === "verified" && <Text className="sr-only">, verified</Text>}
                    </NView>
                  ))}
                </NView>
              ) : (
                <Text className="mt-3 border-t border-slate-100 pt-3 text-[13px] text-slate-500">No skills yet. Add your first skill to start matching.</Text>
              )}
            </NView>
          </NView>

          <NView aria-label="Projects and achievements">
            <SectionHeader
              title="Projects & achievements"
              action={<Pressable onPress={() => jump("ssProjects")} className="text-[13px] font-semibold text-brand-700">View all</Pressable>}
            />
            <NView className="grid grid-cols-4 gap-2">
              <Metric label="Projects" value={count("project")} />
              <Metric label="Certs" value={count("certification")} />
              <Metric label="Activities" value={count("activity")} />
              <Metric label="Awards" value={count("award")} />
            </NView>
            <NView className="mt-2 flex items-center gap-3 text-[12.5px] text-slate-500">
              <NView className="flex items-center gap-1"><BadgeCheck className="size-4 text-emerald-600" aria-hidden />{verifiedEntries} verified</NView>
              <NView className="flex items-center gap-1"><Clock className="size-4 text-sky-600" aria-hidden />{pendingEntries} under review</NView>
            </NView>
          </NView>

          {inProgress && (
            <Pressable
              onPress={() => go("ssAssessRun", { assessmentId: inProgress[0] })}
              className={`${card} flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
            >
              <NView className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><GraduationCap className="size-5" aria-hidden /></NView>
              <NView className="min-w-0 flex-1">
                <Text className="block text-[12px] font-semibold text-amber-700">Assessment in progress</Text>
                <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{assessmentById[inProgress[0]].title}</Text>
                <Text className="block text-[12.5px] text-slate-500">{inProgress[1].answers.filter((a) => a !== undefined).length} of {assessmentById[inProgress[0]].questions.length} answered</Text>
              </NView>
              <ChevronRight className="size-4 text-slate-300" aria-hidden />
            </Pressable>
          )}

          <NView aria-label="Recommended opportunities">
            <SectionHeader
              title="Recommended for you"
              action={<Pressable onPress={() => jump("ssMatches")} className="text-[13px] font-semibold text-brand-700">See all</Pressable>}
            />
            {matches.length === 0 ? (
              <NView className={card}>
                <EmptyState icon={Target} title="No matches yet">Add skills and interests to get personalized recommendations.</EmptyState>
              </NView>
            ) : (
              <NView className="space-y-2.5">
                {matches.slice(0, 3).map((m) => (
                  <NView key={m.opp.id}><MatchRow m={m} onClick={() => go("ssMatch", { matchId: m.opp.id })} /></NView>
                ))}
              </NView>
            )}
            <NView className="mt-3"><GuidanceNote /></NView>
          </NView>
        </>
      )}
    </SSScreen>
  );
}
