import {
  ArrowRight,
  CalendarClock,
  CircleCheck,
  Globe,
  Layers,
  Lock,
  MapPin,
  Star,
} from "@/components/icons";
import {
  appStatusMeta,
  categoryById,
  daysLeft,
  deadlineLabel,
  formatDay,
  formatLabel,
  isOpen,
  type AppStatus,
  type Format,
  type Opportunity,
} from "@/features/career/student/data";
import { Pressable, Text, View } from "@/components/native";

export { PageLayout, Skeleton } from "@/components/PageLayout";

export function CategoryTag({ id }: { id: Opportunity["category"] }) {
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

/** Organization mark: initials on a category tint. */
export function OrgMark({ opp, size = 44 }: { opp: Opportunity; size?: number }) {
  const initials = opp.org
    .replace(/[·&]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <View
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-xl font-bold ${isOpen(opp) ? categoryById[opp.category].tint : "bg-slate-100 text-slate-400"}`}
      style={{ width: size, height: size }}
    >
      <Text style={{ fontSize: size * 0.34, lineHeight: size * 0.34 * 1.25 }}>{initials}</Text>
    </View>
  );
}

const formatIcon = { onsite: MapPin, online: Globe, hybrid: Layers } as const;

export function FormatInfo({
  format,
  location,
  short,
  className = "",
}: {
  format: Format;
  location: string;
  /** Show only the format label (e.g. "Online"). */
  short?: boolean;
  className?: string;
}) {
  const Icon = formatIcon[format];
  return (
    <View className={`inline-flex min-w-0 items-center gap-1 ${className}`}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <Text className="truncate">{short ? formatLabel[format] : location}</Text>
    </View>
  );
}

export function StatusPill({ open }: { open: boolean }) {
  return open ? (
    <View className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2 text-[11.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200 ring-inset">
      <View className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
      Open
    </View>
  ) : (
    <View className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 text-[11.5px] font-semibold text-slate-600 ring-1 ring-slate-200 ring-inset">
      <Lock className="size-3" aria-hidden />
      Closed
    </View>
  );
}

/** Deadline with urgency: amber inside a week, red inside two days. */
export function DeadlineText({ opp, className = "" }: { opp: Opportunity; className?: string }) {
  const n = daysLeft(opp.deadline);
  const tone =
    n < 0
      ? "text-slate-500"
      : n <= 2
        ? "text-red-600"
        : n <= 7
          ? "text-amber-700"
          : "text-slate-600";
  return (
    <View className={`inline-flex items-center gap-1 font-semibold ${tone} ${className}`}>
      <CalendarClock className="size-3.5 shrink-0" aria-hidden />
      {n < 0
        ? deadlineLabel(opp.deadline)
        : `${formatDay(opp.deadline)} · ${deadlineLabel(opp.deadline)}`}
    </View>
  );
}

export function AppStatusBadge({ status, size = "sm" }: { status: AppStatus; size?: "sm" | "md" }) {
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

export function OpportunityCard({
  opp,
  applied,
  onClick,
}: {
  opp: Opportunity;
  applied?: boolean;
  onClick: () => void;
}) {
  const open = isOpen(opp);
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${opp.title}, ${opp.org}. ${open ? deadlineLabel(opp.deadline) : "Closed"}. Open details`}
      className={`w-full rounded-2xl border p-3.5 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${open ? "border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300" : "border-slate-200 bg-slate-50/70 hover:bg-slate-50"}`}
    >
      <View className="flex items-start gap-3">
        <OrgMark opp={opp} />
        <View className="min-w-0 flex-1">
          <View className="flex items-center justify-between gap-2">
            <CategoryTag id={opp.category} />
            <StatusPill open={open} />
          </View>
          <Text className="mt-1.5 truncate text-[12.5px] font-medium text-slate-500">{opp.org}</Text>
        </View>
      </View>
      <Text
        className={`mt-2.5 line-clamp-2 text-[15.5px] leading-5 font-semibold ${open ? "text-slate-900" : "text-slate-600"}`}
      >
        {opp.title}
      </Text>
      <Text
        className={`mt-1 line-clamp-2 text-[13.5px] leading-5 ${open ? "text-slate-600" : "text-slate-500"}`}
      >
        {opp.summary}
      </Text>
      <View className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[12.5px]">
        <DeadlineText opp={opp} />
        <FormatInfo format={opp.format} location={opp.location} className="text-slate-500" />
        {applied && (
          <View className="ml-auto inline-flex items-center gap-1 font-semibold text-brand-700">
            <CircleCheck className="size-3.5" aria-hidden />
            Applied
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function FeaturedCard({ opp, onClick }: { opp: Opportunity; onClick: () => void }) {
  const c = categoryById[opp.category];
  const Icon = c.icon;
  return (
    <Pressable
      onPress={onClick}
      aria-label={`Featured: ${opp.title}, ${opp.org}. ${deadlineLabel(opp.deadline)}`}
      className={`relative flex h-[216px] w-[264px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] bg-gradient-to-br ${c.gradient} p-4 text-left text-white shadow-[0_12px_24px_-14px_rgb(24_34_83/0.6)] focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none`}
    >
      <Icon
        aria-hidden
        strokeWidth={1.25}
        className="absolute -right-5 -bottom-6 size-36 text-white/10"
      />
      <View className="relative flex items-center justify-between">
        <View className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-semibold">
          <Icon className="size-3.5" aria-hidden />
          {c.singular}
        </View>
        <View className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-white/85">
          <Star className="size-3.5 fill-current" aria-hidden />
          Featured
        </View>
      </View>
      <Text className="relative mt-3 text-[12.5px] font-medium text-white/75">{opp.org}</Text>
      <Text className="relative mt-0.5 line-clamp-3 text-[18px] leading-6 font-bold tracking-tight">
        {opp.title}
      </Text>
      <View className="relative mt-auto flex items-center justify-between gap-2 text-[12.5px]">
        <View className="flex min-w-0 flex-col gap-0.5">
          <View className="inline-flex items-center gap-1 font-semibold">
            <CalendarClock className="size-3.5" aria-hidden />
            {deadlineLabel(opp.deadline)}
          </View>
          <FormatInfo format={opp.format} location={opp.location} short className="text-white/75" />
        </View>
        <View className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
          <ArrowRight className="size-4" aria-hidden />
        </View>
      </View>
    </Pressable>
  );
}
