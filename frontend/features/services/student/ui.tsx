import type { ReactNode } from "react";
import { ChevronRight, Clock3, Paperclip } from "@/components/icons";
import { StatusBadge, statusMeta } from "@/components/requests";
import { statusOrder, type RequestStatus } from "@/services/mock/requests";
import { categoryById, type Category, type CategoryId, type StudentRequest } from "@/features/services/student/data";
import { Pressable, Text, View } from "@/components/native";

export function CategoryIcon({
  category,
  size = "md",
}: {
  category: Category;
  size?: "sm" | "md";
}) {
  const Icon = category.icon;
  return (
    <View
      className={`grid shrink-0 place-items-center ${category.tint} ${size === "md" ? "size-11 rounded-xl" : "size-8 rounded-lg"}`}
    >
      <Icon className={size === "md" ? "size-5" : "size-4"} aria-hidden />
    </View>
  );
}

export function CategoryLabel({ id }: { id: CategoryId }) {
  const c = categoryById[id];
  const Icon = c.icon;
  return (
    <View className="inline-flex min-w-0 items-center gap-1 text-[12px] font-medium text-slate-600">
      <Icon className="size-3.5 shrink-0 text-slate-400" aria-hidden />
      <Text className="truncate">{c.label}</Text>
    </View>
  );
}

/** Three-segment progress bar: how far a request has travelled. */
export function MiniProgress({ status }: { status: RequestStatus }) {
  const at = statusOrder.indexOf(status);
  return (
    <View
      role="img"
      aria-label={`Progress: step ${at + 1} of 3, ${statusMeta[status].label}`}
      className="flex gap-1"
    >
      {statusOrder.map((s, i) => (
        <View
          key={s}
          className={`h-1 flex-1 rounded-full ${i <= at ? statusMeta[status].bar : "bg-slate-200"}`}
        />
      ))}
    </View>
  );
}

/** Student-facing request row. Status is shown by badge, accent edge, and progress bar. */
export function RequestItem({
  request: r,
  onClick,
}: {
  request: StudentRequest;
  onClick: () => void;
}) {
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${r.title}, ${statusMeta[r.status].label}. Open details`}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 active:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${statusMeta[r.status].dot}`}
        aria-hidden
      />
      <View className="flex items-center justify-between gap-2">
        <Text className="text-[12px] font-semibold text-slate-500 tabular-nums">{r.id}</Text>
        <StatusBadge status={r.status} />
      </View>
      <Text className="mt-1.5 line-clamp-2 text-[15px] leading-5 font-semibold text-slate-900">
        {r.title}
      </Text>
      <View className="mt-2.5">
        <MiniProgress status={r.status} />
      </View>
      <View className="mt-2.5 flex items-center gap-3 text-[12px] text-slate-500">
        <CategoryLabel id={r.category} />
        {r.attachments.length > 0 && (
          <View className="flex shrink-0 items-center gap-0.5">
            <Paperclip className="size-3" aria-hidden />
            {r.attachments.length}
            <Text className="sr-only"> attachments</Text>
          </View>
        )}
        <View className="ml-auto flex shrink-0 items-center gap-1">
          <Clock3 className="size-3" aria-hidden />
          {r.submittedShort}
        </View>
        <ChevronRight className="-mr-1 size-4 shrink-0 text-slate-300" aria-hidden />
      </View>
    </Pressable>
  );
}

export { PageLayout, Skeleton } from "@/components/PageLayout";
