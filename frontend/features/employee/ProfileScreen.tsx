import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Building2,
  Hash,
  Lock,
  LogOut,
  Mail,
  MapPinned,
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
import { employee, type EmployeeProfile, type ServiceRequest } from "@/features/employee/data";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function EmployeeProfileScreen({
  profile,
  requests,
  unread,
  toast,
  onEdit,
  onModules,
  onNotifications,
  onSignOut,
}: {
  profile: EmployeeProfile;
  requests: ServiceRequest[];
  unread: number;
  toast?: string;
  onEdit: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onSignOut: () => void;
}) {
  const { user } = useSession();
  const open = requests.filter((r) => r.status !== "resolved").length;
  const resolved = requests.filter((r) => r.status === "resolved").length;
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
              {user?.fullName ?? employee.name}
              <BadgeCheck className="size-5 text-brand-600" aria-label="Verified staff" />
            </View>
            <Text className="mt-0.5 text-[14px] text-slate-500">
              {employee.title} · {employee.department}
            </Text>
            <View className="mt-3 flex flex-wrap gap-2">
              <View className="rounded-lg bg-brand-50 px-2.5 py-1 text-[12.5px] font-semibold text-brand-800">
                Staff ID {user?.code ?? employee.staffId}
              </View>
              <View className="rounded-lg bg-teal-50 px-2.5 py-1 text-[12.5px] font-semibold text-teal-700">
                University staff
              </View>
            </View>
            <View className="mt-4 grid grid-cols-2 gap-2.5">
              <View className="rounded-xl bg-slate-50 px-3 py-2.5">
                <View className="text-[20px] leading-6 font-bold tabular-nums">{open}</View>
                <View className="text-[12px] text-slate-500">Open requests</View>
              </View>
              <View className="rounded-xl bg-slate-50 px-3 py-2.5">
                <View className="text-[20px] leading-6 font-bold tabular-nums">{resolved}</View>
                <View className="text-[12px] text-slate-500">Resolved this month</View>
              </View>
            </View>
          </View>
        </Card>

        <View className="mt-7" aria-label="Job information">
          <SectionHeader title="Job information" />
          <Card className="px-4">
            <View className="divide-y divide-slate-100">
              <Row label="Job title" value={employee.title} />
              <Row label="Department" value={employee.department} />
              <Row label="Unit" value={employee.unit} />
              <Row label="Supervisor" value={employee.supervisor} />
              <Row label="Work location" value={employee.location} />
              <Row label="Working hours" value={employee.shift} />
              <Row label="At UniBridge" value={employee.joined} />
            </View>
          </Card>
        </View>

        <View className="mt-7" aria-label="Assigned service categories">
          <SectionHeader title="Assigned service categories" />
          <Card className="space-y-4 p-4">
            <View>
              <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                <Building2 className="size-3.5" aria-hidden />
                Categories
              </View>
              <View className="mt-2.5 flex flex-wrap gap-2">
                {employee.categories.map((c) => (
                  <Chip key={c}>{c}</Chip>
                ))}
              </View>
            </View>
            <View>
              <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                <MapPinned className="size-3.5" aria-hidden />
                Coverage areas
              </View>
              <View className="mt-2.5 flex flex-wrap gap-2">
                {employee.coverage.map((c) => (
                  <Chip key={c}>{c}</Chip>
                ))}
              </View>
            </View>
            <Text className="text-[12.5px] leading-[18px] text-slate-500">
              Requests in these categories and areas are routed to you. Your supervisor manages
              assignments.
            </Text>
          </Card>
        </View>

        <View className="mt-7" aria-label="Certifications">
          <SectionHeader title="Certifications" />
          <Card className="p-4">
            {profile.certifications.length ? (
              <View className="flex flex-wrap gap-2">
                {profile.certifications.map((c) => (
                  <Chip key={c}>{c}</Chip>
                ))}
              </View>
            ) : (
              <Text className="text-[13.5px] text-slate-500">No certifications added yet.</Text>
            )}
          </Card>
        </View>

        <View className="mt-7" aria-label="Contact">
          <SectionHeader title="Contact" />
          <Card className="divide-y divide-slate-100">
            <ContactRow
              icon={<Mail className="size-[18px]" />}
              label="University email"
              value={employee.email}
            />
            <ContactRow
              icon={<Phone className="size-[18px]" />}
              label="Mobile"
              value={profile.phone}
            />
            <ContactRow
              icon={<Hash className="size-[18px]" />}
              label="Office extension"
              value={`ext. ${profile.extension}`}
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

export type EmpEditPreset = "default" | "errors" | "saving";

const PHONE_RE = /^\+?[\d\s-]{8,18}$/;

type Errors = { phone?: string; extension?: string };

function validate(p: EmployeeProfile): Errors {
  const e: Errors = {};
  if (!p.phone.trim()) e.phone = "Enter a mobile number so students and your team can reach you.";
  else if (!PHONE_RE.test(p.phone.trim()))
    e.phone = "Enter a valid mobile number, e.g. +962 79 812 3360.";
  if (!/^\d{3,5}$/.test(p.extension.trim())) e.extension = "Extensions are 3–5 digits, e.g. 2215.";
  return e;
}

export function EmployeeEditProfileScreen({
  preset,
  profile,
  onCancel,
  onSave,
}: {
  preset: EmpEditPreset;
  profile: EmployeeProfile;
  onCancel: () => void;
  onSave: (p: EmployeeProfile) => void;
}) {
  const { user } = useSession();
  const bad = { ...profile, phone: "0798", extension: "ext" };
  const [draft, setDraft] = useState<EmployeeProfile>(preset === "errors" ? bad : profile);
  const [errors, setErrors] = useState<Errors>(preset === "errors" ? validate(bad) : {});
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function set<K extends keyof EmployeeProfile>(k: K, v: EmployeeProfile[K]) {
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
          Employment record
        </View>
        <View className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
          {[
            ["Full name", user?.fullName ?? employee.name],
            ["Staff ID", user?.code ?? employee.staffId],
            ["Job title", employee.title],
            ["Department", employee.department],
            ["Service categories", `${employee.categories.length} categories`],
          ].map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
              <View className="text-slate-500">{k}</View>
              <View className="text-right font-medium text-slate-700">{v}</View>
            </View>
          ))}
        </View>
        <Text className="mt-2 text-[12.5px] leading-[18px] text-slate-500">
          Managed by Human Resources and your supervisor. Contact them to request a change.
        </Text>
      </View>

      <View className="mt-7 space-y-5">
        <TextField
          label="Mobile number"
          icon={Phone}
          type="tel"
          inputMode="tel"
          value={draft.phone}
          disabled={saving}
          onChangeText={(text) => set("phone", text)}
          error={errors.phone}
        />
        <TextField
          label="Office extension"
          icon={Hash}
          inputMode="numeric"
          value={draft.extension}
          disabled={saving}
          onChangeText={(text) => set("extension", text)}
          error={errors.extension}
        />
        <TagInput
          label="Certifications"
          placeholder="Add a certification"
          items={draft.certifications}
          disabled={saving}
          onChange={(v) => set("certifications", v)}
        />
      </View>
    </AuthLayout>
  );
}
