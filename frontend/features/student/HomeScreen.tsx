import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  ChevronRight,
  Clock,
  Megaphone,
  RotateCw,
  WifiOff,
} from "@/components/icons";
import {
  announcements,
  deadlines,
  modules,
  student,
  type Announcement,
  type Deadline,
  type ModuleId,
} from "@/features/student/data";
import type { StudentDashboardData } from "@/services/student/dashboardService";
import {
  Avatar,
  Card,
  HeaderActions,
  ModuleIcon,
  SectionHeader,
  TabHeader,
} from "@/components/app";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export type HomePreset = "default" | "boot" | "loading" | "offline" | "emptyDeadlines" | "modules";

const urgencyChip = {
  urgent: "bg-rose-50 text-rose-700",
  soon: "bg-amber-50 text-amber-800",
  later: "bg-slate-100 text-slate-600",
};

export function HomeScreen({
  preset,
  isLive,
  studentName,
  dashboard,
  dashboardLoading,
  dashboardError,
  onRetry,
  unread,
  onProfile,
  onModules,
  onNotifications,
  onOpenModule,
}: {
  preset: HomePreset;
  isLive: boolean;
  studentName?: string;
  dashboard: StudentDashboardData | null;
  dashboardLoading: boolean;
  dashboardError?: string;
  onRetry: () => void;
  unread: number;
  onProfile: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onOpenModule: (id: ModuleId) => void;
}) {
  const { user } = useSession();
  const [presetLoading, setPresetLoading] = useState(preset === "loading" || preset === "boot");
  const [offline, setOffline] = useState(preset === "offline");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (preset !== "boot") return;
    const t = setTimeout(() => setPresetLoading(false), 1100);
    return () => clearTimeout(t);
  }, [preset]);

  function retry() {
    if (isLive) {
      onRetry();
      return;
    }
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setOffline(false);
    }, 1200);
  }

  const loading = isLive ? dashboardLoading : presetLoading;
  const items: Deadline[] =
    preset === "emptyDeadlines"
      ? []
      : isLive
        ? dashboard?.deadlines ?? []
        : deadlines;
  const currentAnnouncements: Announcement[] = isLive
    ? dashboard?.announcements ?? []
    : announcements;
  const courseCount = isLive ? dashboard?.courseCount ?? 0 : student.courses;
  const termCredits = isLive ? dashboard?.termCredits ?? 0 : student.termCredits;
  const firstName = isLive
    ? studentName?.trim().split(/\s+/)[0] || "Student"
    : student.firstName;
  const hasError = isLive ? Boolean(dashboardError) : offline;

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Pressable
          onPress={onProfile}
          aria-label="Open profile"
          className="flex min-w-0 items-center gap-3 rounded-full text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <Avatar src={user?.profilePhoto ? { uri: user.profilePhoto } : undefined} size={44} />
          <View className="min-w-0">
            <Text className="block text-[13px] text-slate-500">Good morning,</Text>
            <Text className="block truncate text-[18px] leading-6 font-bold tracking-tight text-slate-900">
              {isLive ? studentName || "Student" : `${firstName} Haddad`}
            </Text>
          </View>
        </Pressable>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {hasError && (
          <View
            role="alert"
            className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] text-amber-950"
          >
            <WifiOff className="size-[18px] shrink-0 text-amber-600" aria-hidden />
            <View className="flex-1 leading-5">
              <Text className="font-semibold">
                {isLive ? "Could not load your university data." : "You’re offline."}
              </Text>{" "}
              {isLive ? dashboardError : "Showing data from 8:12 AM."}
            </View>
            <Pressable
              onPress={retry}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100 focus-visible:ring-4 focus-visible:outline-none"
            >
              <RotateCw
                className={`size-3.5 ${retrying ? "animate-spin" : ""}`}
                aria-hidden
              />
              {retrying ? "Retrying" : "Retry"}
            </Pressable>
          </View>
        )}

        {loading ? (
          <HomeSkeleton />
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            {/* Academic overview */}
            <View>
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <View className="relative flex items-center justify-between">
                  <Text className="text-[13px] font-medium text-white/70">
                    Academic overview
                  </Text>
                  <View className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85">
                    {isLive ? "From university records" : `Fall 2025 · Week ${student.semesterWeek} of ${student.semesterWeeks}`}
                  </View>
                </View>
                <View className="relative mt-4 flex items-center gap-5">
                  <CourseCountRing value={courseCount} />
                  <View className="grid flex-1 grid-cols-1 gap-3">
                    <View>
                      <View className="text-[12px] text-white/60">Current study load</View>
                      <View className="mt-0.5 text-[15px] font-semibold">
                        {courseCount} courses · {termCredits} credits
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick access */}
            <View aria-label="Quick access to modules">
              <SectionHeader title="Quick access" />
              <View className="grid grid-cols-5 gap-1.5">
                {modules.map((m) => (
                  <View key={m.id}>
                    <Pressable
                      onPress={() => onOpenModule(m.id)}
                      aria-label={m.name}
                      className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1.5 transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <ModuleIcon module={m} size="md" />
                      <Text className="text-[11.5px] leading-4 font-medium text-slate-700">
                        {m.short}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            {/* Deadlines */}
            <View aria-label="Upcoming deadlines">
              <SectionHeader
                title="Upcoming deadlines"
                meta={items.length ? `${items.length} this week` : undefined}
              />
              {items.length ? (
                <Card className="divide-y divide-slate-100">
                  {items.map((d) => (
                    <View key={d.id} className="flex items-center gap-3.5 p-3.5">
                      <View
                        className={`h-11 w-1 shrink-0 rounded-full ${d.color}`}
                        aria-hidden
                      />
                      <View className="min-w-0 flex-1">
                        <Text className="text-[12px] font-medium text-slate-500">
                          {d.course} · {d.type}
                        </Text>
                        <Text className="truncate text-[15px] font-semibold text-slate-900">
                          {d.title}
                        </Text>
                        <View
                          className={`mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-medium ${urgencyChip[d.urgency]}`}
                        >
                          <Clock className="size-3" aria-hidden />
                          {d.due}
                        </View>
                      </View>
                    </View>
                  ))}
                </Card>
              ) : (
                <Card className="flex flex-col items-center px-6 py-7 text-center">
                  <View className="grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CalendarCheck2 className="size-6" aria-hidden />
                  </View>
                  <Text className="mt-3 text-[15px] font-semibold text-slate-900">
                    You’re all caught up
                  </Text>
                  <Text className="mt-1 text-[13.5px] leading-5 text-slate-500">
                    No assignments due in the next 7 days.
                  </Text>
                </Card>
              )}
            </View>

            {/* Announcements */}
            <View aria-label="Recent announcements">
              <SectionHeader title="Announcements" />
              {currentAnnouncements.length ? (
                <View className="space-y-2.5">
                  {currentAnnouncements.map((a) => {
                    const Icon = a.icon;
                    return (
                      <View key={a.id}>
                        <Card className="flex items-start gap-3 p-3.5">
                          <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                            <Icon className="size-[18px]" aria-hidden />
                          </View>
                          <View className="min-w-0 flex-1">
                            <View className="flex items-center gap-2 text-[12px] text-slate-500">
                              <Text className="font-medium text-slate-600">{a.source}</Text>
                              <Text aria-hidden>·</Text>
                              {a.time}
                            </View>
                            <Text className="mt-0.5 text-[14.5px] leading-5 font-semibold text-slate-900">
                              {a.title}
                            </Text>
                            {a.content && (
                              <Text className="mt-1 text-[13px] leading-5 text-slate-600">
                                {a.content}
                              </Text>
                            )}
                            {a.important && (
                              <View className="mt-2 inline-flex items-center gap-1 rounded-md bg-brand-50 px-1.5 py-0.5 text-[11.5px] font-semibold text-brand-700">
                                <Megaphone className="size-3" aria-hidden />
                                Important
                              </View>
                            )}
                          </View>
                          <ChevronRight
                            className="mt-2.5 size-4 shrink-0 text-slate-300"
                            aria-hidden
                          />
                        </Card>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Card className="px-4 py-5 text-center">
                  <Text className="text-[14px] font-medium text-slate-700">
                    No course announcements yet
                  </Text>
                  <Text className="mt-1 text-[13px] leading-5 text-slate-500">
                    New announcements from your enrolled courses will appear here.
                  </Text>
                </Card>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function CourseCountRing({ value }: { value: number }) {
  return (
    <View className="flex size-[104px] shrink-0 items-center justify-center rounded-full border-[9px] border-white/15">
      <View className="text-[26px] leading-none font-bold tracking-tight">{value}</View>
      <View className="mt-1 text-[11px] text-white/60">courses</View>
    </View>
  );
}

function HomeSkeleton() {
  const bar = "rounded-md bg-slate-200/80";
  return (
    <View className="animate-pulse space-y-7" role="status" aria-label="Loading your dashboard">
      <View className="h-[218px] rounded-[22px] bg-slate-200/80" />
      <View>
        <View className={`h-4 w-28 ${bar}`} />
        <View className="mt-3 grid grid-cols-5 gap-1.5">
          {Array.from({ length: 5 }, (_, i) => (
            <View key={i} className="flex flex-col items-center gap-2 py-1.5">
              <View className="size-12 rounded-2xl bg-slate-200/80" />
              <View className={`h-2.5 w-10 ${bar}`} />
            </View>
          ))}
        </View>
      </View>
      <View>
        <View className={`h-4 w-40 ${bar}`} />
        <View className="mt-3 space-y-px overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {Array.from({ length: 3 }, (_, i) => (
            <View key={i} className="flex gap-3.5 p-3.5">
              <View className="h-11 w-1 rounded-full bg-slate-200" />
              <View className="flex-1 space-y-2">
                <View className={`h-2.5 w-24 ${bar}`} />
                <View className={`h-3.5 w-44 ${bar}`} />
                <View className={`h-3 w-28 ${bar}`} />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
