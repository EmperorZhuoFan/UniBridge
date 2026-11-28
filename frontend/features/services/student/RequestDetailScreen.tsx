import { useEffect, useState, type ReactNode } from "react";
import {
  Building2,
  Check,
  CircleHelp,
  Hash,
  Hourglass,
  MessageSquareText,
  PartyPopper,
  SearchX,
} from "@/components/icons";
import { AttachmentsGrid, StatusBadge, statusMeta } from "@/components/requests";
import { EmptyState, ErrorState } from "@/components/ui";
import { statusOrder, type RequestStatus } from "@/services/mock/requests";
import { Card } from "@/components/app";
import { categoryById, type StudentRequest } from "@/features/services/student/data";
import { CategoryIcon, PageLayout, Skeleton } from "@/features/services/student/ui";
import { Text, View } from "@/components/native";

const stepTone: Record<RequestStatus, { solid: string; ring: string; text: string; line: string }> =
  {
    pending: {
      solid: "bg-amber-500",
      ring: "ring-amber-100",
      text: "text-amber-800",
      line: "bg-amber-400",
    },
    in_progress: {
      solid: "bg-sky-500",
      ring: "ring-sky-100",
      text: "text-sky-800",
      line: "bg-sky-400",
    },
    resolved: {
      solid: "bg-emerald-500",
      ring: "ring-emerald-100",
      text: "text-emerald-800",
      line: "bg-emerald-400",
    },
  };

const upcomingNote: Record<RequestStatus, string> = {
  pending: "",
  in_progress: "A staff member will pick this up and start working on it.",
  resolved: "You’ll be notified when the issue is solved.",
};

export function RequestDetailScreen({
  preset,
  request,
  onBack,
}: {
  preset: string;
  request?: StudentRequest;
  onBack: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "detailLoading" ? "loading" : preset === "detailError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  function retry() {
    setRetrying(true);
    timer.id = setTimeout(() => {
      setRetrying(false);
      setState("ready");
    }, 1200);
  }

  return (
    <PageLayout title="Request details" onBack={onBack} backLabel="Back">
      {state === "loading" ? (
        <View className="animate-pulse space-y-4" role="status" aria-label="Loading request">
          <View className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3 w-40" />
          </View>
          <View className="h-[280px] rounded-2xl border border-slate-200 bg-white" />
          <View className="h-32 rounded-2xl border border-slate-200 bg-white" />
        </View>
      ) : state === "error" ? (
        <ErrorState title="Couldn’t load this request" retrying={retrying} onRetry={retry}>
          Check your connection and try again.
        </ErrorState>
      ) : !request ? (
        <EmptyState icon={SearchX} title="Request not found">
          This request isn’t in your account. Go back to My requests to see everything you’ve
          submitted.
        </EmptyState>
      ) : (
        <Detail r={request} />
      )}
    </PageLayout>
  );
}

