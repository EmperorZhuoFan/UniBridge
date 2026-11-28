import { useEffect, useRef, useState } from "react";
import { Megaphone, Pencil, Plus, Trash2 } from "@/components/icons";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { Sheet } from "@/components/Sheet";
import { ErrorState, SelectField } from "@/components/ui";
import { courseById, courses } from "@/features/professor/data";
import { postedLabel, useNx, type NxAnnouncement } from "@/features/nexus/professor/store";
import { Area, ConfirmSheet, CourseChips, CourseTag, EmptyState, Frame, IconAction, ListSkeleton, Stack, cardCls, useGate } from "@/features/nexus/professor/ui";
import { Option, Text, View } from "@/components/native";

export function NewsScreen({ courseId }: { courseId?: string }) {
  const { announcements, preset, saveAnnouncement, removeAnnouncement, toast } = useNx();
  const gate = useGate("newsLoading", "newsError");
  const [course, setCourse] = useState(courseId ?? (preset === "newsEmpty" ? "cs499" : "all"));
  const [form, setForm] = useState<{ item?: NxAnnouncement } | undefined>(
    ["newsForm", "newsErrors", "newsPublishing", "newsFail"].includes(preset) ? {} : undefined,
  );
  const [removing, setRemoving] = useState<NxAnnouncement>();
  const [busy, setBusy] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const list = announcements.filter((a) => course === "all" || a.courseId === course).sort((a, b) => b.at.localeCompare(a.at));

  function confirmRemove() {
    if (!removing) return;
    setBusy(true);
    t.current = setTimeout(() => {
      removeAnnouncement(removing.id);
      toast("Announcement removed");
      setBusy(false);
      setRemoving(undefined);
    }, 700);
  }

  return (
    <Frame
      title={courseId ? `${courseById[courseId].code} announcements` : "Announcements"}
      footer={
        !gate.loading && !gate.errored && (
          <Button icon={<Plus className="size-[18px]" aria-hidden />} onPress={() => setForm({})}>
            New announcement
          </Button>
        )
      }
    >
      <Stack>
        {!courseId && <CourseChips value={course} onChange={setCourse} />}
        {gate.loading ? (
          <ListSkeleton rows={3} />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load announcements" onRetry={gate.retry} retrying={gate.retrying}>
            Published announcements are unaffected. Try again.
          </ErrorState>
        ) : list.length === 0 ? (
          <View className={cardCls}>
            <EmptyState icon={Megaphone} title="No announcements yet">
              Post a reminder, a room change or feedback. Only students registered in the course will see it.
            </EmptyState>
          </View>
        ) : (
          <View className="space-y-3">
            {list.map((a) => (
              <View key={a.id} className={`${cardCls} p-3.5 pr-2`}>
                <View className="flex items-start gap-2">
                  <View className="min-w-0 flex-1">
                    <View className="flex items-center gap-2">
                      <CourseTag id={a.courseId} />
                      <Text className="text-[12px] text-slate-400">
                        {postedLabel(a.at)}
                        {a.edited && " · Edited"}
                      </Text>
                    </View>
                    <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">{a.title}</Text>
                  </View>
                  <IconAction label={`Edit ${a.title}`} icon={Pencil} onClick={() => setForm({ item: a })} />
                  <IconAction label={`Remove ${a.title}`} icon={Trash2} danger onClick={() => setRemoving(a)} />
                </View>
                <Text className="mt-1 pr-1.5 text-[13.5px] leading-5 text-slate-600">{a.body}</Text>
                <Text className="mt-2 text-[12px] text-slate-400">Sent to {courseById[a.courseId].enrolled} students</Text>
              </View>
            ))}
          </View>
        )}
      </Stack>

      {form && (
        <AnnouncementSheet
          item={form.item}
          initialCourse={courseId ?? (course === "all" ? "" : course)}
          lockCourse={Boolean(courseId)}
          onClose={() => setForm(undefined)}
          onSave={(a) => {
            saveAnnouncement(a);
            toast(form.item ? "Announcement updated" : `Posted to ${courseById[a.courseId].code}`);
            setForm(undefined);
          }}
        />
      )}
      {removing && (
        <ConfirmSheet title="Remove this announcement?" confirmLabel="Remove announcement" busy={busy} onConfirm={confirmRemove} onClose={() => setRemoving(undefined)}>
          “{removing.title}” will no longer be visible to students in {courseById[removing.courseId].code}.
        </ConfirmSheet>
      )}
    </Frame>
  );
}

