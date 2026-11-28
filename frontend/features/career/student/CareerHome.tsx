import { useEffect, useState } from "react";
import {
  BellRing,
  ChevronRight,
  FileText,
  FolderOpen,
  Hourglass,
  LayoutGrid,
  Search,
} from "@/components/icons";
import { Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  appStatusMeta,
  appStatusOrder,
  categories,
  daysLeft,
  isOpen,
  opportunities,
  type Application,
  type OppCategory,
} from "@/features/career/student/data";
import { FeaturedCard, OpportunityCard, Skeleton } from "@/features/career/student/ui";
import { Recommendations } from "@/features/career/student/Recommendations";
import { Pressable, Text, View } from "@/components/native";

export type BrowseInit = { category?: OppCategory; focusSearch?: boolean; closingSoon?: boolean };

export function CareerHome({
  preset,
  unread,
  applications,
  recommendationsEnabled,
  onModules,
  onNotifications,
  onBrowse,
  onOpen,
  onApplications,
}: {
  preset: string;
  unread: number;
  applications: Application[];
  recommendationsEnabled: boolean;
  onModules: () => void;
  onNotifications: () => void;
  onBrowse: (init?: BrowseInit) => void;
  onOpen: (id: string) => void;
  onApplications: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "careerLoading" ? "loading" : preset === "careerError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const list = preset === "careerEmpty" ? [] : opportunities;
  const open = list.filter(isOpen);
  const featured = open.filter((o) => o.featured);
  const recent = [...open].sort((a, b) => a.posted - b.posted).slice(0, 4);
  const closingSoon = open.filter((o) => daysLeft(o.deadline) <= 7).length;
  const applied = new Set(applications.map((a) => a.opportunityId));
  const updates = applications.filter((a) => a.unread).length;

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Career & Development</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 pt-1 pb-6 [scrollbar-width:none]">
        {state === "loading" ? (
          <View
            className="animate-pulse space-y-6 px-5"
            role="status"
            aria-label="Loading opportunities"
          >
            <Skeleton className="h-4 w-72" />
            <Skeleton className="h-[52px] w-full rounded-[10px]" />
            <Skeleton className="h-[84px] w-full rounded-2xl" />
            <View className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="h-[84px] rounded-2xl" />
              ))}
            </View>
            <Skeleton className="h-[216px] w-[264px] rounded-[22px]" />
          </View>
        ) : state === "error" ? (
          <View className="px-5 pt-2">
            <ErrorState
              title="Couldn’t load opportunities"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                timer.id = setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              Check your connection and try again. Your applications are safe.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            <View className="space-y-4 px-5">
              <Text className="text-[14.5px] leading-[22px] text-slate-600">
                Find internships, jobs and events that fit your studies, then apply in a few taps.
                Track every application in one place.
              </Text>

              <Pressable
                onPress={() => onBrowse({ focusSearch: true })}
                aria-label="Search opportunities"
                className="flex h-[52px] w-full items-center gap-2.5 rounded-[10px] border border-slate-300 bg-white px-3.5 text-left transition hover:border-slate-400 focus-visible:border-brand-600 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <Search className="size-[18px] text-slate-400" aria-hidden />
                <Text className="text-[15px] text-slate-400">
                  Search roles, events, organizations
                </Text>
              </Pressable>

              {/* My applications */}
              <Pressable
                onPress={onApplications}
                className="relative w-full overflow-hidden rounded-[20px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-4 text-left text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)] focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
              >
                <View
                  aria-hidden
                  className="absolute -top-14 -right-10 size-40 rounded-full border-[16px] border-white/[0.06]"
                />
                <View className="relative flex items-center gap-3">
                  <View className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/12">
                    <FolderOpen className="size-5" aria-hidden />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="block text-[16px] leading-5 font-semibold">
                      My applications
                    </Text>
                    <Text className="block text-[13px] text-white/70">
                      {applications.length === 0
                        ? "You haven’t applied yet"
                        : `${applications.length} submitted${updates ? ` · ${updates} new ${updates === 1 ? "update" : "updates"}` : ""}`}
                    </Text>
                  </View>
                  {updates > 0 && (
                    <View className="grid h-6 min-w-6 place-items-center rounded-full bg-accent-400 px-1.5 text-[12px] font-bold text-brand-950">
                      {updates}
                    </View>
                  )}
                  <ChevronRight className="size-5 shrink-0 text-white/60" aria-hidden />
                </View>
                {applications.length > 0 && (
                  <View className="relative mt-3.5 flex flex-wrap gap-1.5">
                    {appStatusOrder
                      .filter((s) => applications.some((a) => a.status === s))
                      .map((s) => (
                        <View
                          key={s}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-medium text-white/90"
                        >
                          <View
                            className={`size-1.5 rounded-full ${appStatusMeta[s].dot}`}
                            aria-hidden
                          />
                          {applications.filter((a) => a.status === s).length}{" "}
                          {appStatusMeta[s].label}
                        </View>
                      ))}
                  </View>
                )}
              </Pressable>
            </View>

            <Recommendations enabled={recommendationsEnabled} />

            {list.length === 0 ? (
              <View className="px-5">
                <Card>
                  <EmptyState icon={Hourglass} title="No opportunities right now">
                    New internships, jobs and events are posted every week. Check back soon, we’ll
                    notify you when something matches.
                  </EmptyState>
                </Card>
              </View>
            ) : (
              <>
                {/* Categories */}
                <View aria-label="Opportunity categories" className="px-5">
                  <SectionHeader title="Explore by category" />
                  <View className="grid grid-cols-4 gap-x-2 gap-y-3">
                    <View>
                      <CategoryTile
                        label="All"
                        count={open.length}
                        tint="bg-slate-100 text-slate-700"
                        icon={LayoutGrid}
                        onClick={() => onBrowse()}
                      />
                    </View>
                    {categories.map((c) => (
                      <View key={c.id}>
                        <CategoryTile
                          label={c.label}
                          count={open.filter((o) => o.category === c.id).length}
                          tint={c.tint}
                          icon={c.icon}
                          onClick={() => onBrowse({ category: c.id })}
                        />
                      </View>
                    ))}
                  </View>
                </View>

                {closingSoon > 0 && (
                  <View className="px-5">
                    <Pressable
                      onPress={() => onBrowse({ closingSoon: true })}
                      className="flex w-full items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-amber-100 focus-visible:outline-none"
                    >
                      <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
                        <BellRing className="size-5" aria-hidden />
                      </View>
                      <View className="min-w-0 flex-1 text-[13.5px] leading-5 text-amber-950">
                        <Text className="block font-semibold">
                          {closingSoon} {closingSoon === 1 ? "deadline" : "deadlines"} this week
                        </Text>
                        Apply soon to avoid missing out.
                      </View>
                      <ChevronRight className="size-4 shrink-0 text-amber-600" aria-hidden />
                    </Pressable>
                  </View>
                )}

                {/* Featured */}
                <View aria-label="Featured opportunities">
                  <View className="px-5">
                    <SectionHeader title="Featured" />
                  </View>
                  <View className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
                    {featured.map((o) => (
                      <View key={o.id} className="snap-start">
                        <FeaturedCard opp={o} onClick={() => onOpen(o.id)} />
                      </View>
                    ))}
                  </View>
                </View>

                {/* Recent */}
                <View aria-label="Recently published" className="px-5">
                  <SectionHeader
                    title="Recently published"
                    action={
                      <Pressable
                        onPress={() => onBrowse()}
                        className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        Browse all
                      </Pressable>
                    }
                  />
                  <View className="space-y-2.5">
                    {recent.map((o) => (
                      <View key={o.id}>
                        <OpportunityCard
                          opp={o}
                          applied={applied.has(o.id)}
                          onClick={() => onOpen(o.id)}
                        />
                      </View>
                    ))}
                  </View>
                </View>
              </>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

function CategoryTile({
  label,
  count,
  tint,
  icon: Icon,
  onClick,
}: {
  label: string;
  count: number;
  tint: string;
  icon: typeof FileText;
  onClick: () => void;
}) {
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${label}, ${count} open`}
      className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1 transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View className={`grid size-[52px] place-items-center rounded-2xl ${tint}`}>
        <Icon className="size-[22px]" aria-hidden />
      </View>
      <Text className="text-[11.5px] leading-4 font-medium text-slate-700">{label}</Text>
      <Text className="-mt-1 text-[11px] text-slate-400">{count} open</Text>
    </Pressable>
  );
}