function Detail({ r }: { r: StudentRequest }) {
  const category = categoryById[r.category];
  const current = statusOrder.indexOf(r.status);
  const resolution = r.response?.kind === "resolution";

  return (
    <View className="animate-[fade-in_0.3s_ease-out] space-y-4">
      {/* Summary */}
      <Card className="p-4">
        <View className="flex items-center justify-between gap-3">
          <View className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 tabular-nums">
            <Hash className="size-3.5" aria-hidden />
            <Text className="sr-only">Reference ID </Text>
            {r.id}
          </View>
          <StatusBadge status={r.status} size="md" />
        </View>
        <Text className="mt-3 text-[20px] leading-[26px] font-bold tracking-tight text-slate-900">
          {r.title}
        </Text>
        <View className="mt-3 flex items-center gap-2.5">
          <CategoryIcon category={category} size="sm" />
          <View className="min-w-0 text-[13px] leading-[18px]">
            <Text className="font-semibold text-slate-800">{category.label}</Text>
            <Text className="text-slate-500">Submitted {r.submitted}</Text>
          </View>
        </View>
      </Card>

      {/* Timeline */}
      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Progress</Text>
        <View className="mt-4" aria-label="Request progress">
          {statusOrder.map((s, i) => {
            const step = r.steps.find((x) => x.status === s);
            const reached = i <= current;
            const isCurrent = i === current;
            const tone = stepTone[s];
            const Icon = statusMeta[s].icon;
            const last = i === statusOrder.length - 1;
            return (
              <View
                key={s}
                className="relative flex gap-3.5 pb-6 last:pb-0"
              >
                {!last && (
                  <View
                    aria-hidden
                    className={`absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full ${i < current ? stepTone[statusOrder[i + 1]].line : "bg-slate-200"}`}
                  />
                )}
                <View
                  aria-hidden
                  className={`relative grid size-8 shrink-0 place-items-center rounded-full ${
                    reached
                      ? `${tone.solid} text-white ${isCurrent ? `ring-4 ${tone.ring}` : ""}`
                      : "border-2 border-dashed border-slate-300 bg-white text-slate-300"
                  }`}
                >
                  {reached && !isCurrent ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : s === "resolved" && isCurrent ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </View>
                <View className="min-w-0 flex-1 pt-0.5">
                  <View className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <Text
                      className={`text-[14.5px] leading-5 font-semibold ${reached ? "text-slate-900" : "text-slate-400"}`}
                    >
                      {statusMeta[s].label}
                    </Text>
                    {isCurrent && s !== "resolved" && (
                      <Text
                        className={`rounded-full px-2 py-px text-[11px] font-semibold ${statusMeta[s].pill.split(" ").slice(0, 2).join(" ")}`}
                      >
                        Current step
                      </Text>
                    )}
                  </View>
                  {step ? (
                    <>
                      <Text className="mt-0.5 text-[12.5px] text-slate-500">{step.at}</Text>
                      {step.note && (
                        <Text className="mt-1 text-[13.5px] leading-5 text-slate-600">{step.note}</Text>
                      )}
                    </>
                  ) : (
                    <Text className="mt-0.5 text-[13px] leading-[18px] text-slate-400">
                      {upcomingNote[s]}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Response */}
      {r.response ? (
        <View
          aria-label={resolution ? "Resolution note" : "Latest response"}
          className={`rounded-2xl border p-4 ${resolution ? "border-emerald-200 bg-emerald-50/60" : "border-sky-200 bg-sky-50/60"}`}
        >
          <View className="flex items-center gap-2">
            <View
              className={`grid size-8 place-items-center rounded-full ${resolution ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"}`}
            >
              {resolution ? (
                <PartyPopper className="size-4" aria-hidden />
              ) : (
                <MessageSquareText className="size-4" aria-hidden />
              )}
            </View>
            <Text className="text-[15px] font-semibold text-slate-900">
              {resolution ? "Resolution note" : "Latest response"}
            </Text>
          </View>
          <Text className="mt-3 text-[14.5px] leading-[22px] text-slate-800">{r.response.text}</Text>
          <Text className="mt-3 border-t border-black/5 pt-3 text-[12.5px] leading-[18px] text-slate-600">
            <Text className="font-semibold text-slate-800">{r.response.from}</Text> ·{" "}
            {r.response.role}
            {"\n"}
            {r.response.at}
          </Text>
        </View>
      ) : (
        <View
          aria-label="Response"
          className="flex gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-4"
        >
          <View className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400">
            <Hourglass className="size-4" aria-hidden />
          </View>
          <View>
            <Text className="text-[15px] font-semibold text-slate-900">No response yet</Text>
            <Text className="mt-0.5 text-[13.5px] leading-5 text-slate-500">
              Staff haven’t replied yet. Most requests get a first response within 2 working days,
              and we’ll notify you as soon as there’s an update.
            </Text>
          </View>
        </View>
      )}

      {/* Details */}
      <Card className="divide-y divide-slate-100">
        <DetailRow icon={Building2} label="Assigned department">
          {r.department ? (
            <Text className="font-semibold text-slate-900">{r.department}</Text>
          ) : (
            <View className="inline-flex items-center gap-1.5 text-slate-500">
              <CircleHelp className="size-3.5" aria-hidden />
              Not assigned yet
            </View>
          )}
        </DetailRow>
      </Card>

      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Description</Text>
        <Text className="mt-2 text-[14.5px] leading-[22px] whitespace-pre-line text-slate-700">
          {r.description}
        </Text>
      </Card>

      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">
          Attachments{r.attachments.length ? ` (${r.attachments.length})` : ""}
        </Text>
        <AttachmentsGrid items={r.attachments} />
      </Card>
    </View>
  );
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Building2;
  label: string;
  children: ReactNode;
}) {
  return (
    <View className="flex items-start gap-3 p-4">
      <View className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="size-4" aria-hidden />
      </View>
      <View className="min-w-0 text-[14px] leading-5">
        <Text className="text-[12px] text-slate-500">{label}</Text>
        <Text className="mt-0.5">{children}</Text>
      </View>
    </View>
  );
}
