import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarClock,
  Check,
  CircleAlert,
  CircleCheck,
  Hourglass,
  ListChecks,
  Lock,
  SearchX,
  Send,
  TriangleAlert,
} from "@/components/icons";
import { Card } from "@/components/app";
import { Button } from "@/components/Button";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  categoryById,
  daysLeft,
  deadlineLabel,
  formatDay,
  formatLabel,
  isEligible,
  isOpen,
  type Application,
  type Opportunity,
} from "@/features/career/student/data";
import {
  AppStatusBadge,
  CategoryTag,
  FormatInfo,
  OrgMark,
  PageLayout,
  Skeleton,
  StatusPill,
} from "@/features/career/student/ui";
import { Text, View } from "@/components/native";

export function OpportunityDetailScreen({
  preset,
  opp,
  application,
  onBack,
  onApply,
  onViewApplication,
}: {
  preset: string;
  opp?: Opportunity;
  application?: Application;
  onBack: () => void;
  onApply: () => void;
  onViewApplication: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "oppLoading" ? "loading" : preset === "oppError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const ready = state === "ready" && opp;
  return (
    <PageLayout
      title="Opportunity"
      onBack={onBack}
      backLabel="Back"
      footer={
        ready ? (
          <ApplyBar
            opp={opp}
            application={application}
            onApply={onApply}
            onView={onViewApplication}
          />
        ) : undefined
      }
    >
      {state === "loading" ? (
        <View className="animate-pulse space-y-4" role="status" aria-label="Loading opportunity">
          <View className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-10 w-48" />
          </View>
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </View>
      ) : state === "error" ? (
        <ErrorState
          title="Couldn’t load this opportunity"
          retrying={retrying}
          onRetry={() => {
            setRetrying(true);
            timer.id = setTimeout(() => {
              setRetrying(false);
              setState("ready");
            }, 1200);
          }}
        >
          Check your connection and try again.
        </ErrorState>
      ) : !opp ? (
        <EmptyState icon={SearchX} title="Opportunity not found">
          It may have been removed. Browse opportunities to find something similar.
        </EmptyState>
      ) : (
        <Detail opp={opp} />
      )}
    </PageLayout>
  );
}

function ApplyBar({
  opp,
  application,
  onApply,
  onView,
}: {
  opp: Opportunity;
  application?: Application;
  onApply: () => void;
  onView: () => void;
}) {
  const open = isOpen(opp);
  const eligible = isEligible(opp);
  if (application)
    return (
      <View className="space-y-2.5">
        <View className="flex items-center justify-center gap-2 text-[13.5px] text-slate-600">
          <CircleCheck className="size-4 text-brand-600" aria-hidden />
          You applied on{" "}
          {application.submittedShort === "Today" ? "today" : application.submittedShort}
          <AppStatusBadge status={application.status} />
        </View>
        <Button variant="secondary" onPress={onView}>
          View my application
        </Button>
      </View>
    );
  if (!open)
    return (
      <View className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3.5 text-[13.5px] font-medium text-slate-600">
        <Lock className="size-4 shrink-0" aria-hidden />
        Applications closed on {formatDay(opp.deadline)}
      </View>
    );
  return (
    <View className="space-y-2">
      {!eligible && (
        <View className="flex items-start gap-2 text-[13px] leading-[18px] text-amber-800">
          <TriangleAlert className="mt-px size-4 shrink-0" aria-hidden />
          You don’t meet every requirement, so applying is unavailable for this opportunity.
        </View>
      )}
      <Button
        onPress={onApply}
        disabled={!eligible}
        icon={<Send className="size-[18px]" aria-hidden />}
      >
        Apply Now
      </Button>
    </View>
  );
}

function Detail({ opp }: { opp: Opportunity }) {
  const open = isOpen(opp);
  const n = daysLeft(opp.deadline);
  const c = categoryById[opp.category];
  const unmet = opp.eligibility.filter((e) => !e.met).length;
  const urgent = open && n <= 7;
  return (
    <View className="animate-[fade-in_0.3s_ease-out] space-y-4">
      <Card className="p-4">
        <View className="flex items-center justify-between gap-2">
          <CategoryTag id={opp.category} />
          <StatusPill open={open} />
        </View>
        <Text className="mt-3 text-[22px] leading-[28px] font-bold tracking-tight text-slate-900">
          {opp.title}
        </Text>
        <View className="mt-3 flex items-center gap-3">
          <OrgMark opp={opp} size={40} />
          <View className="min-w-0 text-[13px] leading-[18px]">
            <Text className="truncate font-semibold text-slate-800">{opp.org}</Text>
            <Text className="text-slate-500">
              Posted {opp.posted === 1 ? "yesterday" : `${opp.posted} days ago`}
            </Text>
          </View>
        </View>
      </Card>

      {/* Deadline */}
      <View
        aria-label="Application deadline"
        className={`flex items-center gap-3 rounded-2xl border p-3.5 ${!open ? "border-slate-200 bg-slate-100" : urgent ? "border-amber-200 bg-amber-50" : "border-brand-100 bg-brand-50/60"}`}
      >
        <View
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${!open ? "bg-slate-200 text-slate-500" : urgent ? "bg-amber-100 text-amber-700" : "bg-brand-100 text-brand-700"}`}
        >
          {open ? (
            <CalendarClock className="size-5" aria-hidden />
          ) : (
            <Lock className="size-5" aria-hidden />
          )}
        </View>
        <View className="min-w-0">
          <Text className="text-[12px] font-medium text-slate-500">Application deadline</Text>
          <Text className="text-[16px] leading-6 font-bold text-slate-900">
            {formatDay(opp.deadline)}
          </Text>
          <Text
            className={`text-[13px] font-semibold ${!open ? "text-slate-500" : urgent ? "text-amber-800" : "text-brand-700"}`}
          >
            {open ? deadlineLabel(opp.deadline) : "Closed"}
          </Text>
        </View>
      </View>

      {/* Key facts */}
      <Card className="divide-y divide-slate-100">
        <Fact label="Format">
          <Text className="font-semibold text-slate-900">{formatLabel[opp.format]}</Text>
          <View className="mt-0.5 block text-slate-500">
            <FormatInfo format={opp.format} location={opp.location} />
          </View>
        </Fact>
        {opp.facts.map((f) => (
          <Fact key={f.label} label={f.label}>
            <Text className="font-semibold text-slate-900">{f.value}</Text>
          </Fact>
        ))}
      </Card>

      {/* Eligibility */}
      <Card className="p-4">
        <View className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <ListChecks className="size-[18px] text-slate-500" aria-hidden />
          Eligibility
        </View>
        <View
          role="status"
          className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-[13.5px] leading-5 font-semibold ${unmet ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}
        >
          {unmet ? (
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
          ) : (
            <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
          )}
          {unmet
            ? `You don’t meet ${unmet} ${unmet === 1 ? "requirement" : "requirements"}`
            : "You meet all requirements based on your profile"}
        </View>
        <View className="mt-3 space-y-2.5">
          {opp.eligibility.map((e) => (
            <View
              key={e.text}
              className="flex items-start gap-2.5 text-[14px] leading-5 text-slate-700"
            >
              <View
                className={`mt-px grid size-5 shrink-0 place-items-center rounded-full ${e.met ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
              >
                {e.met ? (
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                ) : (
                  <CircleAlert className="size-3.5" aria-hidden />
                )}
              </View>
              <Text>
                <Text className="sr-only">{e.met ? "Met: " : "Not met: "}</Text>
                {e.text}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">
          About this {c.singular.toLowerCase()}
        </Text>
        <View className="mt-2 space-y-3 text-[14.5px] leading-[22px] text-slate-700">
          {opp.description.map((p) => (
            <Text key={p}>{p}</Text>
          ))}
        </View>
      </Card>

      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Skills & qualifications</Text>
        <View className="mt-3 flex flex-wrap gap-2">
          {opp.skills.map((s) => (
            <View
              key={s}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-700"
            >
              {s}
            </View>
          ))}
        </View>
      </Card>

      <Card className="p-4">
        <View className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Hourglass className="size-[18px] text-slate-500" aria-hidden />
          How to apply
        </View>
        <View className="mt-3 space-y-3">
          {opp.howToApply.map((s, i) => (
            <View key={s} className="flex gap-3 text-[14px] leading-5 text-slate-700">
              <View className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">
                {i + 1}
              </View>
              <Text className="pt-0.5">{s}</Text>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex items-start justify-between gap-4 p-3.5 text-[14px] leading-5">
      <View className="shrink-0 text-slate-500">{label}</View>
      <View className="min-w-0 text-right">{children}</View>
    </View>
  );
}
