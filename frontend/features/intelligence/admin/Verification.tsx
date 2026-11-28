import { useEffect, useRef, useState } from "react";
import { BadgeCheck, CheckCheck, ChevronRight, Download, ExternalLink, FileText, History as HistoryIcon, Lock, X } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet, ToggleChip } from "@/components/Sheet";
import { ErrorState, InitialsAvatar, Segmented } from "@/components/ui";
import { daysFromToday, short } from "@/features/command/student/date";
import { academicLine, academicShort, allReviewItems, typeLabel, type ItemType, type ReviewItem } from "@/features/intelligence/admin/data";
import { useSx } from "@/features/intelligence/admin/store";
import { Area, EmptyState, Frame, ListSkeleton, LockedNote, Pill, VerifyBadge, card, useGate } from "@/features/intelligence/admin/ui";
import { Pressable, Text, View } from "@/components/native";

type Group = "all" | "skill" | "project" | "certification" | "other";
const groupOf = (t: ItemType): Group => (t === "activity" || t === "award" ? "other" : t);
const waiting = (i: ReviewItem) => -daysFromToday(i.submittedAt ?? "2025-11-24");

export function VerifyScreen({ tab: initial }: { tab?: "queue" | "history" }) {
  const { students, history, go, preset } = useSx();
  const gate = useGate("verifyLoading", "verifyError");
  const [tab, setTab] = useState<"queue" | "history">(initial ?? (preset === "verifyHistory" ? "history" : "queue"));
  const [group, setGroup] = useState<Group>("all");
  const items = allReviewItems(students);
  const queue = (preset === "queueEmpty" ? [] : items.filter((i) => i.status === "pending"))
    .filter((i) => group === "all" || groupOf(i.type) === group)
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));
  const totalPending = items.filter((i) => i.status === "pending").length;
  const hist = history.filter((h) => items.some((i) => i.ref === h.ref));
  const who = (id: string) => students.find((s) => s.id === id)!;

  const groups: { id: Group; label: string }[] = [
    { id: "all", label: "All" }, { id: "skill", label: "Skills" }, { id: "project", label: "Projects" }, { id: "certification", label: "Certifications" }, { id: "other", label: "Activities & awards" },
  ];

  return (
    <Frame title="Verification" badge={totalPending}>
      <Segmented
        label="Verification view"
        value={tab}
        onChange={setTab}
        options={[{ id: "queue", label: "Awaiting review", count: preset === "queueEmpty" ? 0 : totalPending }, { id: "history", label: "History", count: hist.length }]}
      />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load the review queue" onRetry={gate.retry} retrying={gate.retrying}>
          Submissions are safe. Try again in a moment.
        </ErrorState>
      ) : tab === "queue" ? (
        <>
          <View role="group" aria-label="Filter by type" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {groups.map((g) => (
              <ToggleChip key={g.id} on={group === g.id} onClick={() => setGroup(g.id)}>{g.label}</ToggleChip>
            ))}
          </View>
          {queue.length === 0 ? (
            <View className={card}>
              <EmptyState icon={CheckCheck} title={group === "all" ? "You’re all caught up" : "Nothing waiting in this type"}>
                {group === "all" ? "New submissions from students in your scope will appear here." : "Try another type to see the rest of the queue."}
              </EmptyState>
            </View>
          ) : (
            <View className="space-y-3">
              {queue.map((i) => {
                const w = waiting(i);
                const s = who(i.studentId);
                return (
                  <View key={i.ref}>
                    <Pressable
                      onPress={() => go({ v: "review", ref: i.ref })}
                      className={`${card} w-full p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                    >
                      <View className="flex items-center justify-between gap-2">
                        <Pill tone="brand">{typeLabel[i.type]}</Pill>
                        <Text className={`text-[12px] font-semibold ${w > 7 ? "text-red-600" : "text-slate-500"}`}>
                          {w <= 0 ? "Submitted today" : `Waiting ${w} ${w === 1 ? "day" : "days"}`}
                        </Text>
                      </View>
                      <Text className="mt-2 block text-[15px] leading-5 font-semibold text-slate-900">{i.title}</Text>
                      {i.sub && <Text className="block truncate text-[12.5px] text-slate-500">{i.sub}</Text>}
                      <View className="mt-2.5 flex items-center gap-2.5 border-t border-slate-100 pt-2.5">
                        <InitialsAvatar name={s.name} size={28} />
                        <View className="min-w-0 flex-1 text-[13px] text-slate-700">
                          <Text className="font-medium">{s.name}</Text>
                          <Text className="text-slate-400"> · {academicShort(s.academic)}</Text>
                        </View>
                        <View className="flex items-center gap-1 text-[12px] text-slate-500"><FileText className="size-3.5" aria-hidden />Evidence</View>
                        <ChevronRight className="size-4 text-slate-300" aria-hidden />
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </>
      ) : hist.length === 0 ? (
        <View className={card}>
          <EmptyState icon={HistoryIcon} title="No decisions yet">Verified and rejected submissions are recorded here.</EmptyState>
        </View>
      ) : (
        <View className={`${card} divide-y divide-slate-100`}>
          {hist.map((h) => (
            <View key={h.id}>
              <Pressable onPress={() => go({ v: "review", ref: h.ref })} className="flex w-full items-start gap-3 p-3.5 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                <View className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${h.action === "verified" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                  {h.action === "verified" ? <BadgeCheck className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="block truncate text-[14px] font-semibold text-slate-900">{h.title}</Text>
                  <Text className="block truncate text-[12.5px] text-slate-500">{who(h.studentId).name} · {h.action === "verified" ? "Verified" : "Rejected"} by {h.by} · {h.at === "2025-11-24" ? "today" : short(h.at)}</Text>
                  {h.note && <Text className="mt-1 line-clamp-2 block text-[12.5px] leading-[18px] text-slate-600">“{h.note}”</Text>}
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Frame>
  );
}

export function ReviewScreen({ itemRef }: { itemRef: string }) {
  const { students, history, decide, go, replace, back, toast, preset } = useSx();
  const gate = useGate("reviewLoading", "reviewError");
  const items = allReviewItems(students);
  const item = items.find((i) => i.ref === itemRef);
  const stu = item && students.find((s) => s.id === item.studentId);
  const [sheet, setSheet] = useState<"verify" | "reject" | "file" | undefined>(
    preset === "reviewVerify" || preset === "reviewSaving" || preset === "reviewFail" ? "verify" : preset === "reviewReject" || preset === "reviewRejectErrors" ? "reject" : preset === "reviewFile" || preset === "reviewFileError" ? "file" : undefined,
  );

  if (!item || !stu || preset === "reviewNoAccess")
    return (
      <Frame title="Review">
        <View className={card}><EmptyState icon={Lock} title="Not available">This submission isn’t from a student in your authorized scope.</EmptyState></View>
      </Frame>
    );

  const pending = item.status === "pending";
  const log = history.filter((h) => h.ref === item.ref);
  const timeline = [
    ...log.map((h) => ({ id: h.id, at: h.at, title: `${h.action === "verified" ? "Verified" : "Rejected"} by ${h.by}`, body: h.note, tone: h.action })),
    ...(item.submittedAt ? [{ id: "sub", at: item.submittedAt, title: "Evidence submitted by the student", body: undefined as string | undefined, tone: "submitted" as const }] : []),
  ].sort((a, b) => b.at.localeCompare(a.at));

  function done(action: "verified" | "rejected", note: string) {
    decide(item!.ref, action, note);
    const next = items.filter((i) => i.status === "pending" && i.ref !== item!.ref).sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""))[0];
    toast(`${action === "verified" ? "Verified" : "Rejected"} “${item!.title}”`);
    setSheet(undefined);
    if (next) replace({ v: "review", ref: next.ref });
    else back();
  }

  return (
    <Frame
      title="Review submission"
      footer={
        pending && !gate.loading && !gate.errored ? (
          <View className="grid grid-cols-2 gap-3">
            <Pressable onPress={() => setSheet("reject")} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-[15px] font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none">
              <X className="size-[18px]" aria-hidden /> Reject
            </Pressable>
            <Button icon={<BadgeCheck className="size-[18px]" aria-hidden />} onPress={() => setSheet("verify")}>Verify</Button>
          </View>
        ) : undefined
      }
    >
      {gate.loading ? (
        <ListSkeleton rows={3} />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load this submission" onRetry={gate.retry} retrying={gate.retrying}>The evidence didn’t load. Try again.</ErrorState>
      ) : (
        <>
          <Pressable onPress={() => go({ v: "student", id: stu.id })} className={`${card} flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
            <InitialsAvatar name={stu.name} size={44} />
            <View className="min-w-0 flex-1">
              <Text className="block truncate text-[15px] font-semibold text-slate-900">{stu.name}</Text>
              <Text className="block truncate text-[12.5px] text-slate-500 tabular-nums">ID {stu.id} · {academicLine(stu.academic)}</Text>
            </View>
            <ChevronRight className="size-4 text-slate-300" aria-hidden />
          </Pressable>

          <View className={`${card} p-4`}>
            <View className="flex items-center justify-between gap-2">
              <Pill tone="brand">{typeLabel[item.type]}</Pill>
              <VerifyBadge status={item.status} />
            </View>
            <Text className="mt-2 text-[18px] leading-6 font-bold tracking-tight text-slate-900">{item.title}</Text>
            {item.sub && <Text className="text-[13px] text-slate-500">{item.sub}</Text>}
            {item.period && <Text className="mt-0.5 text-[12.5px] text-slate-400">{item.period}</Text>}
            {item.description && <Text className="mt-3 text-[13.5px] leading-5 text-slate-700">{item.description}</Text>}
            {item.tech && item.tech.length > 0 && (
              <View className="mt-3 flex flex-wrap gap-1.5">
                {item.tech.map((t) => <View key={t} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-medium text-slate-600">{t}</View>)}
              </View>
            )}
            {item.links && item.links.length > 0 && (
              <View className="mt-3 space-y-1">
                {item.links.map((l) => <View key={l} className="flex items-center gap-1.5 text-[13px] text-brand-700"><ExternalLink className="size-3.5" aria-hidden />{l}</View>)}
              </View>
            )}
          </View>

          <View aria-label="Supporting evidence">
            <SectionHeader title="Supporting evidence" />
            <Pressable onPress={() => setSheet("file")} className={`${card} flex w-full items-center gap-3 p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
              <View className="grid size-11 place-items-center rounded-xl bg-rose-50 text-rose-500"><FileText className="size-5" aria-hidden /></View>
              <View className="min-w-0 flex-1">
                <Text className="block truncate text-[14px] font-semibold text-slate-900">{item.evidence}</Text>
                <Text className="block text-[12.5px] text-slate-500">{item.size} · Uploaded {item.submittedAt ? short(item.submittedAt) : "earlier"}</Text>
              </View>
              <Text className="text-[13px] font-semibold text-brand-700">Open</Text>
            </Pressable>
          </View>

          {!pending && (
            <View className={`${card} p-4`} aria-label="Decision">
              <Text className="text-[13px] font-semibold text-slate-900">{item.status === "verified" ? "Verified" : item.status === "rejected" ? "Rejected" : "Not under review"}{item.decidedBy ? ` by ${item.decidedBy}` : ""}</Text>
              {item.decidedAt && <Text className="text-[12.5px] text-slate-500">{item.decidedAt === "2025-11-24" ? "Today" : short(item.decidedAt)}</Text>}
              {(item.reason || item.note) && <Text className="mt-2 text-[13.5px] leading-5 text-slate-700">“{item.reason ?? item.note}”</Text>}
              <View className="mt-3"><LockedNote>Decisions are recorded in the audit history. The student can resubmit new evidence if it was rejected.</LockedNote></View>
            </View>
          )}

          <View aria-label="Verification history">
            <SectionHeader title="History" />
            <View className={`${card} divide-y divide-slate-100`}>
              {timeline.map((t) => (
                <View key={t.id} className="flex items-start gap-3 p-3.5">
                  <View className={`mt-1 size-2.5 shrink-0 rounded-full ${t.tone === "verified" ? "bg-emerald-500" : t.tone === "rejected" ? "bg-red-500" : "bg-sky-500"}`} aria-hidden />
                  <View className="min-w-0">
                    <Text className="block text-[13.5px] font-medium text-slate-800">{t.title}</Text>
                    <Text className="block text-[12px] text-slate-400">{t.at === "2025-11-24" ? "Today" : short(t.at)}</Text>
                    {t.body && <Text className="mt-1 block text-[13px] leading-[18px] text-slate-600">“{t.body}”</Text>}
                  </View>
                </View>
              ))}
              {timeline.length === 0 && <View className="p-4 text-[13px] text-slate-500">No history yet.</View>}
            </View>
          </View>
          {pending && <LockedNote>You can verify or reject what the student submitted. You can’t edit their content or add achievements on their behalf.</LockedNote>}
        </>
      )}

      {sheet === "file" && <FileSheet name={item.evidence ?? ""} size={item.size ?? ""} onClose={() => setSheet(undefined)} />}
      {(sheet === "verify" || sheet === "reject") && <DecisionSheet mode={sheet} title={item.title} student={stu.name} onClose={() => setSheet(undefined)} onConfirm={done} />}
    </Frame>
  );
}

function FileSheet({ name, size, onClose }: { name: string; size: string; onClose: () => void }) {
  const { preset, toast } = useSx();
  const failed = preset === "reviewFileError";
  return (
    <Sheet
      title="Evidence file"
      titleId="sx-file"
      onClose={onClose}
      footer={
        <View className="space-y-2.5">
          {!failed && <Button icon={<Download className="size-[18px]" aria-hidden />} onPress={() => { toast(`Downloaded ${name}`); onClose(); }}>Download</Button>}
          <Button variant="secondary" onPress={onClose}>Close</Button>
        </View>
      }
    >
      {failed ? (
        <Alert tone="error" title="Couldn’t open this file">The file didn’t load. Try again, or ask the student to upload it again.</Alert>
      ) : (
        <>
          <View className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <View className="grid size-11 place-items-center rounded-lg bg-white text-rose-500 ring-1 ring-slate-200"><FileText className="size-5" aria-hidden /></View>
            <View className="min-w-0"><Text className="block truncate text-[14px] font-semibold text-slate-900">{name}</Text><Text className="block text-[12px] text-slate-500">{size} · read-only preview</Text></View>
          </View>
          <View className="space-y-2 rounded-xl bg-slate-100 p-4" aria-hidden>
            {[60, 100, 85, 95, 70, 90, 45, 80].map((w, i) => <View key={i} className="h-2 rounded-full bg-slate-300/70" style={{ width: `${w}%` }} />)}
          </View>
        </>
      )}
    </Sheet>
  );
}

function DecisionSheet({ mode, title, student, onClose, onConfirm }: { mode: "verify" | "reject"; title: string; student: string; onClose: () => void; onConfirm: (a: "verified" | "rejected", note: string) => void }) {
  const { preset } = useSx();
  const reject = mode === "reject";
  const [note, setNote] = useState(preset === "reviewSaving" || preset === "reviewFail" ? "Certificate matches the transcript." : "");
  const [show, setShow] = useState(preset === "reviewRejectErrors");
  const [busy, setBusy] = useState(preset === "reviewSaving");
  const [failed, setFailed] = useState(preset === "reviewFail");
  const failOnce = useRef(preset === "reviewFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const error = reject && note.trim().length < 10 ? "Explain why in at least 10 characters so the student can fix it." : undefined;

  function submit() {
    setShow(true);
    if (error) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      onConfirm(reject ? "rejected" : "verified", note.trim());
    }, 900);
  }

  return (
    <Sheet
      title={reject ? "Reject submission" : "Verify submission"}
      titleId="sx-decision"
      onClose={onClose}
      dismissible={!busy}
      footer={
        reject ? (
          <Pressable onPress={submit} disabled={busy} className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none disabled:opacity-60">
            {busy ? "Rejecting…" : failed ? "Try again" : "Confirm rejection"}
          </Pressable>
        ) : (
          <Button loading={busy} loadingText="Verifying…" onPress={submit}>{failed ? "Try again" : "Confirm verification"}</Button>
        )
      }
    >
      <Text className="text-[14px] leading-[22px] text-slate-600">
        {reject ? `“${title}” from ${student} will be marked as needing resubmission. The student sees your reason.` : `“${title}” from ${student} will be marked as verified on their profile.`}
      </Text>
      {failed && <Alert tone="error" title="Couldn’t record the decision">Nothing was changed. Check your connection and try again.</Alert>}
      <Area
        id="sx-note"
        label={reject ? "Rejection reason (required)" : "Verification note (optional)"}
        rows={4}
        value={note}
        disabled={busy}
        onChange={setNote}
        error={show ? error : undefined}
        placeholder={reject ? "e.g. The credential ID can’t be read. Upload the PDF certificate." : "e.g. Matches the transcript on record."}
        hint={reject ? "Required" : "Visible to the student and in the audit history"}
      />
    </Sheet>
  );
}
