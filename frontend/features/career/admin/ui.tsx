import { CalendarClock, ChevronRight, Clock3, FileWarning, Users } from "@/components/icons";
import { InitialsAvatar } from "@/components/ui";
import {
  appStatusMeta,
  applicationById,
  categoryById,
  dateLabel,
  deadlineDays,
  formatDay,
  oppStatusMeta,
  type AdminApplication,
  type AdminOpp,
  type AppStatus,
  type OppStatus,
  missingFields,
} from "@/features/career/admin/data";
import { Pressable, Text, View } from "@/components/native";

export function OppStatusBadge({ status, size = "sm" }: { status: OppStatus; size?: "sm" | "md" }) {
  const m = oppStatusMeta[status];
  const Icon = m.icon;
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1 rounded-full font-semibold ring-1 ring-inset ${m.pill} ${size === "md" ? "h-8 px-3 text-[13px]" : "h-6 px-2 text-[11.5px]"}`}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} aria-hidden />
      {m.label}
    </View>
  );
}

export function ReviewBadge({ status, size = "sm" }: { status: AppStatus; size?: "sm" | "md" }) {
  const m = appStatusMeta[status];
  const Icon = m.icon;
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1 rounded-full font-semibold ring-1 ring-inset ${m.pill} ${size === "md" ? "h-8 px-3 text-[13px]" : "h-6 px-2 text-[11.5px]"}`}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} aria-hidden />
      {m.label}
    </View>
  );
}

export function CategoryTag({ id }: { id: AdminOpp["category"] }) {
  if (!id)
    return (
      <View className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-semibold text-slate-500">
        No category
      </View>
    );
  const c = categoryById[id];
  const Icon = c.icon;
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${c.tint}`}
    >
      <Icon className="size-3" aria-hidden />
      {c.singular}
    </View>
  );
}

/** Deadline text that is urgent in the last week for live opportunities only. */
export function DeadlineLine({ opp }: { opp: AdminOpp }) {
  const n = deadlineDays(opp);
  if (n === undefined)
    return (
      <View className="inline-flex items-center gap-1 font-semibold text-red-600">
        <FileWarning className="size-3.5" aria-hidden />
        No deadline set
      </View>
    );
  const live = opp.status === "published";
  const tone = !live
    ? "text-slate-500"
    : n <= 2
      ? "text-red-600"
      : n <= 7
        ? "text-amber-700"
        : "text-slate-600";
  const text =
    n < 0
      ? `Closed ${formatDay(opp.deadline)}`
      : `Closes ${formatDay(opp.deadline)}${live || opp.status === "draft" ? ` · ${n === 0 ? "today" : n === 1 ? "tomorrow" : `${n} days`}` : ""}`;
  return (
    <View className={`inline-flex items-center gap-1 font-semibold ${tone}`}>
      <CalendarClock className="size-3.5 shrink-0" aria-hidden />
      {text}
    </View>
  );
}

export function OppAdminCard({
  opp,
  applicants,
  onClick,
}: {
  opp: AdminOpp;
  applicants: number;
  onClick: () => void;
}) {
  const missing = opp.status === "draft" ? missingFields(opp).length : 0;
  const muted = opp.status === "archived";
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${opp.title || "Untitled"}, ${oppStatusMeta[opp.status].label}. Open`}
      className={`relative w-full overflow-hidden rounded-2xl border p-3.5 pl-4.5 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${muted ? "border-slate-200 bg-slate-50/70 hover:bg-slate-50" : "border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300"}`}
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${oppStatusMeta[opp.status].dot}`}
        aria-hidden
      />
      <View className="flex items-center justify-between gap-2">
        <CategoryTag id={opp.category} />
        <OppStatusBadge status={opp.status} />
      </View>
      <Text
        className={`mt-2 line-clamp-2 text-[15px] leading-5 font-semibold ${muted ? "text-slate-600" : "text-slate-900"}`}
      >
        {opp.title || "Untitled opportunity"}
      </Text>
      <Text className="mt-0.5 truncate text-[12.5px] text-slate-500">
        {opp.org || "No organization yet"}
      </Text>
      <View className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[12.5px] text-slate-500">
        <DeadlineLine opp={opp} />
        <View className="inline-flex items-center gap-1">
          <Clock3 className="size-3.5" aria-hidden />
          {opp.publishedOn
            ? `Published ${dateLabel(opp.publishedOn)}`
            : `Created ${dateLabel(opp.createdOn)}`}
        </View>
      </View>
      <View className="mt-2 flex items-center gap-2 text-[12.5px]">
        {opp.status === "draft" ? (
          missing > 0 ? (
            <View className="rounded-md bg-amber-50 px-2 py-1 font-semibold text-amber-800">
              {missing} {missing === 1 ? "field" : "fields"} to complete before publishing
            </View>
          ) : (
            <View className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">
              Ready to publish
            </View>
          )
        ) : (
          <View className="inline-flex items-center gap-1 text-slate-600">
            <Users className="size-3.5" aria-hidden />
            <Text className="font-semibold text-slate-800">{applicants}</Text>{" "}
            {applicants === 1 ? "applicant" : "applicants"}
          </View>
        )}
        <ChevronRight className="ml-auto size-4 text-slate-300" aria-hidden />
      </View>
    </Pressable>
  );
}

export function ApplicantRow({
  application: a,
  oppTitle,
  onClick,
}: {
  application: AdminApplication;
  oppTitle: string;
  onClick: () => void;
}) {
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${a.applicant.name}, ${appStatusMeta[a.status].label}, applied to ${oppTitle}. Open`}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${appStatusMeta[a.status].dot}`}
        aria-hidden
      />
      <View className="flex items-center gap-3">
        <InitialsAvatar name={a.applicant.name} size={40} />
        <View className="min-w-0 flex-1">
          <Text className="truncate text-[15px] leading-5 font-semibold text-slate-900">
            {a.applicant.name}
          </Text>
          <Text className="truncate text-[12.5px] text-slate-500 tabular-nums">
            ID {a.applicant.studentId} · {a.applicant.year || a.applicant.program}
          </Text>
        </View>
        <ReviewBadge status={a.status} />
      </View>
      <Text className="mt-2.5 line-clamp-1 text-[13.5px] font-medium text-slate-700">{oppTitle}</Text>
      <View className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
        <Clock3 className="size-3.5" aria-hidden />
        Applied {a.submittedShort === "Today" ? "today" : a.submittedShort}
        {a.status === "submitted" && (
          <View className="ml-1 inline-flex items-center gap-1 font-semibold text-brand-700">
            <View className="size-1.5 rounded-full bg-brand-600" aria-hidden />
            Not reviewed
          </View>
        )}
        <ChevronRight className="ml-auto size-4 text-slate-300" aria-hidden />
      </View>
    </Pressable>
  );
}

export { applicationById };
