import { useEffect, useRef, useState } from "react";
import { BadgeCheck, ChevronRight, GraduationCap, Pencil, Upload } from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { TagInput } from "@/components/TagInput";
import { ErrorState, InitialsAvatar, ProgressBar } from "@/components/ui";
import { pastSemesters, student } from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { Area, ListSkeleton, LockedNote, Ring, SSScreen, VerifyBadge, card, useGate } from "@/features/intelligence/student/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const Row = ({ k, v }: { k: string; v: string }) => (
  <View>
    <View className="text-[12px] text-slate-400">{k}</View>
    <View className="text-[13.5px] font-medium text-slate-800">{v}</View>
  </View>
);

export function ProfileScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { user } = useSession();
  const { skills, entries, about, interests, completion, go, jump, preset } = useSS();
  const gate = useGate("ssProfileLoading", "ssProfileError");
  const [editing, setEditing] = useState(preset === "ssProfileEdit" || preset === "ssProfileErrors" || preset === "ssProfileSaving" || preset === "ssProfileFail");
  const tech = skills.filter((s) => s.cat !== "soft");
  const soft = skills.filter((s) => s.cat === "soft");
  const verified = [...entries.filter((e) => e.status === "verified")];
  const trend = [
    ...[...pastSemesters].reverse().map((s) => ({ label: s.name.replace("Spring", "Spr").replace("Fall", "Fall").replace(" 20", " "), gpa: s.gpa })),
  ].slice(-3);
  const needsEvidence = entries.filter((e) => e.status === "unverified" || e.status === "rejected");

  return (
    <SSScreen current="ssProfile" unread={unread} onModules={onModules} onNotifications={onNotifications}>
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your profile" onRetry={gate.retry} retrying={gate.retrying}>
          Your information is safe. Try again in a moment.
        </ErrorState>
      ) : (
        <>
          <View className={`${card} flex items-center gap-4 p-4`}>
            <InitialsAvatar name={user?.fullName ?? student.name} size={56} />
            <View className="min-w-0 flex-1">
              <Text className="truncate text-[18px] font-bold tracking-tight text-slate-900">{user?.fullName ?? student.name}</Text>
              <Text className="text-[13px] text-slate-500 tabular-nums">ID {user?.code ?? student.id}</Text>
              <Text className="truncate text-[12.5px] text-slate-500">{student.track}</Text>
            </View>
            <Ring pct={completion.pct} size={56} stroke={6} label={`Profile ${completion.pct}% complete`}>
              <Text className="text-[13px] font-bold text-slate-900">{completion.pct}%</Text>
            </Ring>
          </View>

          <View aria-label="Academic information">
            <SectionHeader title="Academic information" />
            <View className={`${card} p-4`}>
              <View className="grid grid-cols-2 gap-x-3 gap-y-3">
                <Row k="Program" v={student.program} />
                <Row k="Department" v={student.department} />
                <Row k="Year" v={student.year} />
                <Row k="Advisor" v={student.advisor} />
                <Row k="Credits" v={`${student.creditsDone} / ${student.creditsTotal}`} />
                <Row k="Graduation" v={student.expectedGraduation} />
              </View>
              <View className="mt-3">
                <LockedNote>Academic records come from the Registrar and can’t be edited here.</LockedNote>
              </View>
            </View>
          </View>

          <View aria-label="GPA and performance">
            <SectionHeader title="GPA & performance" />
            <View className={`${card} p-4`}>
              <View className="flex items-center justify-between">
                <View className="flex items-center gap-2 text-[26px] leading-8 font-bold text-slate-900 tabular-nums">
                  {student.gpa.toFixed(2)}
                  <Text className="text-[13px] font-medium text-slate-400">cumulative</Text>
                </View>
                <View className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-700 ring-1 ring-emerald-200 ring-inset">
                  <BadgeCheck className="size-3.5" aria-hidden /> Verified
                </View>
              </View>
              <View className="mt-3 space-y-2">
                {trend.map((t) => (
                  <View key={t.label} className="flex items-center gap-3 text-[12.5px] text-slate-600">
                    <View className="w-16 shrink-0">{t.label}</View>
                    <View className="flex-1"><ProgressBar value={t.gpa} max={4} label={`${t.label} GPA`} color="bg-brand-500" /></View>
                    <View className="w-9 text-right font-semibold tabular-nums text-slate-800">{t.gpa.toFixed(2)}</View>
                  </View>
                ))}
              </View>
              <View className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[12.5px] text-slate-500"><GraduationCap className="size-4 text-slate-400" aria-hidden />{student.standing}</View>
            </View>
          </View>

          <View aria-label="About and interests">
            <SectionHeader
              title="About & interests"
              action={
                <Pressable onPress={() => setEditing(true)} className="flex items-center gap-1 text-[13px] font-semibold text-brand-700">
                  <Pencil className="size-3.5" aria-hidden /> Edit
                </Pressable>
              }
            />
            <View className={`${card} p-4`}>
              {about ? <Text className="text-[13.5px] leading-5 text-slate-700">{about}</Text> : <Text className="text-[13.5px] text-slate-500">Add a short bio so organizers understand your goals.</Text>}
              <View className="mt-3 flex flex-wrap gap-2">
                {interests.map((i) => (
                  <View key={i} className="rounded-full bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-700 ring-1 ring-slate-200 ring-inset">{i}</View>
                ))}
                {interests.length === 0 && <View className="text-[13px] text-slate-500">No interests added yet.</View>}
              </View>
            </View>
          </View>

          <View aria-label="Skills">
            <SectionHeader title="Skills" action={<Pressable onPress={() => jump("ssSkills")} className="text-[13px] font-semibold text-brand-700">Manage</Pressable>} />
            <View className={`${card} space-y-4 p-4`}>
              {[{ t: "Technical", list: tech }, { t: "Soft skills", list: soft }].map((g) => (
                <View key={g.t}>
                  <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">{g.t}</Text>
                  {g.list.length === 0 ? (
                    <Text className="text-[13px] text-slate-500">None added yet.</Text>
                  ) : (
                    <View className="flex flex-wrap gap-2">
                      {g.list.map((s) => (
                        <View key={s.id} className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium ring-1 ring-inset ${s.status === "verified" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-50 text-slate-600 ring-slate-200"}`}>
                          {s.status === "verified" && <BadgeCheck className="size-3.5" aria-hidden />}
                          {s.name}
                          {s.status === "verified" && <Text className="sr-only">, verified</Text>}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {(["project", "certification", "activity"] as const).map((k) => {
            const list = entries.filter((e) => e.kind === k);
            const title = k === "project" ? "Projects & experience" : k === "certification" ? "Certifications" : "Extracurricular activities";
            return (
              <View key={k} aria-label={title}>
                <SectionHeader title={title} action={<Pressable onPress={() => jump("ssProjects")} className="text-[13px] font-semibold text-brand-700">Manage</Pressable>} />
                <View className={`${card} divide-y divide-slate-100`}>
                  {list.length === 0 && <View className="p-4 text-[13px] text-slate-500">Nothing here yet.</View>}
                  {list.map((e) => (
                    <View key={e.id}>
                      <Pressable onPress={() => go("ssEntry", { entryId: e.id, kind: e.kind })} className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                        <View className="min-w-0 flex-1">
                          <Text className="block truncate text-[14px] font-semibold text-slate-900">{e.title}</Text>
                          <Text className="block truncate text-[12.5px] text-slate-500">{e.org ?? e.tech.slice(0, 3).join(" · ")}{e.role ? ` · ${e.role}` : ""}</Text>
                        </View>
                        <VerifyBadge status={e.status} />
                        <ChevronRight className="size-4 text-slate-300" aria-hidden />
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}

          <View aria-label="Verified achievements">
            <SectionHeader title="Verified achievements" meta={String(verified.length)} />
            <View className={`${card} divide-y divide-slate-100`}>
              {verified.map((e) => (
                <View key={e.id} className="flex items-start gap-3 p-3.5">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
                  <View className="min-w-0">
                    <Text className="block text-[14px] font-semibold text-slate-900">{e.title}</Text>
                    <Text className="block text-[12.5px] text-slate-500">Verified by {e.verifiedBy}</Text>
                  </View>
                </View>
              ))}
              {verified.length === 0 && <View className="p-4 text-[13px] text-slate-500">Verified items appear here once the university confirms them.</View>}
            </View>
          </View>

          {needsEvidence.length > 0 && (
            <Alert
              tone="info"
              title={`${needsEvidence.length} ${needsEvidence.length === 1 ? "item needs" : "items need"} evidence`}
              action={
                <Pressable onPress={() => go("ssEntry", { entryId: needsEvidence[0].id, kind: needsEvidence[0].kind })} className="flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-2">
                  <Upload className="size-3.5" aria-hidden /> Submit evidence
                </Pressable>
              }
            >
              Upload supporting documents so the university can verify them.
            </Alert>
          )}
        </>
      )}
      {editing && <DetailsSheet onClose={() => setEditing(false)} />}
    </SSScreen>
  );
}

function DetailsSheet({ onClose }: { onClose: () => void }) {
  const { about, interests, saveProfile, toast, preset } = useSS();
  const filled = preset === "ssProfileSaving" || preset === "ssProfileFail";
  const [a, setA] = useState(preset === "ssProfileErrors" ? "Student" : filled ? about : about);
  const [tags, setTags] = useState(preset === "ssProfileErrors" ? [] : interests);
  const [show, setShow] = useState(preset === "ssProfileErrors");
  const [busy, setBusy] = useState(preset === "ssProfileSaving");
  const [failed, setFailed] = useState(preset === "ssProfileFail");
  const failOnce = useRef(preset === "ssProfileFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const errAbout = a.trim().length < 20 ? "Write at least 20 characters so your bio is useful." : undefined;
  const errTags = tags.length < 1 ? "Add at least one interest." : undefined;

  function save() {
    setShow(true);
    if (errAbout || errTags) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      saveProfile(a.trim(), tags);
      toast("Profile updated");
      onClose();
    }, 1000);
  }

  return (
    <Sheet
      title="Edit about & interests"
      titleId="ss-details"
      onClose={onClose}
      dismissible={!busy}
      footer={<Button loading={busy} loadingText="Saving…" onPress={save}>{failed ? "Try again" : "Save changes"}</Button>}
    >
      {failed && <Alert tone="error" title="Couldn’t save">Your changes weren’t saved. Check your connection and try again.</Alert>}
      <Area id="ss-about" label="Short bio" rows={4} max={240} value={a} onChange={setA} disabled={busy} error={show ? errAbout : undefined} />
      <View>
        <TagInput label="Interests" placeholder="e.g. Cybersecurity" items={tags} disabled={busy} onChange={setTags} max={8} />
        {show && errTags && <Text role="alert" className="mt-1.5 text-[13px] text-red-600">{errTags}</Text>}
      </View>
    </Sheet>
  );
}
