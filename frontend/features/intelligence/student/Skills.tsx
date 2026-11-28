import { useEffect, useRef, useState } from "react";
import { ChevronRight, Plus, ScrollText, Trash2, Wrench } from "@/components/icons";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { Sheet, ToggleChip } from "@/components/Sheet";
import { EmptyState, ErrorState, SelectField } from "@/components/ui";
import { assessments, levelLabels, skillCats, verifyMeta, type Level, type Skill, type SkillCat, type Verify } from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { LevelBar, ListSkeleton, LockedNote, Metric, SSScreen, VerifyBadge, card, useGate } from "@/features/intelligence/student/ui";
import type { Attachment } from "@/services/mock/requests";
import { Option, Pressable, Text, View } from "@/components/native";

type Filter = "all" | Verify;

export function SkillsScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { skills, preset } = useSS();
  const gate = useGate("ssSkillsLoading", "ssSkillsError");
  const [filter, setFilter] = useState<Filter>("all");
  const openFor = (id: string) => skills.find((s) => s.id === id);
  const [sheet, setSheet] = useState<{ skill?: Skill } | undefined>(() =>
    ["ssSkillForm", "ssSkillErrors", "ssSkillSaving", "ssSkillFail"].includes(preset)
      ? {}
      : preset === "ssSkillVerified"
        ? { skill: openFor("k1") }
        : preset === "ssSkillRejected"
          ? { skill: openFor("k12") }
          : undefined,
  );

  const count = (v: Verify) => skills.filter((s) => s.status === v).length;
  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All", n: skills.length },
    { id: "verified", label: "Verified", n: count("verified") },
    { id: "pending", label: "Under review", n: count("pending") },
    { id: "unverified", label: "Unverified", n: count("unverified") + count("rejected") },
  ];
  const visible = skills.filter((s) => filter === "all" || s.status === filter || (filter === "unverified" && s.status === "rejected"));

  return (
    <SSScreen
      current="ssSkills"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
      footer={
        !gate.loading && !gate.errored && (
          <Button icon={<Plus className="size-[18px]" aria-hidden />} onPress={() => setSheet({})}>
            Add a skill
          </Button>
        )
      }
    >
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your skills" onRetry={gate.retry} retrying={gate.retrying}>
          Your skills are safe. Try again in a moment.
        </ErrorState>
      ) : skills.length === 0 ? (
        <View className={card}>
          <EmptyState icon={Wrench} title="No skills yet" action={<Button className="h-11" onPress={() => setSheet({})}>Add your first skill</Button>}>
            Skills power your opportunity matches. Add what you know and how well you know it.
          </EmptyState>
        </View>
      ) : (
        <>
          <View className="grid grid-cols-3 gap-3">
            <Metric label="Verified" value={count("verified")} tone="text-emerald-700" />
            <Metric label="Under review" value={count("pending")} tone="text-sky-700" />
            <Metric label="Unverified" value={count("unverified") + count("rejected")} />
          </View>
          <View role="group" aria-label="Filter skills" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {filters.map((f) => (
              <ToggleChip key={f.id} on={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
                <Text className="text-[12px] tabular-nums opacity-70">{f.n}</Text>
              </ToggleChip>
            ))}
          </View>
          {visible.length === 0 ? (
            <View className={card}>
              <EmptyState icon={Wrench} title="No skills in this filter">Try another filter to see the rest.</EmptyState>
            </View>
          ) : (
            skillCats.map((c) => {
              const list = visible.filter((s) => s.cat === c.id);
              if (!list.length) return null;
              return (
                <View key={c.id} aria-label={c.label}>
                  <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">{c.label}</Text>
                  <View className={`${card} divide-y divide-slate-100`}>
                    {list.map((s) => (
                      <View key={s.id}>
                        <Pressable
                          onPress={() => setSheet({ skill: s })}
                          className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                        >
                          <View className="min-w-0 flex-1">
                            <View className="flex items-center justify-between gap-2">
                              <Text className="truncate text-[14.5px] font-semibold text-slate-900">{s.name}</Text>
                              <VerifyBadge status={s.status} />
                            </View>
                            <View className="mt-1.5 block"><LevelBar level={s.level} status={s.status} /></View>
                            <Text className="mt-1 block truncate text-[12px] text-slate-500">{s.source}</Text>
                          </View>
                          <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })
          )}
          <Text className="text-[12.5px] leading-[18px] text-slate-500">
            Verification is decided by the university through assessments, course grades or reviewed evidence. You can submit evidence, but you can’t change a decision.
          </Text>
        </>
      )}
      {sheet && <SkillSheet skill={sheet.skill} onClose={() => setSheet(undefined)} />}
    </SSScreen>
  );
}

function SkillSheet({ skill, onClose }: { skill?: Skill; onClose: () => void }) {
  const { skills, saveSkill, removeSkill, toast, preset, go } = useSS();
  const locked = skill?.status === "verified";
  const filled = preset === "ssSkillSaving" || preset === "ssSkillFail";
  const [name, setName] = useState(skill?.name ?? (filled ? "TypeScript" : preset === "ssSkillErrors" ? "" : ""));
  const [cat, setCat] = useState<SkillCat | "">(skill?.cat ?? (filled ? "languages" : ""));
  const [level, setLevel] = useState<Level>(skill?.level ?? (filled ? 2 : 1));
  const [files, setFiles] = useState<Attachment[]>(
    skill?.evidence ? [{ name: skill.evidence, kind: "pdf", size: "On file" }] : filled ? [{ name: "typescript_project.pdf", kind: "pdf", size: "640 KB" }] : [],
  );
  const [show, setShow] = useState(preset === "ssSkillErrors");
  const [busy, setBusy] = useState(preset === "ssSkillSaving");
  const [failed, setFailed] = useState(preset === "ssSkillFail");
  const failOnce = useRef(preset === "ssSkillFail");
  const [removing, setRemoving] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const errs: { name?: string; cat?: string } = {};
  if (!name.trim()) errs.name = "Enter the skill name.";
  else if (name.trim().length > 40) errs.name = "Keep the name under 40 characters.";
  else if (skills.some((s) => s.id !== skill?.id && s.name.toLowerCase() === name.trim().toLowerCase())) errs.name = `“${name.trim()}” is already on your profile.`;
  if (!cat) errs.cat = "Choose a category.";
  const shown = show ? errs : {};
  const assessment = skill ? assessments.find((a) => a.skill === skill.name) : undefined;

  function save() {
    setShow(true);
    if (errs.name || errs.cat) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      const ev = files[0]?.name;
      const newEvidence = ev && ev !== skill?.evidence;
      const status: Verify = newEvidence ? "pending" : skill ? skill.status : ev ? "pending" : "unverified";
      saveSkill({
        id: skill?.id,
        name: name.trim(),
        cat: cat as SkillCat,
        level,
        status,
        source: newEvidence ? "Evidence submitted today" : skill?.source ?? "Self-reported",
        evidence: ev,
        reason: newEvidence ? undefined : skill?.reason,
      });
      toast(newEvidence ? "Evidence submitted for review" : skill ? "Skill updated" : "Skill added");
      onClose();
    }, 1000);
  }

  function remove() {
    if (!skill) return;
    setRemoving(true);
    t.current = setTimeout(() => {
      removeSkill(skill.id);
      toast(`Removed ${skill.name}`);
      onClose();
    }, 600);
  }

  return (
    <Sheet
      title={locked ? skill.name : skill ? "Update skill" : "Add a skill"}
      titleId="ss-skill"
      onClose={onClose}
      dismissible={!busy && !removing}
      footer={
        locked ? (
          <View className="space-y-2.5">
            {assessment && (
              <Button variant="secondary" icon={<ScrollText className="size-[18px]" aria-hidden />} onPress={() => { onClose(); go("ssAssess"); }}>
                View assessments
              </Button>
            )}
            <Button onPress={onClose}>Done</Button>
          </View>
        ) : (
          <Button loading={busy} loadingText="Saving…" onPress={save}>
            {failed ? "Try again" : files[0] && files[0].name !== skill?.evidence ? "Save & submit evidence" : skill ? "Save changes" : "Add skill"}
          </Button>
        )
      }
    >
      {locked ? (
        <>
          <View className={`${card} space-y-3 p-4`}>
            <VerifyBadge status="verified" size="md" />
            <LevelBar level={skill.level} status="verified" />
            <Text className="text-[13.5px] text-slate-700">{skill.source}</Text>
          </View>
          <LockedNote>This skill is verified, so its name and level are set by the verifier. Contact your advisor if something looks wrong.</LockedNote>
        </>
      ) : (
        <>
          {skill?.status === "rejected" && skill.reason && (
            <Alert tone="error" title="Evidence wasn’t accepted">{skill.reason}</Alert>
          )}
          {failed && <Alert tone="error" title="Couldn’t save">Your changes weren’t saved. Check your connection and try again.</Alert>}
          <TextField label="Skill" placeholder="e.g. TypeScript" value={name} disabled={busy} onChangeText={(text) => setName(text)} error={shown.name} />
          <SelectField label="Category" required value={cat} disabled={busy} onChangeText={(text) => setCat(text as SkillCat)} error={shown.cat}>
            <Option value="" disabled>Choose a category</Option>
            {skillCats.map((c) => <Option key={c.id} value={c.id}>{c.label}</Option>)}
          </SelectField>
          <View>
            <Text className="mb-2 text-[13px] font-medium text-slate-700">Proficiency</Text>
            <View className="grid grid-cols-4 gap-2">
              {levelLabels.map((l, i) => (
                <Pressable
                  key={l}
                  aria-selected={level === i + 1}
                  disabled={busy}
                  onPress={() => setLevel((i + 1) as Level)}
                  className={`flex h-14 flex-col items-center justify-center gap-1 rounded-xl border text-[12px] font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${level === i + 1 ? "border-brand-700 bg-brand-50 text-brand-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  <View className="flex gap-0.5" aria-hidden>
                    {[0, 1, 2, 3].map((n) => <View key={n} className={`h-1 w-3 rounded-full ${n <= i ? (level === i + 1 ? "bg-brand-600" : "bg-slate-400") : "bg-slate-200"}`} />)}
                  </View>
                  {l}
                </Pressable>
              ))}
            </View>
          </View>
          <FileField id="ss-skill-evidence" label="Supporting evidence" optional hint="Certificate, transcript or project proof." files={files} max={1} extensions={["pdf", "png", "jpg", "jpeg"]} onChange={setFiles} />
          <Text className="text-[12.5px] leading-[18px] text-slate-500">Without evidence, this skill stays unverified and counts less toward matches.</Text>
          {skill && (
            <Pressable onPress={remove} disabled={busy || removing} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-[14px] font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none disabled:opacity-60">
              <Trash2 className="size-4" aria-hidden />
              {removing ? "Removing…" : "Remove skill"}
            </Pressable>
          )}
          {skill && <Text className="text-[12px] text-slate-400">{verifyMeta[skill.status].hint}</Text>}
        </>
      )}
    </Sheet>
  );
}
