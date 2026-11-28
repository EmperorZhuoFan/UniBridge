import { Clock3, MapPin, UserRound, UserRoundX } from "@/components/icons";
import { KindBadge, PriorityLabel, StatusBadge, priorityMeta } from "@/components/requests";
import { deptById, staffById, type AdminRequest, type DeptId, type StaffMember } from "@/features/admin/data";
import { Pressable, Text, View } from "@/components/native";

export function loadTone(load: number, capacity: number) {
  const pct = load / capacity;
  if (pct >= 0.85) return { bar: "bg-red-500", text: "text-red-700", label: "Heavy" };
  if (pct >= 0.5) return { bar: "bg-amber-500", text: "text-amber-700", label: "Moderate" };
  return { bar: "bg-emerald-500", text: "text-emerald-700", label: "Light" };
}

export function WorkloadBar({
  load,
  capacity,
  label,
}: {
  load: number;
  capacity: number;
  label: string;
}) {
  const tone = loadTone(load, capacity);
  return (
    <View
      className="flex gap-0.5"
      role="meter"
      aria-label={label}
      aria-valuenow={load}
      aria-valuemin={0}
      aria-valuemax={capacity}
      aria-valuetext={`${load} of ${capacity} open requests, ${tone.label.toLowerCase()} workload`}
    >
      {Array.from({ length: capacity }, (_, i) => (
        <View
          key={i}
          className={`h-1.5 flex-1 rounded-full ${i < load ? tone.bar : "bg-slate-200"}`}
        />
      ))}
    </View>
  );
}

export function DeptBadge({ id }: { id: DeptId }) {
  const d = deptById[id];
  return (
    <View
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${d.tint}`}
    >
      {d.short}
    </View>
  );
}

export function StaffAvatar({ member, size = 40 }: { member: StaffMember; size?: number }) {
  return <View className="shrink-0 rounded-full bg-slate-200" style={{ width: size, height: size }} />;
}

export function AdminRequestCard({
  request: r,
  onClick,
}: {
  request: AdminRequest;
  onClick: () => void;
}) {
  const assignee = r.assigneeId ? staffById[r.assigneeId] : undefined;
  return (
    <Pressable
      onPress={onClick}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${r.status === "resolved" ? "bg-emerald-400" : priorityMeta[r.priority].accent}`}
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
      <View className="mt-1 flex items-center gap-1.5 text-[12.5px] text-slate-500">
        <UserRound className="size-3.5 shrink-0" aria-hidden />
        <Text className="truncate">
          {r.requester.name} · {r.requester.id}
        </Text>
      </View>
      <View className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-slate-500">
        <MapPin className="size-3.5 shrink-0" aria-hidden />
        <Text className="truncate">{r.location}</Text>
      </View>
      <View className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
        <StatusBadge status={r.status} />
        <DeptBadge id={r.department} />
        <Text className="truncate">{r.category}</Text>
        <View className="ml-auto flex shrink-0 items-center gap-1">
          <Clock3 className="size-3" aria-hidden />
          {r.submittedShort}
        </View>
      </View>
      <View className="mt-2.5 flex items-center gap-2 text-[12.5px]">
        {assignee ? (
          <>
            <StaffAvatar member={assignee} size={22} />
            <Text className="text-slate-600">
              Assigned to <Text className="font-semibold text-slate-800">{assignee.name}</Text>
            </Text>
          </>
        ) : r.queued ? (
          <Text className="text-slate-600">
            In{" "}
            <Text className="font-semibold text-slate-800">
              {deptById[r.department].short} queue
            </Text>
          </Text>
        ) : r.status === "resolved" ? null : (
          <View className="flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 font-semibold text-amber-800">
            <UserRoundX className="size-3.5" aria-hidden />
            Unassigned
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      className="flex items-center justify-between gap-4 py-3 disabled:opacity-60"
    >
      <Text>
        <Text className="block text-[14.5px] font-medium text-slate-900">{label}</Text>
        {description && (
          <Text className="block text-[12.5px] leading-[18px] text-slate-500">{description}</Text>
        )}
      </Text>
      <View
        aria-hidden
        className={`relative h-7 w-12 shrink-0 rounded-full ${checked ? "bg-brand-700" : "bg-slate-300"}`}
      >
        <View
          className="absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow"
          style={{ transform: [{ translateX: checked ? 20 : 0 }] }}
        />
      </View>
    </Pressable>
  );
}
