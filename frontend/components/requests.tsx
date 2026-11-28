import { FileText, ImageIcon } from "@/components/icons";
import {
  CircleCheck,
  CircleDashed,
  Clock3,
  Flag,
  LoaderCircle,
  Lock,
  MapPin,
  MessageSquareWarning,
  Paperclip,
  Wrench,
  type LucideIcon,
} from "@/components/icons";
import type {
  Attachment,
  Priority,
  RequestKind,
  RequestStatus,
  ServiceRequest,
  TimelineEntry,
} from "@/services/mock/requests";
import { Image, Pressable, Text, View } from "@/components/native";

export const statusMeta: Record<
  RequestStatus,
  { label: string; icon: LucideIcon; pill: string; dot: string; bar: string }
> = {
  pending: {
    label: "Pending",
    icon: CircleDashed,
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
  },
  in_progress: {
    label: "In progress",
    icon: LoaderCircle,
    pill: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
    bar: "bg-sky-400",
  },
  resolved: {
    label: "Resolved",
    icon: CircleCheck,
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-400",
  },
};

export const priorityMeta: Record<Priority, { label: string; text: string; accent: string }> = {
  urgent: { label: "Urgent", text: "text-red-700", accent: "bg-red-500" },
  high: { label: "High", text: "text-orange-700", accent: "bg-orange-400" },
  medium: { label: "Medium", text: "text-slate-700", accent: "bg-slate-400" },
  low: { label: "Low", text: "text-slate-500", accent: "bg-slate-300" },
};

export function StatusBadge({
  status,
  size = "sm",
}: {
  status: RequestStatus;
  size?: "sm" | "md";
}) {
  const m = statusMeta[status];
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

/** Priority uses a flag + colored text so it never competes with status pills. */
export function PriorityLabel({ priority }: { priority: Priority }) {
  const m = priorityMeta[priority];
  return (
    <View className={`inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold ${m.text}`}>
      <Flag
        className="size-3.5"
        fill={priority === "urgent" || priority === "high" ? "currentColor" : "none"}
        aria-hidden
      />
      {m.label}
      <Text className="sr-only"> priority</Text>
    </View>
  );
}

export function KindBadge({ kind }: { kind: RequestKind }) {
  const complaint = kind === "complaint";
  const Icon = complaint ? MessageSquareWarning : Wrench;
  return (
    <View
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${complaint ? "bg-rose-50 text-rose-700" : "bg-teal-50 text-teal-700"}`}
    >
      <Icon className="size-3" aria-hidden />
      {complaint ? "Complaint" : "Service request"}
    </View>
  );
}

export function RequestCard({
  request: r,
  onClick,
  showAttention,
}: {
  request: ServiceRequest;
  onClick: () => void;
  showAttention?: boolean;
}) {
  const p = priorityMeta[r.priority];
  return (
    <Pressable
      onPress={onClick}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${r.status === "resolved" ? "bg-emerald-400" : p.accent}`}
        aria-hidden
      />
      <View className="flex items-center gap-2">
        <Text className="text-[12px] font-semibold text-slate-500 tabular-nums">{r.id}</Text>
        <KindBadge kind={r.kind} />
        <View className="ml-auto">
          <PriorityLabel priority={r.priority} />
        </View>
      </View>
      <Text className="mt-1.5 line-clamp-2 text-[15px] leading-5 font-semibold text-slate-900">
        {r.title}
      </Text>
      <View className="mt-1 flex items-center gap-1 truncate text-[12.5px] text-slate-500">
        <MapPin className="size-3.5 shrink-0" aria-hidden />
        <Text className="truncate">{r.location}</Text>
      </View>
      <View className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
        <StatusBadge status={r.status} />
        <Text className="truncate">{r.category}</Text>
        {r.attachments.length > 0 && (
          <View className="flex items-center gap-0.5">
            <Paperclip className="size-3" aria-hidden />
            {r.attachments.length}
            <Text className="sr-only"> attachments</Text>
          </View>
        )}
        <View className="ml-auto flex shrink-0 items-center gap-1">
          <Clock3 className="size-3" aria-hidden />
          {r.submittedShort}
        </View>
      </View>
      {showAttention && r.attention && (
        <View className="mt-2.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-[12.5px] font-semibold text-red-700">
          {r.attention}
        </View>
      )}
    </Pressable>
  );
}

const timelineDot: Record<TimelineEntry["tone"], string> = {
  submit: "bg-slate-400",
  assign: "bg-brand-500",
  status: "bg-sky-500",
  note: "bg-slate-400",
  resolve: "bg-emerald-500",
};

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <View className="mt-3">
      {entries.map((t, i) => (
        <View key={t.id} className="relative flex gap-3 pb-4 last:pb-0">
          {i < entries.length - 1 && (
            <View
              className="absolute top-3 left-[5px] h-full w-px bg-slate-200"
              aria-hidden
            />
          )}
          <View
            className={`relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-white ${timelineDot[t.tone]}`}
            aria-hidden
          />
          <View className="min-w-0">
            <View className="flex flex-wrap items-center gap-x-2 text-[13.5px] font-semibold text-slate-900">
              {t.title}
              {t.visibility === "internal" && (
                <View className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-px text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                  <Lock className="size-3" aria-hidden />
                  Internal
                </View>
              )}
            </View>
            <Text className="text-[12px] text-slate-500">
              {t.at} · {t.by}
            </Text>
            {t.body && <Text className="mt-1 text-[13.5px] leading-5 text-slate-600">{t.body}</Text>}
          </View>
        </View>
      ))}
    </View>
  );
}

export function AttachmentsGrid({ items }: { items: Attachment[] }) {
  if (!items.length)
    return <Text className="mt-2 text-[13.5px] text-slate-500">No attachments were included.</Text>;
  return (
    <View className="mt-2.5 grid grid-cols-2 gap-2.5">
      {items.map((a) => (
        <View key={a.name}>
          <Pressable
            className="block overflow-hidden rounded-xl border border-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <View className="relative grid h-24 place-items-center bg-slate-100 text-slate-400">
              {a.src ? (
                <Image
                  source={a.src}
                  alt={`Photo attached by student: ${a.name}`}
                  className="absolute inset-0 size-full object-cover"
                />
              ) : a.kind === "image" ? (
                <ImageIcon className="size-7" aria-hidden />
              ) : (
                <FileText className="size-7 text-rose-500" aria-hidden />
              )}
            </View>
            <Text className="block px-2.5 py-2">
              <Text className="block truncate text-[12.5px] font-semibold text-slate-800">
                {a.name}
              </Text>
              <Text className="block text-[11.5px] text-slate-500">{a.size}</Text>
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
