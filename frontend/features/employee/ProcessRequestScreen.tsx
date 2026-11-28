import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BellRing,
  CircleAlert,
  CircleCheck,
  Inbox,
  Lock,
  MessageSquareText,
  Search,
  ShieldCheck,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { IconBadge, Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { Card } from "@/components/app";
import { KindBadge, PriorityLabel, StatusBadge, statusMeta } from "@/components/requests";
import { statusOrder, type RequestStatus, type ServiceRequest } from "@/features/employee/data";
import { Pressable, Text, TextInput, View } from "@/components/native";

export type ProcessPreset = "default" | "invalid" | "review" | "submitting" | "failed";

const NOTE_MAX = 600;
const INTERNAL_MAX = 300;
const RESOLVE_MIN = 15;

const sampleReply = "Plumber on the way. Water supply to the bathroom is shut off as a precaution.";

export function ProcessRequestScreen({
  request: r,
  preset,
  onBack,
  onSubmit,
  onDone,
}: {
  request: ServiceRequest;
  preset: ProcessPreset;
  onBack: () => void;
  /** Applies the update to the request store. */
  onSubmit: (status: RequestStatus, response: string, internal: string) => void;
  /** Called after a successful submit; navigates to the success screen. */
  onDone: (from: RequestStatus, to: RequestStatus, hadMessage: boolean) => void;
}) {
  const reviewing = preset === "review" || preset === "submitting" || preset === "failed";
  const [status, setStatus] = useState<RequestStatus>(
    preset === "invalid" ? "resolved" : reviewing ? "in_progress" : r.status,
  );
  const [response, setResponse] = useState(
    preset === "invalid" ? "Fixed." : reviewing ? sampleReply : "",
  );
  const [internal, setInternal] = useState(
    reviewing ? "Called plumber Abu Khalil, ETA 40 min. Check the stain again tomorrow." : "",
  );
  const [error, setError] = useState<string | undefined>(
    preset === "invalid"
      ? `Describe how the request was resolved (at least ${RESOLVE_MIN} characters).`
      : undefined,
  );
  const [showErrors, setShowErrors] = useState(preset === "invalid");
  const [confirming, setConfirming] = useState(reviewing);
  const [sending, setSending] = useState(preset === "submitting");
  const [failed, setFailed] = useState(preset === "failed");
  const responseRef = useRef<TextInputRef>(null);
  const failOnce = useRef(preset === "failed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const changed = status !== r.status;
  const internalTooLong = internal.length > INTERNAL_MAX;

  function check(s: RequestStatus, text: string, inner: string) {
    const t = text.trim();
    if (text.length > NOTE_MAX) return `Keep the response under ${NOTE_MAX} characters.`;
    if (inner.length > INTERNAL_MAX) return undefined;
    if (s === "resolved" && s !== r.status && t.length < RESOLVE_MIN)
      return `Describe how the request was resolved (at least ${RESOLVE_MIN} characters).`;
    if (s === r.status && !t && !inner.trim())
      return "Change the status or add a response to submit an update.";
    return undefined;
  }

  function review(e: SubmitEvent) {
    e.preventDefault();
    setShowErrors(true);
    const err = check(status, response, internal);
    setError(err);
    if (err) return responseRef.current?.focus();
    if (internalTooLong) return;
    setFailed(false);
    setConfirming(true);
  }

  function confirm() {
    if (sending) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      setSending(false);
      // The review "failed" state fails the first attempt only, so Try again works.
      if (failOnce.current) {
        failOnce.current = false;
        setFailed(true);
        return;
      }
      onSubmit(status, response.trim(), internal.trim());
      onDone(r.status, status, Boolean(response.trim()));
    }, 1300);
  }

  const responseLabel = status === "resolved" ? "Resolution note" : "Response to student";
  const placeholder =
    status === "resolved"
      ? "Explain what was done to resolve the request"
      : status === "in_progress"
        ? "Share the next step and expected timing"
        : "Ask for details or explain why it’s waiting";

  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle="Process request"
        onSubmit={review}
        footer={<Button type="submit">Review update</Button>}
      >
        {/* Request summary */}
        <Card className="mt-1 p-3.5">
          <View className="flex flex-wrap items-center gap-2">
            <Text className="text-[12px] font-semibold text-slate-500 tabular-nums">{r.id}</Text>
            <KindBadge kind={r.kind} />
            <View className="ml-auto">
              <PriorityLabel priority={r.priority} />
            </View>
          </View>
          <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">{r.title}</Text>
          <View className="mt-2 flex items-center gap-2 text-[12.5px] text-slate-500">
            <StatusBadge status={r.status} />
            {r.requester.name}
          </View>
        </Card>

        <View className="mt-6">
          <Text className="mb-2 text-[13px] font-medium text-slate-700">Set status</Text>
          <View role="radiogroup" aria-label="Request status" className="grid grid-cols-3 gap-2">
            {statusOrder.map((s) => {
              const m = statusMeta[s];
              const Icon = m.icon;
              const on = status === s;
              return (
                <Pressable
                  key={s}
                  role="radio"
                  aria-checked={on}
                  onPress={() => {
                    setStatus(s);
                    if (showErrors) setError(check(s, response, internal));
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-1 py-3 text-[12.5px] font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? `${m.pill.split(" ").slice(0, 2).join(" ")} border-current` : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}
                >
                  <Icon className="size-5" aria-hidden />
                  {m.label}
                  <Text className="text-[10.5px] font-medium opacity-70">
                    {s === r.status ? "Current" : " "}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {status === "resolved" && changed && (
            <View className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-[18px] text-slate-500">
              <ShieldCheck
                className="mt-px size-3.5 shrink-0 text-emerald-600"
                aria-hidden
              />
              Resolving closes the request and moves it to your History.
            </View>
          )}
        </View>

        <View className="mt-6">
          <View
            className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-slate-700"
          >
            <MessageSquareText className="size-4 text-teal-600" aria-hidden />
            {responseLabel}
            {status !== "resolved" && (
              <Text className="font-normal text-slate-400">(optional)</Text>
            )}
          </View>
          <TextInput
            ref={responseRef}
            multiline numberOfLines={4}
            value={response}
            placeholder={placeholder}
            onChangeText={(text) => {
              setResponse(text);
              if (showErrors) setError(check(status, text, internal));
            }}
            className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 ${error ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
          />
          <View className="mt-1 flex justify-between gap-3 text-[12.5px]">
            {error ? (
              <View className="flex items-start gap-1.5 text-red-600">
                <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                {error}
              </View>
            ) : (
              <Text className="text-slate-500">The student sees this in their request.</Text>
            )}
            <View
              className={`shrink-0 tabular-nums ${response.length > NOTE_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
            >
              {response.length}/{NOTE_MAX}
            </View>
          </View>
        </View>

        <View className="mt-5">
          <View
            className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-slate-700"
          >
            <Lock className="size-4 text-amber-600" aria-hidden />
            Internal note <Text className="font-normal text-slate-400">(optional)</Text>
          </View>
          <TextInput
            multiline numberOfLines={2}
            value={internal}
            placeholder="Private details for you and your team"
            onChangeText={(text) => setInternal(text)}
            className={`w-full resize-none rounded-[10px] border bg-amber-50/40 px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 ${internalTooLong ? "border-red-500 focus:ring-red-100" : "border-amber-200 focus:border-amber-500 focus:ring-amber-100"}`}
          />
          <View className="mt-1 flex justify-between gap-3 text-[12.5px]">
            <Text className={internalTooLong ? "text-red-600" : "text-slate-500"}>
              {internalTooLong
                ? `Keep the internal note under ${INTERNAL_MAX} characters.`
                : "Only staff can see this. The student won’t."}
            </Text>
            <View
              className={`shrink-0 tabular-nums ${internalTooLong ? "font-semibold text-red-600" : "text-slate-400"}`}
            >
              {internal.length}/{INTERNAL_MAX}
            </View>
          </View>
        </View>
      </AuthLayout>

      {confirming && (
        <Sheet
          title="Confirm update"
          titleId="confirm-title"
          dismissible={!sending}
          onClose={() => setConfirming(false)}
          footer={
            <View className="space-y-2.5">
              <Button onPress={confirm} loading={sending} loadingText="Sending update…">
                {failed ? "Try again" : "Confirm and send"}
              </Button>
              <Button variant="secondary" disabled={sending} onPress={() => setConfirming(false)}>
                Keep editing
              </Button>
            </View>
          }
        >
          {failed && (
            <Alert tone="error" title="Update not sent">
              We couldn’t reach the service desk. Nothing was changed. Try again, or keep editing.
            </Alert>
          )}
          <View className="divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3.5">
            <View className="py-3">
              <View className="text-[12px] text-slate-500">{r.id} · Status</View>
              <View className="mt-1.5 flex items-center gap-2">
                {changed ? (
                  <>
                    <StatusBadge status={r.status} />
                    <ArrowRight className="size-4 text-slate-400" aria-hidden />
                    <StatusBadge status={status} size="md" />
                  </>
                ) : (
                  <>
                    <StatusBadge status={status} size="md" />
                    <Text className="text-[13px] text-slate-500">No status change</Text>
                  </>
                )}
              </View>
            </View>
            <View className="py-3">
              <View className="flex items-center gap-1.5 text-[12px] text-slate-500">
                <MessageSquareText className="size-3.5 text-teal-600" aria-hidden />
                Message to {r.requester.name}
              </View>
              <View className="mt-1 text-[14px] leading-5 text-slate-800">
                {response.trim() || (
                  <Text className="text-slate-400">No message. Only the status will change.</Text>
                )}
              </View>
            </View>
            {internal.trim() && (
              <View className="py-3">
                <View className="flex items-center gap-1.5 text-[12px] text-slate-500">
                  <Lock className="size-3.5 text-amber-600" aria-hidden />
                  Internal note · staff only
                </View>
                <View className="mt-1 text-[14px] leading-5 text-slate-800">{internal.trim()}</View>
              </View>
            )}
          </View>
          <View className="flex items-start gap-2 text-[13px] leading-5 text-slate-600">
            <BellRing className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
            {r.requester.name} is notified as soon as you confirm.
            {status === "resolved" && changed ? " This request will be closed." : ""}
          </View>
        </Sheet>
      )}
    </>
  );
}

/** Success screen shown after an update is confirmed. */
export function RequestProcessedScreen({
  request: r,
  from,
  to,
  next,
  onViewRequest,
  onQueue,
  onOpenNext,
}: {
  request: ServiceRequest;
  from: RequestStatus;
  to: RequestStatus;
  next?: ServiceRequest;
  onViewRequest: () => void;
  onQueue: () => void;
  onOpenNext: (id: string) => void;
}) {
  const changed = from !== to;
  const message = [...r.timeline]
    .reverse()
    .find((t) => t.by === "You" && t.body && t.visibility !== "internal");
  return (
    <View className="relative flex h-full flex-col bg-white">
      <View
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(100%_100%_at_50%_0%,var(--color-brand-50),transparent_72%)]"
      />
      <View className="h-4 shrink-0 lg:h-[54px]" />
      <View className="relative flex-1 overflow-y-auto px-6 pt-10 pb-6 [scrollbar-width:none]">
        <View className="flex flex-col items-center text-center">
          <IconBadge icon={CircleCheck} tone="success" size="lg" />
          <Text className="mt-6 text-[26px] leading-8 font-bold tracking-tight text-slate-900">
            {to === "resolved" && changed ? "Request resolved" : "Update sent"}
          </Text>
          <View role="status" className="mt-2 max-w-[310px] text-[15px] leading-6 text-slate-600">
            {r.requester.name} has been notified
            {to === "resolved" && changed ? ". The request is now closed." : " of your update."}
          </View>
        </View>

        <Card className="mt-7 p-4">
          <View className="flex items-center gap-2 text-[12px] font-semibold text-slate-500">
            <Text className="tabular-nums">{r.id}</Text>
            <KindBadge kind={r.kind} />
          </View>
          <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">{r.title}</Text>
          <View className="mt-3 flex items-center gap-2">
            {changed ? (
              <>
                <StatusBadge status={from} />
                <ArrowRight className="size-4 text-slate-400" aria-hidden />
                <StatusBadge status={to} size="md" />
              </>
            ) : (
              <>
                <StatusBadge status={to} size="md" />
                <Text className="text-[13px] text-slate-500">Status unchanged</Text>
              </>
            )}
          </View>
          {message?.body && (
            <View className="mt-3 rounded-xl bg-slate-50 p-3 text-[13.5px] leading-5 text-slate-700">
              {message.body}
            </View>
          )}
          {to === "resolved" && changed && (
            <View className="mt-3 flex items-center gap-2 text-[13px] text-emerald-700">
              <Inbox className="size-4" aria-hidden />
              Moved to Request history
            </View>
          )}
        </Card>

        {next && (
          <View aria-label="Up next" className="mt-5">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Up next
            </Text>
            <Pressable
              onPress={() => onOpenNext(next.id)}
              className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <View className="min-w-0 flex-1">
                <View className="flex items-center gap-2 text-[12px] text-slate-500">
                  <Text className="font-semibold tabular-nums">{next.id}</Text>
                  <PriorityLabel priority={next.priority} />
                </View>
                <Text className="mt-0.5 block truncate text-[14.5px] font-semibold text-slate-900">
                  {next.title}
                </Text>
              </View>
              <StatusBadge status={next.status} />
              <ArrowRight className="size-4 shrink-0 text-slate-300" aria-hidden />
            </Pressable>
          </View>
        )}
      </View>
      <View className="relative shrink-0 space-y-2.5 border-t border-slate-100 bg-white px-6 pt-3 pb-8">
        <Button onPress={onQueue}>Back to assigned requests</Button>
        <Button
          variant="secondary"
          onPress={onViewRequest}
          icon={<Search className="size-[18px]" aria-hidden />}
        >
          View request
        </Button>
      </View>
    </View>
  );
}
