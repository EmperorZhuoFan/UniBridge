import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BellRing,
  Check,
  ChevronRight,
  CircleAlert,
  FileText,
  ImageIcon,
  Lock,
  Mail,
  Phone,
  SearchX,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { EmptyState, ErrorState, InitialsAvatar } from "@/components/ui";
import { Card } from "@/components/app";
import {
  appStatusMeta,
  applicableStatuses,
  type AdminApplication,
  type AdminOpp,
  type AppStatus,
} from "@/features/career/admin/data";
import { CategoryTag, OppStatusBadge, ReviewBadge } from "@/features/career/admin/ui";
import { Switch } from "@/features/admin/ui";
import { Pressable, Text, TextInput, View } from "@/components/native";

const NOTE_MAX = 500;
const reviewHelp: Record<AppStatus, string> = {
  submitted: "Not yet reviewed",
  under_review: "Review in progress",
  shortlisted: "Advances to the next stage, such as an interview",
  accepted: "Offer or place confirmed",
  not_selected: "Applicant will not move forward",
};
const final: AppStatus[] = ["accepted", "not_selected"];

export type ReviewPreset =
  | "default"
  | "reviewInvalid"
  | "reviewConfirm"
  | "reviewSaving"
  | "reviewFailed"
  | "reviewSaved"
  | "detailLoading"
  | "detailError";

