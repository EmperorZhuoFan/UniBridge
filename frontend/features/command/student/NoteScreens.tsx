import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  FileText,
  FolderOpen,
  ImageIcon,
  NotebookPen,
  Paperclip,
  Pencil,
  Plus,
  Search,
  SearchX,
  Trash2,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { FileField } from "@/components/FileField";
import { Sheet } from "@/components/Sheet";
import { TagInput } from "@/components/TagInput";
import { EmptyState, ErrorState, Segmented } from "@/components/ui";
import { noteCategories, type Doc, type Note, type NoteCategory } from "@/features/command/student/data";
import { dayLabel } from "@/features/command/student/date";
import { DeleteSheet, DocChip, SectionScreen } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Pressable, Text, TextInput, View } from "@/components/native";

const catTint: Record<NoteCategory, string> = {
  Course: "bg-brand-50 text-brand-700",
  Project: "bg-violet-50 text-violet-700",
  Career: "bg-teal-50 text-teal-700",
  Personal: "bg-amber-50 text-amber-800",
};

function DocIcon({ doc }: { doc: Pick<Doc, "kind"> }) {
  return (
    <View
      className={`grid size-10 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-slate-200 ${doc.kind === "image" ? "text-slate-500" : "text-rose-500"}`}
    >
      {doc.kind === "image" ? (
        <ImageIcon className="size-5" aria-hidden />
      ) : (
        <FileText className="size-5" aria-hidden />
      )}
    </View>
  );
}

