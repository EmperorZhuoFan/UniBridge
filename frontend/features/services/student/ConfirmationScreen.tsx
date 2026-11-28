import { BellRing, CircleCheck, Inbox, Route, Search } from "@/components/icons";
import { Button } from "@/components/Button";
import { IconBadge } from "@/components/Feedback";
import { StatusBadge } from "@/components/requests";
import { Card } from "@/components/app";
import { SafeTop } from "@/components/AuthLayout";
import type { StudentRequest } from "@/features/services/student/data";
import { CategoryLabel } from "@/features/services/student/ui";
import { Text, View } from "@/components/native";

const next = [
  {
    icon: Route,
    title: "Routed to the right team",
    body: "We send it to the department that handles this category.",
  },
  {
    icon: Inbox,
    title: "A staff member picks it up",
    body: "Most requests get a first response within 2 working days.",
  },
  {
    icon: BellRing,
    title: "You’re notified of every update",
    body: "Status changes and replies appear in Notifications.",
  },
];

export function ConfirmationScreen({
  request: r,
  onTrack,
  onHome,
}: {
  request: StudentRequest;
  onTrack: () => void;
  onHome: () => void;
}) {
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
            Request submitted
          </Text>
          <View role="status" className="mt-2 max-w-[300px] text-[15px] leading-6 text-slate-600">
            We’ve received your request. You can follow its progress at any time using the reference
            ID below.
          </View>
        </View>

        <View className="mt-7 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-center">
          <Text className="text-[12px] font-semibold tracking-[0.1em] text-brand-700 uppercase">
            Reference ID
          </Text>
          <Text
            className="mt-1 text-[32px] leading-10 font-bold tracking-tight text-brand-900 tabular-nums"
            aria-label={`Reference ID ${r.id.split("").join(" ")}`}
          >
            {r.id}
          </Text>
          <Text className="mt-0.5 text-[12.5px] text-brand-800/70">Keep this for any follow-up</Text>
        </View>

        <Card className="mt-4 p-4">
          <View className="flex items-start justify-between gap-3">
            <View className="min-w-0 text-[15px] leading-5 font-semibold text-slate-900">{r.title}</View>
            <StatusBadge status={r.status} />
          </View>
          <View className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-500">
            <CategoryLabel id={r.category} />
            <Text aria-hidden>·</Text>
            <Text>{r.submitted}</Text>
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
        <Button onPress={onTrack} icon={<Search className="size-[18px]" aria-hidden />}>
          Track Request
        </Button>
        <Button variant="secondary" onPress={onHome}>
          Back to University Services
        </Button>
      </View>
    </View>
  );
}
