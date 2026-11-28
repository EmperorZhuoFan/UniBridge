import type { ReactNode } from "react";
import { Award, BadgeCheck, LogOut, Mail, Pencil, Phone, Plus, Sparkles } from "@/components/icons";
import { Alert, Toast } from "@/components/Feedback";
import { ProfilePhotoEditor } from "@/components/ProfilePhotoEditor";
import { student, type EditableProfile } from "@/features/student/data";
import { Card, Chip, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function ProfileScreen({
  profile,
  unread,
  toast,
  profileError,
  onEdit,
  onModules,
  onNotifications,
  onSignOut,
}: {
  profile: EditableProfile;
  unread: number;
  toast?: string;
  profileError?: string;
  onEdit: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onSignOut: () => void;
}) {
  const { user } = useSession();
  const progress = Math.round((student.creditsDone / student.creditsTotal) * 100);
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Profile</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-8 [scrollbar-width:none]">
        {profileError && (
          <View className="mt-3">
            <Alert tone="error" title="Could not load your saved profile">
              {profileError}
            </Alert>
          </View>
        )}
        {/* Identity */}
        <Card className="relative mt-1 overflow-hidden">
          <View className="h-20 bg-[linear-gradient(120deg,var(--color-brand-600),var(--color-brand-900))]">
            <View
              aria-hidden
              className="ml-auto h-full w-40 bg-[radial-gradient(circle_at_70%_30%,rgb(245_185_78/0.45),transparent_60%)]"
            />
          </View>
          <View className="px-5 pb-5">
            <View className="-mt-11 flex items-end justify-between">
              <ProfilePhotoEditor size={88} ring showHint={false} />
              <Pressable
                onPress={onEdit}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <Pencil className="size-4" aria-hidden />
                Edit profile
              </Pressable>
            </View>
            <View className="mt-3 flex items-center gap-1.5 text-[21px] font-bold tracking-tight">
              {user?.fullName ?? student.name}
              <BadgeCheck className="size-5 text-brand-600" aria-label="Verified student" />
            </View>
            <Text className="mt-0.5 text-[14px] text-slate-500">
              {student.track}
            </Text>
            <View className="mt-3 flex flex-wrap gap-2">
              <View className="rounded-lg bg-brand-50 px-2.5 py-1 text-[12.5px] font-semibold text-brand-800">
                ID {user?.code ?? student.id}
              </View>
              <View className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[12.5px] font-semibold text-emerald-700">
                Active student
              </View>
            </View>
            {profile.about && (
              <Text className="mt-4 text-[14px] leading-[22px] text-slate-700">{profile.about}</Text>
            )}
          </View>
        </Card>

        {/* Academic info */}
        <View className="mt-7" aria-label="Academic information">
          <SectionHeader title="Academic information" />
          <Card className="p-4">
            <View className="flex items-center gap-4">
              <View className="flex-1">
                <Text className="text-[12px] text-slate-500">Cumulative GPA</Text>
                <Text className="text-[24px] leading-8 font-bold tracking-tight">
                  {student.gpa.toFixed(2)}
                  <Text className="text-[14px] font-medium text-slate-400"> / 4.00</Text>
                </Text>
              </View>
              <View className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[12.5px] font-semibold text-amber-800">
                <Award className="size-4" aria-hidden />
                Dean’s List
              </View>
            </View>
            <View className="mt-4">
              <View className="flex justify-between text-[12.5px]">
                <Text className="text-slate-500">Credits completed</Text>
                <Text className="font-semibold text-slate-800">
                  {student.creditsDone} of {student.creditsTotal}
                </Text>
              </View>
              <View
                className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label="Credits completed"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <View
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${progress}%` }}
                />
              </View>
            </View>
            <View className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
              <Row label="Program" value={student.program} />
              <Row label="Department" value={student.department} />
              <Row label="Academic year" value={student.year} />
              <Row label="Enrollment" value={student.enrollment} />
              <Row label="Academic advisor" value={student.advisor} />
              <Row label="Expected graduation" value={student.expectedGraduation} />
            </View>
          </Card>
        </View>

        {/* Skills & interests */}
        <View className="mt-7" aria-label="Skills and interests">
          <SectionHeader title="Skills & interests" />
          <Card className="space-y-5 p-4">
            <TagGroup
              title="Skills"
              items={profile.skills}
              onAdd={onEdit}
              emptyText="Add skills so the right opportunities can find you."
            />
            <TagGroup
              title="Interests"
              items={profile.interests}
              onAdd={onEdit}
              emptyText="Share what you’re curious about."
            />
          </Card>
        </View>

        {/* Contact */}
        <View className="mt-7" aria-label="Contact">
          <SectionHeader title="Contact" />
          <Card className="divide-y divide-slate-100">
            <ContactRow
              icon={<Mail className="size-[18px]" />}
              label="University email"
              value={user?.email ?? student.email}
            />
            <ContactRow
              icon={<Phone className="size-[18px]" />}
              label="Mobile"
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

function TagGroup({
  title,
  items,
  emptyText,
  onAdd,
}: {
  title: string;
  items: string[];
  emptyText: string;
  onAdd: () => void;
}) {
  return (
    <View>
      <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
      </Text>
      {items.length ? (
        <View className="mt-2.5 flex flex-wrap gap-2">
          {items.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </View>
      ) : (
        <View className="mt-2.5 flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3">
          <View className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
            <Sparkles className="size-4" aria-hidden />
          </View>
          <View className="flex-1 text-[13px] leading-[18px] text-slate-500">{emptyText}</View>
          <Pressable
            onPress={onAdd}
            aria-label={`Add ${title.toLowerCase()}`}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <Plus className="size-4" aria-hidden />
          </Pressable>
        </View>
      )}
    </View>
  );
}