export function NotesScreen({
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const { ws, go, addDocs, toast } = useCommand();
  const [tab, setTab] = useState<"notes" | "docs">(preset === "docsTab" ? "docs" : "notes");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "notesLoading" ? "loading" : preset === "notesError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "notesNoResults" ? "chemistry" : "");
  const [cat, setCat] = useState<NoteCategory | "all">(
    preset === "notesFiltered" ? "Course" : "all",
  );
  const [tag, setTag] = useState("");
  const q = query.trim().toLowerCase();
  const matches = (n: Note) =>
    (!q || [n.title, n.body, ...n.tags].some((v) => v.toLowerCase().includes(q))) &&
    (!tag || n.tags.includes(tag));
  const scoped = ws.notes.filter(matches);
  const visible = scoped
    .filter((n) => cat === "all" || n.category === cat)
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const busy = state !== "ready";
  const usedIn = (id: string) => ws.notes.filter((n) => n.docIds.includes(id));
  const docs = ws.docs.filter((d) => !q || d.name.toLowerCase().includes(q));

  return (
    <SectionScreen
      title="Notes & documents"
      current="notes"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <Segmented<"notes" | "docs">
          label="Notes or documents"
          value={tab}
          onChange={(v) => {
            setTab(v);
            setQuery("");
          }}
          options={[
            { id: "notes", label: "Notes", count: ws.notes.length },
            { id: "docs", label: "Documents", count: ws.docs.length },
          ]}
        />
        {tab === "notes" && (
          <Button
            onPress={() => go("noteForm", { noteId: undefined })}
            className="h-12"
            icon={<Plus className="size-5" aria-hidden />}
          >
            New note
          </Button>
        )}
        <TextField
          label={tab === "notes" ? "Search notes" : "Search documents"}
          icon={Search}
          type="search"
          placeholder={tab === "notes" ? "Title, text or tag" : "File name"}
          value={query}
          disabled={busy}
          onChangeText={(text) => setQuery(text)}
        />
      </View>

      {tab === "notes" && (
        <>
          <View
            role="tablist"
            aria-label="Filter by category"
            className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
          >
            {(["all", ...noteCategories] as const).map((c) => {
              const on = c === cat;
              const n = c === "all" ? scoped.length : scoped.filter((x) => x.category === c).length;
              return (
                <Pressable
                  key={c}
                  role="tab"
                  aria-selected={on}
                  disabled={busy}
                  onPress={() => setCat(c)}
                  className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                >
                  {c === "all" ? "All" : c}
                  <View
                    className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                  >
                    {busy ? "–" : n}
                  </View>
                </Pressable>
              );
            })}
          </View>
          {tag && !busy && (
            <View className="mt-2.5 flex items-center gap-2 px-5 text-[12.5px] text-slate-500">
              Tag
              <View className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-50 pr-1 pl-2.5 font-semibold text-brand-800">
                #{tag}
                <Pressable
                  onPress={() => setTag("")}
                  aria-label={`Remove #${tag} filter`}
                  className="grid size-5 place-items-center rounded-full hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                >
                  <X className="size-3" aria-hidden />
                </Pressable>
              </View>
            </View>
          )}
        </>
      )}

      <View className="px-5 pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading notes">
            {[0, 1, 2].map((i) => (
              <View key={i} className="h-[120px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your notes"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Check your connection and try again.
          </ErrorState>
        ) : tab === "notes" ? (
          ws.notes.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title="No notes yet"
              action={
                <Button
                  className="h-11 w-auto"
                  onPress={() => go("noteForm", { noteId: undefined })}
                >
                  Write your first note
                </Button>
              }
            >
              Keep lecture notes, ideas and meeting minutes together, tagged and searchable.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching notes"
              action={
                <Button
                  variant="secondary"
                  className="h-11 w-auto"
                  onPress={() => {
                    setQuery("");
                    setCat("all");
                    setTag("");
                  }}
                >
                  Clear search and filters
                </Button>
              }
            >
              {q ? `Nothing matches “${query.trim()}”.` : "No notes fit these filters."}
            </EmptyState>
          ) : (
            <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
              {visible.map((n) => (
                <View
                  key={n.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]"
                >
                  <Pressable
                    onPress={() => go("note", { noteId: n.id })}
                    className="block w-full rounded-lg text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View className="flex items-center justify-between gap-2">
                      <Text
                        className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${catTint[n.category]}`}
                      >
                        {n.category}
                      </Text>
                      <Text className="text-[12px] text-slate-400">{dayLabel(n.updated)}</Text>
                    </View>
                    <Text className="mt-2 block text-[15px] leading-5 font-semibold text-slate-900">
                      {n.title}
                    </Text>
                    <Text className="mt-1 line-clamp-2 block text-[13.5px] leading-5 whitespace-pre-line text-slate-600">
                      {n.body}
                    </Text>
                  </Pressable>
                  <View className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {n.tags.map((t) => (
                      <Pressable
                        key={t}
                        onPress={() => setTag(t)}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                      >
                        #{t}
                      </Pressable>
                    ))}
                    {n.docIds.length > 0 && (
                      <View className="ml-auto inline-flex items-center gap-1 text-[12px] text-slate-500">
                        <Paperclip className="size-3.5" aria-hidden />
                        {n.docIds.length}
                        <Text className="sr-only"> documents</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )
        ) : (
          <View className="space-y-4">
            <FileField
              id="doc-upload"
              label="Add documents"
              optional
              hint="Slides, PDFs or screenshots."
              files={[]}
              max={3}
              extensions={["pdf", "docx", "png", "jpg"]}
              onChange={(files) => {
                addDocs(
                  files.map((f) => ({
                    name: f.name,
                    kind: f.kind === "image" ? "image" : "pdf",
                    size: f.size,
                  })),
                );
                toast(`${files.length} ${files.length === 1 ? "document" : "documents"} saved`);
              }}
            />
            {docs.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title={q ? "No matching documents" : "No documents yet"}
              >
                {q
                  ? `Nothing matches “${query.trim()}”.`
                  : "Upload files here, then attach them to your notes."}
              </EmptyState>
            ) : (
              <View className="space-y-2">
                {docs.map((d) => {
                  const used = usedIn(d.id);
                  return (
                    <View
                      key={d.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
                      <DocIcon doc={d} />
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                          {d.name}
                        </Text>
                        <Text className="block truncate text-[12px] text-slate-500">
                          {d.size} ·{" "}
                          {used.length
                            ? `In ${used.length === 1 ? used[0].title : `${used.length} notes`}`
                            : "Not attached to a note"}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </View>
    </SectionScreen>
  );
}

export function NoteDetailScreen({ preset }: { preset: string }) {
  const { ws, sel, go, back, deleteNote, toast } = useCommand();
  const n = ws.notes.find((x) => x.id === sel.noteId);
  const [confirm, setConfirm] = useState(preset === "noteDelete");
  if (!n)
    return (
      <AuthLayout onBack={() => back()} headerTitle="Note">
        <View className="pt-10">
          <EmptyState icon={SearchX} title="Note not found">
            It may have been deleted.
          </EmptyState>
        </View>
      </AuthLayout>
    );
  const docs = n.docIds.map((id) => ws.docs.find((d) => d.id === id)).filter(Boolean) as Doc[];
  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle="Note"
        footer={
          <View className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onPress={() => setConfirm(true)}
              icon={<Trash2 className="size-[18px]" aria-hidden />}
            >
              Delete
            </Button>
            <Button
              className="flex-[1.4]"
              onPress={() => go("noteForm", { noteId: n.id })}
              icon={<Pencil className="size-[18px]" aria-hidden />}
            >
              Edit note
            </Button>
          </View>
        }
      >
        <View className="pt-1">
          <View className="flex items-center gap-2">
            <Text
              className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${catTint[n.category]}`}
            >
              {n.category}
            </Text>
            <Text className="text-[12.5px] text-slate-500">
              Updated {dayLabel(n.updated).toLowerCase()}
            </Text>
          </View>
          <Text className="mt-3 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
            {n.title}
          </Text>
          {n.tags.length > 0 && (
            <View className="mt-3 flex flex-wrap gap-1.5">
              {n.tags.map((t) => (
                <View
                  key={t}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-600"
                >
                  #{t}
                </View>
              ))}
            </View>
          )}
        </View>
        <Text className="mt-5 text-[15px] leading-[24px] whitespace-pre-line text-slate-800">
          {n.body}
        </Text>
        <View className="mt-7" aria-label="Documents">
          <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
            Documents <Text className="text-slate-400">· {docs.length}</Text>
          </Text>
          {docs.length ? (
            <View className="mt-2.5 space-y-2">
              {docs.map((d) => (
                <View
                  key={d.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                >
                  <DocIcon doc={d} />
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
            <Text className="mt-2 text-[13.5px] text-slate-500">No documents attached.</Text>
          )}
        </View>
      </AuthLayout>
      {confirm && (
        <DeleteSheet
          title="Delete this note?"
          name={n.title}
          onConfirm={() => {
            deleteNote(n.id);
            toast("Note deleted");
            back();
          }}
          onClose={() => setConfirm(false)}
        >
          The note is removed. Attached documents stay in your document library.
        </DeleteSheet>
      )}
    </>
  );
}

type Errors = { title?: string; body?: string };

export function NoteFormScreen({ preset }: { preset: string }) {
  const { ws, sel, back, saveNote, addDocs, deleteNote, toast } = useCommand();
  const existing = ws.notes.find((n) => n.id === sel.noteId);
  const filled = preset === "noteFormFilled";
  const [title, setTitle] = useState(
    existing?.title ??
      (filled ? "CS 352: scheduling algorithms summary" : preset === "noteFormErrors" ? "" : ""),
  );
  const [body, setBody] = useState(
    existing?.body ??
      (filled
        ? "FCFS is simple but suffers from the convoy effect.\nSJF minimises average waiting time but needs burst estimates.\nRound robin is fair; pick the quantum carefully."
        : ""),
  );
  const [category, setCategory] = useState<NoteCategory>(existing?.category ?? "Course");
  const [tags, setTags] = useState<string[]>(existing?.tags ?? (filled ? ["cs352", "exam"] : []));
  const [docIds, setDocIds] = useState<string[]>(existing?.docIds ?? (filled ? ["f1"] : []));
  const [errors, setErrors] = useState<Errors>(
    preset === "noteFormErrors"
      ? { title: "Give the note a title.", body: "Write something before saving." }
      : {},
  );
  const [show, setShow] = useState(preset === "noteFormErrors");
  const [picker, setPicker] = useState(preset === "noteDocPicker");
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const titleRef = useRef<TextInputRef>(null);
  const bodyRef = useRef<TextInputRef>(null);

  const check = (t = title, b = body): Errors => ({
    ...(!t.trim()
      ? { title: "Give the note a title." }
      : t.length > 100
        ? { title: "Keep the title under 100 characters." }
        : {}),
    ...(!b.trim() ? { body: "Write something before saving." } : {}),
  });
  const count = Object.keys(errors).length;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setShow(true);
    const errs = check();
    setErrors(errs);
    if (errs.title) return titleRef.current?.focus();
    if (errs.body) return bodyRef.current?.focus();
    setSaving(true);
    timer.current = setTimeout(() => {
      saveNote({ title: title.trim(), body: body.trim(), category, tags, docIds }, existing?.id);
      toast(existing ? "Note updated" : "Note saved");
      back();
    }, 600);
  }

  const attached = docIds.map((id) => ws.docs.find((d) => d.id === id)).filter(Boolean) as Doc[];

  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle={existing ? "Edit note" : "New note"}
        onSubmit={submit}
        footer={
          <Button type="submit" loading={saving} loadingText="Saving…">
            {existing ? "Save changes" : "Save note"}
          </Button>
        }
      >
        {show && count > 0 && (
          <View className="mt-1 mb-5">
            <Alert tone="error" title="Please fix the highlighted fields">
              A note needs a title and some text.
            </Alert>
          </View>
        )}
        <View disabled={saving} className="min-w-0 space-y-5 pt-1">
          <TextField
            ref={titleRef}
            label="Title *"
            placeholder="e.g. CS 341 exam tips"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (show) setErrors(check(text, body));
            }}
            error={errors.title}
          />
          <View>
            <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
              Category
            </Text>
            <View role="radiogroup" className="flex flex-wrap gap-2">
              {noteCategories.map((c) => (
                <Pressable
                  key={c}
                  role="radio"
                  aria-checked={category === c}
                  onPress={() => setCategory(c)}
                  className={`h-10 rounded-full border px-4 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${category === c ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                >
                  {c}
                </Pressable>
              ))}
            </View>
          </View>
          <View>
            <Text
              className="mb-1.5 block text-[13px] font-medium text-slate-700"
            >
              Note *
            </Text>
            <TextInput
              ref={bodyRef}
              multiline numberOfLines={8}
              value={body}
              onChangeText={(text) => {
                setBody(text);
                if (show) setErrors(check(title, text));
              }}
              placeholder="Write your note…"
              className={`w-full resize-y rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${errors.body ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
            />
            {errors.body && <Text className="mt-1 text-[12.5px] text-red-600">{errors.body}</Text>}
          </View>
          <TagInput
            label="Tags"
            placeholder="Add a tag, e.g. exam"
            items={tags}
            onChange={setTags}
            max={6}
          />
          <View>
            <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
              Documents <Text className="font-normal text-slate-400">(optional)</Text>
            </Text>
            {attached.length > 0 && (
              <View className="mb-2.5 space-y-2">
                {attached.map((d) => (
                  <View
                    key={d.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <DocIcon doc={d} />
                    <View className="min-w-0 flex-1">
                      <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                        {d.name}
                      </Text>
                      <Text className="block text-[12px] text-slate-500">{d.size}</Text>
                    </View>
                    <Pressable
                      onPress={() => setDocIds((l) => l.filter((x) => x !== d.id))}
                      aria-label={`Remove ${d.name}`}
                      className="grid size-10 place-items-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <X className="size-4" aria-hidden />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
            <Button
              type="button"
              variant="secondary"
              className="h-11"
              onPress={() => setPicker(true)}
              icon={<Paperclip className="size-[18px]" aria-hidden />}
            >
              Attach a saved document
            </Button>
            <View className="mt-3">
              <FileField
                id="note-upload"
                label="Or upload a new file"
                optional
                hint="Saved to your documents too."
                files={[]}
                max={2}
                extensions={["pdf", "docx", "png", "jpg"]}
                onChange={(files) => {
                  const saved = addDocs(
                    files.map((f) => ({
                      name: f.name,
                      kind: f.kind === "image" ? ("image" as const) : ("pdf" as const),
                      size: f.size,
                    })),
                  );
                  setDocIds((l) => [...l, ...saved.map((d) => d.id)]);
                }}
              />
            </View>
          </View>
        </View>
        {existing && (
          <Pressable
            onPress={() => setConfirm(true)}
            className="mt-6 flex h-11 items-center gap-2 rounded-lg text-[14px] font-semibold text-red-600 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
          >
            <Trash2 className="size-4" aria-hidden />
            Delete note
          </Pressable>
        )}
      </AuthLayout>
      {picker && (
        <Sheet
          title="Attach documents"
          titleId="doc-picker"
          onClose={() => setPicker(false)}
          footer={<Button onPress={() => setPicker(false)}>Done · {docIds.length} attached</Button>}
        >
          {ws.docs.length === 0 ? (
            <Text className="text-[13.5px] text-slate-500">
              No saved documents yet. Upload one below the button.
            </Text>
          ) : (
            <View className="space-y-2">
              {ws.docs.map((d) => {
                const on = docIds.includes(d.id);
                return (
                  <View key={d.id}>
                    <Pressable
                      role="checkbox"
                      aria-checked={on}
                      onPress={() =>
                        setDocIds((l) => (on ? l.filter((x) => x !== d.id) : [...l, d.id]))
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 bg-brand-50/50 ring-1 ring-brand-600" : "border-slate-200 bg-white hover:bg-slate-50"}`}
                    >
                      <DocIcon doc={d} />
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                          {d.name}
                        </Text>
                        <Text className="block text-[12px] text-slate-500">{d.size}</Text>
                      </View>
                      <View
                        aria-hidden
                        className={`grid size-5 shrink-0 place-items-center rounded-md border ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}
                      >
                        {on && <Check className="size-3.5" strokeWidth={3.5} />}
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </Sheet>
      )}
      {confirm && existing && (
        <DeleteSheet
          title="Delete this note?"
          name={existing.title}
          onConfirm={() => {
            deleteNote(existing.id);
            toast("Note deleted");
            back(2);
          }}
          onClose={() => setConfirm(false)}
        >
          The note is removed. Attached documents stay in your document library.
        </DeleteSheet>
      )}
    </>
  );
}

export { DocChip };
