import type { TextInputRef } from "@/components/native";
import type { SubmitEvent } from "@/components/native";
import { useEffect, useRef, useState } from "react";
import { Check, CircleCheck, LockKeyhole, ShieldCheck } from "@/components/icons";
import { AuthLayout, ScreenTitle } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Alert, IconBadge } from "@/components/Feedback";
import { PasswordField } from "@/components/Field";
import { passwordRules } from "@/features/auth/validation";
import { Pressable, Text, View } from "@/components/native";

export type ResetPreset = "default" | "weak" | "mismatch" | "expired" | "loading" | "success";

type Errors = { password?: string; confirm?: string };

function validate(password: string, confirm: string): Errors {
  const errs: Errors = {};
  if (!password) errs.password = "Create a new password.";
  else if (!passwordRules.every((r) => r.test(password)))
    errs.password = "Your password doesn’t meet all the requirements below.";
  if (!confirm) errs.confirm = "Re-enter your new password.";
  else if (confirm !== password) errs.confirm = "Passwords don’t match.";
  return errs;
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const strengthColors = [
  "bg-slate-200",
  "bg-red-500",
  "bg-amber-500",
  "bg-lime-500",
  "bg-emerald-500",
];
const strengthText = [
  "text-slate-500",
  "text-red-600",
  "text-amber-700",
  "text-lime-700",
  "text-emerald-700",
];

const presetValues: Record<ResetPreset, [string, string]> = {
  default: ["", ""],
  weak: ["bridge", ""],
  mismatch: ["Campus#2026", "Campus#2025"],
  expired: ["", ""],
  loading: ["Campus#2026", "Campus#2026"],
  success: ["", ""],
};

export function ResetPasswordScreen({
  preset = "default",
  onBackToLogin,
  onRequestNew,
}: {
  preset?: ResetPreset;
  onBackToLogin: () => void;
  onRequestNew: () => void;
}) {
  const [password, setPassword] = useState(presetValues[preset][0]);
  const [confirm, setConfirm] = useState(presetValues[preset][1]);
  const showErrors = preset === "weak" || preset === "mismatch";
  const [submitted, setSubmitted] = useState(showErrors);
  const [errors, setErrors] = useState<Errors>(showErrors ? validate(...presetValues[preset]) : {});
  const [status, setStatus] = useState<"idle" | "loading" | "success">(
    preset === "loading" ? "loading" : preset === "success" ? "success" : "idle",
  );
  const expired = preset === "expired";
  const pwRef = useRef<TextInputRef>(null);
  const confirmRef = useRef<TextInputRef>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const met = passwordRules.filter((r) => r.test(password)).length;
  const strength = password ? Math.max(met, 1) : 0;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (expired || status === "loading") return;
    setSubmitted(true);
    const errs = validate(password, confirm);
    setErrors(errs);
    if (errs.password) return pwRef.current?.focus();
    if (errs.confirm) return confirmRef.current?.focus();
    setStatus("loading");
    timer.current = setTimeout(() => setStatus("success"), 1300);
  }

  if (status === "success") return <ResetSuccess onBackToLogin={onBackToLogin} />;

  const disabled = expired || status === "loading";
  const matches = confirm.length > 0 && confirm === password && !errors.confirm;

  return (
    <AuthLayout
      onBack={onBackToLogin}
      onSubmit={submit}
      footer={
        <Button
          type="submit"
          loading={status === "loading"}
          loadingText="Updating password…"
          disabled={expired}
        >
          Reset Password
        </Button>
      }
    >
      <View className="pt-2">
        <IconBadge icon={LockKeyhole} />
        <View className="mt-6">
          <ScreenTitle
            title="Create a new password"
            subtitle="Choose a strong password you haven’t used before for your university account."
          />
        </View>
      </View>

      {expired && (
        <View className="mt-6">
          <Alert
            tone="error"
            title="This reset link has expired"
            action={
              <Pressable
                onPress={onRequestNew}
                className="rounded-md text-[14px] font-semibold text-red-700 underline underline-offset-4 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
              >
                Request a new link
              </Pressable>
            }
          >
            Reset links are valid for 30 minutes and can only be used once.
          </Alert>
        </View>
      )}

      <View className="mt-6 space-y-4">
        <View>
          <PasswordField
            ref={pwRef}
            label="New password"
            placeholder="Create a password"
            autoComplete="new-password"
            value={password}
            disabled={disabled}
            onChangeText={(text) => {
              setPassword(text);
              if (submitted) setErrors(validate(text, confirm));
            }}
            error={errors.password}
          />
          {!expired && (
            <View className="mt-3">
              <View className="flex items-center gap-3">
                <View className="flex flex-1 gap-1.5" aria-hidden>
                  {[1, 2, 3, 4].map((i) => (
                    <View
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${i <= strength ? strengthColors[strength] : "bg-slate-200"}`}
                    />
                  ))}
                </View>
                <View
                  className={`w-16 text-right text-[12px] font-semibold ${strengthText[strength]}`}
                >
                  {password ? strengthLabels[strength] : ""}
                  <Text className="sr-only">{password ? " password strength" : ""}</Text>
                </View>
              </View>
              <View className="mt-3 grid gap-2" aria-label="Password requirements">
                {passwordRules.map((r) => {
                  const ok = r.test(password);
                  return (
                    <View
                      key={r.id}
                      className={`flex items-center gap-2 text-[13px] ${ok ? "text-emerald-700" : "text-slate-500"}`}
                    >
                      <View
                        className={`grid size-4 place-items-center rounded-full transition-colors ${ok ? "bg-emerald-500 text-white" : "border border-slate-300"}`}
                      >
                        {ok && <Check className="size-2.5" strokeWidth={3.5} aria-hidden />}
                      </View>
                      {r.label}
                      <Text className="sr-only">{ok ? ", met" : ", not met"}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>
        <PasswordField
          ref={confirmRef}
          label="Confirm new password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={confirm}
          disabled={disabled}
          onChangeText={(text) => {
            setConfirm(text);
            if (submitted) setErrors(validate(password, text));
          }}
          error={errors.confirm}
          hint={
            matches ? (
              <View className="flex items-center gap-1.5 text-emerald-700">
                <CircleCheck className="size-3.5" aria-hidden />
                Passwords match
              </View>
            ) : undefined
          }
        />
      </View>
    </AuthLayout>
  );
}

function ResetSuccess({ onBackToLogin }: { onBackToLogin: () => void }) {
  return (
    <AuthLayout footer={<Button onPress={onBackToLogin}>Back to Login</Button>}>
      <View className="flex flex-col items-center pt-16 text-center">
        <IconBadge icon={ShieldCheck} tone="success" size="lg" />
        <Text className="mt-8 text-[26px] leading-8 font-bold tracking-tight">
          Password reset successful
        </Text>
        <Text className="mt-3 text-[15px] leading-6 text-slate-600">
          Your password has been updated. You can now sign in to UniBridge with your new password.
        </Text>
        <View className="mt-8 w-full text-left">
          <Alert tone="info" title="Signed out of other devices">
            For your security, any other active sessions have been ended.
          </Alert>
        </View>
      </View>
    </AuthLayout>
  );
}
