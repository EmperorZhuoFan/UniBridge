import type { TextInputRef } from "@/components/native";
import { useFilePicker, type PickedFile } from "@/hooks/useFilePicker";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CircleAlert,
  FileText,
  ImageIcon,
  Info,
  Paperclip,
  Send,
  UploadCloud,
  X,
} from "@/components/icons";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import {
  categories,
  formatSize,
  sampleAttachments,
  sampleSubmitted,
  type Attachment,
  type CategoryId,
  type NewRequestInput,
} from "@/features/services/student/data";
import { PageLayout } from "@/features/services/student/ui";
import { Form, Pressable, Text, TextInput, View } from "@/components/native";

export type SubmitPreset =
  | "default"
  | "formErrors"
  | "formAttached"
  | "formSubmitting"
  | "formFailed"
  | "formUploadError";

const TITLE_MIN = 8;
const TITLE_MAX = 80;
const DESC_MIN = 30;
const DESC_MAX = 1000;
const MAX_FILES = 3;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "application/pdf"];

type Errors = { title?: string; description?: string; category?: string };

function validate(v: { title: string; description: string; category: CategoryId | "" }): Errors {
  const e: Errors = {};
  const title = v.title.trim();
  const desc = v.description.trim();
  if (!title) e.title = "Give your request a short title.";
  else if (title.length < TITLE_MIN)
    e.title = `Use at least ${TITLE_MIN} characters so staff can tell what it’s about.`;
  else if (title.length > TITLE_MAX) e.title = `Keep the title under ${TITLE_MAX} characters.`;
  if (!v.category) e.category = "Choose the category that fits best.";
  if (!desc) e.description = "Describe what happened and what you need.";
  else if (desc.length < DESC_MIN)
    e.description = `Add a little more detail (${DESC_MIN - desc.length} more characters). It helps staff resolve it faster.`;
  else if (v.description.length > DESC_MAX)
    e.description = `Shorten the description to ${DESC_MAX} characters or fewer.`;
  return e;
}

const filled = sampleSubmitted;

