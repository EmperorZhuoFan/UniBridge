import { useState } from "react";
import { BadgeCheck, CalendarClock, Check, ChevronRight, CircleAlert, ExternalLink, Lightbulb, Target, X } from "@/components/icons";
import { Button } from "@/components/Button";
import { ErrorState, ProgressBar, Segmented, EmptyState } from "@/components/ui";
import { SectionHeader } from "@/components/app";
import { daysLeft, deadlineLabel, formatDay, opportunityById } from "@/features/career/student/data";
import { CategoryTag, OrgMark } from "@/features/career/student/ui";
import { allMatches, computeMatch, matchTone, type Match } from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { GuidanceNote, ListSkeleton, PageLayout, Ring, SSScreen, card, useGate } from "@/features/intelligence/student/ui";
import { Pressable, Text, View } from "@/components/native";

export function ScoreRing({ score, size = 52 }: { score: number; size?: number }) {
  const t = matchTone(score);
  return (
    <Ring pct={score} size={size} stroke={5} tone={t.ring} label={`${score}% match, ${t.label}`}>
      <Text className={`${size > 60 ? "text-[17px]" : "text-[13px]"} leading-none font-bold tabular-nums ${t.text}`}>{score}%</Text>
    </Ring>
  );
}

/** Compact row that always states why: the top matching signals sit under the title. */
export function MatchRow({ m, onClick }: { m: Match; onClick: () => void }) {
  const t = matchTone(m.score);
  const skillNames = [...new Set(m.matched.map((x) => x.name))].slice(0, 2);
  const reason = [skillNames.length ? `Skills: ${skillNames.join(", ")}` : "", m.interests[0] ? `Interest: ${m.interests[0]}` : ""].filter(Boolean).join(" · ");
  const left = daysLeft(m.opp.deadline);
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${m.opp.title}, ${m.score}% match. ${deadlineLabel(m.opp.deadline)}. Open`}
      className={`${card} flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
    >
      <ScoreRing score={m.score} />
      <View className="min-w-0 flex-1">
        <View className="flex items-center gap-2">
          <CategoryTag id={m.opp.category} />
          <Text className={`text-[11.5px] font-semibold ${t.text}`}>{t.label}</Text>
        </View>
        <Text className="mt-1 block truncate text-[14.5px] leading-5 font-semibold text-slate-900">{m.opp.title}</Text>
        <Text className="block truncate text-[12.5px] text-slate-500">{m.opp.org}</Text>
        <Text className="mt-1 block truncate text-[12px] text-slate-500">
          {reason || "Matches your qualifications"}
        </Text>
        <Text className={`mt-0.5 block text-[12px] font-medium ${left <= 3 ? "text-red-600" : "text-slate-500"}`}>{deadlineLabel(m.opp.deadline)}</Text>
      </View>
      <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
    </Pressable>
  );
}

export function MatchesScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { skills, interests, go, jump, preset } = useSS();
  const gate = useGate("ssMatchesLoading", "ssMatchesError");
  const [sort, setSort] = useState<"best" | "soon">("best");
  const all = preset === "ssMatchesEmpty" || preset === "ssEmpty" ? [] : allMatches(skills, interests);
  const list = [...all].sort((a, b) => (sort === "best" ? b.score - a.score : daysLeft(a.opp.deadline) - daysLeft(b.opp.deadline)));
  return (
    <SSScreen current="ssMatches" unread={unread} onModules={onModules} onNotifications={onNotifications}>
      <Text className="text-[13.5px] leading-5 text-slate-500">
        Open opportunities ranked by how well they fit your skills, interests and qualifications.
      </Text>
      <GuidanceNote />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your matches" onRetry={gate.retry} retrying={gate.retrying}>
          Recommendations are temporarily unavailable. Try again in a moment.
        </ErrorState>
      ) : list.length === 0 ? (
        <View className={card}>
          <EmptyState
            icon={Target}
            title="No matches yet"
            action={<Button className="h-11" onPress={() => jump("ssSkills")}>Add skills</Button>}
          >
            Add skills and interests to your profile and we’ll recommend opportunities that fit.
          </EmptyState>
        </View>
      ) : (
        <>
          <Segmented
            label="Sort matches"
            value={sort}
            onChange={setSort}
            options={[
              { id: "best", label: "Best match", count: list.length },
              { id: "soon", label: "Closing soon" },
            ]}
          />
          <View className="space-y-2.5">
            {list.map((m) => (
              <View key={m.opp.id}><MatchRow m={m} onClick={() => go("ssMatch", { matchId: m.opp.id })} /></View>
            ))}
          </View>
          <Text className="text-[12.5px] leading-[18px] text-slate-500">Only opportunities whose requirements you meet are recommended. Browse everything in Career.</Text>
        </>
      )}
    </SSScreen>
  );
}

