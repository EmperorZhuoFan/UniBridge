import { useEffect, useRef, useState } from "react";
import { Award, BadgeCheck, ChevronRight, CircleAlert, FolderGit2, Medal, Plus, Trash2, Users } from "@/components/icons";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { TagInput } from "@/components/TagInput";
import { EmptyState, ErrorState, Segmented } from "@/components/ui";
import type { Attachment } from "@/services/mock/requests";
import { kindLabel, type Entry, type EntryKind, type Verify } from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { Area, ListSkeleton, LockedNote, PageLayout, SSScreen, VerifyBadge, card, useGate } from "@/features/intelligence/student/ui";
import { Pressable, Text, View } from "@/components/native";

type Tab = "project" | "certification" | "activity";
const addLabel: Record<Tab, string> = { project: "Add a project", certification: "Add a certification", activity: "Add an activity or award" };

export function ProjectsScreen({ unread, onModules, onNotifications }: { unread: number; onModules: () => void; onNotifications: () => void }) {
  const { entries, go, preset } = useSS();
  const gate = useGate("ssProjectsLoading", "ssProjectsError");
  const [tab, setTab] = useState<Tab>(preset === "ssCerts" ? "certification" : preset === "ssActivities" ? "activity" : "project");
  const list = entries.filter((e) => (tab === "activity" ? e.kind === "activity" || e.kind === "award" : e.kind === tab));
  const count = (k: Tab) => entries.filter((e) => (k === "activity" ? e.kind === "activity" || e.kind === "award" : e.kind === k)).length;
  const Icon = tab === "project" ? FolderGit2 : tab === "certification" ? Award : Users;

  const groups =
    tab === "project"
      ? [
          { t: "Ongoing", list: list.filter((e) => e.projectStatus === "ongoing") },
          { t: "Completed", list: list.filter((e) => e.projectStatus !== "ongoing") },
        ]
      : [{ t: "", list }];

  return (
    <SSScreen
      current="ssProjects"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
      footer={
        !gate.loading && !gate.errored && (
          <Button icon={<Plus className="size-[18px]" aria-hidden />} onPress={() => go("ssEntry", { entryId: undefined, kind: tab })}>
            {addLabel[tab]}
          </Button>
        )
      }
    >
      <Segmented
        label="Projects and achievements"
        value={tab}
        onChange={setTab}
        options={[
          { id: "project", label: "Projects", count: count("project") },
          { id: "certification", label: "Certificates", count: count("certification") },
          { id: "activity", label: "Activities", count: count("activity") },
        ]}
      />
      {gate.loading ? (
        <ListSkeleton />
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load your portfolio" onRetry={gate.retry} retrying={gate.retrying}>
          Everything you added is safe. Try again in a moment.
        </ErrorState>
      ) : list.length === 0 ? (
        <View className={card}>
          <EmptyState
            icon={Icon}
            title={tab === "project" ? "No projects yet" : tab === "certification" ? "No certifications yet" : "No activities yet"}
            action={<Button className="h-11" onPress={() => go("ssEntry", { entryId: undefined, kind: tab })}>{addLabel[tab]}</Button>}
          >
            {tab === "project"
              ? "Show what you’ve built. Projects with evidence are weighted more in matching."
              : tab === "certification"
                ? "Upload a certificate so the university can verify it."
                : "Clubs, teams and awards show leadership beyond the classroom."}
          </EmptyState>
        </View>
      ) : (
        groups.map(
          (g) =>
            g.list.length > 0 && (
              <View key={g.t || "all"} aria-label={g.t || kindLabel[tab]}>
                {g.t && <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">{g.t} <Text className="font-medium text-slate-400">· {g.list.length}</Text></Text>}
                <View className="space-y-3">
                  {g.list.map((e) => (
                    <View key={e.id}>
                      <Pressable
                        onPress={() => go("ssEntry", { entryId: e.id, kind: e.kind })}
                        className={`${card} w-full p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                      >
                        <View className="flex items-center justify-between gap-2">
                          <View className="flex items-center gap-1.5 text-[12px] text-slate-500">
                            {e.kind === "award" ? <Medal className="size-3.5 text-amber-500" aria-hidden /> : null}
                            {tab === "activity" ? kindLabel[e.kind] : e.period}
                          </View>
                          <VerifyBadge status={e.status} />
                        </View>
                        <Text className="mt-1.5 block text-[15px] leading-5 font-semibold text-slate-900">{e.title}</Text>
                        {(e.org || e.role) && <Text className="block text-[12.5px] text-slate-500">{[e.org, e.role].filter(Boolean).join(" · ")}</Text>}
                        <Text className="mt-1.5 line-clamp-2 block text-[13px] leading-[18px] text-slate-600">{e.description}</Text>
                        {e.tech.length > 0 && (
                          <View className="mt-2 flex flex-wrap gap-1.5">
                            {e.tech.map((t) => <View key={t} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-medium text-slate-600">{t}</View>)}
                          </View>
                        )}
                        {e.status === "rejected" && e.reason && (
                          <View className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-[18px] text-red-600"><CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />{e.reason}</View>
                        )}
                        {e.status === "verified" && e.verifiedBy && (
                          <View className="mt-2 flex items-center gap-1.5 text-[12px] text-emerald-700"><BadgeCheck className="size-3.5" aria-hidden />Verified by {e.verifiedBy}</View>
                        )}
                        <View className="mt-2 flex items-center justify-end text-slate-300"><ChevronRight className="size-4" aria-hidden /></View>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            ),
        )
      )}
    </SSScreen>
  );
}

/* ---------- add / edit ---------- */

type Draft = {
  type: "activity" | "award";
  title: string;
  org: string;
  role: string;
  period: string;
  description: string;
  projectStatus: "ongoing" | "completed";
  tech: string[];
  links: string[];
  files: Attachment[];
};
type Errors = Partial<Record<"title" | "org" | "period" | "description" | "files" | "links", string>>;

const orgLabel: Record<EntryKind, string> = { project: "", certification: "Issuing organization", activity: "Organization", award: "Awarded by" };

export function EntryScreen() {
  const { sel, entries, saveEntry, removeEntry, back, toast, preset } = useSS();
  const entry = sel.entryId ? entries.find((e) => e.id === sel.entryId) : undefined;
  const baseKind: EntryKind = entry?.kind ?? sel.kind;
  const locked = entry?.status === "verified";
  const filled = preset === "ssEntrySaving" || preset === "ssEntryFail";

  const [d, setD] = useState<Draft>(() => ({
    type: baseKind === "award" ? "award" : "activity",
    title: entry?.title ?? (filled ? "Inventory Tracker" : ""),
    org: entry?.org ?? "",
    role: entry?.role ?? "",
    period: entry?.period ?? (filled ? "Sep – Nov 2025" : ""),
    description: entry?.description ?? (filled ? "Barcode-based stock tracking app for the Robotics workshop, with low-stock alerts." : ""),
    projectStatus: entry?.projectStatus ?? "ongoing",
    tech: entry?.tech ?? (filled ? ["React", "Firebase"] : []),
    links: entry?.links ?? [],
    files: entry?.evidence ? [{ name: entry.evidence, kind: "pdf", size: "On file" }] : filled ? [{ name: "inventory_tracker_demo.pdf", kind: "pdf", size: "1.2 MB" }] : [],
  }));
  const kind: EntryKind = baseKind === "activity" || baseKind === "award" ? d.type : baseKind;
  const [show, setShow] = useState(preset === "ssEntryErrors");
  const [busy, setBusy] = useState(preset === "ssEntrySaving");
  const [failed, setFailed] = useState(preset === "ssEntryFail");
  const failOnce = useRef(preset === "ssEntryFail");
  const [removing, setRemoving] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const e: Errors = {};
  if (!d.title.trim()) e.title = kind === "project" ? "Give the project a title." : "Enter a title.";
  if (kind !== "project" && !d.org.trim()) e.org = "Enter the organization.";
  if (!d.period.trim()) e.period = "Add when this happened, e.g. Sep – Nov 2025.";
  if (d.description.trim().length < 20) e.description = "Describe it in at least 20 characters.";
  if (kind === "certification" && d.files.length === 0) e.files = "Upload the certificate so it can be verified.";
  const badLink = d.links.find((l) => /\s/.test(l) || !l.includes("."));
  if (badLink) e.links = `“${badLink}” doesn’t look like a link.`;
  const shown: Errors = show ? e : {};

  const title = locked ? entry!.title : entry ? `Edit ${kindLabel[kind].toLowerCase()}` : `Add ${kindLabel[kind].toLowerCase()}`;
  const hasNewEvidence = d.files[0] && d.files[0].name !== entry?.evidence;

  function save() {
    setShow(true);
    if (Object.keys(e).length) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      const ev = d.files[0]?.name;
      const status: Verify = hasNewEvidence ? "pending" : entry ? entry.status : "unverified";
      saveEntry({
        id: entry?.id,
        kind,
        title: d.title.trim(),
        org: kind === "project" ? undefined : d.org.trim(),
        role: kind === "activity" ? d.role.trim() || undefined : undefined,
        period: d.period.trim(),
        description: d.description.trim(),
        tech: kind === "project" ? d.tech : [],
        links: kind === "project" ? d.links : [],
        projectStatus: kind === "project" ? d.projectStatus : undefined,
        status,
        evidence: ev,
        reason: hasNewEvidence ? undefined : entry?.reason,
        verifiedBy: entry?.verifiedBy,
      });
      toast(hasNewEvidence ? "Submitted for verification" : entry ? "Changes saved" : "Added to your profile");
      back();
    }, 1100);
  }

  function remove() {
    if (!entry) return;
    setRemoving(true);
    t.current = setTimeout(() => {
      removeEntry(entry.id);
      toast("Removed");
      back();
    }, 600);
  }

  const dis = busy || removing || locked;

  return (
    <PageLayout
      title={title}
      onBack={back}
      footer={
        locked ? (
          <Button variant="secondary" onPress={back}>Back to portfolio</Button>
        ) : (
          <Button loading={busy} loadingText={hasNewEvidence ? "Submitting…" : "Saving…"} onPress={save}>
            {failed ? "Try again" : hasNewEvidence ? "Save & submit for verification" : entry ? "Save changes" : "Add to profile"}
          </Button>
        )
      }
    >
      <View className="space-y-5">
        {entry && (
          <View className={`${card} space-y-2 p-3.5`}>
            <VerifyBadge status={entry.status} size="md" />
            {entry.verifiedBy && <Text className="text-[13px] text-slate-600">Verified by {entry.verifiedBy}</Text>}
          </View>
        )}
        {locked && <LockedNote>Verified entries are locked. To request a correction, contact the office that verified it.</LockedNote>}
        {entry?.status === "rejected" && entry.reason && <Alert tone="error" title="Evidence wasn’t accepted">{entry.reason} Upload a new file and resubmit.</Alert>}
        {entry?.status === "pending" && <Alert tone="info" title="Under review">The university is reviewing your evidence. Replacing it restarts the review.</Alert>}
        {failed && <Alert tone="error" title="Couldn’t save">Nothing was saved. Check your connection and try again.</Alert>}

        {(baseKind === "activity" || baseKind === "award") && !entry && (
          <Segmented
            label="Entry type"
            value={d.type}
            onChange={(v) => set("type", v)}
            options={[{ id: "activity", label: "Activity" }, { id: "award", label: "Award" }]}
          />
        )}
        <TextField label={kind === "project" ? "Project title" : "Title"} value={d.title} disabled={dis} onChangeText={(text) => set("title", text)} error={shown.title} />
        {kind !== "project" && <TextField label={orgLabel[kind]} value={d.org} disabled={dis} onChangeText={(text) => set("org", text)} error={shown.org} />}
        {kind === "activity" && <TextField label="Your role (optional)" value={d.role} disabled={dis} placeholder="e.g. Treasurer" onChangeText={(text) => set("role", text)} />}
        {kind === "project" && (
          <Segmented
            label="Project status"
            value={d.projectStatus}
            onChange={(v) => !dis && set("projectStatus", v)}
            options={[{ id: "ongoing", label: "Ongoing" }, { id: "completed", label: "Completed" }]}
          />
        )}
        <TextField label={kind === "certification" ? "Date earned" : "Period"} value={d.period} disabled={dis} placeholder="e.g. Sep – Nov 2025" onChangeText={(text) => set("period", text)} error={shown.period} />
        <Area id="ss-entry-desc" label="Description" rows={4} value={d.description} disabled={dis} onChange={(v) => set("description", v)} error={shown.description} placeholder={kind === "project" ? "What did you build and what was your part?" : "Add details that help a reviewer verify this."} />
        {kind === "project" && (
          <>
            <TagInput label="Technologies" placeholder="e.g. React" items={d.tech} disabled={dis} onChange={(v) => set("tech", v)} max={8} />
            <View>
              <TagInput label="Links" placeholder="github.com/you/project" items={d.links} disabled={dis} onChange={(v) => set("links", v)} max={3} />
              {shown.links && <Text role="alert" className="mt-1.5 text-[13px] text-red-600">{shown.links}</Text>}
            </View>
          </>
        )}
        {!locked && (
          <FileField
            id="ss-entry-evidence"
            label="Supporting evidence"
            optional={kind !== "certification"}
            hint={kind === "certification" ? "Certificate or credential screenshot." : "Report, letter, certificate or screenshot."}
            files={d.files}
            max={1}
            extensions={["pdf", "png", "jpg", "jpeg"]}
            error={shown.files}
            onChange={(f) => set("files", f)}
          />
        )}
        {entry && !locked && (
          <Pressable onPress={remove} disabled={busy || removing} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-[14px] font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none disabled:opacity-60">
            <Trash2 className="size-4" aria-hidden />
            {removing ? "Removing…" : `Remove ${kindLabel[kind].toLowerCase()}`}
          </Pressable>
        )}
      </View>
    </PageLayout>
  );
}

export type { Entry };
