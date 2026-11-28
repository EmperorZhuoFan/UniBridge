import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Target,
  Trash2,
  TriangleAlert,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { Sheet } from "@/components/Sheet";
import { Card } from "@/components/app";
import { ErrorState, Segmented } from "@/components/ui";
import {
  TODAY,
  courseDeadlines,
  eventMeta,
  goalDone,
  isOverdue,
  priorityMeta,
  type CalEvent,
  type EventKind,
  type Workspace,
} from "@/features/command/student/data";
import {
  addDays,
  dayLabel,
  minutes,
  monthGrid,
  monthTitle,
  short,
  time12,
  withWeekday,
  WEEKDAYS,
} from "@/features/command/student/date";
import { AgendaRow, DeleteSheet, SectionScreen } from "@/features/command/student/ui";
import { useCommand, type Selection } from "@/features/command/student/workspace";
import { Pressable, Text, TextInput, View } from "@/components/native";

type Item = {
  key: string;
  date: string;
  time: string;
  title: string;
  meta: string;
  dot: string;
  deadline?: boolean;
  event?: CalEvent;
  open?: { view: "task" | "project" | "goal"; sel: Selection };
};

/** Everything that lands on the calendar: events, tasks, project and goal dates, course deadlines. */
export function calendarItems(ws: Workspace): Item[] {
  const items: Item[] = [];
  for (const e of ws.events)
    items.push({
      key: e.id,
      date: e.date,
      time: e.start,
      title: e.title,
      meta: `${time12(e.start)} – ${time12(e.end)}${e.location ? ` · ${e.location}` : ""}`,
      dot: eventMeta[e.kind].dot,
      event: e,
    });
  for (const t of ws.tasks)
    if (t.status !== "done" && t.due)
      items.push({
        key: t.id,
        date: t.due,
        time: "23:00",
        title: t.title,
        meta: `Task · ${priorityMeta[t.priority].label} priority${isOverdue(t) ? " · overdue" : ""}`,
        dot: priorityMeta[t.priority].dot,
        open: { view: "task", sel: { taskId: t.id } },
      });
  for (const p of ws.projects)
    if (p.status === "active")
      items.push({
        key: p.id,
        date: p.target,
        time: "23:30",
        title: `${p.name.split(":")[0]} · target date`,
        meta: "Project target",
        dot: "bg-violet-500",
        deadline: true,
        open: { view: "project", sel: { projectId: p.id } },
      });
  for (const g of ws.goals)
    if (!goalDone(g))
      items.push({
        key: g.id,
        date: g.target,
        time: "23:45",
        title: g.title,
        meta: "Goal target date",
        dot: "bg-brand-600",
        deadline: true,
        open: { view: "goal", sel: { goalId: g.id } },
      });
  for (const c of courseDeadlines)
    items.push({
      key: c.id,
      date: c.date,
      time: c.time,
      title: c.title,
      meta: `Course deadline · ${time12(c.time)}`,
      dot: "bg-red-500",
      deadline: true,
    });
  return items.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

export function CalendarScreen({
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
  const { ws, go, deleteEvent, toast } = useCommand();
  const [view, setView] = useState<"month" | "agenda">(preset === "calAgenda" ? "agenda" : "month");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "calLoading" ? "loading" : preset === "calError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [ym, setYm] = useState({ y: 2025, m: 10 });
  const [day, setDay] = useState(TODAY);
  const [openEvent, setOpenEvent] = useState<string | undefined>(
    preset === "calEvent" ? "e4" : undefined,
  );
  const [confirm, setConfirm] = useState(false);

  const items = calendarItems(ws);
  const on = (d: string) => items.filter((i) => i.date === d);
  const cells = monthGrid(ym.y, ym.m);
  const ev = ws.events.find((e) => e.id === openEvent);
  const horizon = addDays(TODAY, 14);
  const agenda = items.filter((i) => i.date >= TODAY && i.date <= horizon);
  const days = [...new Set(agenda.map((i) => i.date))];
  const overdue = ws.tasks.filter(isOverdue);
  const deadlines = items.filter(
    (i) => i.deadline && i.date >= TODAY && i.date <= addDays(TODAY, 7),
  );
  const busy = state !== "ready";

  const row = (i: Item) => (
    <AgendaRow
      key={i.key}
      date={i.date}
      title={i.title}
      meta={i.meta}
      tone={i.dot}
      tag={i.deadline ? "Deadline" : undefined}
      onClick={
        i.event
          ? () => setOpenEvent(i.event!.id)
          : i.open
            ? () => go(i.open!.view, i.open!.sel)
            : undefined
      }
    />
  );

  return (
    <SectionScreen
      title="Calendar"
      current="calendar"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-3 px-5 pt-3">
        <Segmented<"month" | "agenda">
          label="Calendar view"
          value={view}
          onChange={setView}
          options={[
            { id: "month", label: "Month" },
            { id: "agenda", label: "Agenda" },
          ]}
        />
        <Button
          onPress={() =>
            go("eventForm", {
              eventId: undefined,
              prefill: { date: view === "month" ? day : TODAY },
            })
          }
          className="h-12"
          icon={<CalendarPlus className="size-5" aria-hidden />}
        >
          New event
        </Button>
      </View>

      <View className="px-5 pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-3" role="status" aria-label="Loading calendar">
            <View className="h-[300px] rounded-2xl border border-slate-200 bg-white" />
            <View className="h-20 rounded-2xl border border-slate-200 bg-white" />
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your calendar"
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
        ) : view === "month" ? (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-4">
            <Card className="p-3">
              <View className="flex items-center justify-between px-1 pb-2">
                <Pressable
                  aria-label="Previous month"
                  onPress={() =>
                    setYm(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))
                  }
                  className="grid size-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </Pressable>
                <Text
                  className="text-[16px] font-semibold tracking-tight text-slate-900"
                >
                  {monthTitle(ym.y, ym.m)}
                </Text>
                <Pressable
                  aria-label="Next month"
                  onPress={() =>
                    setYm(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))
                  }
                  className="grid size-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </Pressable>
              </View>
              <View className="grid grid-cols-7 text-center" aria-hidden>
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <Text key={d} className="pb-1.5 text-[11px] font-semibold text-slate-400">
                    {WEEKDAYS[d].slice(0, 2)}
                  </Text>
                ))}
              </View>
              <View
                role="grid"
                aria-label={monthTitle(ym.y, ym.m)}
                className="grid grid-cols-7 gap-y-1"
              >
                {cells.map((d, i) => {
                  if (!d) return <Text key={i} />;
                  const list = on(d);
                  const sel = d === day;
                  const isToday = d === TODAY;
                  const hasDeadline = list.some((x) => x.deadline);
                  return (
                    <Pressable
                      key={d}
                                      aria-selected={sel}
                      aria-label={`${withWeekday(d)}${isToday ? ", today" : ""}, ${list.length} ${list.length === 1 ? "item" : "items"}${hasDeadline ? ", includes a deadline" : ""}`}
                      onPress={() => setDay(d)}
                      className={`mx-auto flex h-[46px] w-[42px] flex-col items-center justify-center gap-1 rounded-xl text-[14px] font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${sel ? "bg-brand-700 text-white" : isToday ? "bg-brand-50 text-brand-800 ring-1 ring-brand-300" : "text-slate-800 hover:bg-slate-100"}`}
                    >
                      {Number(d.slice(8))}
                      <View className="flex h-1.5 gap-0.5" aria-hidden>
                        {list.slice(0, 3).map((x) => (
                          <View
                            key={x.key}
                            className={`size-1.5 rounded-full ${sel ? "bg-white" : x.dot}`}
                          />
                        ))}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View
                className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 border-t border-slate-100 px-1 pt-2.5 text-[11.5px] text-slate-500"
                aria-label="Legend"
              >
                {[
                  ["bg-brand-500", "Class"],
                  ["bg-violet-500", "Study / project"],
                  ["bg-amber-500", "Personal"],
                  ["bg-red-500", "Deadline"],
                ].map(([c, l]) => (
                  <View key={l} className="flex items-center gap-1.5">
                    <View className={`size-2 rounded-full ${c}`} aria-hidden />
                    {l}
                  </View>
                ))}
              </View>
            </Card>

            <View aria-label={`Schedule for ${withWeekday(day)}`}>
              <Text className="mb-2.5 text-[17px] font-semibold tracking-tight text-slate-900">
                {dayLabel(day)}{" "}
                <Text className="text-[13px] font-medium text-slate-400">
                  {day === TODAY ? "Mon 24 Nov" : short(day)}
                </Text>
              </Text>
              {on(day).length ? (
                <Card className="divide-y divide-slate-100 overflow-hidden">
                  {on(day).map(row)}
                </Card>
              ) : (
                <Card className="p-4">
                  <Text className="text-[13.5px] text-slate-500">Nothing planned for this day.</Text>
                  <Pressable
                    onPress={() => go("eventForm", { eventId: undefined, prefill: { date: day } })}
                    className="mt-2 flex h-10 items-center gap-1.5 text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <Plus className="size-4" aria-hidden />
                    Add an event
                  </Pressable>
                </Card>
              )}
            </View>
          </View>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            {overdue.length > 0 && (
              <View
                aria-label="Overdue tasks"
                className="rounded-2xl border border-red-200 bg-red-50/60 p-3.5"
              >
                <View className="flex items-center gap-2 text-[14px] font-semibold text-red-800">
                  <TriangleAlert className="size-4" aria-hidden />
                  {overdue.length} overdue
                </View>
                <View className="mt-2 space-y-1.5">
                  {overdue.map((t) => (
                    <View key={t.id}>
                      <Pressable
                        onPress={() => go("task", { taskId: t.id })}
                        className="flex w-full items-center justify-between gap-3 rounded-lg py-1 text-left text-[13.5px] text-red-900 focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:outline-none"
                      >
                        <Text className="truncate font-medium">{t.title}</Text>
                        <View className="shrink-0 text-[12px] text-red-700">{short(t.due)}</View>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            )}
            {deadlines.length > 0 && (
              <View aria-label="Deadlines this week">
                <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                  <Target className="size-3.5" aria-hidden />
                  Deadlines this week
                </View>
                <View className="flex snap-x gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]">
                  {deadlines.map((d) => (
                    <View
                      key={d.key}
                      className="w-[170px] shrink-0 snap-start rounded-2xl border border-red-200 bg-white p-3"
                    >
                      <Text className="text-[11.5px] font-semibold text-red-700">
                        {dayLabel(d.date)}
                      </Text>
                      <Text className="mt-1 line-clamp-2 block text-[13.5px] leading-[18px] font-semibold text-slate-900">
                        {d.title}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            {days.map((d) => (
              <View key={d} aria-label={withWeekday(d)}>
                <Text className="mb-2 text-[13px] font-semibold text-slate-700">
                  {dayLabel(d)}{" "}
                  {dayLabel(d) === "Today" || dayLabel(d) === "Tomorrow" ? (
                    <Text className="font-normal text-slate-400">{withWeekday(d)}</Text>
                  ) : null}
                </Text>
                <Card className="divide-y divide-slate-100 overflow-hidden">
                  {agenda.filter((i) => i.date === d).map(row)}
                </Card>
              </View>
            ))}
            {days.length === 0 && (
              <Text className="text-[13.5px] text-slate-500">
                Nothing scheduled in the next two weeks.
              </Text>
            )}
          </View>
        )}
      </View>

      {ev && !confirm && (
        <Sheet
          title={ev.title}
          titleId="event-title"
          onClose={() => setOpenEvent(undefined)}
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
                onPress={() => {
                  setOpenEvent(undefined);
                  go("eventForm", { eventId: ev.id });
                }}
                icon={<Pencil className="size-[18px]" aria-hidden />}
              >
                Edit event
              </Button>
            </View>
          }
        >
          <View
            className={`inline-flex w-fit rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${eventMeta[ev.kind].tint}`}
          >
            {eventMeta[ev.kind].label}
          </View>
          <View className="space-y-2.5 text-[14.5px] text-slate-700">
            <View className="flex items-center gap-2.5">
              <Clock className="size-4 text-slate-400" aria-hidden />
              {withWeekday(ev.date)} · {time12(ev.start)} – {time12(ev.end)}
            </View>
            {ev.location && (
              <View className="flex items-center gap-2.5">
                <MapPin className="size-4 text-slate-400" aria-hidden />
                {ev.location}
              </View>
            )}
          </View>
          {ev.notes && (
            <View className="rounded-xl bg-slate-50 p-3 text-[13.5px] leading-5 text-slate-600">
              {ev.notes}
            </View>
          )}
        </Sheet>
      )}
      {ev && confirm && (
        <DeleteSheet
          title="Delete this event?"
          name={ev.title}
          onConfirm={() => {
            deleteEvent(ev.id);
            setConfirm(false);
            setOpenEvent(undefined);
            toast("Event deleted");
          }}
          onClose={() => setConfirm(false)}
        >
          It will be removed from your calendar. This can’t be undone.
        </DeleteSheet>
      )}
    </SectionScreen>
  );
}

type Errors = { title?: string; date?: string; end?: string };

export function EventFormScreen({ preset }: { preset: string }) {
  const { ws, sel, back, saveEvent, deleteEvent, toast } = useCommand();
  const existing = ws.events.find((e) => e.id === sel.eventId);
  const filled = preset === "eventFormFilled";
  const [title, setTitle] = useState(
    existing?.title ?? (filled ? "Meet advisor about registration" : ""),
  );
  const [date, setDate] = useState(existing?.date ?? sel.prefill?.date ?? TODAY);
  const [start, setStart] = useState(existing?.start ?? (filled ? "13:00" : "16:00"));
  const [end, setEnd] = useState(
    existing?.end ?? (filled ? "13:30" : preset === "eventFormErrors" ? "15:00" : "17:00"),
  );
  const [kind, setKind] = useState<EventKind>(existing?.kind ?? (filled ? "meeting" : "personal"));
  const [location, setLocation] = useState(
    existing?.location ?? (filled ? "Building E · Office 214" : ""),
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const check = (t = title, d = date, s = start, e = end): Errors => ({
    ...(t.trim().length < 2
      ? { title: t.trim() ? "Use at least 2 characters." : "Give the event a title." }
      : {}),
    ...(!d ? { date: "Choose a date." } : {}),
    ...(s && e && minutes(e) <= minutes(s)
      ? { end: "End time must be after the start time." }
      : {}),
  });
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "eventFormErrors" ? check("", TODAY, "16:00", "15:00") : {},
  );
  const [show, setShow] = useState(preset === "eventFormErrors");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const titleRef = useRef<TextInputRef>(null);
  const re = (t = title, d = date, s = start, e = end) => show && setErrors(check(t, d, s, e));
  const count = Object.keys(errors).length;
  const clash = ws.events.find(
    (e) =>
      e.id !== existing?.id &&
      e.date === date &&
      minutes(e.start) < minutes(end) &&
      minutes(e.end) > minutes(start),
  );

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setShow(true);
    const errs = check();
    setErrors(errs);
    if (errs.title) return titleRef.current?.focus();
    if (errs.date || errs.end) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      saveEvent(
        {
          title: title.trim(),
          date,
          start,
          end,
          kind,
          location: location.trim(),
          notes: notes.trim(),
        },
        existing?.id,
      );
      toast(existing ? "Event updated" : "Event added");
      back();
    }, 600);
  }

  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle={existing ? "Edit event" : "New event"}
        onSubmit={submit}
        footer={
          <Button type="submit" loading={saving} loadingText="Saving…">
            {existing ? "Save changes" : "Add event"}
          </Button>
        }
      >
        {show && count > 0 && (
          <View className="mt-1 mb-5">
            <Alert tone="error" title="Please fix the highlighted fields">
              {count === 1 ? "One field needs" : `${count} fields need`} your attention.
            </Alert>
          </View>
        )}
        <View disabled={saving} className="min-w-0 space-y-5 pt-1">
          <TextField
            ref={titleRef}
            label="Title *"
            placeholder="e.g. Study group"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              re(text);
            }}
            error={errors.title}
          />
          <TextField
            label="Date *"
            type="date"
            value={date}
            onChangeText={(text) => {
              setDate(text);
              re(title, text);
            }}
            error={errors.date}
          />
          <View className="grid grid-cols-2 gap-3">
            <TextField
              label="Starts"
              type="time"
              value={start}
              onChangeText={(text) => {
                setStart(text);
                re(title, date, text);
              }}
            />
            <TextField
              label="Ends"
              type="time"
              value={end}
              onChangeText={(text) => {
                setEnd(text);
                re(title, date, start, text);
              }}
              error={errors.end}
            />
          </View>
          {clash && !errors.end && (
            <View className="-mt-2 flex items-start gap-1.5 text-[13px] leading-[18px] text-amber-700">
              <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
              Overlaps with “{clash.title}” ({time12(clash.start)} – {time12(clash.end)}).
            </View>
          )}
          <View>
            <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
              Type
            </Text>
            <View role="radiogroup" className="flex flex-wrap gap-2">
              {(Object.keys(eventMeta) as EventKind[]).map((k) => (
                <Pressable
                  key={k}
                  role="radio"
                  aria-checked={kind === k}
                  onPress={() => setKind(k)}
                  className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${kind === k ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                >
                  <View
                    className={`size-2 rounded-full ${kind === k ? "bg-white" : eventMeta[k].dot}`}
                    aria-hidden
                  />
                  {eventMeta[k].label}
                </Pressable>
              ))}
            </View>
          </View>
          <TextField
            label="Location (optional)"
            icon={MapPin}
            placeholder="e.g. Library · Room 4"
            value={location}
            onChangeText={(text) => setLocation(text)}
          />
          <View>
            <Text
              className="mb-1.5 block text-[13px] font-medium text-slate-700"
            >
              Notes <Text className="font-normal text-slate-400">(optional)</Text>
            </Text>
            <TextInput
              multiline numberOfLines={3}
              value={notes}
              onChangeText={(text) => setNotes(text)}
              className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              placeholder="Anything to remember"
            />
          </View>
        </View>
        {existing && (
          <Pressable
            onPress={() => setConfirm(true)}
            className="mt-6 flex h-11 items-center gap-2 rounded-lg text-[14px] font-semibold text-red-600 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
          >
            <Trash2 className="size-4" aria-hidden />
            Delete event
          </Pressable>
        )}
      </AuthLayout>
      {confirm && existing && (
        <DeleteSheet
          title="Delete this event?"
          name={existing.title}
          onConfirm={() => {
            deleteEvent(existing.id);
            toast("Event deleted");
            back();
          }}
          onClose={() => setConfirm(false)}
        >
          It will be removed from your calendar. This can’t be undone.
        </DeleteSheet>
      )}
    </>
  );
}