function AnnouncementSheet({
  item,
  initialCourse,
  lockCourse,
  onClose,
  onSave,
}: {
  item?: NxAnnouncement;
  initialCourse: string;
  lockCourse: boolean;
  onClose: () => void;
  onSave: (a: Omit<NxAnnouncement, "id" | "at"> & { id?: string }) => void;
}) {
  const { preset } = useNx();
  const filled = preset === "newsPublishing" || preset === "newsFail";
  const [d, setD] = useState({
    courseId: item?.courseId ?? (filled ? "cs341" : initialCourse),
    title: item?.title ?? (filled ? "Office hours moved to Wednesday" : ""),
    body: item?.body ?? (filled ? "This week’s office hours move to Wednesday 11:00 AM in Building C, Room 214." : ""),
  });
  const [show, setShow] = useState(preset === "newsErrors");
  const [busy, setBusy] = useState(preset === "newsPublishing");
  const [failed, setFailed] = useState(preset === "newsFail");
  const failOnce = useRef(preset === "newsFail");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const e: Partial<Record<keyof typeof d, string>> = {};
  if (!d.courseId) e.courseId = "Choose the course this is for.";
  else if (!courseById[d.courseId]) e.courseId = "You can only post to your assigned courses.";
  if (!d.title.trim()) e.title = "Add a headline.";
  if (d.body.trim().length < 10) e.body = "Write a message of at least 10 characters.";
  const shown = show ? e : {};
  const course = courseById[d.courseId];

  function submit() {
    setShow(true);
    if (Object.keys(e).length) return;
    setBusy(true);
    setFailed(false);
    t.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      onSave({ id: item?.id, courseId: d.courseId, title: d.title.trim(), body: d.body.trim() });
    }, 1000);
  }

  return (
    <Sheet
      title={item ? "Edit announcement" : "New announcement"}
      titleId="nx-news"
      onClose={onClose}
      dismissible={!busy}
      footer={
        <Button loading={busy} loadingText={item ? "Saving…" : "Posting…"} onPress={submit}>
          {failed ? "Try again" : item ? "Save changes" : "Post announcement"}
        </Button>
      }
    >
      {failed && (
        <Alert tone="error" title="Couldn’t post">
          Your announcement wasn’t sent. Check your connection and try again.
        </Alert>
      )}
      <SelectField
        label="Course"
        required
        value={d.courseId}
        disabled={busy || lockCourse || Boolean(item)}
        onChangeText={(text) => setD((x) => ({ ...x, courseId: text }))}
        error={shown.courseId}
      >
        <Option value="" disabled>
          Choose one of your courses
        </Option>
        {courses.map((c) => (
          <Option key={c.id} value={c.id}>
            {c.code} · {c.name}
          </Option>
        ))}
      </SelectField>
      <TextField label="Headline" value={d.title} disabled={busy} onChangeText={(text) => setD((x) => ({ ...x, title: text }))} error={shown.title} />
      <Area id="nx-news-body" label="Message" rows={5} value={d.body} disabled={busy} onChange={(v) => setD((x) => ({ ...x, body: v }))} error={shown.body} />
      {course && (
        <Alert tone="info" title={`Goes to ${course.enrolled} students`}>
          Only students registered in {course.code} will see it.
        </Alert>
      )}
    </Sheet>
  );
}