export function MatchDetailScreen() {
  const { sel, skills, interests, back, go, openOpportunity } = useSS();
  const gate = useGate("ssMatchLoading", "ssMatchError");
  const opp = opportunityById[sel.matchId];
  const m = computeMatch(opp, skills, interests);
  const t = matchTone(m.score);
  const left = daysLeft(opp.deadline);
  const unmet = opp.eligibility.filter((e) => !e.met);
  const bars = [
    { label: "Skills", value: m.parts.skills, note: `${m.matched.length} of ${opp.skills.length} required skills` },
    { label: "Interests", value: m.parts.interests, note: m.interests.length ? m.interests.join(", ") : "No overlap with your interests" },
    { label: "Qualifications", value: m.parts.quals, note: `${opp.eligibility.filter((e) => e.met).length} of ${opp.eligibility.length} requirements met` },
  ];

  return (
    <PageLayout
      title="Match details"
      onBack={back}
      footer={
        <Button icon={<ExternalLink className="size-[18px]" aria-hidden />} onPress={() => openOpportunity(opp.id)}>
          View opportunity & apply
        </Button>
      }
    >
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load this match" onRetry={gate.retry} retrying={gate.retrying}>
          The match breakdown didn’t load.
        </ErrorState>
      ) : (
        <View className="space-y-5">
          <View className={`${card} p-4`}>
            <View className="flex items-start gap-3">
              <OrgMark opp={opp} size={44} />
              <View className="min-w-0 flex-1">
                <CategoryTag id={opp.category} />
                <Text className="mt-1 text-[17px] leading-6 font-bold tracking-tight text-slate-900">{opp.title}</Text>
                <Text className="text-[13px] text-slate-500">{opp.org}</Text>
              </View>
            </View>
            <View className="mt-4 flex items-center gap-4 rounded-xl bg-slate-50 p-3">
              <ScoreRing score={m.score} size={72} />
              <View className="min-w-0">
                <Text className={`text-[15px] font-bold ${t.text}`}>{t.label}</Text>
                <Text className="text-[12.5px] leading-[18px] text-slate-600">Based on your skills, interests and qualifications. A guide, not a guarantee.</Text>
              </View>
            </View>
            <View className={`mt-3 flex items-center gap-2 text-[13px] font-semibold ${left <= 3 ? "text-red-600" : "text-slate-700"}`}>
              <CalendarClock className="size-4" aria-hidden />
              {deadlineLabel(opp.deadline)} · Apply by {formatDay(opp.deadline)}
            </View>
          </View>

          <View aria-label="Why this matches">
            <SectionHeader title="Why this matches you" />
            <View className={`${card} space-y-4 p-4`}>
              {bars.map((b) => (
                <View key={b.label}>
                  <View className="mb-1.5 flex items-baseline justify-between">
                    <Text className="text-[13.5px] font-semibold text-slate-800">{b.label}</Text>
                    <Text className="text-[13px] font-semibold text-slate-600 tabular-nums">{b.value}%</Text>
                  </View>
                  <ProgressBar value={b.value} max={100} label={`${b.label} match`} color={b.value >= 70 ? "bg-emerald-500" : b.value >= 40 ? "bg-brand-500" : "bg-amber-400"} />
                  <Text className="mt-1 text-[12.5px] text-slate-500">{b.note}</Text>
                </View>
              ))}
            </View>
          </View>

          <View aria-label="Skills comparison">
            <SectionHeader title="Skills they look for" />
            <View className={`${card} divide-y divide-slate-100`}>
              {opp.skills.map((need) => {
                const have = m.matched.find((x) => need.toLowerCase().includes(x.name.toLowerCase()) || x.name.toLowerCase().includes(need.toLowerCase()));
                return (
                  <View key={need} className="flex items-center gap-3 px-3.5 py-3">
                    <View className={`grid size-6 shrink-0 place-items-center rounded-full ${have ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                      {have ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" aria-hidden />}
                    </View>
                    <View className="min-w-0 flex-1">
                      <Text className="block text-[14px] font-medium text-slate-900">{need}</Text>
                      <Text className="block text-[12px] text-slate-500">
                        {have ? (have.verified ? "You have this · verified" : "You have this · not yet verified") : "Not on your profile"}
                      </Text>
                    </View>
                    {have?.verified && <BadgeCheck className="size-4 text-emerald-600" aria-label="Verified" />}
                  </View>
                );
              })}
            </View>
          </View>

          <View aria-label="Eligibility">
            <SectionHeader title="Eligibility requirements" />
            <View className={`${card} divide-y divide-slate-100`}>
              {opp.eligibility.map((e) => (
                <View key={e.text} className="flex items-start gap-3 px-3.5 py-3">
                  <View className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${e.met ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                    {e.met ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <CircleAlert className="size-3.5" aria-hidden />}
                  </View>
                  <Text className="text-[13.5px] leading-5 text-slate-700">{e.text}<Text className="sr-only">{e.met ? ", met" : ", not met"}</Text></Text>
                </View>
              ))}
            </View>
            {unmet.length > 0 && <Text className="mt-2 text-[12.5px] text-red-600">You may not be eligible yet. Check the requirements before applying.</Text>}
          </View>

          {m.missing.length > 0 && (
            <View aria-label="Improve your match" className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <View className="flex items-center gap-2 text-[14px] font-semibold text-amber-950"><Lightbulb className="size-4" aria-hidden />Improve this match</View>
              <Text className="mt-1 text-[13px] leading-5 text-amber-950/85">
                Add or verify {m.missing.slice(0, 3).join(", ")} on your profile to raise your score.
              </Text>
              <Pressable onPress={() => go("ssSkills")} className="mt-2 text-[13px] font-semibold text-amber-900 underline underline-offset-2">Update skills</Pressable>
            </View>
          )}
          <GuidanceNote />
        </View>
      )}
    </PageLayout>
  );
}
