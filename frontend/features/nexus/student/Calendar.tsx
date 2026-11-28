import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flag,
  GraduationCap,
  type LucideIcon,
} from "@/components/icons";
import { Card } from "@/components/app";
import { EmptyState, ErrorState, Segmented } from "@/components/ui";
import { Skeleton } from "@/components/PageLayout";
import { ToggleChip } from "@/components/Sheet";
import { addDays, dayLabel, monthTitle, short, time12, weekday, WEEKDAYS } from "@/features/command/student/date";
import { TODAY, courseById, courses, exams, importantDates, semester, statusOf } from "@/features/nexus/student/data";
import { CourseChip, NexusScreen } from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";

type Kind = "class" | "due" | "exam" | "date";
type Ev = {
  id: string;
  date: string;
  time: string;
  kind: Kind;
  title: string;
  sub: string;
  courseId?: string;
  assignmentId?: string;
  done?: boolean;
};

const kindMeta: Record<Kind, { label: string; icon: LucideIcon; dot: string; chip: string }> = {
  class: { label: "Class", icon: BookOpen, dot: "bg-sky-400", chip: "bg-sky-50 text-sky-800" },
  due: {
    label: "Deadline",
    icon: ClipboardList,
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-800",
  },
  exam: { label: "Exam", icon: GraduationCap, dot: "bg-red-500", chip: "bg-red-50 text-red-700" },
  date: {
    label: "Important date",
    icon: Flag,
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-800",
  },
};

const LAST_CLASS_DAY = importantDates.find((d) => d.id === "i3")!.date;
const MIN_MONTH = { y: 2025, m: 8 };
const MAX_MONTH = { y: 2025, m: 11 };

function useEvents(enrolled: boolean): Ev[] {
  const { assignments } = useNexus();
  return useMemo(() => {
    const out: Ev[] = [];
    importantDates.forEach((d) =>
      out.push({
        id: d.id,
        date: d.date,
        time: "00:00",
        kind: "date",
        title: d.title,
        sub: "University calendar",
      }),
    );
    if (!enrolled) return out;
    for (const c of courses)
      for (let d = semester.start; d <= LAST_CLASS_DAY; d = addDays(d, 1))
        if (c.days.includes(weekday(d)))
          out.push({
            id: `l-${c.id}-${d}`,
            date: d,
            time: c.start,
            kind: "class",
            title: c.name,
            sub: `${time12(c.start)}–${time12(c.end)} · ${c.room}`,
            courseId: c.id,
          });
    exams.forEach((e) =>
      out.push({
        id: e.id,
        date: e.date,
        time: e.time,
        kind: "exam",
        title: `${courseById[e.courseId].code} ${e.title}`,
        sub: `${time12(e.time)} · ${e.duration} · ${e.room}`,
        courseId: e.courseId,
      }),
    );
    assignments.forEach((a) =>
      out.push({
        id: a.id,
        date: a.dueDate,
        time: a.dueTime,
        kind: "due",
        title: a.title,
        sub: `${courseById[a.courseId].code} · due ${time12(a.dueTime)}`,
        courseId: a.courseId,
        assignmentId: a.id,
        done: ["submitted", "graded"].includes(statusOf(a)),
      }),
    );
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  }, [assignments, enrolled]);
}

