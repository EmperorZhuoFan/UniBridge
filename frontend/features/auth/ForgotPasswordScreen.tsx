import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import { CircleUserRound, KeyRound, MailCheck } from "@/components/icons";
import { AuthLayout, ScreenTitle } from "@/components/AuthLayout";
import { Button, TextLink } from "@/components/Button";
import { Alert, IconBadge, Toast } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { UNKNOWN_ID, maskDestination, validateIdentifier } from "@/features/auth/validation";
import { Text, View } from "@/components/native";

export type ForgotPreset = "default" | "missing" | "notFound" | "loading" | "sent";

const RESEND_SECONDS = 30;

const steps = [
  "Enter the email or ID linked to your university account.",
  "Open the reset link we email you. It expires in 30 minutes.",
  "Create a new password and sign in again.",
];

export function ForgotPasswordScreen({
  preset = "default",
  initialIdentifier = "",
  onBack,
  onOpenLink,
}: {
  preset?: ForgotPreset;
  initialIdentifier?: string;
  onBack: () => void;
  onOpenLink: () => void;
}) {
  const [identifier, setIdentifier] = useState(
    preset === "notFound"
      ? UNKNOWN_ID
      : ["loading", "sent"].includes(preset)
        ? "l.haddad@unibridge.edu"
        : initialIdentifier,
  );
  const [submitted, setSubmitted] = useState(preset === "missing");
  const [error, setError] = useState(preset === "missing" ? validateIdentifier("") : undefined);
  const [notFound, setNotFound] = useState(preset === "notFound");
  const [status, setStatus] = useState<"idle" | "loading" | "sent">(
    preset === "loading" ? "loading" : preset === "sent" ? "sent" : "idle",
  );
  const inputRef = useRef<TextInputRef>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setSubmitted(true);
    const err = validateIdentifier(identifier);
    setError(err);
    if (err) return inputRef.current?.focus();
    setNotFound(false);
    setStatus("loading");
    timer.current = setTimeout(() => {
      if (identifier.trim() === UNKNOWN_ID) {
        setNotFound(true);
        setStatus("idle");
      } else setStatus("sent");
    }, 1200);
  }

  if (status === "sent")
    return (
      <LinkSent destination={maskDestination(identifier)} onBack={onBack} onOpenLink={onOpenLink} />
    );

  return (
    <AuthLayout
      onBack={onBack}
      onSubmit={submit}
      footer={
        <View className="space-y-4">
          <Button type="submit" loading={status === "loading"} loadingText="Sending link…">
            Send Reset Link
          </Button>
          <View className="text-center text-[14px] text-slate-600">
            Remembered it? <TextLink onPress={onBack}>Back to Login</TextLink>
          </View>
        </View>
      }
    >
      <View className="pt-2">
        <IconBadge icon={KeyRound} />
        <View className="mt-6">
          <ScreenTitle
            title="Forgot your password?"
            subtitle="No problem. We’ll email a secure reset link to the address registered with your university."
          />
        </View>
      </View>

      {notFound && (
        <View className="mt-6">
          <Alert tone="error" title="No account found">
            We couldn’t find an account for “{identifier.trim()}”. Check the details, or contact the
            IT Help Desk at ext. 4400.
          </Alert>
        </View>
      )}

      <View className="mt-6">
        <TextField
          ref={inputRef}
          label="University email or ID"
          icon={CircleUserRound}
          placeholder="name@unibridge.edu or 20231457"
          autoComplete="username"
          inputMode="email"
          value={identifier}
          disabled={status === "loading"}
          onChangeText={(text) => {
            setIdentifier(text);
            setNotFound(false);
            if (submitted) setError(validateIdentifier(text));
          }}
          error={error}
        />
      </View>

      <View
        className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
      >
        <Text
          className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase"
        >
          How it works
        </Text>
        <View className="mt-3 space-y-3">
          {steps.map((s, i) => (
            <View key={s} className="flex gap-3 text-[14px] leading-5 text-slate-700">
              <View className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-semibold text-brand-700 ring-1 ring-slate-200">
                {i + 1}
              </View>
              <Text className="pt-0.5">{s}</Text>
            </View>
          ))}
        </View>
      </View>
    </AuthLayout>
  );
}

function LinkSent({
  destination,
  onBack,
  onOpenLink,
}: {
  destination: string;
  onBack: () => void;
  onOpenLink: () => void;
}) {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <AuthLayout
      onBack={onBack}
      footer={
        <View className="space-y-3">
          <Button onPress={onOpenLink}>Open Email App</Button>
          <Button variant="secondary" onPress={onBack}>
            Back to Login
          </Button>
        </View>
      }
    >
      <View className="flex flex-col items-center pt-10 text-center">
        <IconBadge icon={MailCheck} tone="success" size="lg" />
        <Text className="mt-8 text-[26px] leading-8 font-bold tracking-tight">Check your email</Text>
        <Text className="mt-3 text-[15px] leading-6 text-slate-600">
          We sent a password reset link to
          {"\n"}
          <Text className="font-semibold text-slate-900">{destination}</Text>
        </Text>
        <Text className="mt-4 text-[14px] leading-6 text-slate-500">
          The link expires in 30 minutes. If you don’t see it, check your spam or junk folder.
        </Text>
        <View className="mt-6 text-[14px] text-slate-600">
          {seconds > 0 ? (
            <Text>
              Didn’t get it? Resend in{" "}
              <Text className="font-semibold tabular-nums">
                0:{String(seconds).padStart(2, "0")}
              </Text>
            </Text>
          ) : (
            <View>
              Didn’t get it?{" "}
              <TextLink
                onPress={() => {
                  setSeconds(RESEND_SECONDS);
                  setToast(true);
                }}
              >
                Resend link
              </TextLink>
            </View>
          )}
        </View>
      </View>
      {toast && <Toast>A new reset link is on its way.</Toast>}
    </AuthLayout>
  );
}