export function AppDetailScreen({
  preset,
  application: a,
  opp,
  onBack,
  onViewOpp,
  onSave,
}: {
  preset: string;
  application?: AdminApplication;
  opp?: AdminOpp;
  onBack: () => void;
  onViewOpp: () => void;
  onSave: (status: AppStatus, note: string, share: boolean) => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "detailLoading" ? "loading" : preset === "detailError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const decision = ["reviewConfirm", "reviewSaving", "reviewFailed"].includes(preset);
  const [status, setStatus] = useState<AppStatus>(
    decision ? "accepted" : (a?.status ?? "submitted"),
  );
  const [note, setNote] = useState(
    decision ? "Strong portfolio and clear motivation. Congratulations and welcome aboard." : "",
  );
  const [share, setShare] = useState(true);
  const [error, setError] = useState<string | undefined>(
    preset === "reviewInvalid" ? "Change the status or add a note to save a review." : undefined,
  );
  const [confirm, setConfirm] = useState(decision);
  const [sending, setSending] = useState(preset === "reviewSaving");
  const [failed, setFailed] = useState(preset === "reviewFailed");
  const [saved, setSaved] = useState<string | undefined>(
    preset === "reviewSaved"
      ? `Review saved. ${a?.applicant.name.split(" ")[0] ?? "The student"} was notified of your review.`
      : undefined,
  );
  const noteRef = useRef<TextInputRef>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!a || !opp)
    return (
      <AuthLayout onBack={onBack} headerTitle="Application">
        <View className="pt-10">
          <EmptyState icon={SearchX} title="Application not found">
            It may be outside your scope or no longer available.
          </EmptyState>
        </View>
      </AuthLayout>
    );

  const locked = opp.status === "archived";
  const changed = status !== a.status;
  const options = applicableStatuses(opp.category);

  function check(s: AppStatus, n: string) {
    if (n.length > NOTE_MAX) return `Keep the note under ${NOTE_MAX} characters.`;
    if (s === a!.status && !n.trim()) return "Change the status or add a note to save a review.";
    return undefined;
  }

  function persist() {
    if (!a || sending) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      const first = a.applicant.name.split(" ")[0];
      onSave(status, note.trim(), share);
      setSending(false);
      setConfirm(false);
      setNote("");
      setSaved(
        `Review saved. ${first} was notified${changed ? ` that the application is ${appStatusMeta[status].label.toLowerCase()}` : " of your note"}.`,
      );
    }, 1100);
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (sending) return;
    const err = check(status, note);
    setError(err);
    if (err) return noteRef.current?.focus();
    if (changed && final.includes(status)) return setConfirm(true);
    persist();
  }

  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle={a.id}
        onSubmit={submit}
        footer={
          state !== "ready" ? undefined : locked ? (
            <View className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3.5 text-[13.5px] font-medium text-slate-600">
              <Lock className="size-4 shrink-0" aria-hidden />
              Archived opportunity · reviews are read-only
            </View>
          ) : (
            <Button type="submit" loading={sending && !confirm} loadingText="Saving review…">
              Save review
            </Button>
          )
        }
      >
        {state === "loading" ? (
          <View
            className="animate-pulse space-y-4 pt-3"
            role="status"
            aria-label="Loading application"
          >
            <View className="flex items-center gap-3">
              <View className="size-14 rounded-full bg-slate-200/80" />
              <View className="flex-1 space-y-2">
                <View className="h-5 w-40 rounded-md bg-slate-200/80" />
                <View className="h-3.5 w-52 rounded-md bg-slate-200/80" />
              </View>
            </View>
            <View className="h-24 rounded-2xl bg-slate-100" />
            <View className="h-48 rounded-2xl bg-slate-100" />
          </View>
        ) : state === "error" ? (
          <View className="pt-6">
            <ErrorState
              title="Couldn’t load this application"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                timer.current = setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              Check your connection and try again.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out]">
            {saved && (
              <View className="mb-4">
                <Alert tone="success" title="Review saved">
                  {saved.replace("Review saved. ", "")}
                </Alert>
              </View>
            )}

            {/* Applicant */}
            <View className="flex items-center gap-3 pt-1">
              <InitialsAvatar name={a.applicant.name} size={56} />
              <View className="min-w-0 flex-1">
                <Text className="text-[20px] leading-6 font-bold tracking-tight text-slate-900">
                  {a.applicant.name}
                </Text>
                <Text className="truncate text-[13px] text-slate-500 tabular-nums">
                  ID {a.applicant.studentId} · {a.applicant.year || a.applicant.program}
                </Text>
              </View>
              <ReviewBadge status={a.status} size="md" />
            </View>
            <Text className="mt-2.5 text-[13px] text-slate-500">Submitted {a.submitted}</Text>

            {/* Opportunity */}
            <Pressable
              onPress={onViewOpp}
              className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <View className="min-w-0 flex-1">
                <View className="flex items-center gap-2">
                  <CategoryTag id={opp.category} />
                  <OppStatusBadge status={opp.status} />
                </View>
                <Text className="mt-1.5 block text-[14.5px] leading-5 font-semibold text-slate-900">
                  {opp.title}
                </Text>
                <Text className="block truncate text-[12.5px] text-slate-500">{opp.org}</Text>
              </View>
              <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
            </Pressable>

            {/* Details */}
            <View className="mt-6" aria-label="Applicant details">
              <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                Applicant details
              </Text>
              <View className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-3.5">
                <Row label="Program" value={a.applicant.program} />
                {a.applicant.year && <Row label="Year" value={a.applicant.year} />}
                <Row label="GPA" value={a.applicant.gpa.toFixed(2)} />
                <Row
                  label="Email"
                  value={
                    <View className="inline-flex items-center gap-1.5 break-all">
                      <Mail className="size-3.5 shrink-0 text-slate-400" aria-hidden />
                      {a.email}
                    </View>
                  }
                />
                <Row
                  label="Mobile"
                  value={
                    <View className="inline-flex items-center gap-1.5">
                      <Phone className="size-3.5 shrink-0 text-slate-400" aria-hidden />
                      {a.phone}
                    </View>
                  }
                />
                {a.availability && <Row label="Available from" value={a.availability} />}
                {a.participation && <Row label="Participation" value={a.participation} />}
              </View>
            </View>

            {a.statement && (
              <View className="mt-6" aria-label="Applicant statement">
                <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                  Statement
                </Text>
                <View className="mt-2.5 rounded-2xl bg-slate-50 p-3.5 text-[14px] leading-[22px] text-slate-700">
                  {a.statement}
                </View>
              </View>
            )}

            <View className="mt-6" aria-label="Documents">
              <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                Documents <Text className="text-slate-400">· {a.documents.length}</Text>
              </Text>
              {a.documents.length ? (
                <View className="mt-2.5 space-y-2">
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
                  No documents were attached. This opportunity doesn’t require any.
                </Text>
              )}
            </View>

            {/* History */}
            <View className="mt-6" aria-label="Review history">
              <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                History
              </Text>
              <View className="mt-3">
                {[...a.history].reverse().map((h, i, arr) => (
                  <View key={h.id + i} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < arr.length - 1 && (
                      <View
                        className="absolute top-3 left-[5px] h-full w-px bg-slate-200"
                        aria-hidden
                      />
                    )}
                    <View
                      className={`relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-white ${i === 0 ? "bg-brand-600" : "bg-slate-300"}`}
                      aria-hidden
                    />
                    <View className="min-w-0">
                      <Text className="text-[13.5px] font-semibold text-slate-900">{h.title}</Text>
                      <Text className="text-[12px] text-slate-500">
                        {h.at} · {h.by}
                      </Text>
                      {h.body && (
                        <Text className="mt-1 text-[13.5px] leading-5 text-slate-600">{h.body}</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Review */}
            {!locked && (
              <View
                className="mt-7 rounded-2xl border border-brand-100 bg-brand-50/40 p-4"
                aria-label="Review application"
              >
                <Text className="text-[16px] font-semibold text-slate-900">Review application</Text>
                <Text className="mt-0.5 text-[13px] text-slate-500">
                  Update the status and leave an optional note.
                </Text>

                <View className="mt-4">
                  <Text className="mb-2 text-[13px] font-medium text-slate-700">Status</Text>
                  <View role="radiogroup" aria-label="Application status" className="space-y-2">
                    {options.map((s) => {
                      const m = appStatusMeta[s];
                      const Icon = m.icon;
                      const on = status === s;
                      return (
                        <Pressable
                          key={s}
                          role="radio"
                          aria-checked={on}
                          disabled={sending}
                          onPress={() => {
                            setStatus(s);
                            if (error) setError(check(s, note));
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl border bg-white p-3 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 ring-1 ring-brand-600" : "border-slate-200 hover:bg-slate-50"}`}
                        >
                          <View
                            className={`grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${m.pill}`}
                          >
                            <Icon className="size-[18px]" aria-hidden />
                          </View>
                          <View className="min-w-0 flex-1">
                            <View className="flex items-center gap-2 text-[14.5px] font-semibold text-slate-900">
                              {m.label}
                              {s === a.status && (
                                <View className="rounded-md bg-slate-100 px-1.5 py-px text-[11px] font-medium text-slate-500">
                                  Current
                                </View>
                              )}
                            </View>
                            <Text className="block text-[12.5px] leading-[17px] text-slate-500">
                              {reviewHelp[s]}
                            </Text>
                          </View>
                          <View
                            aria-hidden
                            className={`grid size-5 shrink-0 place-items-center rounded-full border ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}
                          >
                            {on && <Check className="size-3" strokeWidth={3.5} />}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                  {!options.includes("shortlisted") && (
                    <Text className="mt-2 text-[12.5px] text-slate-500">
                      Shortlisting doesn’t apply to{" "}
                      {opp.category === "workshop" ? "workshops" : "conferences"}.
                    </Text>
                  )}
                </View>

                <View className="mt-4">
                  <Text
                    className="mb-1.5 block text-[13px] font-medium text-slate-700"
                  >
                    Review note <Text className="font-normal text-slate-400">(optional)</Text>
                  </Text>
                  <TextInput
                    ref={noteRef}
                    multiline numberOfLines={4}
                    value={note}
                    disabled={sending}
                    placeholder="Feedback, next steps, or interview details"
                    onChangeText={(text) => {
                      setNote(text);
                      if (error) setError(check(status, text));
                    }}
                    className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${error ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
                  />
                  <View
                    className="mt-1 flex justify-between gap-3 text-[12.5px]"
                  >
                    {error ? (
                      <View className="flex items-start gap-1.5 text-red-600">
                        <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                        {error}
                      </View>
                    ) : (
                      <Text className="text-slate-500">
                        {share
                          ? "Shown to the student on their application."
                          : "Visible to admins only."}
                      </Text>
                    )}
                    <View
                      className={`shrink-0 tabular-nums ${note.length > NOTE_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
                    >
                      {note.length}/{NOTE_MAX}
                    </View>
                  </View>
                </View>
                <View className="mt-1 border-t border-brand-100/70">
                  <Switch
                    checked={share}
                    onChange={setShare}
                    disabled={sending}
                    label="Share note with the student"
                    description="The student is notified of every status change either way."
                  />
                </View>
              </View>
            )}
          </View>
        )}
      </AuthLayout>

      {confirm && (
        <Sheet
          title="Confirm decision"
          titleId="decision-title"
          dismissible={!sending}
          onClose={() => setConfirm(false)}
          footer={
            <View className="space-y-2.5">
              <Button onPress={persist} loading={sending} loadingText="Saving…">
                {failed ? "Try again" : `Confirm · ${appStatusMeta[status].label}`}
              </Button>
              <Button variant="secondary" disabled={sending} onPress={() => setConfirm(false)}>
                Keep editing
              </Button>
            </View>
          }
        >
          {failed && (
            <Alert tone="error" title="Review not saved">
              We couldn’t reach the server. Nothing was changed. Try again, or keep editing.
            </Alert>
          )}
          <View className="divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3.5">
            <View className="py-3">
              <View className="text-[12px] text-slate-500">
                {a.applicant.name} · {opp.title}
              </View>
              <View className="mt-1.5 flex items-center gap-2">
                <ReviewBadge status={a.status} />
                <ArrowRight className="size-4 text-slate-400" aria-hidden />
                <ReviewBadge status={status} size="md" />
              </View>
            </View>
            <View className="py-3">
              <View className="text-[12px] text-slate-500">
                Note {share ? "(shared with student)" : "(admins only)"}
              </View>
              <View className="mt-1 text-[14px] leading-5 text-slate-800">
                {note.trim() || <Text className="text-slate-400">No note added.</Text>}
              </View>
            </View>
          </View>
          <View className="flex items-start gap-2 text-[13px] leading-5 text-slate-600">
            <BellRing className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
            {a.applicant.name.split(" ")[0]} is notified as soon as you confirm.
          </View>
        </Sheet>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
      <View className="shrink-0 text-slate-500">{label}</View>
      <View className="min-w-0 text-right font-medium text-slate-900">{value}</View>
    </View>
  );
}
