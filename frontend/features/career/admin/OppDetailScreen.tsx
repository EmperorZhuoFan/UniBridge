import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Archive,
  CalendarClock,
  CircleAlert,
  Hourglass,
  Lock,
  Paperclip,
  Pencil,
  Send,
  ShieldCheck,
  Users,
  FileText,
  ImageIcon,
  TriangleAlert,
  Check,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { EmptyState, ErrorState } from "@/components/ui";
import { Card } from "@/components/app";
import {
  appStatusMeta,
  appStatusOrder,
  dateLabel,
  deadlineDays,
  formatLabel,
  missingFields,
  oppStatusMeta,
  outOfScopeOpp,
  type AdminApplication,
  type AdminOpp,
} from "@/features/career/admin/data";
import { CategoryTag, OppStatusBadge } from "@/features/career/admin/ui";
import { Pressable, Text, View } from "@/components/native";

export type ManageAction = "publish" | "close" | "archive";

const copy: Record<
  ManageAction,
  { title: string; confirm: string; icon: typeof Send; points: (n: number) => string[] }
> = {
  publish: {
    title: "Publish this opportunity?",
    confirm: "Publish now",
    icon: Send,
    points: () => [
      "Visible to all students immediately.",
      "Applications open until the deadline.",
      "You can edit, close or archive it later.",
    ],
  },
  close: {
    title: "Close applications?",
    confirm: "Close applications",
    icon: Lock,
    points: (n) => [
      "Students can no longer apply. It stays visible, marked Closed.",
      `${n} ${n === 1 ? "application stays" : "applications stay"} available to review.`,
      "You can archive it afterwards.",
    ],
  },
  archive: {
    title: "Archive this opportunity?",
    confirm: "Archive",
    icon: Archive,
    points: (n) => [
      "Hidden from students and from the default list.",
      `${n} ${n === 1 ? "application is" : "applications are"} kept read-only for records.`,
      "Archiving can’t be undone from this screen.",
    ],
  },
};

const done: Record<ManageAction, string> = {
  publish: "Opportunity published",
  close: "Applications closed",
  archive: "Opportunity archived",
};
export const actionToast = done;

