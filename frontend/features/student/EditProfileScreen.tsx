import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useRef, useState } from "react";
import { Lock, Phone } from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { ProfilePhotoEditor } from "@/components/ProfilePhotoEditor";
import { TextField } from "@/components/Field";
import { student, type EditableProfile } from "@/features/student/data";
import { TagInput } from "@/components/TagInput";
import { Pressable, Text, TextInput, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";
import { ApiError, NetworkError } from "@/services/api/client";

export type EditPreset = "default" | "errors" | "saving";

const ABOUT_MAX = 160;
const PHONE_RE = /^\+?[\d\s-]{8,18}$/;

type Errors = { phone?: string; about?: string };

function getSaveErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = error.detail as { detail?: unknown } | undefined;
    return typeof detail?.detail === "string"
      ? detail.detail
      : "Could not save your profile. Please try again.";
  }
  if (error instanceof NetworkError) return "Could not reach UniBridge. Check your connection.";
  return error instanceof Error ? error.message : "Could not save your profile.";
}

function validate(p: EditableProfile): Errors {
  const e: Errors = {};
  if (!p.phone.trim()) e.phone = "Enter a mobile number so the university can reach you.";
  else if (!PHONE_RE.test(p.phone.trim()))
    e.phone = "Enter a valid mobile number, e.g. +962 79 555 0142.";
  if (p.about.length > ABOUT_MAX) e.about = `Keep your bio under ${ABOUT_MAX} characters.`;
  return e;
}

export function EditProfileScreen({
  preset,
  profile,
  onCancel,
  onSave,
}: {
  preset: EditPreset;
  profile: EditableProfile;
  onCancel: () => void;
  onSave: (p: EditableProfile) => Promise<void>;
}) {
  const { user } = useSession();
  const [draft, setDraft] = useState<EditableProfile>(() =>
    preset === "errors"
      ? {
          ...profile,
          phone: "079-55",
          about:
            "Third-year CS student focused on data systems and databases. I love building tools that make campus life simpler, and I'm always looking for research and internship opportunities.",
        }
      : profile,
  );
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "errors" ? validate({ ...draft }) : {},
  );
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const [saveError, setSaveError] = useState("");
  const phoneRef = useRef<TextInputRef>(null);

  function set<K extends keyof EditableProfile>(key: K, value: EditableProfile[K]) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (submitted) setErrors(validate(next));
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    const errs = validate(draft);
    setErrors(errs);
    if (errs.phone) return phoneRef.current?.focus();
    if (errs.about) return;
    setSaving(true);
    setSaveError("");
    try {
      await onSave(draft);
    } catch (error) {
      setSaveError(getSaveErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const hasErrors = Boolean(errors.phone || errors.about);

  return (
    <AuthLayout
      onBack={onCancel}
      headerTitle="Edit profile"
      onSubmit={submit}
      footer={
        <View className="flex gap-3">
          <Button variant="secondary" onPress={onCancel} className="flex-1" disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} loadingText="Saving…" className="flex-[1.6]">
            Save changes
          </Button>
        </View>
      }
    >
      <View className="flex flex-col items-center pt-2">
        <ProfilePhotoEditor />
      </View>

      {hasErrors && (
        <View className="mt-5">
          <Alert tone="error" title="Please fix the highlighted fields">
            Your changes haven’t been saved yet.
          </Alert>
        </View>
      )}
      {saveError && (
        <View className="mt-5">
          <Alert tone="error" title="Profile was not saved">
            {saveError}
          </Alert>
        </View>
      )}

      <View className="mt-6">
        <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          <Lock className="size-3.5" aria-hidden />
          University record
        </View>
        <View className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
          {[
            ["Full name", user?.fullName ?? student.name],
            ["University ID", user?.code ?? student.id],
            ["Program", student.program],
            ["Department", student.department],
            ["Academic year", student.year],
          ].map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
              <View className="text-slate-500">{k}</View>
              <View className="text-right font-medium text-slate-700">{v}</View>
            </View>
          ))}
        </View>
        <Text className="mt-2 text-[12.5px] leading-[18px] text-slate-500">
          These details are managed by the Registrar’s Office. Contact them to request a change.
        </Text>
      </View>

      <View className="mt-7 space-y-5">
        <TextField
          ref={phoneRef}
          label="Mobile number"
          icon={Phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={draft.phone}
          onChangeText={(text) => set("phone", text)}
          error={errors.phone}
          disabled={saving}
        />

        <View>
          <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
            About me <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={3}
            value={draft.about}
            disabled={saving}
            onChangeText={(text) => set("about", text)}
            className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition focus:ring-4 disabled:bg-slate-50 disabled:text-slate-400 ${errors.about ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
          />
          <View className="mt-1 flex justify-between text-[12.5px]">
            <Text className="text-red-600">{errors.about}</Text>
            <Text
              className={
                draft.about.length > ABOUT_MAX ? "font-semibold text-red-600" : "text-slate-400"
              }
            >
              {draft.about.length}/{ABOUT_MAX}
            </Text>
          </View>
        </View>

        <TagInput
          label="Skills"
          placeholder="Add a skill, e.g. Java"
          items={draft.skills}
          disabled={saving}
          onChange={(v) => set("skills", v)}
        />
        <TagInput
          label="Interests"
          placeholder="Add an interest, e.g. Cybersecurity"
          items={draft.interests}
          disabled={saving}
          onChange={(v) => set("interests", v)}
        />
      </View>
    </AuthLayout>
  );
}
