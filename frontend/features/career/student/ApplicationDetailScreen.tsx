import { useEffect, useState } from "react";
import {
  Building,
  CalendarClock,
  Check,
  ChevronRight,
  FileText,
  Hash,
  ImageIcon,
  Megaphone,
  Paperclip,
  SearchX,
} from "@/components/icons";
import { Card } from "@/components/app";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  appStatusMeta,
  formatDay,
  opportunityById,
  type AppStatus,
  type Application,
} from "@/features/career/student/data";
import { AppStatusBadge, CategoryTag, FormatInfo, OrgMark, PageLayout, Skeleton } from "@/features/career/student/ui";
import { student } from "@/features/student/data";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const stage: Record<AppStatus, number> = {
  submitted: 0,
  under_review: 1,
  shortlisted: 2,
  accepted: 3,
  not_selected: 3,
};
const stageLabels = ["Submitted", "Review", "Shortlist", "Decision"];

const updateTone: Record<AppStatus, string> = {
  submitted: "bg-slate-400",
  under_review: "bg-sky-500",
  shortlisted: "bg-violet-500",
  accepted: "bg-emerald-500",
  not_selected: "bg-rose-400",
};

export function ApplicationDetailScreen({
  preset,
  application,
  onBack,
  onViewOpportunity,
}: {
  preset: string;
  application?: Application;
  onBack: () => void;
  onViewOpportunity: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "appDetailLoading" ? "loading" : preset === "appDetailError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  return (
    <PageLayout title="Application" onBack={onBack} backLabel="Back">
      {state === "loading" ? (
        <View className="animate-pulse space-y-4" role="status" aria-label="Loading application">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </View>
      ) : state === "error" ? (
        <ErrorState
          title="Couldn’t load this application"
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
      ) : !application ? (
        <EmptyState icon={SearchX} title="Application not found">
          This application isn’t in your account. Go back to My applications to see everything
          you’ve submitted.
        </EmptyState>
      ) : (
        <Detail a={application} onViewOpportunity={onViewOpportunity} />
      )}
    </PageLayout>
  );
}

