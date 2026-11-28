import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Avatar, Card, Chip, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert, Toast } from "@/components/Feedback";
import { ProfilePhotoEditor } from "@/components/ProfilePhotoEditor";
import { TextField } from "@/components/Field";
import { TagInput } from "@/components/TagInput";
import { courses, professor, type ProfessorProfile } from "@/features/professor/data";
import { CourseCode } from "@/features/professor/ui";
import { Pressable, Text, TextInput, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function ProfessorProfileScreen({
  profile,
  unread,
  toast,
  onEdit,
  onOpenCourse,
  onModules,
  onNotifications,
  onSignOut,
}: {
  profile: ProfessorProfile;
  unread: number;
  toast?: string;
  onEdit: () => void;
  onOpenCourse: (id: string) => void;
  onModules: () => void;
  onNotifications: () => void;
  onSignOut: () => void;
}) {
  const { user } = useSession();
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Profile</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-8 [scrollbar-width:none]">
        <Card className="relative mt-1 overflow-hidden">
          <View className="h-20 bg-[linear-gradient(120deg,var(--color-brand-600),var(--color-brand-900))]">
            <View
              aria-hidden
              className="ml-auto h-full w-40 bg-[radial-gradient(circle_at_70%_30%,rgb(245_185_78/0.45),transparent_60%)]"
            />
          </View>
          <View className="px-5 pb-5">
            <View className="-mt-11 flex items-end justify-between">
              <Avatar
                src={user?.profilePhoto ? { uri: user.profilePhoto } : undefined}
                size={88}
                ring
              />
              <Pressable
                onPress={onEdit}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <Pencil className="size-4" aria-hidden />
                Edit profile
              </Pressable>
            </View>
            <View className="mt-3 flex items-center gap-1.5 text-[21px] font-bold tracking-tight">
              {user?.fullName ?? professor.fullName}
              <BadgeCheck className="size-5 text-brand-600" aria-label="Verified faculty" />
            </View>
            <Text className="mt-0.5 text-[14px] text-slate-500">
              {professor.rank} · {professor.departmentCode}
            </Text>
            <View className="mt-3 flex flex-wrap gap-2">
              <View className="rounded-lg bg-brand-50 px-2.5 py-1 text-[12.5px] font-semibold text-brand-800">
                Staff ID {user?.code ?? professor.staffId}
              </View>
              <View className="rounded-lg bg-violet-50 px-2.5 py-1 text-[12.5px] font-semibold text-violet-700">
                Faculty member
              </View>
            </View>
            {profile.about && (
              <Text className="mt-4 text-[14px] leading-[22px] text-slate-700">{profile.about}</Text>
            )}
          </View>
        </Card>

        <View className="mt-7" aria-label="Academic information">
          <SectionHeader title="Academic information" />
          <Card className="px-4">
            <View className="divide-y divide-slate-100">
              <Row label="Program" value={professor.program} />
              <Row label="Department" value={professor.department} />
              <Row label="Academic rank" value={professor.rank} />
              <Row label="Specialization" value={professor.specialization} />
              <Row label="Highest degree" value={professor.degree} />
              <Row label="At UniBridge" value={professor.joined} />
              <Row label="Office" value={professor.office} />
              <Row label="Office hours" value={profile.officeHours} />
            </View>
          </Card>
        </View>

        <View className="mt-7" aria-label="Assigned courses">
          <SectionHeader title="Assigned courses" meta="Fall 2025" />
          <Card className="divide-y divide-slate-100">
            {courses.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => onOpenCourse(c.id)}
                className="flex w-full items-center gap-3 p-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <View className={`h-9 w-1 shrink-0 rounded-full ${c.accent}`} aria-hidden />
                <View className="min-w-0 flex-1">
                  <View className="flex items-center gap-2">
                    <CourseCode course={c} />
                    <Text className="text-[12px] text-slate-500">{c.section}</Text>
                  </View>
                  <Text className="mt-1 block truncate text-[14.5px] font-semibold text-slate-900">
                    {c.name}
                  </Text>
                </View>
                <Text className="text-[12.5px] text-slate-500">{c.enrolled} students</Text>
                <ChevronRight className="size-4 text-slate-300" aria-hidden />
              </Pressable>
            ))}
          </Card>
        </View>

        <View className="mt-7" aria-label="Research interests">
          <SectionHeader title="Research interests" />
          <Card className="p-4">
            {profile.research.length ? (
              <View className="flex flex-wrap gap-2">
                {profile.research.map((r) => (
                  <Chip key={r}>{r}</Chip>
                ))}
              </View>
            ) : (
              <Text className="text-[13.5px] text-slate-500">No research interests added yet.</Text>
            )}
          </Card>
        </View>

        <View className="mt-7" aria-label="Contact">
          <SectionHeader title="Contact" />
          <Card className="divide-y divide-slate-100">
            <ContactRow
              icon={<Mail className="size-[18px]" />}
              label="University email"
              value={user?.email ?? professor.email}
            />
            <ContactRow
              icon={<Phone className="size-[18px]" />}
              label="Office phone"
              value={profile.phone}
            />
          </Card>
        </View>

        <Pressable
          onPress={onSignOut}
          className="mt-7 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-[15px] font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
        >
          <LogOut className="size-[18px]" aria-hidden />
          Sign out
        </Pressable>
      </View>
      {toast && <Toast className="bottom-[104px]">{toast}</Toast>}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
      <View className="shrink-0 text-slate-500">{label}</View>
      <View className="text-right font-medium text-slate-900">{value}</View>
    </View>
  );
}

function ContactRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View className="flex items-center gap-3 p-4">
      <View
        className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600"
        aria-hidden
      >
        {icon}
      </View>
      <View className="min-w-0">
        <Text className="text-[12px] text-slate-500">{label}</Text>
        <Text className="truncate text-[14.5px] font-medium text-slate-900">{value}</Text>
      </View>
    </View>
  );
}

/* ---------------- edit ---------------- */

export type ProfEditPreset = "default" | "errors" | "saving";

const ABOUT_MAX = 300;
const PHONE_RE = /^\+?[\d\s-]{7,18}$/;

type Errors = { phone?: string; officeHours?: string; about?: string };

function validate(p: ProfessorProfile): Errors {
  const e: Errors = {};
  if (!p.phone.trim()) e.phone = "Enter an office phone number.";
  else if (!PHONE_RE.test(p.phone.trim()))
    e.phone = "Enter a valid phone number, e.g. +962 6 535 4127.";
  if (!p.officeHours.trim()) e.officeHours = "Add office hours so students know when to visit.";
  if (p.about.length > ABOUT_MAX) e.about = `Keep your bio under ${ABOUT_MAX} characters.`;
  return e;
}

export function ProfessorEditProfileScreen({
  preset,
  profile,
  onCancel,
  onSave,
}: {
  preset: ProfEditPreset;
  profile: ProfessorProfile;
  onCancel: () => void;
  onSave: (p: ProfessorProfile) => void;
}) {
  const { user } = useSession();
  const [draft, setDraft] = useState<ProfessorProfile>(() =>
    preset === "errors" ? { ...profile, phone: "535-41", officeHours: "" } : profile,
  );
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "errors" ? validate({ ...profile, phone: "535-41", officeHours: "" }) : {},
  );
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function set<K extends keyof ProfessorProfile>(k: K, v: ProfessorProfile[K]) {
    const next = { ...draft, [k]: v };
    setDraft(next);
    if (submitted) setErrors(validate(next));
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    const errs = validate(draft);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setSaving(true);
    timer.current = setTimeout(() => onSave(draft), 1100);
  }

  const hasErrors = Object.values(errors).some(Boolean);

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

      <View className="mt-6">
        <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          <Lock className="size-3.5" aria-hidden />
          University record
        </View>
        <View className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
          {[
            ["Full name", user?.fullName ?? professor.fullName],
            ["Staff ID", user?.code ?? professor.staffId],
            ["Program", professor.program],
            ["Department", professor.department],
            ["Academic rank", professor.rank],
            ["Assigned courses", `${courses.length} courses · Fall 2025`],
          ].map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
              <View className="text-slate-500">{k}</View>
              <View className="text-right font-medium text-slate-700">{v}</View>
            </View>
          ))}
        </View>
        <Text className="mt-2 text-[12.5px] leading-[18px] text-slate-500">
          Managed by Human Resources and your department. Course assignments are set by the
          department.
        </Text>
      </View>

      <View className="mt-7 space-y-5">
        <TextField
          label="Office phone"
          icon={Phone}
          type="tel"
          inputMode="tel"
          value={draft.phone}
          disabled={saving}
          onChangeText={(text) => set("phone", text)}
          error={errors.phone}
        />
        <TextField
          label="Office hours"
          icon={Clock}
          placeholder="e.g. Sun & Tue, 11:00 AM – 12:00 PM"
          value={draft.officeHours}
          disabled={saving}
          onChangeText={(text) => set("officeHours", text)}
          error={errors.officeHours}
        />
        <View>
          <Text
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            About <Text className="font-normal text-slate-400">(optional)</Text>
          </Text>
          <TextInput
            multiline numberOfLines={4}
            value={draft.about}
            disabled={saving}
            onChangeText={(text) => set("about", text)}
            className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition focus:ring-4 disabled:bg-slate-50 ${errors.about ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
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
          label="Research interests"
          placeholder="Add an interest, e.g. Data Privacy"
          items={draft.research}
          disabled={saving}
          onChange={(v) => set("research", v)}
        />
      </View>
    </AuthLayout>
  );
}
