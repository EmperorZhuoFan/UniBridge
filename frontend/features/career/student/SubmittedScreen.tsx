import { BellRing, CircleCheck, FolderSearch, Search, Send } from "@/components/icons";
import { SafeTop } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { IconBadge } from "@/components/Feedback";
import { Card } from "@/components/app";
import { opportunityById, type Application } from "@/features/career/student/data";
import { AppStatusBadge, CategoryTag, OrgMark } from "@/features/career/student/ui";
import { Text, View } from "@/components/native";

const next = [
  {
    icon: FolderSearch,
    title: "The organization reviews it",
    body: "Your status changes to Under review once they open your application.",
  },
  {
    icon: BellRing,
    title: "You’re notified of every update",
    body: "Interview invitations and decisions appear in Notifications.",
  },
  {
    icon: Send,
    title: "Keep your phone and email handy",
    body: "They may contact you directly with next steps.",
  },
];

export function SubmittedScreen({
  application: a,
  onView,
  onBrowse,
}: {
  application: Application;
  onView: () => void;
  onBrowse: () => void;
}) {
  const o = opportunityById[a.opportunityId];
  return (
    <View className="relative flex min-h-0 flex-1 flex-col bg-white">
      <View
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(100%_100%_at_50%_0%,var(--color-brand-50),transparent_72%)]"
      />
      <SafeTop />
      <View className="relative flex-1 overflow-y-auto px-6 pt-10 pb-6 [scrollbar-width:none]">
        <View className="flex flex-col items-center text-center">
          <IconBadge icon={CircleCheck} tone="success" size="lg" />
          <Text className="mt-6 text-[26px] leading-8 font-bold tracking-tight text-slate-900">
            Application submitted
          </Text>
          <View role="status" className="mt-2 max-w-[310px] text-[15px] leading-6 text-slate-600">
            Your application was sent to {o.org}. Good luck!
          </View>
        </View>

        <Card className="mt-7 p-4">
          <View className="flex items-start gap-3">
            <OrgMark opp={o} size={44} />
            <View className="min-w-0 flex-1">
              <CategoryTag id={o.category} />
              <Text className="mt-1 text-[15px] leading-5 font-semibold text-slate-900">{o.title}</Text>
              <Text className="truncate text-[12.5px] text-slate-500">{o.org}</Text>
            </View>
          </View>
          <View className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[13px]">
            <Text className="text-slate-500">
              <Text className="font-semibold text-slate-800 tabular-nums">{a.id}</Text> ·{" "}
              {a.submitted}
            </Text>
            <AppStatusBadge status={a.status} />
          </View>
        </Card>

        <View className="mt-6">
          <Text className="text-[15px] font-semibold text-slate-900">
            What happens next
          </Text>
          <View className="mt-3 space-y-3.5">
            {next.map((n, i) => {
              const Icon = n.icon;
              return (
                <View key={n.title} className="flex gap-3">
                  <View className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600">
                    <Icon className="size-[18px]" aria-hidden />
                  </View>
                  <View className="pt-px">
                    <Text className="text-[14px] leading-5 font-semibold text-slate-900">
                      <Text className="sr-only">Step {i + 1}: </Text>
                      {n.title}
                    </Text>
                    <Text className="text-[13px] leading-[18px] text-slate-500">{n.body}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      <View className="relative shrink-0 space-y-2.5 border-t border-slate-100 bg-white px-6 pt-3 pb-8">
        <Button onPress={onView} icon={<Search className="size-[18px]" aria-hidden />}>
          View Application
        </Button>
        <Button variant="secondary" onPress={onBrowse}>
          Browse more opportunities
        </Button>
      </View>
    </View>
  );
}
