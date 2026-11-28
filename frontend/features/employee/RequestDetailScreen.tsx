import { useState, type ReactNode } from "react";
import {
  CalendarClock,
  CircleCheck,
  CircleUserRound,
  Flag,
  Hash,
  Lock,
  MapPin,
  MessageSquareText,
  NotebookPen,
  Pencil,
  Send,
  Siren,
  Tag,
  UserCheck,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { EmptyState, ErrorState, InitialsAvatar } from "@/components/ui";
import { employee, reassignedRequest, statusOrder, type ServiceRequest } from "@/features/employee/data";
import {
  AttachmentsGrid,
  KindBadge,
  PriorityLabel,
  StatusBadge,
  Timeline,
  priorityMeta,
  statusMeta,
} from "@/components/requests";
import { Pressable, Text, View } from "@/components/native";

export type DetailPreset = "default" | "loading" | "error";

export function RequestDetailScreen({
  request: r,
  preset,
  onBack,
  onProcess,
}: {
  request: ServiceRequest;
  preset: DetailPreset;
  onBack: () => void;
  onProcess: () => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const resolved = r.status === "resolved";
  const step = statusOrder.indexOf(r.status) + 1;
  // Only entries written by this employee with text count as notes and responses.
  const notes = r.timeline.filter((t) => t.by === "You" && t.body).reverse();

  return (
    <AuthLayout
      onBack={onBack}
      headerTitle={r.id}
      footer={
        state !== "ready" ? undefined : resolved ? (
          <View className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3.5 text-[13.5px] font-medium text-emerald-800">
            <CircleCheck className="size-[18px] shrink-0" aria-hidden />
            Resolved {r.resolvedShort ?? ""} · closed to further updates
          </View>
        ) : (
          <Button onPress={onProcess} icon={<Pencil className="size-[18px]" aria-hidden />}>
            Process request
          </Button>
        )
      }
    >
      {state === "loading" ? (
        <View className="animate-pulse space-y-4 pt-3" role="status" aria-label="Loading request">
          <View className="h-4 w-40 rounded-md bg-slate-200/80" />
          <View className="h-7 w-full rounded-md bg-slate-200/80" />
          <View className="h-7 w-2/3 rounded-md bg-slate-200/80" />
          <View className="h-40 rounded-2xl bg-slate-100" />
          <View className="h-28 rounded-2xl bg-slate-100" />
        </View>
      ) : state === "error" ? (
        <View className="pt-6">
          <ErrorState
            title="Couldn’t load this request"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            The service desk didn’t respond. Check your connection and try again.
          </ErrorState>
        </View>
      ) : (
        <View className="animate-[fade-in_0.3s_ease-out]">
          {/* Summary */}
          <View className="pt-1">
            <View className="flex flex-wrap items-center gap-2">
              <KindBadge kind={r.kind} />
              <PriorityLabel priority={r.priority} />
            </View>
            <Text className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              {r.title}
            </Text>
            <View className="mt-3 flex items-center gap-2">
              <Text className="text-[13px] text-slate-500">Current status</Text>
              <StatusBadge status={r.status} size="md" />
              <Text className="text-[12.5px] text-slate-400">Step {step} of 3</Text>
            </View>
            {r.attention && !resolved && (
              <View className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-[13px] font-semibold text-red-700">
                <Siren className="size-4" aria-hidden />
                {r.attention}
              </View>
            )}
          </View>

          {/* Details */}
          <View className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3.5">
            <Detail icon={Hash} label="Reference ID" value={r.id} />
            <Detail icon={Tag} label="Category" value={r.category} />
            <Detail
              icon={Flag}
              label="Priority"
              value={
                <Text className={priorityMeta[r.priority].text}>
                  {priorityMeta[r.priority].label}
                </Text>
              }
            />
            <Detail icon={MapPin} label="Location" value={r.location} />
            <Detail icon={CalendarClock} label="Submitted" value={r.submitted} />
            <Detail icon={UserCheck} label="Assigned to" value={`You · ${employee.unit}`} />
          </View>

          {/* Student submission */}
          <View className="mt-6" aria-label="Student submission">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Submitted by
            </Text>
            <View className="mt-2.5 flex items-center gap-3">
              <InitialsAvatar name={r.requester.name} size={44} />
              <View className="min-w-0">
                <Text className="text-[15px] font-semibold text-slate-900">{r.requester.name}</Text>
                <Text className="truncate text-[12.5px] text-slate-500">
                  Student · {r.requester.id} · {r.requester.program}
                </Text>
              </View>
            </View>
            <View className="mt-3 rounded-2xl bg-slate-50 p-3.5 text-[14px] leading-[22px] text-slate-700">
              {r.description}
            </View>
          </View>

          {/* Attachments */}
          <View className="mt-6" aria-label="Attachments">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Attachments <Text className="text-slate-400">· {r.attachments.length}</Text>
            </Text>
            <AttachmentsGrid items={r.attachments} />
          </View>

          {/* Status updates */}
          <View className="mt-6" aria-label="Status updates">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Status updates
            </Text>
            <Timeline entries={r.timeline} />
          </View>

          {/* Notes and responses */}
          <View
            className="mt-7 rounded-2xl border border-slate-200 bg-white p-4"
            aria-label="Your notes and responses"
          >
            <View className="flex items-center justify-between gap-3">
              <Text className="text-[16px] font-semibold text-slate-900">Your notes & responses</Text>
              {!resolved && (
                <Pressable
                  onPress={onProcess}
                  className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13.5px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <NotebookPen className="size-4" aria-hidden />
                  Add
                </Pressable>
              )}
            </View>
            {notes.length ? (
              <View className="mt-3 space-y-3">
                {notes.map((n) => {
                  const internal = n.visibility === "internal";
                  return (
                    <View
                      key={n.id}
                      className={`rounded-xl p-3 ${internal ? "bg-amber-50/70 ring-1 ring-amber-200" : "bg-slate-50"}`}
                    >
                      <View className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-600">
                        {internal ? (
                          <>
                            <Lock className="size-3.5 text-amber-600" aria-hidden />
                            Internal note · staff only
                          </>
                        ) : (
                          <>
                            <MessageSquareText
                              className="size-3.5 text-teal-600"
                              aria-hidden
                            />
                            Sent to student
                          </>
                        )}
                        <Text className="ml-auto font-normal text-slate-400">{n.at}</Text>
                      </View>
                      <Text className="mt-1.5 text-[14px] leading-5 text-slate-700">{n.body}</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="mt-2 flex items-start gap-2 text-[13.5px] leading-5 text-slate-500">
                <Send className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
                You haven’t responded yet. Process the request to reply to {r.requester.name} or
                keep an internal note.
              </View>
            )}
          </View>
        </View>
      )}
    </AuthLayout>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Tag;
  label: string;
  value: ReactNode;
}) {
  return (
    <View className="flex items-start gap-3 py-2.5 text-[14px]">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
      <View className="w-24 shrink-0 text-slate-500">{label}</View>
      <View className="min-w-0 flex-1 font-medium text-slate-900">{value}</View>
    </View>
  );
}

/** Shown when a request is no longer assigned to this employee. */
export function RequestNoAccessScreen({ onBack }: { onBack: () => void }) {
  return (
    <AuthLayout
      onBack={onBack}
      headerTitle={reassignedRequest.id}
      footer={<Button onPress={onBack}>Back to my requests</Button>}
    >
      <View className="pt-10">
        <EmptyState icon={Lock} title="This request is no longer assigned to you">
          {reassignedRequest.id} · {reassignedRequest.title} was reassigned to{" "}
          {reassignedRequest.newOwner}. You can only view and manage requests assigned to you.
        </EmptyState>
        <View className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[12.5px] text-slate-600">
          <CircleUserRound className="size-4" aria-hidden />
          Questions? Contact your supervisor, {employee.supervisor}.
        </View>
      </View>
    </AuthLayout>
  );
}
