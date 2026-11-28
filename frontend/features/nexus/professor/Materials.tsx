import { useEffect, useRef, useState } from "react";
import { CircleAlert, FileStack, Pencil, Trash2, Upload } from "@/components/icons";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { ErrorState, SelectField } from "@/components/ui";
import { short } from "@/features/command/student/date";
import type { Attachment } from "@/services/mock/requests";
import { courseById } from "@/features/professor/data";
import { useNx, type MaterialKind, type NxMaterial } from "@/features/nexus/professor/store";
import {
  Area,
  ConfirmSheet,
  CourseTag,
  EmptyState,
  Frame,
  IconAction,
  ListSkeleton,
  Stack,
  cardCls,
  kindMeta,
  useGate,
} from "@/features/nexus/professor/ui";
import { Option, Text, View } from "@/components/native";

const NEW_TOPIC = "__new";

const kindOf = (file: string): MaterialKind => {
  const ext = file.split(".").pop()?.toLowerCase();
  return ext === "ppt" || ext === "pptx" ? "slides" : ext === "pdf" ? "pdf" : ext === "mp4" ? "video" : "doc";
};

type Draft = { topic: string; newTopic: string; title: string; description: string; files: Attachment[] };
type Errors = Partial<Record<keyof Draft, string>>;

function validate(d: Draft, editing: boolean): Errors {
  const e: Errors = {};
  if (!d.topic) e.topic = "Choose a lecture or topic.";
  else if (d.topic === NEW_TOPIC && !d.newTopic.trim()) e.newTopic = "Name the new topic.";
  if (!d.title.trim()) e.title = "Give the material a title.";
  if (d.description.trim().length < 10) e.description = "Add a short description (at least 10 characters).";
  if (!editing && d.files.length === 0) e.files = "Attach the file students should receive.";
  return e;
}

export function MaterialsScreen({ courseId }: { courseId: string }) {
  const { materials, preset, saveMaterial, removeMaterial, toast } = useNx();
  const gate = useGate("matsLoading", "matsError");
  const course = courseById[courseId];
  const list = materials.filter((m) => m.courseId === courseId);
  const topics = [...new Set(list.map((m) => m.topic))];

  const [form, setForm] = useState<{ item?: NxMaterial } | undefined>(
    preset.startsWith("mats") && ["matsForm", "matsErrors", "matsUploading", "matsFail"].includes(preset)
      ? {}
      : undefined,
  );
  const [removing, setRemoving] = useState<NxMaterial>();
  const [busy, setBusy] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  function confirmRemove() {
    if (!removing) return;
    setBusy(true);
    t.current = setTimeout(() => {
      removeMaterial(removing.id);
      toast(`Removed “${removing.title}”`);
      setBusy(false);
      setRemoving(undefined);
    }, 700);
  }

  return (
    <Frame
      title="Course materials"
      footer={
        !gate.loading &&
        !gate.errored && (
          <Button icon={<Upload className="size-[18px]" aria-hidden />} onPress={() => setForm({})}>
            Upload material
          </Button>
        )
      }
    >
      <Stack>
        <View className="flex items-center gap-2">
          <CourseTag id={courseId} />
          <Text className="truncate text-[13.5px] font-medium text-slate-700">{course.name}</Text>
          <Text className="ml-auto text-[12.5px] text-slate-400">{list.length} files</Text>
        </View>
        {gate.loading ? (
          <ListSkeleton rows={3} />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load materials" onRetry={gate.retry} retrying={gate.retrying}>
            Your uploaded files are safe. Try again in a moment.
          </ErrorState>
        ) : list.length === 0 ? (
          <View className={cardCls}>
            <EmptyState
              icon={FileStack}
              title="No materials yet"
              action={
                <Button className="h-11" onPress={() => setForm({})} icon={<Upload className="size-4" aria-hidden />}>
                  Upload the first file
                </Button>
              }
            >
              Upload slides, PDFs and documents. Students registered in {course.code} can open them
              straight away.
            </EmptyState>
          </View>
        ) : (
          topics.map((topic) => (
            <View key={topic} aria-label={topic}>
              <Text className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                {topic} <Text className="font-medium text-slate-400">· {list.filter((m) => m.topic === topic).length}</Text>
              </Text>
              <View className={`${cardCls} divide-y divide-slate-100`}>
                {list
                  .filter((m) => m.topic === topic)
                  .map((m) => {
                    const k = kindMeta[m.kind];
                    const Icon = k.icon;
                    return (
                      <View key={m.id} className="flex items-start gap-3 p-3.5 pr-2">
                        <View className={`grid size-10 shrink-0 place-items-center rounded-xl ${k.tone}`}>
                          <Icon className="size-5" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="text-[14.5px] leading-5 font-semibold text-slate-900">{m.title}</Text>
                          <Text className="mt-0.5 text-[13px] leading-[18px] text-slate-500">{m.description}</Text>
                          <Text className="mt-1.5 truncate text-[12px] text-slate-400">
                            {k.label} · {m.size} · Uploaded {short(m.uploaded)}
                          </Text>
                          <Text className="truncate text-[12px] text-slate-400">{m.file}</Text>
                        </View>
                        <View className="flex shrink-0">
                          <IconAction label={`Edit ${m.title}`} icon={Pencil} onClick={() => setForm({ item: m })} />
                          <IconAction label={`Remove ${m.title}`} icon={Trash2} danger onClick={() => setRemoving(m)} />
                        </View>
                      </View>
                    );
                  })}
              </View>
            </View>
          ))
        )}
      </Stack>

      {form && (
        <MaterialSheet
          courseId={courseId}
          item={form.item}
          topics={topics}
          onClose={() => setForm(undefined)}
          onSave={(m) => {
            saveMaterial(m);
            toast(form.item ? "Material updated" : `Uploaded to ${course.code}`);
            setForm(undefined);
          }}
        />
      )}
      {removing && (
        <ConfirmSheet
          title="Remove this material?"
          confirmLabel="Remove material"
          busy={busy}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(undefined)}
        >
          “{removing.title}” will disappear for all {course.enrolled} students in {course.code}. This can’t be undone.
        </ConfirmSheet>
      )}
    </Frame>
  );
}