export function OppDetailScreen({
  preset,
  opp,
  applications,
  onBack,
  onEdit,
  onViewApplications,
  onAction,
}: {
  preset: string;
  opp?: AdminOpp;
  applications: AdminApplication[];
  onBack: () => void;
  onEdit: () => void;
  onViewApplications: () => void;
  onAction: (a: ManageAction) => void;
}) {
  const initialAction: ManageAction | undefined =
    preset === "confirmPublish"
      ? "publish"
      : preset === "confirmClose" || preset === "actionFailed" || preset === "actionSending"
        ? "close"
        : preset === "confirmArchive"
          ? "archive"
          : undefined;
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "detailLoading" ? "loading" : preset === "detailError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [action, setAction] = useState<ManageAction | undefined>(initialAction);
  const [sending, setSending] = useState(preset === "actionSending");
  const [failed, setFailed] = useState(preset === "actionFailed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function confirm() {
    if (!action || sending) return;
    setFailed(false);
    setSending(true);
    const a = action;
    timer.current = setTimeout(() => {
      onAction(a);
      setSending(false);
      setAction(undefined);
    }, 1100);
  }

  if (!opp)
    return (
      <AuthLayout onBack={onBack} headerTitle="Opportunity">
        <View className="pt-10">
          <EmptyState icon={Hourglass} title="Opportunity not found">
            It may have been removed. Go back to Opportunities.
          </EmptyState>
        </View>
      </AuthLayout>
    );

  const missing = opp.status === "draft" ? missingFields(opp) : [];
  const mine = applications.filter((a) => a.oppId === opp.id);
  const n = deadlineDays(opp);
  const footer =
    state !== "ready" ? undefined : opp.status === "draft" ? (
      <View className="space-y-2">
        {missing.length > 0 && (
          <View className="flex items-start gap-2 text-[13px] leading-[18px] text-amber-800">
            <TriangleAlert className="mt-px size-4 shrink-0" aria-hidden />
            Complete {missing.join(", ")} to publish.
          </View>
        )}
        <View className="flex gap-3">
          <Button variant="secondary" className="flex-1" onPress={onEdit}>
            {missing.length ? "Complete draft" : "Edit"}
          </Button>
          <Button
            className="flex-[1.2]"
            disabled={missing.length > 0}
            onPress={() => setAction("publish")}
          >
            Publish
          </Button>
        </View>
      </View>
    ) : opp.status === "published" ? (
      <View className="flex gap-3">
        <Button
          variant="secondary"
          className="flex-1"
          onPress={onEdit}
          icon={<Pencil className="size-[18px]" aria-hidden />}
        >
          Edit
        </Button>
        <Button className="flex-[1.4]" onPress={() => setAction("close")}>
          Close applications
        </Button>
      </View>
    ) : opp.status === "closed" ? (
      <View className="flex gap-3">
        <Button variant="secondary" className="flex-1" onPress={onViewApplications}>
          Applications
        </Button>
        <Button
          className="flex-1"
          onPress={() => setAction("archive")}
          icon={<Archive className="size-[18px]" aria-hidden />}
        >
          Archive
        </Button>
      </View>
    ) : (
      <Button variant="secondary" onPress={onViewApplications}>
        View applications (read-only)
      </Button>
    );

  return (
    <>
      <AuthLayout onBack={onBack} headerTitle={opp.id} footer={footer}>
        {state === "loading" ? (
          <View
            className="animate-pulse space-y-4 pt-3"
            role="status"
            aria-label="Loading opportunity"
          >
            <View className="h-6 w-28 rounded-full bg-slate-200/80" />
            <View className="h-7 w-full rounded-md bg-slate-200/80" />
            <View className="h-7 w-2/3 rounded-md bg-slate-200/80" />
            <View className="h-40 rounded-2xl bg-slate-100" />
            <View className="h-28 rounded-2xl bg-slate-100" />
          </View>
        ) : state === "error" ? (
          <View className="pt-6">
            <ErrorState
              title="Couldn’t load this opportunity"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                timer.current = setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              Check your connection and try again.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out]">
            <View className="pt-1">
              <View className="flex flex-wrap items-center gap-2">
                <OppStatusBadge status={opp.status} size="md" />
                <CategoryTag id={opp.category} />
              </View>
              <Text className="mt-2 text-[13px] text-slate-500">{oppStatusMeta[opp.status].blurb}</Text>
              <Text className="mt-3 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
                {opp.title || "Untitled opportunity"}
              </Text>
              <Text className="mt-1 text-[14px] text-slate-600">{opp.org || "No organization yet"}</Text>
              <View className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-semibold text-brand-800">
                <ShieldCheck className="size-3.5" aria-hidden />
                Managed by {opp.unit}
              </View>
            </View>

            {missing.length > 0 && (
              <View className="mt-4">
                <Alert tone="warning" title="This draft isn’t ready to publish">
                  Still needed: {missing.join(", ")}.
                </Alert>
              </View>
            )}
            {opp.status === "published" && n !== undefined && n <= 3 && n >= 0 && (
              <View className="mt-4">
                <Alert
                  tone="warning"
                  title={n === 0 ? "Closes today" : `Closes in ${n} ${n === 1 ? "day" : "days"}`}
                >
                  {
                    applications.filter((a) => a.oppId === opp.id && a.status === "submitted")
                      .length
                  }{" "}
                  applications are still waiting for review.
                </Alert>
              </View>
            )}

            {/* Dates */}
            <View aria-label="Publication and dates" className="mt-5">
              <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                Dates
              </Text>
              <View className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-3.5">
                <DateRow label="Created" value={dateLabel(opp.createdOn)} />
                <DateRow
                  label="Published"
                  value={opp.publishedOn ? dateLabel(opp.publishedOn) : "Not published yet"}
                  muted={!opp.publishedOn}
                />
                <DateRow
                  label="Deadline"
                  strong
                  value={
                    opp.deadline ? (
                      <Text>
                        {dateLabel(opp.deadline)}
                        {n !== undefined && n >= 0 && opp.status !== "archived" && (
                          <Text
                            className={`ml-2 text-[12.5px] ${n <= 2 && opp.status === "published" ? "text-red-600" : n <= 7 && opp.status === "published" ? "text-amber-700" : "text-slate-500"}`}
                          >
                            {n === 0 ? "today" : `${n} days left`}
                          </Text>
                        )}
                      </Text>
                    ) : (
                      <Text className="text-red-600">Not set</Text>
                    )
                  }
                />
                {opp.closedOn && (
                  <DateRow
                    label="Closed"
                    value={`${dateLabel(opp.closedOn)} · ${opp.closedHow ?? ""}`}
                  />
                )}
                {opp.archivedOn && <DateRow label="Archived" value={dateLabel(opp.archivedOn)} />}
                <DateRow label="Last updated" value={dateLabel(opp.updatedOn)} />
              </View>
            </View>

            {/* Applications */}
            {opp.status !== "draft" && (
              <View aria-label="Applications" className="mt-6">
                <View className="flex items-center justify-between">
                  <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                    Applications
                  </Text>
                </View>
                <Card className="mt-2.5 p-4">
                  <View className="flex items-baseline gap-2">
                    <Text className="text-[28px] leading-8 font-bold tracking-tight tabular-nums">
                      {mine.length}
                    </Text>
                    <Text className="text-[13.5px] text-slate-500">received</Text>
                  </View>
                  {mine.length > 0 ? (
                    <>
                      <View
                        className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-100"
                        aria-hidden
                      >
                        {appStatusOrder.map((s) => (
                          <Text
                            key={s}
                            className={appStatusMeta[s].dot}
                            style={{
                              width: `${(mine.filter((a) => a.status === s).length / mine.length) * 100}%`,
                            }}
                          />
                        ))}
                      </View>
                      <View className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-slate-600">
                        {appStatusOrder
                          .filter((s) => mine.some((a) => a.status === s))
                          .map((s) => (
                            <View key={s} className="flex items-center gap-1.5">
                              <View
                                className={`size-2 rounded-full ${appStatusMeta[s].dot}`}
                                aria-hidden
                              />
                              {mine.filter((a) => a.status === s).length} {appStatusMeta[s].label}
                            </View>
                          ))}
                      </View>
                      <Pressable
                        onPress={onViewApplications}
                        className="mt-3 flex h-10 items-center gap-1.5 rounded-lg text-[14px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <Users className="size-4" aria-hidden />
                        Review applications
                      </Pressable>
                    </>
                  ) : (
                    <Text className="mt-1 text-[13.5px] text-slate-500">No applications yet.</Text>
                  )}
                </Card>
              </View>
            )}

            {/* Content */}
            <View className="mt-6 space-y-4">
              <Block title="Short description">
                <View className="text-[14.5px] leading-[22px] text-slate-700">
                  {opp.summary || <Empty />}
                </View>
              </Block>
              <Block title="Full details">
                {opp.details ? (
                  <View className="space-y-3 text-[14.5px] leading-[22px] text-slate-700">
                    {opp.details.split(/\n\n+/).map((p) => (
                      <Text key={p}>{p}</Text>
                    ))}
                  </View>
                ) : (
                  <Empty />
                )}
              </Block>
              <Block title="Eligibility requirements">
                {opp.eligibility ? (
                  <View className="space-y-2">
                    {opp.eligibility
                      .split("\n")
                      .filter(Boolean)
                      .map((e) => (
                        <View
                          key={e}
                          className="flex items-start gap-2.5 text-[14px] leading-5 text-slate-700"
                        >
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-brand-600"
                            strokeWidth={3}
                            aria-hidden
                          />
                          {e}
                        </View>
                      ))}
                  </View>
                ) : (
                  <Empty />
                )}
              </Block>
              <Block title="Required skills">
                {opp.skills.length ? (
                  <View className="flex flex-wrap gap-2">
                    {opp.skills.map((s) => (
                      <View
                        key={s}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-700"
                      >
                        {s}
                      </View>
                    ))}
                  </View>
                ) : (
                  <Empty />
                )}
              </Block>
              <Block title="Format & location">
                <View className="flex items-center gap-2 text-[14px] text-slate-700">
                  <CalendarClock className="size-4 text-slate-400" aria-hidden />
                  <Text className="font-semibold">{formatLabel[opp.format]}</Text>
                  {opp.location && <Text className="text-slate-500">· {opp.location}</Text>}
                </View>
              </Block>
              <Block title="Application instructions">
                {opp.instructions ? (
                  <View className="space-y-2.5">
                    {opp.instructions
                      .split("\n")
                      .filter(Boolean)
                      .map((s, i) => (
                        <View key={s} className="flex gap-3 text-[14px] leading-5 text-slate-700">
                          <View className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">
                            {i + 1}
                          </View>
                          <Text className="pt-0.5">{s}</Text>
                        </View>
                      ))}
                  </View>
                ) : (
                  <Empty />
                )}
              </Block>
              <Block
                title={`Attachments${opp.attachments.length ? ` (${opp.attachments.length})` : ""}`}
              >
                {opp.attachments.length ? (
                  <View className="space-y-2">
                    {opp.attachments.map((f) => (
                      <View
                        key={f.name}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                      >
                        <View
                          className={`grid size-10 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-slate-200 ${f.kind === "pdf" ? "text-rose-500" : "text-slate-500"}`}
                        >
                          {f.kind === "pdf" ? (
                            <FileText className="size-5" aria-hidden />
                          ) : (
                            <ImageIcon className="size-5" aria-hidden />
                          )}
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="block truncate text-[13.5px] font-semibold text-slate-800">
                            {f.name}
                          </Text>
                          <Text className="block text-[12px] text-slate-500">{f.size}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View className="flex items-center gap-2 text-[13.5px] text-slate-500">
                    <Paperclip className="size-4" aria-hidden />
                    No image or document attached.
                  </View>
                )}
              </Block>
            </View>
          </View>
        )}
      </AuthLayout>

      {action && (
        <Sheet
          title={copy[action].title}
          titleId="manage-title"
          dismissible={!sending}
          onClose={() => setAction(undefined)}
          footer={
            <View className="space-y-2.5">
              <Button
                onPress={confirm}
                loading={sending}
                loadingText="Working…"
                icon={(() => {
                  const I = copy[action].icon;
                  return <I className="size-[18px]" aria-hidden />;
                })()}
              >
                {failed ? "Try again" : copy[action].confirm}
              </Button>
              <Button variant="secondary" disabled={sending} onPress={() => setAction(undefined)}>
                Cancel
              </Button>
            </View>
          }
        >
          {failed && (
            <Alert tone="error" title="That didn’t go through">
              We couldn’t reach the server. Nothing was changed. Try again in a moment.
            </Alert>
          )}
          <View className="rounded-2xl border border-slate-200 p-3.5">
            <View className="flex items-center gap-2">
              <CategoryTag id={opp.category} />
              <OppStatusBadge status={opp.status} />
            </View>
            <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">{opp.title}</Text>
            <Text className="text-[12.5px] text-slate-500">{opp.org}</Text>
          </View>
          <View className="space-y-2 text-[13.5px] leading-5 text-slate-600">
            {copy[action].points(mine.length).map((p) => (
              <View key={p} className="flex gap-2">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                {p}
              </View>
            ))}
          </View>
        </Sheet>
      )}
    </>
  );
}

function DateRow({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <View className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
      <View className="shrink-0 text-slate-500">{label}</View>
      <View
        className={`min-w-0 text-right ${strong ? "font-bold text-slate-900" : muted ? "text-slate-400" : "font-medium text-slate-900"}`}
      >
        {value}
      </View>
    </View>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="p-4">
      <Text className="text-[15px] font-semibold text-slate-900">{title}</Text>
      <View className="mt-2.5">{children}</View>
    </Card>
  );
}

function Empty() {
  return <Text className="text-[13.5px] text-slate-400">Not provided yet</Text>;
}

/** Shown when the opportunity belongs to a unit outside the admin's scope. */
export function OppNoAccessScreen({ onBack }: { onBack: () => void }) {
  return (
    <AuthLayout
      onBack={onBack}
      headerTitle={outOfScopeOpp.id}
      footer={<Button onPress={onBack}>Back to opportunities</Button>}
    >
      <View className="pt-10">
        <EmptyState icon={Lock} title="Outside your scope">
          {outOfScopeOpp.title} is managed by {outOfScopeOpp.unit}. You can only view and manage
          opportunities and applications from Career Services Office and Student Activities Office.
        </EmptyState>
      </View>
    </AuthLayout>
  );
}
