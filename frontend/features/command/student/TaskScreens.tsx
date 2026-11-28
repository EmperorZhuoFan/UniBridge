import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  CircleAlert,
  FolderKanban,
  Pencil,
  SearchX,
  Target,
  Trash2,
  TriangleAlert,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { EmptyState, Segmented, SelectField } from "@/components/ui";
import {
  TODAY,
  priorityMeta,
  taskStatusOrder,
  taskStatusMeta,
  type Priority,
  type TaskStatus,
} from "@/features/command/student/data";
import { dueInfo, withWeekday } from "@/features/command/student/date";
import { DeleteSheet, PriorityDot, StatusPill } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Option, Pressable, Text, TextInput, View } from "@/components/native";

export function TaskDetailScreen({ preset }: { preset: string }) {
  const { ws, sel, go, back, setTaskStatus, deleteTask, toast } = useCommand();
  const t = ws.tasks.find((x) => x.id === sel.taskId);
  const [confirm, setConfirm] = useState(preset === "taskDelete" || preset === "taskDeleteFailed");
  const [failed, setFailed] = useState(preset === "taskDeleteFailed");
  const [sending, setSending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!t)
    return (
      <AuthLayout onBack={() => back()} headerTitle="Task">
        <View className="pt-10">
          <EmptyState icon={SearchX} title="Task not found">
            It may have been deleted. Go back to your tasks.
          </EmptyState>
        </View>
      </AuthLayout>
    );

  const project = ws.projects.find((p) => p.id === t.projectId);
  const goals = ws.goals.filter(
    (g) => g.taskIds.includes(t.id) || (t.projectId && g.projectIds.includes(t.projectId)),
  );
  const due = dueInfo(t.due, t.status === "done");

  function remove() {
    if (sending) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      if (preset === "taskDeleteFailed" && !sentOnce.current) {
        sentOnce.current = true;
        setSending(false);
        setFailed(true);
        return;
      }
      deleteTask(t!.id);
      toast("Task deleted");
      back();
    }, 900);
  }
  const sentOnce = useRef(false);

  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle="Task"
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
              onPress={() => go("taskForm", { taskId: t.id })}
              icon={<Pencil className="size-[18px]" aria-hidden />}
            >
              Edit task
            </Button>
          </View>
        }
      >
        <View className="pt-1">
          <View className="flex flex-wrap items-center gap-2">
            <StatusPill status={t.status} />
            <PriorityDot priority={t.priority} />
          </View>
          <Text
            className={`mt-3 text-[22px] leading-7 font-bold tracking-tight ${t.status === "done" ? "text-slate-400 line-through" : "text-slate-900"}`}
          >
            {t.title}
          </Text>
        </View>

        <View className="mt-5">
          <Text className="mb-1.5 text-[13px] font-medium text-slate-700">Status</Text>
          <Segmented<TaskStatus>
            label="Task status"
            value={t.status}
            onChange={(s) => {
              setTaskStatus(t.id, s);
              toast(`Marked ${taskStatusMeta[s].label.toLowerCase()}`);
            }}
            options={taskStatusOrder.map((s) => ({ id: s, label: taskStatusMeta[s].label }))}
          />
        </View>

        <View className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-3.5">
          <View className="flex items-start gap-3 py-3 text-[14px]">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
            <View className="w-24 shrink-0 text-slate-500">Due date</View>
            <View className="min-w-0 flex-1">
              <Text className="font-medium text-slate-900">
                {t.due ? withWeekday(t.due) : "No due date"}
              </Text>
              {t.due && (
                <Text className={`ml-2 text-[12.5px] font-semibold ${due.tone}`}>{due.text}</Text>
              )}
            </View>
          </View>
          <View className="flex items-start gap-3 py-3 text-[14px]">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
            <View className="w-24 shrink-0 text-slate-500">Priority</View>
            <View className="font-medium">
              <Text className={priorityMeta[t.priority].text}>
                {priorityMeta[t.priority].label}
              </Text>
            </View>
          </View>
          <View className="flex items-start gap-3 py-3 text-[14px]">
            <FolderKanban className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
            <View className="w-24 shrink-0 text-slate-500">Project</View>
            <View className="min-w-0 flex-1">
              {project ? (
                <Pressable
                  onPress={() => go("project", { projectId: project.id })}
                  className="text-left font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  {project.name}
                </Pressable>
              ) : (
                <Text className="text-slate-400">None</Text>
              )}
            </View>
          </View>
        </View>

        <View className="mt-6" aria-label="Description">
          <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
            Description
          </Text>
          <View className="mt-2.5 rounded-2xl bg-slate-50 p-3.5 text-[14px] leading-[22px] text-slate-700">
            {t.description || <Text className="text-slate-400">No description added.</Text>}
          </View>
        </View>

        {goals.length > 0 && (
          <View className="mt-6" aria-label="Linked goals">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Supports goals
            </Text>
            <View className="mt-2.5 space-y-2">
              {goals.map((g) => (
                <View key={g.id}>
                  <Pressable
                    onPress={() => go("goal", { goalId: g.id })}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left text-[14px] font-semibold text-slate-800 hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <Target className="size-4 text-brand-600" aria-hidden />
                    {g.title}
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        )}
      </AuthLayout>

      {confirm && (
        <DeleteSheet
          title="Delete this task?"
          name={t.title}
          failed={failed}
          sending={sending}
          onConfirm={remove}
          onClose={() => setConfirm(false)}
        >
          It will be removed from your project, calendar and goals. This can’t be undone.
        </DeleteSheet>
      )}
    </>
  );
}

type Errors = { title?: string; description?: string; due?: string };
const DESC_MAX = 500;

function validate(title: string, description: string, due: string): Errors {
  const e: Errors = {};
  const t = title.trim();
  if (!t) e.title = "Give the task a title.";
  else if (t.length < 3) e.title = "Use at least 3 characters.";
  else if (t.length > 100) e.title = "Keep the title under 100 characters.";
  if (description.length > DESC_MAX)
    e.description = `Keep the description under ${DESC_MAX} characters.`;
  if (due && Number.isNaN(Date.parse(due))) e.due = "Enter a valid date.";
  return e;
}

export function TaskFormScreen({ preset }: { preset: string }) {
  const { ws, sel, back, saveTask, deleteTask, toast } = useCommand();
  const existing = ws.tasks.find((t) => t.id === sel.taskId);
  const filled = preset === "taskFormFilled" || preset === "taskFormSaving";
  const [title, setTitle] = useState(
    existing?.title ??
      (filled ? "Submit lab report for CS 352" : preset === "taskFormErrors" ? "Re" : ""),
  );
  const [description, setDescription] = useState(
    existing?.description ??
      (filled ? "Include the scheduling results table and the discussion questions." : ""),
  );
  const [due, setDue] = useState(existing?.due ?? (filled ? "2025-11-28" : ""));
  const [priority, setPriority] = useState<Priority>(
    existing?.priority ?? (filled ? "high" : "medium"),
  );
  const [status, setStatus] = useState<TaskStatus>(existing?.status ?? "pending");
  const [projectId, setProjectId] = useState(existing?.projectId ?? sel.prefill?.projectId ?? "");
  const [errors, setErrors] = useState<Errors>(() =>
    preset === "taskFormErrors" ? validate("Re", "", "") : {},
  );
  const [showErrors, setShowErrors] = useState(preset === "taskFormErrors");
  const [saving, setSaving] = useState(preset === "taskFormSaving");
  const [confirm, setConfirm] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const titleRef = useRef<TextInputRef>(null);

  const recheck = (t = title, d = description, du = due) =>
    showErrors && setErrors(validate(t, d, du));
  const count = Object.keys(errors).length;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setShowErrors(true);
    const errs = validate(title, description, due);
    setErrors(errs);
    if (errs.title) return titleRef.current?.focus();
    if (errs.description || errs.due) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      saveTask(
        {
          title: title.trim(),
          description: description.trim(),
          due,
          priority,
          status,
          projectId: projectId || undefined,
        },
        existing?.id,
      );
      toast(existing ? "Task updated" : "Task created");
      back();
    }, 700);
  }

  return (
    <>
      <AuthLayout
        onBack={() => back()}
        headerTitle={existing ? "Edit task" : "New task"}
        onSubmit={submit}
        footer={
          <Button type="submit" loading={saving} loadingText="Saving…">
            {existing ? "Save changes" : "Create task"}
          </Button>
        }
      >
        {showErrors && count > 0 && (
          <View className="mb-5 mt-1">
            <Alert tone="error" title="Please fix the highlighted fields">
              {count === 1 ? "One field needs" : `${count} fields need`} your attention.
            </Alert>
          </View>
        )}
        <View disabled={saving} className="min-w-0 space-y-5 pt-1">
          <TextField
            ref={titleRef}
            label="Title *"
            placeholder="e.g. Finish Assignment 3"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              recheck(text);
            }}
            error={errors.title}
          />
          <View>
            <Text
              className="mb-1.5 block text-[13px] font-medium text-slate-700"
            >
              Description <Text className="font-normal text-slate-400">(optional)</Text>
            </Text>
            <TextInput
              multiline numberOfLines={4}
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                recheck(title, text);
              }}
              placeholder="Details, links or steps"
              className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-3 text-[15px] leading-[22px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${errors.description ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
            />
            <View className="mt-1 flex justify-between text-[12.5px]">
              <Text className="text-red-600">{errors.description}</Text>
              <Text
                className={
                  description.length > DESC_MAX ? "font-semibold text-red-600" : "text-slate-400"
                }
              >
                {description.length}/{DESC_MAX}
              </Text>
            </View>
          </View>
          <TextField
            label="Due date"
            type="date"
            value={due}
            onChangeText={(text) => {
              setDue(text);
              recheck(title, description, text);
            }}
            error={errors.due}
            hint={
              due && due < TODAY && status !== "done" ? (
                <View className="flex items-center gap-1.5 text-amber-700">
                  <CircleAlert className="size-3.5" aria-hidden />
                  This date has passed. The task will show as overdue.
                </View>
              ) : (
                "Optional. Tasks without a date stay at the bottom of your list."
              )
            }
          />
          <View>
            <Text className="mb-1.5 text-[13px] font-medium text-slate-700">
              Priority
            </Text>
            <View role="radiogroup" className="grid grid-cols-3 gap-2">
              {(Object.keys(priorityMeta) as Priority[]).map((p) => (
                <Pressable
                  key={p}
                  role="radio"
                  aria-checked={priority === p}
                  onPress={() => setPriority(p)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${priority === p ? "border-brand-600 bg-brand-50/60 text-slate-900 ring-1 ring-brand-600" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  <View
                    className={`size-2.5 rounded-full ${priorityMeta[p].dot}`}
                    aria-hidden
                  />
                  {priorityMeta[p].label}
                </Pressable>
              ))}
            </View>
          </View>
          <View>
            <Text className="mb-1.5 text-[13px] font-medium text-slate-700">Status</Text>
            <Segmented<TaskStatus>
              label="Task status"
              value={status}
              onChange={setStatus}
              options={taskStatusOrder.map((s) => ({ id: s, label: taskStatusMeta[s].label }))}
            />
          </View>
          <SelectField
            label="Project (optional)"
            icon={FolderKanban}
            value={projectId}
            onChangeText={(text) => setProjectId(text)}
            hint="Link this task to one of your projects."
          >
            <Option value="">No project</Option>
            {ws.projects
              .filter((p) => p.status !== "completed" || p.id === projectId)
              .map((p) => (
                <Option key={p.id} value={p.id}>
                  {p.name}
                </Option>
              ))}
          </SelectField>
        </View>
        {existing && (
          <Pressable
            onPress={() => setConfirm(true)}
            className="mt-6 flex h-11 items-center gap-2 rounded-lg text-[14px] font-semibold text-red-600 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
          >
            <Trash2 className="size-4" aria-hidden />
            Delete task
          </Pressable>
        )}
      </AuthLayout>
      {confirm && existing && (
        <DeleteSheet
          title="Delete this task?"
          name={existing.title}
          onConfirm={() => {
            deleteTask(existing.id);
            toast("Task deleted");
            back(2);
          }}
          onClose={() => setConfirm(false)}
        >
          It will be removed from your project, calendar and goals. This can’t be undone.
        </DeleteSheet>
      )}
    </>
  );
}