function EventRow({ e }: { e: Ev }) {
  const { go } = useNexus();
  const m = kindMeta[e.kind];
  const Icon = m.icon;
  const c = e.courseId ? courseById[e.courseId] : undefined;
  const body = (
    <>
      <View className={`grid size-10 shrink-0 place-items-center rounded-xl ${m.chip}`}>
        <Icon className="size-5" aria-hidden />
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex items-center gap-2">
          <Text
            className={`truncate text-[14.5px] font-semibold ${e.done ? "text-slate-500 line-through" : "text-slate-900"}`}
          >
            {e.title}
          </Text>
        </View>
        <View className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-slate-500">
          {e.kind !== "due" && c && <CourseChip course={c} />}
          <Text className="truncate">
            {e.sub}
            {e.done ? " · submitted" : ""}
          </Text>
        </View>
      </View>
    </>
  );
  const highlighted = e.kind === "exam" || e.kind === "date";
  const cls = `flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${highlighted ? (e.kind === "exam" ? "border-red-200 bg-red-50/50" : "border-violet-200 bg-violet-50/50") : "border-slate-200/80 bg-white"}`;
  if (e.assignmentId)
    return (
      <Pressable
        onPress={() => go("nxAssignment", { assignmentId: e.assignmentId, courseId: e.courseId })}
        aria-label={`${e.title}. Open assignment`}
        className={`${cls} focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
      >
        {body}
        <ChevronRight className="size-4 text-slate-300" aria-hidden />
      </Pressable>
    );
  if (e.courseId)
    return (
      <Pressable
        onPress={() => go("nxCourse", { courseId: e.courseId })}
        aria-label={`${e.title}. Open course`}
        className={`${cls} focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
      >
        {body}
        <ChevronRight className="size-4 text-slate-300" aria-hidden />
      </Pressable>
    );
  return <View className={cls}>{body}</View>;
}

function MonthView({ events }: { events: Ev[] }) {
  const [ym, setYm] = useState({ y: 2025, m: 10 });
  const [day, setDay] = useState(TODAY);
  const first = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}-01`;
  const lead = weekday(first);
  const count = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((lead + count) / 7) * 7 }, (_, i) =>
    i < lead || i >= lead + count ? undefined : addDays(first, i - lead),
  );
  const byDate = useMemo(() => {
    const m: Record<string, Ev[]> = {};
    events.forEach((e) => (m[e.date] ??= []).push(e));
    return m;
  }, [events]);
  const atMin = ym.y === MIN_MONTH.y && ym.m === MIN_MONTH.m;
  const atMax = ym.y === MAX_MONTH.y && ym.m === MAX_MONTH.m;
  const step = (n: number) =>
    setYm(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (m + n + 12) % 12 }));
  const selected = byDate[day] ?? [];

  return (
    <View className="space-y-4">
      <Card className="p-3">
        <View className="mb-2 flex items-center justify-between">
          <Pressable
            aria-label="Previous month"
            disabled={atMin}
            onPress={() => step(-1)}
            className="grid size-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-30"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </Pressable>
          <Text className="text-[16px] font-semibold text-slate-900">
            {monthTitle(ym.y, ym.m)}
          </Text>
          <Pressable
            aria-label="Next month"
            disabled={atMax}
            onPress={() => step(1)}
            className="grid size-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-30"
          >
            <ChevronRight className="size-5" aria-hidden />
          </Pressable>
        </View>
        <View className="grid grid-cols-7 text-center text-[11.5px] font-medium text-slate-400">
          {WEEKDAYS.map((w) => (
            <Text key={w} className="py-1.5">
              {w.slice(0, 2)}
            </Text>
          ))}
        </View>
        <View className="grid grid-cols-7 gap-y-1">
          {cells.map((d, i) => {
            if (!d) return <Text key={i} />;
            const evs = byDate[d] ?? [];
            const hasExam = evs.some((e) => e.kind === "exam");
            const hasDate = evs.some((e) => e.kind === "date");
            const kinds = (["class", "due", "exam", "date"] as Kind[]).filter((k) =>
              evs.some((e) => e.kind === k),
            );
            const on = d === day;
            const today = d === TODAY;
            return (
              <Pressable
                key={d}
                aria-selected={on}
                aria-label={`${dayLabel(d)}, ${short(d)}. ${evs.length ? `${evs.length} events${hasExam ? ", includes an exam" : ""}${hasDate ? ", important date" : ""}` : "No events"}`}
                onPress={() => setDay(d)}
                className={`mx-auto flex h-[46px] w-[42px] flex-col items-center justify-center gap-1 rounded-xl text-[14px] transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "bg-brand-800 font-semibold text-white" : hasExam ? "bg-red-50 font-semibold text-red-800 ring-1 ring-red-200 ring-inset" : hasDate ? "bg-violet-50 font-semibold text-violet-800 ring-1 ring-violet-200 ring-inset" : today ? "font-bold text-brand-700 ring-1 ring-brand-300 ring-inset" : "text-slate-800 hover:bg-slate-50"}`}
              >
                <Text className="tabular-nums leading-none">{Number(d.slice(8))}</Text>
                <View className="flex h-1.5 gap-0.5" aria-hidden>
                  {kinds.map((k) => (
                    <View
                      key={k}
                      className={`size-1.5 rounded-full ${on ? "bg-white/80" : kindMeta[k].dot}`}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-[11.5px] text-slate-500">
          {(Object.keys(kindMeta) as Kind[]).map((k) => (
            <View key={k} className="flex items-center gap-1.5">
              <View className={`size-2 rounded-full ${kindMeta[k].dot}`} aria-hidden />
              {kindMeta[k].label}
            </View>
          ))}
        </View>
      </Card>

      <View aria-label={`Events on ${short(day)}`}>
        <Text className="mb-2.5 text-[17px] font-semibold tracking-tight text-slate-900">
          {dayLabel(day)} <Text className="font-normal text-slate-500">· {short(day)}</Text>
        </Text>
        {selected.length === 0 ? (
          <EmptyState icon={CalendarOff} title="Nothing scheduled">
            No classes, deadlines or exams on this day.
          </EmptyState>
        ) : (
          <View className="space-y-2">
            {selected.map((e) => (
              <View key={e.id}>
                <EventRow e={e} />
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

type AgendaFilter = "all" | Kind;

function AgendaView({ events }: { events: Ev[] }) {
  const [filter, setFilter] = useState<AgendaFilter>("all");
  const [weeks, setWeeks] = useState(2);
  const until = addDays(TODAY, weeks * 7 - 1);
  const upcoming = events.filter((e) => e.date >= TODAY && (filter === "all" || e.kind === filter));
  const visible = upcoming.filter((e) => e.date <= until);
  const days = [...new Set(visible.map((e) => e.date))];
  const more = upcoming.some((e) => e.date > until);
  const chips: { id: AgendaFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "exam", label: "Exams" },
    { id: "due", label: "Deadlines" },
    { id: "class", label: "Classes" },
    { id: "date", label: "Key dates" },
  ];
  return (
    <View className="space-y-4">
      <View
        role="group"
        aria-label="Filter agenda"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
      >
        {chips.map((c) => (
          <ToggleChip
            key={c.id}
            on={filter === c.id}
            onClick={() => {
              setFilter(c.id);
              setWeeks(2);
            }}
          >
            {c.label}
          </ToggleChip>
        ))}
      </View>
      {days.length === 0 ? (
        <EmptyState icon={CalendarOff} title="Nothing coming up">
          {filter === "all"
            ? "Nothing is scheduled in the next two weeks."
            : "No matching items in this period."}
        </EmptyState>
      ) : (
        days.map((d) => (
          <View key={d} aria-label={dayLabel(d)}>
            <View className="mb-2 flex items-baseline gap-2 text-[13px] font-semibold text-slate-900">
              {dayLabel(d)}
              <Text className="font-normal text-slate-500">{short(d)}</Text>
            </View>
            <View className="space-y-2">
              {visible
                .filter((e) => e.date === d)
                .map((e) => (
                  <View key={e.id}>
                    <EventRow e={e} />
                  </View>
                ))}
            </View>
          </View>
        ))
      )}
      {more && (
        <Pressable
          onPress={() => setWeeks((w) => w + 2)}
          className="flex h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          Show two more weeks
        </Pressable>
      )}
    </View>
  );
}

export function NexusCalendar({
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
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "calLoading" ? "loading" : preset === "calError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [mode, setMode] = useState<"month" | "agenda">(preset === "calAgenda" ? "agenda" : "month");
  const events = useEvents(preset !== "nexusEmpty");
  return (
    <NexusScreen
      title="Academic calendar"
      current="nxCalendar"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="space-y-4 px-5 pt-3">
        <Segmented
          label="Calendar view"
          value={mode}
          onChange={setMode}
          options={[
            { id: "month", label: "Month" },
            { id: "agenda", label: "Agenda" },
          ]}
        />
        {state === "loading" ? (
          <View className="animate-pulse space-y-3" role="status" aria-label="Loading calendar">
            <Skeleton className="h-[372px] rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load the calendar"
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
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out]">
            {mode === "month" ? <MonthView events={events} /> : <AgendaView events={events} />}
          </View>
        )}
      </View>
    </NexusScreen>
  );
}