function MaterialSheet({
  courseId,
  item,
  topics,
  onClose,
  onSave,
}: {
  courseId: string;
  item?: NxMaterial;
  topics: string[];
  onClose: () => void;
  onSave: (m: Omit<NxMaterial, "id"> & { id?: string }) => void;
}) {
  const { preset } = useNx();
  const filled = preset === "matsUploading" || preset === "matsFail";
  const [d, setD] = useState<Draft>(() => ({
    topic: item?.topic ?? (filled ? (topics[0] ?? "") : ""),
    newTopic: "",
    title: item?.title ?? (filled ? "Week 13 · Transaction Recovery" : ""),
    description: item?.description ?? (filled ? "Write-ahead logging, checkpoints and ARIES recovery." : ""),
    files: filled ? [{ name: "L13_Recovery.pptx", kind: "pdf", size: "3.8 MB" }] : [],
  }));
  const [showErrors, setShowErrors] = useState(preset === "matsErrors");
  const [busy, setBusy] = useState(preset === "matsUploading");
  const [failed, setFailed] = useState(preset === "matsFail");
  const failOnce = useRef(preset === "matsFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const errors = validate(d, Boolean(item));
  const shown: Errors = showErrors ? errors : {};
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  function submit() {
    setShowErrors(true);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      const f = d.files[0];
      onSave({
        id: item?.id,
        courseId,
        topic: d.topic === NEW_TOPIC ? d.newTopic.trim() : d.topic,
        title: d.title.trim(),
        description: d.description.trim(),
        kind: f ? kindOf(f.name) : item!.kind,
        file: f?.name ?? item!.file,
        size: f?.size ?? item!.size,
        uploaded: item?.uploaded ?? "2025-11-24",
      });
    }, 1100);
  }

  return (
    <Sheet
      title={item ? "Edit material" : "Upload material"}
      titleId="nx-mat"
      onClose={onClose}
      dismissible={!busy}
      footer={
        <Button
          loading={busy}
          loadingText={item ? "Saving…" : "Uploading…"}
          onPress={submit}
        >
          {failed ? "Try again" : item ? "Save changes" : "Upload"}
        </Button>
      }
    >
      {failed && (
        <Alert tone="error" title="Upload didn’t finish">
          The connection dropped before the file was saved. Nothing was published to students.
        </Alert>
      )}
      <SelectField
        label="Lecture or topic"
        required
        value={d.topic}
        disabled={busy}
        onChangeText={(text) => set("topic", text)}
        error={shown.topic}
      >
        <Option value="" disabled>
          Choose a topic
        </Option>
        {[...new Set([...topics, ...(item ? [item.topic] : [])])].map((t) => (
          <Option key={t} value={t}>
            {t}
          </Option>
        ))}
        <Option value={NEW_TOPIC}>New topic…</Option>
      </SelectField>
      {d.topic === NEW_TOPIC && (
        <TextField
          label="New topic name"
          value={d.newTopic}
          disabled={busy}
          placeholder="e.g. Week 13 · Recovery"
          onChangeText={(text) => set("newTopic", text)}
          error={shown.newTopic}
        />
      )}
      <TextField
        label="Title"
        value={d.title}
        disabled={busy}
        onChangeText={(text) => set("title", text)}
        error={shown.title}
      />
      <Area
        id="nx-mat-desc"
        label="Description"
        rows={3}
        value={d.description}
        disabled={busy}
        onChange={(v) => set("description", v)}
        error={shown.description}
        placeholder="What do students get from this file?"
      />
      {item && d.files.length === 0 && (
        <View className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[13px] text-slate-600 ring-1 ring-slate-200 ring-inset">
          <CircleAlert className="size-4 shrink-0 text-slate-400" aria-hidden />
          Current file: {item.file}. Upload a new one to replace it.
        </View>
      )}
      <FileField
        id="nx-mat-file"
        label={item ? "Replace file" : "File"}
        optional={Boolean(item)}
        hint="Slides, PDFs or documents."
        files={d.files}
        max={1}
        extensions={["pdf", "ppt", "pptx", "doc", "docx"]}
        error={shown.files}
        onChange={(f) => set("files", f)}
      />
    </Sheet>
  );
}
