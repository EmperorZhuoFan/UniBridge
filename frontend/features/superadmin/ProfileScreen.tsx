import { useState } from "react";
import {
  BadgeCheck,
  Building2,
  Check,
  ChevronRight,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Mail,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  Smartphone,
  SlidersHorizontal,
  UsersRound,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Card, SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert, Toast } from "@/components/Feedback";
import { ProfilePhotoEditor } from "@/components/ProfilePhotoEditor";
import { SelectField } from "@/components/ui";
import { Switch } from "@/features/admin/ui";
import { sessions, superAdmin, superOnlyCapabilities } from "@/features/superadmin/data";
import { Row, SuperOnlyTag, TitleHeader, useTimeout } from "@/features/superadmin/ui";
import { Option, Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function SuperProfileScreen({
  unread,
  toast,
  onNotifications,
  onSecurity,
  onConfig,
  onSignOut,
}: {
  unread: number;
  toast?: string;
  onNotifications: () => void;
  onSecurity: () => void;
  onConfig: () => void;
  onSignOut: () => void;
}) {
  const { user } = useSession();
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TitleHeader title="Profile" unread={unread} onNotifications={onNotifications} />
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-8 [scrollbar-width:none]">
        <Card className="relative mt-1 overflow-hidden">
          <View className="h-20 bg-[linear-gradient(120deg,var(--color-brand-700),var(--color-brand-950))]">
            <View
              aria-hidden
              className="ml-auto h-full w-40 bg-[radial-gradient(circle_at_70%_30%,rgb(245_185_78/0.5),transparent_60%)]"
            />
          </View>
          <View className="px-5 pb-5">
            <View className="-mt-11">
              <ProfilePhotoEditor size={88} ring showHint={false} />
            </View>
            <View className="mt-3 flex items-center gap-1.5 text-[21px] font-bold tracking-tight">
              {user?.fullName ?? superAdmin.name}
              <BadgeCheck className="size-5 text-brand-600" aria-label="Verified super administrator" />
            </View>
            <Text className="mt-0.5 text-[14px] text-slate-500">{superAdmin.title}</Text>
            <View className="mt-3 flex flex-wrap gap-2">
              <View className="rounded-lg bg-brand-50 px-2.5 py-1 text-[12.5px] font-semibold text-brand-800">
                ID {user?.code ?? superAdmin.id}
              </View>
              <View className="inline-flex items-center rounded-lg bg-brand-900 px-2.5 py-1 text-[12.5px] font-semibold text-accent-300">
                Super Admin · Highest access
              </View>
            </View>
          </View>
        </Card>

        <View className="mt-7" aria-label="Account information">
          <SectionHeader title="Account information" />
          <Card className="px-4">
            <View className="divide-y divide-slate-100">
              <Row label="University email" value={user?.email ?? superAdmin.email} />
              <Row label="Mobile" value={superAdmin.phone} />
              <Row label="Office" value={superAdmin.office} />
              <Row label="Reports to" value={superAdmin.reportsTo} />
              <Row label="At UniBridge" value={superAdmin.joined} />
            </View>
          </Card>
        </View>

        <View className="mt-7" aria-label="Security and configuration">
          <SectionHeader title="Security & platform" action={<SuperOnlyTag />} />
          <Card className="divide-y divide-slate-100">
            {[
              { icon: ShieldCheck, label: "Security settings", note: "Two-step verification on · 3 active sessions", on: onSecurity },
              { icon: SlidersHorizontal, label: "Platform configuration", note: "Authentication, accounts, announcements", on: onConfig },
            ].map(({ icon: Icon, label, note, on }) => (
              <Pressable
                key={label}
                onPress={on}
                className="flex w-full items-center gap-3 p-4 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-900 text-accent-300">
                  <Icon className="size-5" aria-hidden />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="block text-[14.5px] font-semibold">{label}</Text>
                  <Text className="block truncate text-[12.5px] text-slate-500">{note}</Text>
                </View>
                <ChevronRight className="size-4 text-slate-300" aria-hidden />
              </Pressable>
            ))}
          </Card>
        </View>

        <View className="mt-7" aria-label="Super admin capabilities">
          <SectionHeader title="Access level" />
          <Card className="p-4">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Only you can</Text>
            <View className="mt-2.5 space-y-2">
              {superOnlyCapabilities.map((c) => (
                <View key={c} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                  {c}
                </View>
              ))}
            </View>
            <View className="mt-3 flex items-start gap-1.5 border-t border-slate-100 pt-3 text-[12.5px] leading-[18px] text-slate-500">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Regular admins see none of these screens. Their access is limited to the departments you assign.
            </View>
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

/* ---------------- security ---------------- */

export type SecurityPreset = "default" | "passwordSent" | "revoking";

export function SecurityScreen({ preset, onBack }: { preset: SecurityPreset; onBack: () => void }) {
  const [list, setList] = useState(sessions);
  const [revoking, setRevoking] = useState(preset === "revoking");
  const [sent, setSent] = useState(preset === "passwordSent");
  const [biometric, setBiometric] = useState(true);
  const later = useTimeout();
  const others = list.filter((s) => !s.current);

  return (
    <AuthLayout onBack={onBack} headerTitle="Security settings">
      <View className="space-y-6 pt-1">
        <Alert tone="success" title="Two-step verification is required">
          Super admin accounts always use two-step verification. It can’t be turned off.
        </Alert>

        <View aria-label="Sign-in protection">
          <SectionHeader title="Sign-in protection" />
          <Card className="divide-y divide-slate-100 px-4">
            <View className="flex items-center gap-3 py-3.5">
              <View className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <Smartphone className="size-[18px]" aria-hidden />
              </View>
              <View className="flex-1">
                <Text className="block text-[14.5px] font-medium">Authenticator app</Text>
                <Text className="block text-[12.5px] text-slate-500">Set up Mar 2025</Text>
              </View>
              <View className="flex items-center gap-1 text-[12.5px] font-semibold text-emerald-700">
                <Lock className="size-3.5" aria-hidden /> Required
              </View>
            </View>
            <Switch label="Face ID on this device" description="Unlock UniBridge without typing your password" checked={biometric} onChange={setBiometric} />
            <View className="flex items-center justify-between gap-3 py-3.5">
              <Text>
                <Text className="block text-[14.5px] font-medium">Password</Text>
                <Text className="block text-[12.5px] text-slate-500">Last changed 38 days ago</Text>
              </Text>
              <Pressable
                disabled={sent}
                onPress={() => setSent(true)}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-400"
              >
                <KeyRound className="size-4" aria-hidden />
                {sent ? "Link sent" : "Change"}
              </Pressable>
            </View>
          </Card>
          {sent && (
            <View className="mt-3">
              <Alert tone="success" title="Reset link sent">
                Check {superAdmin.email} for a secure link that expires in 30 minutes.
              </Alert>
            </View>
          )}
        </View>

        <View aria-label="Active sessions">
          <SectionHeader title="Active sessions" meta={String(list.length)} />
          <Card className="divide-y divide-slate-100">
            {list.map((s) => (
              <View key={s.id} className="flex items-center gap-3 p-3.5">
                <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                  {s.device.startsWith("iPhone") ? <MonitorSmartphone className="size-5" aria-hidden /> : <Laptop className="size-5" aria-hidden />}
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="block truncate text-[14px] font-semibold">{s.device}</Text>
                  <Text className="block text-[12.5px] text-slate-500">
                    {s.place} · <Text className={s.current ? "font-semibold text-emerald-700" : ""}>{s.when}</Text>
                  </Text>
                </View>
              </View>
            ))}
          </Card>
          <Button
            variant="secondary"
            className="mt-3 h-11 text-red-600"
            disabled={others.length === 0}
            loading={revoking}
            loadingText="Signing out…"
            onPress={() => {
              setRevoking(true);
              later(() => {
                setList((l) => l.filter((s) => s.current));
                setRevoking(false);
              }, 1000);
            }}
          >
            {others.length ? `Sign out ${others.length} other sessions` : "No other sessions"}
          </Button>
        </View>
      </View>
    </AuthLayout>
  );
}

/* ---------------- platform configuration ---------------- */

export type ConfigPreset = "default" | "saved" | "failed" | "saving";

export type PlatformConfig = {
  timeout: string;
  minPassword: string;
  adminTwoStep: boolean;
  autoDeactivate: boolean;
  invitationExpiry: string;
  adminCopyOnDeactivate: boolean;
  maintenanceBanner: boolean;
};
const initialConfig: PlatformConfig = {
  timeout: "30",
  minPassword: "10",
  adminTwoStep: true,
  autoDeactivate: true,
  invitationExpiry: "7",
  adminCopyOnDeactivate: true,
  maintenanceBanner: true,
};

export function PlatformConfigScreen({
  preset,
  onBack,
  onSaved,
}: {
  preset: ConfigPreset;
  onBack: () => void;
  onSaved: () => void;
}) {
  const [saved, setSaved] = useState(initialConfig);
  const [draft, setDraft] = useState<PlatformConfig>(preset === "default" || preset === "saved" ? initialConfig : { ...initialConfig, timeout: "15" });
  const [saving, setSaving] = useState(preset === "saving");
  const [failed, setFailed] = useState(preset === "failed");
  const [ok, setOk] = useState(preset === "saved");
  const later = useTimeout();
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof PlatformConfig>(k: K, v: PlatformConfig[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setFailed(false);
    setOk(false);
  };

  return (
    <AuthLayout
      onBack={onBack}
      headerTitle="Platform configuration"
      footer={
        <View className="flex gap-3">
          <Button variant="secondary" className="flex-1" disabled={saving || !dirty} onPress={() => { setDraft(saved); setFailed(false); }}>
            Discard
          </Button>
          <Button
            className="flex-[1.6]"
            disabled={!dirty && !failed}
            loading={saving}
            loadingText="Applying…"
            onPress={() => {
              setSaving(true);
              setFailed(false);
              later(() => {
                setSaving(false);
                setSaved(draft);
                setOk(true);
                onSaved();
              }, 1100);
            }}
          >
            {failed ? "Try again" : "Apply to platform"}
          </Button>
        </View>
      }
    >
      <View className="flex items-start justify-between gap-3 pt-1">
        <Text className="text-[14px] leading-5 text-slate-500">Changes apply to every user, admin and employee.</Text>
        <SuperOnlyTag />
      </View>
      <View className="mt-4 space-y-3">
        {failed && (
          <Alert tone="error" title="Configuration wasn’t applied">
            The settings service didn’t respond. Your changes are still here, so you can try again.
          </Alert>
        )}
        {ok && !dirty && (
          <Alert tone="success" title="Configuration applied">
            New settings are active across the platform.
          </Alert>
        )}
      </View>

      <View className="mt-5" aria-label="Authentication policy">
        <SectionHeader title="Authentication policy" />
        <Card className="space-y-4 p-4">
          <SelectField label="Session timeout" icon={Lock} value={draft.timeout} disabled={saving} onChangeText={(text) => set("timeout", text)}>
            <Option value="15">After 15 minutes of inactivity</Option>
            <Option value="30">After 30 minutes of inactivity</Option>
            <Option value="60">After 1 hour of inactivity</Option>
          </SelectField>
          <SelectField label="Minimum password length" icon={KeyRound} value={draft.minPassword} disabled={saving} onChangeText={(text) => set("minPassword", text)}>
            <Option value="8">8 characters</Option>
            <Option value="10">10 characters</Option>
            <Option value="12">12 characters</Option>
          </SelectField>
          <View className="divide-y divide-slate-100 border-t border-slate-100">
            <Switch label="Two-step verification for admins" description="Required for every administrator sign-in" checked={draft.adminTwoStep} disabled={saving} onChange={(v) => set("adminTwoStep", v)} />
          </View>
        </Card>
      </View>

      <View className="mt-6" aria-label="Account lifecycle">
        <SectionHeader title="Account lifecycle" />
        <Card className="divide-y divide-slate-100 px-4">
          <Switch label="Deactivate inactive accounts" description="Students and staff unused for 12 months are deactivated" checked={draft.autoDeactivate} disabled={saving} onChange={(v) => set("autoDeactivate", v)} />
          <Switch label="Notify admins on deactivation" description="Tell the department admin when their employee is deactivated" checked={draft.adminCopyOnDeactivate} disabled={saving} onChange={(v) => set("adminCopyOnDeactivate", v)} />
          <View className="py-3.5">
            <SelectField label="Invitation link expires" icon={Mail} value={draft.invitationExpiry} disabled={saving} onChangeText={(text) => set("invitationExpiry", text)}>
              <Option value="3">After 3 days</Option>
              <Option value="7">After 7 days</Option>
              <Option value="14">After 14 days</Option>
            </SelectField>
          </View>
        </Card>
      </View>

      <View className="mt-6" aria-label="System announcements">
        <SectionHeader title="System announcements" />
        <Card className="px-4">
          <Switch label="Show maintenance banner" description="Warn users before Friday’s scheduled read-only window" checked={draft.maintenanceBanner} disabled={saving} onChange={(v) => set("maintenanceBanner", v)} />
        </Card>
      </View>

      <View className="mt-6" aria-label="Related">
        <Card className="divide-y divide-slate-100">
          {[
            { icon: UsersRound, label: "Roles", note: "Student, professor, employee, admin, super admin" },
            { icon: Building2, label: "Departments", note: "6 departments · managed in Staff" },
            { icon: Phone, label: "Support contact", note: "it-support@unibridge.edu" },
          ].map(({ icon: Icon, label, note }) => (
            <View key={label} className="flex items-center gap-3 p-3.5">
              <View className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
                <Icon className="size-[18px]" aria-hidden />
              </View>
              <Text>
                <Text className="block text-[14px] font-medium">{label}</Text>
                <Text className="block text-[12.5px] text-slate-500">{note}</Text>
              </Text>
            </View>
          ))}
        </Card>
      </View>
      {!dirty && !ok && !failed && <Text className="mt-4 text-center text-[12.5px] text-slate-400">No unsaved changes</Text>}
    </AuthLayout>
  );
}