export function SubmitScreen({
  preset,
  initialCategory,
  onBack,
  onSubmit,
}: {
  preset: string;
  initialCategory?: CategoryId;
  onBack: () => void;
  onSubmit: (input: NewRequestInput) => void;
}) {
  const prefilled =
    preset === "formAttached" || preset === "formSubmitting" || preset === "formFailed";
  const showErrors = preset === "formErrors" || preset === "formUploadError";

  const complete = prefilled || preset === "formUploadError";
  const [title, setTitle] = useState(
    complete ? filled.title : preset === "formErrors" ? "Wi-Fi" : "",
  );
  const [description, setDescription] = useState(complete ? filled.description : "");
  const [category, setCategory] = useState<CategoryId | "">(
    prefilled
      ? filled.category
      : preset === "formUploadError"
        ? "technical"
        : (initialCategory ?? ""),
  );
  const [files, setFiles] = useState<Attachment[]>(prefilled ? sampleAttachments : []);
  const [fileErrors, setFileErrors] = useState<string[]>(
    preset === "formUploadError"
      ? [
          "lab_walkthrough.mp4 isn’t supported. Use a JPG, PNG, or PDF file.",
          "full_timetable_scan.pdf is 8.4 MB. Files must be 5 MB or smaller.",
        ]
      : [],
  );
  const [submitted, setSubmitted] = useState(showErrors);
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "formErrors"
      ? validate({ title: "Wi-Fi", description: "", category: "" })
      : preset === "formUploadError"
        ? validate({ title: filled.title, description: filled.description, category: "technical" })
        : {},
  );
  const [sending, setSending] = useState(preset === "formSubmitting");
  const [failed, setFailed] = useState(preset === "formFailed");

  const titleRef = useRef<TextInputRef>(null);
  const descRef = useRef<TextInputRef>(null);
  const pickFile = useFilePicker({ multiple: true, types: ACCEPT });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function revalidate(
    next: Partial<{ title: string; description: string; category: CategoryId | "" }>,
  ) {
    if (!submitted) return;
    setErrors(validate({ title, description, category, ...next }));
  }

  function addFiles(list: PickedFile[]) {
    const problems: string[] = [];
    const accepted: Attachment[] = [];
    for (const f of list) {
      const ext = f.name.split(".").pop()?.toLowerCase();
      const ok = ["jpg", "jpeg", "png", "pdf"].includes(ext ?? "");
      if (!ok) problems.push(`${f.name} isn’t supported. Use a JPG, PNG, or PDF file.`);
      else if (f.size > MAX_BYTES)
        problems.push(`${f.name} is ${formatSize(f.size)}. Files must be 5 MB or smaller.`);
      else if (files.length + accepted.length >= MAX_FILES)
        problems.push(`You can attach up to ${MAX_FILES} files. ${f.name} wasn’t added.`);
      else if (files.some((x) => x.name === f.name) || accepted.some((x) => x.name === f.name))
        problems.push(`${f.name} is already attached.`);
      else
        accepted.push({
          name: f.name,
          kind: ext === "pdf" ? "pdf" : "image",
          size: formatSize(f.size),
        });
    }
    setFiles((cur) => [...cur, ...accepted]);
    setFileErrors(problems);
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (sending) return;
    setSubmitted(true);
    const errs = validate({ title, description, category });
    setErrors(errs);
    if (errs.title) return titleRef.current?.focus();
    if (errs.description) return descRef.current?.focus();
    if (errs.category) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      onSubmit({
        title: title.trim(),
        description: description.trim(),
        category: category as CategoryId,
        attachments: files,
      });
    }, 1300);
  }
  const errorCount = Object.keys(errors).length;
  const descLen = description.length;

  return (
    <Form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <PageLayout
        title="New request"
        onBack={onBack}
        backLabel="Back to University Services"
        tone="white"
        footer={
          <View className="space-y-3">
            {failed && (
              <Alert tone="error" title="We couldn’t send your request">
                Your details are saved on this screen. Check your connection and try again.
              </Alert>
            )}
            <Button
              type="submit"
              loading={sending}
              loadingText="Sending request…"
              icon={<Send className="size-[18px]" aria-hidden />}
            >
              {failed ? "Try again" : "Submit Request"}
            </Button>
          </View>
        }
      >
        <View className="mx-auto max-w-full">
          <Text className="text-[24px] leading-8 font-bold tracking-tight text-slate-900">
            Tell us what’s wrong
          </Text>
          <Text className="mt-1.5 text-[14.5px] leading-[22px] text-slate-600">
            The more specific you are, the faster the right team can help. Fields marked{" "}
            <Text className="font-semibold text-red-600" aria-hidden>
              *
            </Text>
            <Text className="sr-only">with an asterisk</Text> are required.
          </Text>

          {submitted && errorCount > 0 && (
            <View className="mt-5">
              <Alert tone="error" title="Please fix the highlighted fields">
                {errorCount === 1 ? "One field needs" : `${errorCount} fields need`} your attention
                before this can be sent.
              </Alert>
            </View>
          )}

          <View disabled={sending} className="mt-6 min-w-0 space-y-6">
            <TextField
              ref={titleRef}
              label="Request title *"
              placeholder="e.g. Wi-Fi keeps dropping in the library"
              value={title}
              maxLength={TITLE_MAX + 20}
              enterKeyHint="next"
              autoComplete="off"
              onChangeText={(text) => {
                setTitle(text);
                revalidate({ title: text });
              }}
              error={errors.title}
              hint="A short summary, like an email subject."
            />

            <View>
              <Text
                className="mb-1.5 block text-[13px] font-medium text-slate-700"
              >
                Description *
              </Text>
              <TextInput
                ref={descRef}
                multiline numberOfLines={5}
                value={description}
                placeholder="What happened? Where and when? What would you like us to do?"
                onChangeText={(text) => {
                  setDescription(text);
                  revalidate({ description: text });
                }}
                className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 disabled:text-slate-400 ${errors.description ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
              />
              <View className="mt-1.5 flex items-start justify-between gap-3">
                {errors.description ? (
                  <View className="flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.description}
                  </View>
                ) : (
                  <Text className="text-[13px] leading-[18px] text-slate-500">
                    Include locations, room numbers, course codes, or dates.
                  </Text>
                )}
                <View
                  className={`shrink-0 text-[12.5px] tabular-nums ${descLen > DESC_MAX ? "font-semibold text-red-600" : "text-slate-400"}`}
                >
                  {descLen}/{DESC_MAX}
                </View>
              </View>
            </View>

            <View>
              <View
                role="radiogroup"
              >
                <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
                  Category *
                </Text>
                <View className="space-y-2">
                  {categories.map((c) => {
                    const on = category === c.id;
                    const Icon = c.icon;
                    return (
                      <Pressable
                        key={c.id}
                        role="radio"
                        aria-checked={on}
                        onPress={() => {
                          setCategory(c.id);
                          revalidate({ category: c.id });
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-60 ${
                          on
                            ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600"
                            : errors.category
                              ? "border-red-300 bg-white hover:bg-slate-50"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <View
                          className={`grid size-10 shrink-0 place-items-center rounded-lg ${c.tint}`}
                        >
                          <Icon className="size-5" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="block text-[14.5px] font-semibold text-slate-900">
                            {c.label}
                          </Text>
                          <Text className="block text-[12.5px] leading-[18px] text-slate-500">
                            {c.blurb}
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
              </View>
              <View className="mt-1.5">
                {errors.category ? (
                  <View className="flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600">
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {errors.category}
                  </View>
                ) : (
                  <Text className="text-[13px] leading-[18px] text-slate-500">
                    We route your request to the right department based on this.
                  </Text>
                )}
              </View>
            </View>

            <View>
              <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
                Attachments <Text className="font-normal text-slate-400">(optional)</Text>
              </Text>
              {files.length > 0 && (
                <View className="mb-2.5 space-y-2">
                  {files.map((f) => (
                    <View
                      key={f.name}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                    >
                      <View
                        className={`grid size-10 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-slate-200 ${f.kind === "pdf" ? "text-rose-500" : "text-slate-500"}`}
                      >
                        {f.kind === "pdf" ? (
                          <FileText className="size-5" aria-hidden />
                        ) : (
                          <ImageIcon className="size-5" aria-hidden />
                        )}
                      </View>
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                          {f.name}
                        </Text>
                        <Text className="block text-[12px] text-slate-500">{f.size}</Text>
                      </View>
                      <Pressable
                        onPress={() => {
                          setFiles((cur) => cur.filter((x) => x.name !== f.name));
                          setFileErrors([]);
                        }}
                        aria-label={`Remove ${f.name}`}
                        className="grid size-10 place-items-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <X className="size-4" aria-hidden />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
              {files.length < MAX_FILES && (
                <Pressable
                  onPress={async () => addFiles(await pickFile())}
                  className={`flex w-full flex-col items-center gap-1 rounded-xl border border-dashed px-4 py-4 text-center transition-colors hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${fileErrors.length ? "border-red-300" : "border-slate-300"}`}
                >
                  <View className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700">
                    {files.length ? (
                      <Paperclip className="size-5" aria-hidden />
                    ) : (
                      <UploadCloud className="size-5" aria-hidden />
                    )}
                  </View>
                  <Text className="mt-1 text-[14px] font-semibold text-brand-700">
                    {files.length ? "Add another file" : "Upload a photo or document"}
                  </Text>
                </Pressable>
              )}
              <View className="mt-1.5 space-y-1">
                {fileErrors.map((m) => (
                  <View
                    key={m}
                    role="alert"
                    className="flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600"
                  >
                    <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    {m}
                  </View>
                ))}
                <View className="flex items-start gap-1.5 text-[13px] leading-[18px] text-slate-500">
                  <Info className="mt-px size-3.5 shrink-0" aria-hidden />
                  Photos of the problem or related documents help. JPG, PNG, or PDF · up to 5 MB
                  each · {MAX_FILES} files max.
                </View>
              </View>
            </View>
          </View>
        </View>
      </PageLayout>
    </Form>
  );
}