function Detail({ a, onViewOpportunity }: { a: Application; onViewOpportunity: () => void }) {
  const { user } = useSession();
  const o = opportunityById[a.opportunityId];
  const meta = appStatusMeta[a.status];
  const at = stage[a.status];
  const latest = a.updates[a.updates.length - 1];
  const decision = a.status === "accepted" || a.status === "not_selected";
  const ans = a.answers;
  const details: [string, string][] = [
    ["Applicant", `${user?.fullName ?? student.name} · ${user?.code ?? student.id}`],
    ["Program", student.track],
    ["Mobile", ans.phone],
    ...(ans.availability ? ([["Available from", ans.availability]] as [string, string][]) : []),
    ...(ans.participation
      ? ([
          ["Participation", ans.participation === "team" ? `Team · ${ans.teamName}` : "Individual"],
        ] as [string, string][])
      : []),
  ];

  return (
    <View className="animate-[fade-in_0.3s_ease-out] space-y-4">
      {/* Summary */}
      <Card className="p-4">
        <View className="flex items-center justify-between gap-3">
          <View className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 tabular-nums">
            <Hash className="size-3.5" aria-hidden />
            <Text className="sr-only">Application ID </Text>
            {a.id}
          </View>
          <AppStatusBadge status={a.status} size="md" />
        </View>
        <Pressable
          onPress={onViewOpportunity}
          className="mt-3 flex w-full items-center gap-3 rounded-xl text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <OrgMark opp={o} size={48} />
          <View className="min-w-0 flex-1">
            <Text className="block text-[17px] leading-[22px] font-bold tracking-tight text-slate-900">
              {o.title}
            </Text>
            <Text className="mt-0.5 block truncate text-[13px] text-slate-500">{o.org}</Text>
          </View>
          <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
        </Pressable>
        <View className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[13px] text-slate-500">
          <CalendarClock className="size-4" aria-hidden />
          Submitted {a.submitted}
        </View>
      </Card>

      {/* Status */}
      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Application status</Text>
        <View className="mt-4 grid grid-cols-4" aria-label="Application stages">
          {stageLabels.map((label, i) => {
            const reached = i <= at;
            const current = i === at;
            const tone =
              i === 3 && a.status === "not_selected"
                ? "bg-rose-400"
                : i === 3
                  ? "bg-emerald-500"
                  : "bg-brand-600";
            return (
              <View
                key={label}
                className="relative flex flex-col items-center text-center"
              >
                {i > 0 && (
                  <View
                    aria-hidden
                    className={`absolute top-[13px] right-1/2 h-0.5 w-full ${i <= at ? "bg-brand-600" : "bg-slate-200"}`}
                  />
                )}
                <View
                  aria-hidden
                  className={`relative grid size-7 place-items-center rounded-full ${reached ? `${tone} text-white` : "border-2 border-dashed border-slate-300 bg-white text-slate-300"} ${current ? "ring-4 ring-brand-100" : ""}`}
                >
                  {reached ? (
                    <Check className="size-3.5" strokeWidth={3} />
                  ) : (
                    <View className="size-1.5 rounded-full bg-slate-300" />
                  )}
                </View>
                <Text
                  className={`mt-1.5 text-[11.5px] leading-4 ${current ? "font-semibold text-slate-900" : reached ? "font-medium text-slate-600" : "text-slate-400"}`}
                >
                  {i === 3 && decision ? meta.label : label}
                </Text>
              </View>
            );
          })}
        </View>
        <Text className="mt-4 text-[13.5px] leading-5 text-slate-600">{meta.description}</Text>
        {latest?.body && a.status !== "submitted" && (
          <View
            className={`mt-3 rounded-xl border p-3 ${a.status === "accepted" ? "border-emerald-200 bg-emerald-50/70" : a.status === "shortlisted" ? "border-violet-200 bg-violet-50/70" : a.status === "not_selected" ? "border-rose-200 bg-rose-50/60" : "border-slate-200 bg-slate-50"}`}
          >
            <View className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-600">
              <Megaphone className="size-3.5" aria-hidden />
              Message from {o.org}
            </View>
            <Text className="mt-1.5 text-[14px] leading-5 text-slate-800">{latest.body}</Text>
          </View>
        )}
      </Card>

      {/* Updates */}
      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Updates</Text>
        <View className="mt-3">
          {[...a.updates].reverse().map((u, i, arr) => {
            const status = statusForUpdate(u.title);
            return (
              <View key={u.id} className="relative flex gap-3 pb-4 last:pb-0">
                {i < arr.length - 1 && (
                  <View
                    className="absolute top-3 left-[5px] h-full w-px bg-slate-200"
                    aria-hidden
                  />
                )}
                <View
                  className={`relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-white ${i === 0 ? updateTone[status] : "bg-slate-300"}`}
                  aria-hidden
                />
                <View className="min-w-0">
                  <Text className="text-[13.5px] font-semibold text-slate-900">{u.title}</Text>
                  <Text className="text-[12px] text-slate-500">{u.at}</Text>
                  {u.body && i !== 0 && (
                    <Text className="mt-1 text-[13.5px] leading-5 text-slate-600">{u.body}</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Submitted information */}
      <Card className="p-4">
        <Text className="text-[15px] font-semibold text-slate-900">Your application</Text>
        <View className="mt-2 divide-y divide-slate-100">
          {details.map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
              <View className="shrink-0 text-slate-500">{k}</View>
              <View className="min-w-0 text-right font-medium break-words text-slate-900">{v}</View>
            </View>
          ))}
        </View>
        {ans.statement && (
          <View className="mt-2 border-t border-slate-100 pt-3">
            <Text className="text-[12px] font-semibold tracking-[0.06em] text-slate-500 uppercase">
              {o.apply.statement?.label ?? "Statement"}
            </Text>
            <Text className="mt-1.5 text-[14px] leading-[22px] text-slate-700">{ans.statement}</Text>
          </View>
        )}
        {ans.needs && (
          <View className="mt-3 border-t border-slate-100 pt-3">
            <Text className="text-[12px] font-semibold tracking-[0.06em] text-slate-500 uppercase">
              Accessibility or dietary needs
            </Text>
            <Text className="mt-1.5 text-[14px] leading-[22px] text-slate-700">{ans.needs}</Text>
          </View>
        )}
      </Card>

      {/* Documents */}
      <Card className="p-4">
        <View className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Paperclip className="size-4 text-slate-500" aria-hidden />
          Attached documents{a.documents.length ? ` (${a.documents.length})` : ""}
        </View>
        {a.documents.length ? (
          <View className="mt-3 space-y-2">
            {a.documents.map((d) => (
              <View
                key={d.name}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
              >
                <View
                  className={`grid size-10 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-slate-200 ${d.kind === "pdf" ? "text-rose-500" : "text-slate-500"}`}
                >
                  {d.kind === "pdf" ? (
                    <FileText className="size-5" aria-hidden />
                  ) : (
                    <ImageIcon className="size-5" aria-hidden />
                  )}
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                    {d.name}
                  </Text>
                  <Text className="block text-[12px] text-slate-500">{d.size}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text className="mt-2 text-[13.5px] text-slate-500">
            {o.apply.cv === "none"
              ? "This opportunity didn’t require documents."
              : "No documents were attached."}
          </Text>
        )}
      </Card>

      {/* Opportunity */}
      <Card className="p-4">
        <View className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Building className="size-4 text-slate-500" aria-hidden />
          About the opportunity
        </View>
        <View className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-slate-600">
          <CategoryTag id={o.category} />
          <View className="inline-flex items-center gap-1">
            <CalendarClock className="size-3.5" aria-hidden />
            Deadline {formatDay(o.deadline)}
          </View>
          <FormatInfo format={o.format} location={o.location} />
        </View>
        <Text className="mt-3 text-[14px] leading-5 text-slate-600">{o.summary}</Text>
        <Pressable
          onPress={onViewOpportunity}
          className="mt-3 flex h-10 items-center gap-1 rounded-lg text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          View full opportunity
          <ChevronRight className="size-4" aria-hidden />
        </Pressable>
      </Card>
    </View>
  );
}

/** Update titles map to the status colour used on the timeline dot. */
function statusForUpdate(title: string): AppStatus {
  const t = title.toLowerCase();
  if (t.includes("not selected")) return "not_selected";
  if (t.includes("shortlist")) return "shortlisted";
  if (t.includes("seat confirmed") || t.includes("accepted")) return "accepted";
  if (t.includes("review")) return "under_review";
  return "submitted";
}
