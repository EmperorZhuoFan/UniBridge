import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";
import { CircleAlert, FileText, ImageIcon, Info, Paperclip, UploadCloud, X } from "@/components/icons";
import type { Attachment } from "@/services/mock/requests";
import { Pressable, Text, View } from "@/components/native";

const MAX_BYTES = 5 * 1024 * 1024;

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Document picker with type, size and count validation. Real files, simulated upload. */
export function FileField({
  id,
  label,
  optional,
  hint,
  files,
  max,
  extensions,
  error,
  initialProblems = [],
  onChange,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint: string;
  files: Attachment[];
  max: number;
  extensions: string[];
  /** Required-field message from the form. */
  error?: string;
  initialProblems?: string[];
  onChange: (files: Attachment[]) => void;
}) {
  const [problems, setProblems] = useState<string[]>(initialProblems);
  const kinds = extensions.map((e) => e.toUpperCase()).join(", ");

  function add(list: { name: string; size?: number | null }[]) {
    const issues: string[] = [];
    const accepted: Attachment[] = [];
    for (const f of list) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      if (!extensions.includes(ext)) issues.push(`${f.name} isn’t supported. Use ${kinds}.`);
      else if ((f.size ?? 0) > MAX_BYTES)
        issues.push(`${f.name} is ${formatSize(f.size ?? 0)}. Files must be 5 MB or smaller.`);
      else if (files.length + accepted.length >= max)
        issues.push(`You can attach up to ${max} ${max === 1 ? "file" : "files"} here.`);
      else if (files.some((x) => x.name === f.name)) issues.push(`${f.name} is already attached.`);
      else
        accepted.push({
          name: f.name,
          kind: ext === "pdf" || ext === "doc" || ext === "docx" ? "pdf" : "image",
          size: formatSize(f.size ?? 0),
        });
    }
    if (accepted.length) onChange([...files, ...accepted]);
    setProblems(issues);
  }

  async function pick() {
    const res = await DocumentPicker.getDocumentAsync({
      multiple: max > 1,
      copyToCacheDirectory: false,
      type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*"],
    });
    if (!res.canceled) add(res.assets);
  }

  const invalid = Boolean(error) || problems.length > 0;

  return (
    <View>
      <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
        {label}{" "}
        {optional ? <Text className="font-normal text-slate-400">(optional)</Text> : <Text>*</Text>}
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
                  onChange(files.filter((x) => x.name !== f.name));
                  setProblems([]);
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
      {files.length < max && (
        <Pressable
          onPress={pick}
          className={`flex w-full flex-col items-center gap-1 rounded-xl border border-dashed px-4 py-4 text-center transition-colors hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${invalid ? "border-red-400 bg-red-50/30" : "border-slate-300"}`}
        >
          <View className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700">
            {files.length ? (
              <Paperclip className="size-5" aria-hidden />
            ) : (
              <UploadCloud className="size-5" aria-hidden />
            )}
          </View>
          <Text className="mt-1 text-[14px] font-semibold text-brand-700">
            {files.length ? "Add another file" : max === 1 ? "Upload file" : "Upload files"}
          </Text>
        </Pressable>
      )}
      <View className="mt-1.5 space-y-1">
        {error && (
          <View
            role="alert"
            className="flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600"
          >
            <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
            {error}
          </View>
        )}
        {problems.map((m) => (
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
          {hint} {kinds} · up to 5 MB each.
        </View>
      </View>
    </View>
  );
}
