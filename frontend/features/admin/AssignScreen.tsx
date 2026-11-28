import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Building2, CircleCheckBig, Lock, Sparkles } from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert, IconBadge } from "@/components/Feedback";
import { PriorityLabel, StatusBadge } from "@/components/requests";
import type { RequestStatus } from "@/services/mock/requests";
import {
  deptById,
  departments,
  openLoad,
  staff,
  staffById,
  type AdminRequest,
  type DeptId,
} from "@/features/admin/data";
import { StaffAvatar, WorkloadBar, loadTone } from "@/features/admin/ui";
import { Pressable, Text, TextInput, View } from "@/components/native";

export type AssignPreset =
  | "default"
  | "noSelection"
  | "reasonMissing"
  | "assigning"
  | "assigned"
  | "failed";

export type AssignTarget = { dept: DeptId; employeeId?: string };

const REASON_MIN = 10;

export function AssignScreen({
  request: r,
  requests,
  preset,
  onBack,
  onConfirm,
  onDone,
}: {
  request: AdminRequest;
  requests: AdminRequest[];
  preset: AssignPreset;
  onBack: () => void;
  onConfirm: (target: AssignTarget, note: string) => void;
  onDone: () => void;
}) {
  const reassign = Boolean(r.assigneeId || r.queued);
  const [dept, setDept] = useState<DeptId>(r.department);
  const recommended = recommend(r, dept, requests);
  const presetTarget =
    preset === "assigning" ||
    preset === "assigned" ||
    preset === "failed" ||
    preset === "reasonMissing"
      ? recommended
      : undefined;
  const [target, setTarget] = useState<string | undefined>(presetTarget); // employee id or "queue"
  const [note, setNote] = useState(
    preset === "assigning" || preset === "assigned" || preset === "failed"
      ? "Please prioritize, the student reports it’s getting worse."
      : "",
  );
  const [errors, setErrors] = useState<{ target?: string; note?: string }>(() =>
    preset === "noSelection"
      ? { target: "Choose an employee or the department queue." }
      : preset === "reasonMissing"
        ? { note: `Add a reason for the change (at least ${REASON_MIN} characters).` }
        : {},
  );
  const [submitted, setSubmitted] = useState(
    preset === "noSelection" || preset === "reasonMissing",
  );
  const [busy, setBusy] = useState(preset === "assigning");
  const [failed, setFailed] = useState(preset === "failed");
  const [done, setDone] = useState<{
    before: RequestStatus;
    after: RequestStatus;
    target: AssignTarget;
  } | null>(
    preset === "assigned" && recommended
      ? { before: r.status, after: "pending", target: { dept, employeeId: recommended } }
      : null,
  );
  const failOnce = useRef(preset === "failed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const members = staff
    .filter((m) => m.dept === dept)
    .map((m) => ({ m, load: openLoad(m, requests), matches: m.categories.includes(r.category) }))
    .sort(
      (a, b) =>
        Number(b.m.id === recommended) - Number(a.m.id === recommended) ||
        a.load / a.m.capacity - b.load / b.m.capacity,
    );

  function validate(t = target, n = note) {
    const e: { target?: string; note?: string } = {};
    if (!t) e.target = "Choose an employee or the department queue.";
    if (reassign && n.trim().length < REASON_MIN)
      e.note = `Add a reason for the change (at least ${REASON_MIN} characters).`;
    return e;
  }

  function submit(ev: SubmitEvent) {
    ev.preventDefault();
    if (busy) return;
    setSubmitted(true);
    const e = validate();
    setErrors(e);
    if (e.target || e.note) return;
    setFailed(false);
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      if (failOnce.current) {
        failOnce.current = false;
        setFailed(true);
        return;
      }
      const t: AssignTarget = { dept, employeeId: target === "queue" ? undefined : target };
      onConfirm(t, note.trim());
      setDone({ before: r.status, after: "pending", target: t });
    }, 1100);
  }

  if (done) {
    const person = done.target.employeeId ? staffById[done.target.employeeId] : undefined;
    return (
      <AuthLayout
        footer={
          <View className="space-y-3">
            <Button onPress={onBack}>View request</Button>
            <Button variant="secondary" onPress={onDone}>
              Back to requests
            </Button>
          </View>
        }
      >
        <View className="flex flex-col items-center pt-10 text-center">
          <IconBadge icon={CircleCheckBig} tone="success" size="lg" />
          <Text className="mt-7 text-[26px] leading-8 font-bold tracking-tight">
            {reassign ? "Assignment changed" : "Request assigned"}
          </Text>
          <Text className="mt-2 text-[15px] leading-6 text-slate-600">
            {person
              ? `${person.name} has been notified`
              : `The ${deptById[done.target.dept].short} team has been notified`}{" "}
            and the student can see the new owner.
          </Text>
        </View>
        <View className="mt-6 rounded-2xl border border-slate-200 p-4">
          <Text className="text-[12px] font-semibold text-slate-500 tabular-nums">{r.id}</Text>
          <Text className="mt-0.5 text-[15px] font-semibold text-slate-900">{r.title}</Text>
          <View className="mt-3.5 flex items-center gap-3 border-t border-slate-100 pt-3.5">
            {person ? (
              <StaffAvatar member={person} size={40} />
            ) : (
              <View className="grid size-10 place-items-center rounded-full bg-slate-100 text-slate-500">
                <Building2 className="size-5" aria-hidden />
              </View>
            )}
            <View className="min-w-0">
              <Text className="text-[12px] text-slate-500">Assigned to</Text>
              <Text className="truncate text-[14.5px] font-semibold text-slate-900">
                {person ? person.name : `${deptById[done.target.dept].name} queue`}
              </Text>
            </View>
          </View>
          <View className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3.5">
            <Text className="text-[13px] text-slate-500">Status</Text>
            {done.before !== done.after && (
              <>
                <StatusBadge status={done.before} />
                <ArrowRight className="size-4 text-slate-400" aria-label="changed to" />
              </>
            )}
            <StatusBadge status={done.after} />
            <Text className="text-[12.5px] font-medium text-slate-600">· Assigned</Text>
          </View>
        </View>
      </AuthLayout>
    );
  }

  const selected = target && target !== "queue" ? staffById[target] : undefined;

  return (
    <AuthLayout
      onBack={onBack}
      headerTitle={reassign ? "Change assignment" : "Assign request"}
      onSubmit={submit}
      footer={
        <Button type="submit" loading={busy} loadingText="Assigning…">
          {selected
            ? `${reassign ? "Reassign" : "Assign"} to ${selected.name.split(" ")[0]}`
            : target === "queue"
              ? `Send to ${deptById[dept].short} queue`
              : reassign
                ? "Confirm reassignment"
                : "Assign request"}
        </Button>
      }
    >
      {/* Request summary */}
      <View className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5">
        <View className="flex items-center gap-2 text-[12px] text-slate-500">
          <Text className="font-semibold tabular-nums">{r.id}</Text>
          <Text aria-hidden>·</Text>
          {r.category}
          <View className="ml-auto">
            <PriorityLabel priority={r.priority} />
          </View>
        </View>
        <Text className="mt-1 text-[15px] font-semibold text-slate-900">{r.title}</Text>
        <Text className="mt-1.5 text-[12.5px] text-slate-500">
          {r.assigneeId ? (
            <>
              Currently:{" "}
              <Text className="font-semibold text-slate-700">{staffById[r.assigneeId].name}</Text>
            </>
          ) : r.queued ? (
            <>Currently: {deptById[r.department].short} queue</>
          ) : (
            <Text className="font-semibold text-amber-700">Currently unassigned</Text>
          )}
        </Text>
      </View>

      <View className="mt-5 space-y-3 empty:hidden">
        {submitted && errors.target && <Alert tone="error" title={errors.target} />}
        {failed && (
          <Alert tone="error" title="Assignment didn’t go through">
            The request service didn’t respond. Nothing was changed. Try again.
          </Alert>
        )}
      </View>

      {/* Department */}
      <View className="mt-5">
        <Text className="mb-2 text-[13px] font-medium text-slate-700">Department</Text>
        <View role="radiogroup" aria-label="Department" className="flex flex-wrap gap-2">
          {departments.map((d) => {
            const on = d.id === dept;
            return (
              <Pressable
                key={d.id}
                role="radio"
                aria-checked={on}
                disabled={busy}
                onPress={() => {
                  setDept(d.id);
                  setTarget(undefined);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                <View className={`size-2 rounded-full ${d.dot}`} aria-hidden />
                {d.short}
              </Pressable>
            );
          })}
        </View>
        <View className="mt-2 flex items-center gap-1.5 text-[12.5px] text-slate-500">
          <Lock className="size-3.5" aria-hidden />
          Only departments in your division are available.
        </View>
      </View>

      {/* Assignee */}
      <View className="mt-6">
        <Text className="mb-2 text-[13px] font-medium text-slate-700">Assign to</Text>
        <View role="radiogroup" aria-label="Assignee" className="space-y-2">
          {members.map(({ m, load, matches }) => {
            const current = m.id === r.assigneeId;
            const leave = m.availability === "leave";
            const disabled = current || leave || busy;
            const on = target === m.id;
            const tone = loadTone(load, m.capacity);
            return (
              <Pressable
                key={m.id}
                role="radio"
                aria-checked={on}
                disabled={disabled}
                onPress={() => {
                  setTarget(m.id);
                  if (submitted) setErrors(validate(m.id));
                }}
                className={`w-full rounded-2xl border-2 p-3 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed ${on ? "border-brand-600 bg-brand-50/50" : disabled ? "border-slate-100 bg-slate-50 opacity-70" : "border-slate-200 bg-white hover:border-slate-300"}`}
              >
                <View className="flex items-center gap-3">
                  <StaffAvatar member={m} size={40} />
                  <View className="min-w-0 flex-1">
                    <View className="flex flex-wrap items-center gap-1.5">
                      <Text className="text-[14.5px] font-semibold text-slate-900">{m.name}</Text>
                      {m.id === recommended && !current && (
                        <View className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Sparkles className="size-3" aria-hidden />
                          Recommended
                        </View>
                      )}
                      {current && (
                        <View className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          Current
                        </View>
                      )}
                    </View>
                    <Text className="truncate text-[12.5px] text-slate-500">{m.title}</Text>
                  </View>
                  <View
                    className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-brand-600" : "border-slate-300"}`}
                    aria-hidden
                  >
                    {on && <View className="size-2.5 rounded-full bg-brand-600" />}
                  </View>
                </View>
                <View className="mt-2.5 flex items-center gap-3">
                  <View className="flex-1">
                    <WorkloadBar load={load} capacity={m.capacity} label={`${m.name} workload`} />
                  </View>
                  <View
                    className={`w-[72px] shrink-0 text-right text-[12px] font-semibold tabular-nums ${tone.text}`}
                  >
                    {load}/{m.capacity} open
                  </View>
                </View>
                <Text className="mt-2 text-[12px] text-slate-500">
                  {leave ? (
                    <Text className="font-semibold text-slate-600">
                      {m.leaveNote} · not available
                    </Text>
                  ) : matches ? (
                    <Text className="font-medium text-emerald-700">Handles {r.category}</Text>
                  ) : (
                    <Text>Handles {m.categories.slice(0, 2).join(", ")}</Text>
                  )}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            role="radio"
            aria-checked={target === "queue"}
            disabled={busy || (r.queued && r.department === dept && !r.assigneeId)}
            onPress={() => {
              setTarget("queue");
              if (submitted) setErrors(validate("queue"));
            }}
            className={`flex w-full items-center gap-3 rounded-2xl border-2 border-dashed p-3 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-60 ${target === "queue" ? "border-brand-600 bg-brand-50/50" : "border-slate-200 bg-white hover:border-slate-300"}`}
          >
            <View className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
              <Building2 className="size-5" aria-hidden />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="block text-[14.5px] font-semibold text-slate-900">
                {deptById[dept].short} queue
              </Text>
              <Text className="block text-[12.5px] text-slate-500">
                Assign to the department; next available team member picks it up
              </Text>
            </View>
            <View
              className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${target === "queue" ? "border-brand-600" : "border-slate-300"}`}
              aria-hidden
            >
              {target === "queue" && <View className="size-2.5 rounded-full bg-brand-600" />}
            </View>
          </Pressable>
        </View>
      </View>

      <View className="mt-6">
        <Text
          className="mb-1.5 block text-[13px] font-medium text-slate-700"
        >
          {reassign ? "Reason for change" : "Note to assignee"}{" "}
          {!reassign && <Text className="font-normal text-slate-400">(optional)</Text>}
        </Text>
        <TextInput
          multiline numberOfLines={3}
          value={note}
          disabled={busy}
          placeholder={
            reassign ? "e.g. Current assignee is at capacity" : "Add context or a deadline"
          }
          onChangeText={(text) => {
            setNote(text);
            if (submitted) setErrors(validate(target, text));
          }}
          className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${submitted && errors.note ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
        />
        <Text className="mt-1 text-[13px] text-red-600">
          {submitted ? errors.note : null}
        </Text>
        {reassign && (
          <Text className="text-[12.5px] text-slate-500">
            The previous assignee and the student will be notified. Status resets to Pending for the
            new owner.
          </Text>
        )}
      </View>
    </AuthLayout>
  );
}

/** Lightest-loaded available employee in the department who handles the category. */
export function recommend(r: AdminRequest, dept: DeptId, requests: AdminRequest[]) {
  const pool = staff.filter(
    (m) => m.dept === dept && m.availability === "available" && m.id !== r.assigneeId,
  );
  const ranked = [...pool].sort(
    (a, b) =>
      Number(b.categories.includes(r.category)) - Number(a.categories.includes(r.category)) ||
      openLoad(a, requests) / a.capacity - openLoad(b, requests) / b.capacity,
  );
  return ranked[0]?.id;
}
