import type { ScrollViewRef, SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import {
  CalendarClock,
  Check,
  CircleCheck,
  FolderPlus,
  ListChecks,
  ListPlus,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  TriangleAlert,
} from "@/components/icons";
import { BackButton, SafeTop } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { describeChange, reply, suggestedPrompts, type Change, type Proposal } from "@/features/command/student/ai";
import { newId } from "@/features/command/student/data";
import { useCommand, type ChatMsg } from "@/features/command/student/workspace";
import { Form, Pressable, Text, TextInput, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const MAX = 300;

export function AssistantScreen({ preset }: { preset: string }) {
  const { user } = useSession();
  const { ws, chat, setChat, back, go, applyProposal, toast } = useCommand();
  const [thinking, setThinking] = useState(preset === "aiThinking");
  const [text, setText] = useState("");
  const [review, setReview] = useState<{ msgId: string } | undefined>();
  const [picked, setPicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const end = useRef<ScrollViewRef>(null);
  const seeded = useRef(false);
  const wsRef = useRef(ws);
  wsRef.current = ws;

  // Review-panel presets stage a conversation the first time the screen opens.
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    const stage = (prompt: string, errored = false) => {
      const r = reply(prompt, wsRef.current);
      const ai: ChatMsg = errored
        ? {
            id: newId("m"),
            role: "ai",
            text: "I couldn’t build that plan right now. Nothing was changed. Try again in a moment.",
            error: true,
          }
        : { id: newId("m"), role: "ai", text: r.text, bullets: r.bullets, proposal: r.proposal };
      return [{ id: newId("m"), role: "user" as const, text: prompt }, ai];
    };
    if (chat.length) return;
    if (
      preset === "aiPlan" ||
      preset === "aiConfirm" ||
      preset === "aiApplyFailed" ||
      preset === "aiApplied"
    ) {
      const msgs = stage("Plan my day");
      if (preset === "aiApplied" && msgs[1].proposal) {
        applyProposal(msgs[1].proposal.changes);
        msgs[1].proposal = {
          ...msgs[1].proposal,
          status: "applied",
          appliedCount: msgs[1].proposal.changes.length,
        };
      }
      setChat(() => msgs);
      if ((preset === "aiConfirm" || preset === "aiApplyFailed") && msgs[1].proposal) {
        setReview({ msgId: msgs[1].id });
        setPicked(msgs[1].proposal.changes.map((c) => c.cid));
        setFailed(preset === "aiApplyFailed");
      }
    } else if (preset === "aiOverdue") setChat(() => stage("What’s overdue?"));
    else if (preset === "aiBreakdown") setChat(() => stage("Break down my Finals Revision Plan"));
    else if (preset === "aiAdjust") setChat(() => stage("My MATH 220 quiz moved to Friday"));
    else if (preset === "aiError") setChat(() => stage("Plan my week", true));
    else if (preset === "aiThinking")
      setChat(() => [{ id: newId("m"), role: "user", text: "Plan my week" }]);
  }, [preset, chat.length, setChat, applyProposal]);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    end.current?.scrollToEnd({ animated: true });
  }, [chat.length, thinking]);

  function ask(prompt: string) {
    const q = prompt.trim();
    if (!q || thinking) return;
    setChat((m) => [...m, { id: newId("m"), role: "user", text: q }]);
    setText("");
    setThinking(true);
    timer.current = setTimeout(() => {
      const r = reply(q, wsRef.current);
      setChat((m) => [
        ...m,
        { id: newId("m"), role: "ai", text: r.text, bullets: r.bullets, proposal: r.proposal },
      ]);
      setThinking(false);
    }, 1100);
  }

  function retry() {
    const lastUser = [...chat].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setChat((m) => m.filter((x) => !x.error));
    ask(lastUser.text);
  }

  const reviewMsg = chat.find((m) => m.id === review?.msgId);
  const proposal = reviewMsg?.proposal;

  function setProposal(msgId: string, patch: Partial<Proposal>) {
    setChat((m) =>
      m.map((x) =>
        x.id === msgId && x.proposal ? { ...x, proposal: { ...x.proposal, ...patch } } : x,
      ),
    );
  }

  function confirmApply() {
    if (!proposal || !review || sending) return;
    const changes = proposal.changes.filter((c) => picked.includes(c.cid));
    if (!changes.length) return;
    setFailed(false);
    setSending(true);
    timer.current = setTimeout(() => {
      if (preset === "aiApplyFailed" && !tried.current) {
        tried.current = true;
        setSending(false);
        setFailed(true);
        return;
      }
      applyProposal(changes);
      setProposal(review.msgId, { status: "applied", appliedCount: changes.length });
      setChat((m) => [
        ...m,
        {
          id: newId("m"),
          role: "ai",
          text: `Done. I applied ${changes.length} ${changes.length === 1 ? "change" : "changes"} to your workspace. You can review them in your calendar and tasks, and change anything you like.`,
          applied: true,
        },
      ]);
      toast(`${changes.length} ${changes.length === 1 ? "change" : "changes"} applied`);
      setSending(false);
      setReview(undefined);
    }, 1000);
  }
  const tried = useRef(false);

  return (
    <View className="relative flex min-h-0 flex-1 flex-col bg-slate-50">
      <View className="shrink-0 border-b border-slate-200 bg-white">
        <SafeTop />
        <View className="flex h-14 items-center gap-2 px-4">
          <BackButton onClick={() => back()} label="Back" />
          <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
            <Sparkles className="size-[18px]" aria-hidden />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-[16px] leading-5 font-semibold text-slate-900">Assistant</Text>
            <View className="flex items-center gap-1 text-[12px] text-slate-500">
              <Lock className="size-3" aria-hidden />
              Private to you
            </View>
          </View>
          {chat.length > 0 && (
            <Pressable
              onPress={() => {
                setChat(() => []);
                setThinking(false);
              }}
              aria-label="Start a new conversation"
              className="grid size-11 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <RotateCcw className="size-5" aria-hidden />
            </Pressable>
          )}
        </View>
      </View>

      <View
        ref={end}
        className="min-h-0 flex-1 overflow-y-auto px-5 py-4"
        role="log"
        aria-label="Conversation"
      >
        {chat.length === 0 && !thinking ? (
          <View className="animate-[fade-in_0.3s_ease-out]">
            <View className="rounded-2xl rounded-tl-md border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
              <Text className="text-[15px] leading-6 font-semibold text-slate-900">
                Hi {user?.fullName.trim().split(/\s+/)[0] || "there"}, how can I help you plan?
              </Text>
              <Text className="mt-1.5 text-[13.5px] leading-5 text-slate-600">
                I can see only your own tasks, projects and calendar. I’ll suggest changes, but
                nothing is applied until you review and confirm it.
              </Text>
            </View>
            <Text className="mt-5 mb-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Try asking
            </Text>
            <View className="space-y-2">
              {suggestedPrompts.map((p) => (
                <View key={p.id}>
                  <Pressable
                    onPress={() => ask(p.label)}
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left text-[14.5px] font-medium text-slate-800 transition-colors hover:border-brand-300 hover:bg-brand-50/40 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <PromptIcon id={p.icon} />
                    {p.label}
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View className="space-y-4">
            {chat.map((m) => (
              <View key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-2.5"}>
                {m.role === "ai" && (
                  <View
                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${m.error ? "bg-red-50 text-red-600" : "bg-brand-100 text-brand-700"}`}
                  >
                    {m.error ? (
                      <TriangleAlert className="size-4" aria-hidden />
                    ) : (
                      <Sparkles className="size-4" aria-hidden />
                    )}
                  </View>
                )}
                {m.role === "user" ? (
                  <View className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-[14.5px] leading-5 text-white">
                    {m.text}
                  </View>
                ) : (
                  <View className="min-w-0 max-w-[92%] space-y-2.5">
                    <View
                      className={`rounded-2xl rounded-tl-md border px-3.5 py-3 ${m.error ? "border-red-200 bg-red-50/60" : "border-slate-200 bg-white"}`}
                    >
                      <Text className="text-[14.5px] leading-[22px] text-slate-800">{m.text}</Text>
                      {m.bullets && m.bullets.length > 0 && (
                        <View className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2.5">
                          {m.bullets.map((b) => (
                            <View
                              key={b}
                              className="flex gap-2 text-[13.5px] leading-5 text-slate-700"
                            >
                              <View
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400"
                                aria-hidden
                              />
                              {b}
                            </View>
                          ))}
                        </View>
                      )}
                      {m.error && (
                        <Pressable
                          onPress={retry}
                          className="mt-3 flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-[13.5px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                        >
                          <RotateCcw className="size-4" aria-hidden />
                          Try again
                        </Pressable>
                      )}
                      {m.applied && (
                        <View className="mt-2.5 flex flex-wrap gap-2 border-t border-slate-100 pt-2.5">
                          <Pressable
                            onPress={() => go("calendar")}
                            className="h-9 rounded-lg bg-slate-100 px-3 text-[13px] font-semibold text-slate-800 hover:bg-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                          >
                            View calendar
                          </Pressable>
                          <Pressable
                            onPress={() => go("tasks")}
                            className="h-9 rounded-lg bg-slate-100 px-3 text-[13px] font-semibold text-slate-800 hover:bg-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                          >
                            View tasks
                          </Pressable>
                        </View>
                      )}
                    </View>
                    {m.proposal && (
                      <ProposalCard
                        proposal={m.proposal}
                        onReview={() => {
                          setReview({ msgId: m.id });
                          setPicked(m.proposal!.changes.map((c) => c.cid));
                          setFailed(false);
                        }}
                        onDismiss={() => setProposal(m.id, { status: "dismissed" })}
                        wsTasks={ws}
                      />
                    )}
                  </View>
                )}
              </View>
            ))}
            {thinking && (
              <View className="flex gap-2.5" aria-label="The assistant is thinking">
                <View className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Sparkles className="size-4" aria-hidden />
                </View>
                <View
                  className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3.5"
                  role="status"
                >
                  {[0, 1, 2].map((i) => (
                    <BounceDot key={i} delay={i * 150} />
                  ))}
                  <Text className="sr-only">Thinking…</Text>
                </View>
              </View>
            )}
          </View>
        )}
      </View>

      <View className="shrink-0 border-t border-slate-200 bg-white pb-8">
        {chat.length > 0 && (
          <View
            aria-label="Suggested prompts"
            className="flex gap-2 overflow-x-auto px-4 pt-2.5 [scrollbar-width:none]"
          >
            {suggestedPrompts.map((p) => (
              <View key={p.id} className="shrink-0">
                <Pressable
                  disabled={thinking}
                  onPress={() => ask(p.label)}
                  className="h-9 rounded-full border border-slate-200 bg-white px-3.5 text-[13px] font-medium whitespace-nowrap text-slate-700 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50"
                >
                  {p.label}
                </Pressable>
              </View>
            ))}
          </View>
        )}
        <Form
          onSubmit={(e: SubmitEvent) => {
            e.preventDefault();
            ask(text);
          }}
          className="flex items-center gap-2 px-4 pt-2.5"
        >
          <Text className="sr-only">
            Message the assistant
          </Text>
          <TextInput
            value={text}
            maxLength={MAX}
            disabled={thinking}
            onChangeText={(text) => setText(text)}
            placeholder={thinking ? "Thinking…" : "Ask about your plan"}
            autoComplete="off"
            className="h-12 min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-4 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
          />
          <Pressable
            type="submit"
            disabled={!text.trim() || thinking}
            aria-label="Send"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-700 text-white transition-colors hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none disabled:bg-slate-200 disabled:text-slate-400"
          >
            <Send className="size-5" aria-hidden />
          </Pressable>
        </Form>
      </View>

      {review && proposal && (
        <Sheet
          title="Review changes"
          titleId="ai-review"
          dismissible={!sending}
          onClose={() => setReview(undefined)}
          footer={
            <View className="space-y-2.5">
              <Button
                onPress={confirmApply}
                loading={sending}
                loadingText="Applying…"
                disabled={picked.length === 0}
                icon={<Check className="size-[18px]" aria-hidden />}
              >
                {failed
                  ? "Try again"
                  : `Apply ${picked.length} ${picked.length === 1 ? "change" : "changes"}`}
              </Button>
              <Button variant="secondary" disabled={sending} onPress={() => setReview(undefined)}>
                Cancel
              </Button>
            </View>
          }
        >
          <Text className="text-[13.5px] leading-5 text-slate-600">
            <Text className="font-semibold text-slate-900">{proposal.title}.</Text> Nothing changes
            until you confirm. Untick anything you don’t want.
          </Text>
          {failed && (
            <Alert tone="error" title="Changes not applied">
              Something went wrong, so nothing in your workspace was changed. Try again, or cancel.
            </Alert>
          )}
          <View className="space-y-2">
            {proposal.changes.map((c) => {
              const d = describeChange(c, ws);
              const on = picked.includes(c.cid);
              return (
                <View key={c.cid}>
                  <Pressable
                    role="checkbox"
                    aria-checked={on}
                    disabled={sending}
                    onPress={() =>
                      setPicked((l) => (on ? l.filter((x) => x !== c.cid) : [...l, c.cid]))
                    }
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-600 bg-brand-50/40 ring-1 ring-brand-600" : "border-slate-200 bg-white"}`}
                  >
                    <View
                      aria-hidden
                      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3.5} />}
                    </View>
                    <View className="min-w-0 flex-1">
                      <View className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-slate-500 uppercase">
                        <KindIcon kind={d.kind} />
                        {d.kind === "event"
                          ? "Calendar"
                          : d.kind === "task"
                            ? "New task"
                            : "Update task"}
                      </View>
                      <Text className="mt-0.5 block text-[14px] leading-5 font-semibold text-slate-900">
                        {d.title}
                      </Text>
                      <Text className="block text-[12.5px] leading-[18px] text-slate-500">
                        {d.detail}
                      </Text>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </Sheet>
      )}
    </View>
  );
}

function PromptIcon({ id }: { id: string }) {
  const Icon =
    id === "day" || id === "week"
      ? CalendarClock
      : id === "overdue"
        ? TriangleAlert
        : id === "breakdown"
          ? FolderPlus
          : id === "adjust"
            ? RotateCcw
            : ListChecks;
  return (
    <View className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
      <Icon className="size-[18px]" aria-hidden />
    </View>
  );
}

function KindIcon({ kind }: { kind: "task" | "event" | "update" }) {
  const Icon = kind === "event" ? CalendarClock : kind === "task" ? ListPlus : ListChecks;
  return <Icon className="size-3.5" aria-hidden />;
}

function ProposalCard({
  proposal: p,
  onReview,
  onDismiss,
  wsTasks,
}: {
  proposal: Proposal;
  onReview: () => void;
  onDismiss: () => void;
  wsTasks: Parameters<typeof describeChange>[1];
}) {
  const shown = p.changes.slice(0, 3);
  return (
    <View
      className={`rounded-2xl border p-3.5 ${p.status === "pending" ? "border-brand-200 bg-brand-50/50" : "border-slate-200 bg-white"}`}
    >
      <View className="flex items-center justify-between gap-2">
        <Text className="text-[14.5px] leading-5 font-semibold text-slate-900">{p.title}</Text>
        {p.status === "pending" ? (
          <View className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-800">
            Suggestion
          </View>
        ) : p.status === "applied" ? (
          <View className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
            <CircleCheck className="size-3" aria-hidden />
            Applied
          </View>
        ) : (
          <View className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            Dismissed
          </View>
        )}
      </View>
      <Text className="mt-0.5 text-[13px] text-slate-600">{p.summary}</Text>
      <View className="mt-2.5 space-y-1.5">
        {shown.map((c: Change) => {
          const d = describeChange(c, wsTasks);
          return (
            <View
              key={c.cid}
              className="rounded-lg bg-white/80 px-2.5 py-2 text-[12.5px] leading-[17px] ring-1 ring-slate-200/70"
            >
              <Text className="block truncate font-semibold text-slate-800">{d.title}</Text>
              <Text className="block truncate text-slate-500">{d.detail}</Text>
            </View>
          );
        })}
        {p.changes.length > shown.length && (
          <View className="px-1 text-[12.5px] text-slate-500">
            +{p.changes.length - shown.length} more
          </View>
        )}
      </View>
      {p.status === "pending" && (
        <View className="mt-3 flex gap-2">
          <Button className="h-11 flex-1 text-[14px]" onPress={onReview}>
            Review & apply
          </Button>
          <Button variant="secondary" className="h-11 w-auto text-[14px]" onPress={onDismiss}>
            Not now
          </Button>
        </View>
      )}
      {p.status === "applied" && (
        <Text className="mt-2.5 text-[12.5px] text-emerald-800">
          {p.appliedCount} of {p.changes.length} {p.changes.length === 1 ? "change" : "changes"}{" "}
          applied.
        </Text>
      )}
    </View>
  );
}

/** Typing indicator dot (the web version used the `bounce` keyframes with a staggered delay). */
function BounceDot({ delay }: { delay: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(-5, { duration: 300 }), withTiming(0, { duration: 300 }), withTiming(0, { duration: 400 })), -1),
    );
  }, [delay, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#cbd5e1" }, style]} />;
}
