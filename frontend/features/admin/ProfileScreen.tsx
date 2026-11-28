import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Check,
  Hash,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Avatar, Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert, Toast } from "@/components/Feedback";
import { ProfilePhotoEditor } from "@/components/ProfilePhotoEditor";
import { TextField } from "@/components/Field";
import { admin, adminPermissions, departments, outOfScope, staff, type AdminProfile } from "@/features/admin/data";
import { Switch } from "@/features/admin/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function AdminProfileScreen({
  profile,
  unread,
  toast,
  onEdit,
  onModules,
  onNotifications,
  onSignOut,
}: {
  profile: AdminProfile;
  unread: number;
  toast?: string;
  onEdit: () => void;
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
              {user?.fullName ?? admin.name}
              <BadgeCheck className="size-5 text-brand-600" aria-label="Verified administrator" />
            </View>
            <Text className="mt-0.5 text-[14px] text-slate-500">{admin.title}</Text>
            <View className="mt-3 flex flex-wrap gap-2">
              <View className="rounded-lg bg-brand-50 px-2.5 py-1 text-[12.5px] font-semibold text-brand-800">
                Staff ID {user?.code ?? admin.staffId}
              </View>
              <View className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[12.5px] font-semibold text-amber-800">
                <ShieldCheck className="size-3.5" aria-hidden />
                Admin
              </View>
            </View>
          </View>
        </Card>

        <View className="mt-7" aria-label="Administrative information">
          <SectionHeader title="Administrative information" />
          <Card className="px-4">
            <View className="divide-y divide-slate-100">
              <Row label="Role" value={admin.role} />
              <Row label="Division" value={admin.division} />
              <Row label="Reports to" value={admin.reportsTo} />
              <Row label="Office" value={admin.office} />
              <Row label="At UniBridge" value={admin.joined} />
            </View>
          </Card>
        </View>

        <View className="mt-7" aria-label="Management scope">
          <SectionHeader title="Management scope" />
          <Card className="divide-y divide-slate-100">
            {departments.map((d) => (
              <View key={d.id} className="flex items-center gap-3 p-3.5">
                <View className={`size-2.5 rounded-full ${d.dot}`} aria-hidden />
                <View className="flex-1 text-[14px] font-medium text-slate-900">{d.name}</View>
                <Text className="text-[12.5px] text-slate-500">
                  {staff.filter((m) => m.dept === d.id).length} staff
                </Text>
              </View>
            ))}
            <View className="p-3.5">
              <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                <Lock className="size-3.5" aria-hidden />
                Outside your scope
              </View>
              <Text className="mt-1.5 text-[13px] leading-5 text-slate-500">
                {outOfScope.join(" · ")}
              </Text>
            </View>
          </Card>
          <Card className="mt-3 p-4">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Permissions
            </Text>
            <View className="mt-2.5 space-y-2">
              {adminPermissions.allowed.map((p) => (
                <View key={p} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                  {p}
                </View>
              ))}
              {adminPermissions.notAllowed.map((p) => (
                <View key={p} className="flex items-start gap-2 text-[13.5px] text-slate-400">
                  <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <Text>
                    {p} <Text className="sr-only">(not permitted)</Text>
                  </Text>
                </View>
              ))}
            </View>
            <Text className="mt-3 text-[12.5px] text-slate-500">
              Scope and permissions are set by the Super Admin.
            </Text>
          </Card>
        </View>

        <View className="mt-7" aria-label="Contact">
          <SectionHeader title="Contact" />
          <Card className="divide-y divide-slate-100">
            <ContactRow
              icon={<Mail className="size-[18px]" />}
              label="University email"
              value={admin.email}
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

        <View className="mt-7" aria-label="Notification preferences">
          <SectionHeader title="Alerts" />
          <Card className="divide-y divide-slate-100 px-4">
            <Row label="Urgent request alerts" value={profile.urgentAlerts ? "On" : "Off"} />
            <Row label="Daily summary email" value={profile.dailySummary ? "On" : "Off"} />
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

export type AdminEditPreset = "default" | "errors" | "saving";

const PHONE_RE = /^\+?[\d\s-]{8,18}$/;
type Errors = { phone?: string; extension?: string };

function validate(p: AdminProfile): Errors {
  const e: Errors = {};
  if (!p.phone.trim()) e.phone = "Enter a mobile number for urgent escalations.";
  else if (!PHONE_RE.test(p.phone.trim()))
    e.phone = "Enter a valid mobile number, e.g. +962 79 640 1188.";
  if (!/^\d{3,5}$/.test(p.extension.trim())) e.extension = "Extensions are 3–5 digits, e.g. 1120.";
  return e;
}

export function AdminEditProfileScreen({
  preset,
  profile,
  onCancel,
  onSave,
}: {
  preset: AdminEditPreset;
  profile: AdminProfile;
  onCancel: () => void;
  onSave: (p: AdminProfile) => void;
}) {
  const { user } = useSession();
  const bad = { ...profile, phone: "+962", extension: "11" };
  const [draft, setDraft] = useState<AdminProfile>(preset === "errors" ? bad : profile);
  const [errors, setErrors] = useState<Errors>(preset === "errors" ? validate(bad) : {});
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function set<K extends keyof AdminProfile>(k: K, v: AdminProfile[K]) {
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

      {Object.values(errors).some(Boolean) && (
        <View className="mt-5">
          <Alert tone="error" title="Please fix the highlighted fields">
            Your changes haven’t been saved yet.
          </Alert>
        </View>
      )}

      <View className="mt-6">
        <View className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          <Lock className="size-3.5" aria-hidden />
          Administrative record
        </View>
        <View className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
          {[
            ["Full name", user?.fullName ?? admin.name],
            ["Staff ID", user?.code ?? admin.staffId],
            ["Role", admin.role],
            ["Division", admin.division],
            ["Scope", `${departments.length} departments`],
          ].map(([k, v]) => (
            <View key={k} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
              <View className="text-slate-500">{k}</View>
              <View className="text-right font-medium text-slate-700">{v}</View>
            </View>
          ))}
        </View>
        <Text className="mt-2 text-[12.5px] leading-[18px] text-slate-500">
          Role and management scope can only be changed by the Super Admin.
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
      </View>

      <View className="mt-6">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Alerts
        </Text>
        <View className="mt-1 divide-y divide-slate-100">
          <Switch
            label="Urgent request alerts"
            description="Push notification when an urgent request is unassigned or overdue"
            checked={draft.urgentAlerts}
            disabled={saving}
            onChange={(v) => set("urgentAlerts", v)}
          />
          <Switch
            label="Daily summary email"
            description="Division overview every morning at 8:00 AM"
            checked={draft.dailySummary}
            disabled={saving}
            onChange={(v) => set("dailySummary", v)}
          />
        </View>
      </View>
    </AuthLayout>
  );
}
