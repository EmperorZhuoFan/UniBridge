import type { SubmitEvent, TextInputRef } from "@/components/native";
import { useRef, useState } from "react";
import { Fingerprint, LifeBuoy, UserRound } from "@/components/icons";
import { AuthLayout, ScreenTitle } from "@/components/AuthLayout";
import { Button, TextLink } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { PasswordField, TextField } from "@/components/Field";
import { LogoMark } from "@/components/Logo";
import { Text, View } from "@/components/native";
import { validateCode, validateIdentity } from "@/features/auth/validation";
import { AuthError, type AuthErrorCode } from "@/services/auth";

export type LoginPreset = "default" | "firstTime" | "missing" | "invalid" | "locked" | "loading";

type Errors = { identity?: string; code?: string; password?: string };
type Failure = Extract<AuthErrorCode, "invalid_credentials" | "account_locked" | "network" | "server">;

function validate(identity: string, code: string, password: string): Errors {
  return {
    identity: validateIdentity(identity),
    code: validateCode(code),
    password: password ? undefined : "Enter your password.",
  };
}

const toFailure = (e: unknown): Failure => {
  const c = e instanceof AuthError ? e.code : "server";
  return c === "invalid_credentials" || c === "account_locked" || c === "network" ? c : "server";
};

/**
 * The backend validates the institutional identifier, university code and password, and returns
 * the user's role; this screen only validates input format and reports the outcome.
 */
export function LoginScreen({
  preset = "default",
  onBack,
  onSubmit,
  onGetStarted,
}: {
  preset?: LoginPreset;
  onBack: () => void;
  /** Authenticates against the backend; rejects with AuthError on failure. */
  onSubmit: (credentials: { identity: string; code: string; password: string }) => Promise<void>;
  onGetStarted: () => void;
}) {
  const filled = ["invalid", "locked", "loading"].includes(preset);
  const [identity, setIdentity] = useState(filled ? "layla.haddad@unibridge.edu" : "");
  const [code, setCode] = useState(filled ? "20231457" : "");
  const [password, setPassword] = useState(filled ? "Password123!" : "");
  const [submitted, setSubmitted] = useState(preset === "missing");
  const [errors, setErrors] = useState<Errors>(preset === "missing" ? validate("", "", "") : {});
  const [loading, setLoading] = useState(preset === "loading");
  const [failure, setFailure] = useState<Failure | null>(
    preset === "invalid" ? "invalid_credentials" : preset === "locked" ? "account_locked" : null,
  );
  const idRef = useRef<TextInputRef>(null);
  const codeRef = useRef<TextInputRef>(null);
  const passwordRef = useRef<TextInputRef>(null);

  function update(field: "identity" | "code" | "password", value: string) {
    const next = { identity, code, password, [field]: value };
    if (field === "identity") setIdentity(value);
    else if (field === "code") setCode(value);
    else setPassword(value);
    if (failure === "invalid_credentials" || failure === "network") setFailure(null);
    if (submitted) setErrors(validate(next.identity, next.code, next.password));
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    setSubmitted(true);
    const errs = validate(identity, code, password);
    setErrors(errs);
    if (errs.identity) return idRef.current?.focus();
    if (errs.code) return codeRef.current?.focus();
    if (errs.password) return passwordRef.current?.focus();

    setFailure(null);
    setLoading(true);
    try {
      await onSubmit({ identity: identity.trim(), code: code.trim(), password });
    } catch (err) {
      setFailure(toFailure(err));
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      onBack={onBack}
      onSubmit={submit}
      footer={
        <View className="space-y-4">
          <Button type="submit" loading={loading} loadingText="Signing in…">
            Sign In
          </Button>
          <View className="flex items-center justify-center gap-1.5 text-[13px] text-slate-500">
            <LifeBuoy className="size-4" aria-hidden />
            Trouble signing in? IT Help Desk · ext. 4400
          </View>
        </View>
      }
    >
      <View className="pt-2">
        <LogoMark size={44} />
        <View className="mt-6">
          <ScreenTitle
            title="Welcome Back"
            subtitle="Sign in with your institutional email or full name, your university identification code, and your password."
          />
        </View>
      </View>

      <View className="mt-6 space-y-3 empty:hidden">
        {preset === "firstTime" && !failure && (
          <Alert tone="info" title="First time using UniBridge?">
            Students set up their account from the Getting Started screen. Staff and administrators
            sign in directly.
          </Alert>
        )}
        {failure === "invalid_credentials" && (
          <Alert tone="error" title="We couldn’t match these details">
            Check your email or full name, your identification code, and your password. They must
            match your university record.
          </Alert>
        )}
        {failure === "account_locked" && (
          <Alert tone="warning" title="Sign-in temporarily locked">
            Too many unsuccessful attempts. Try again in 15 minutes or contact the IT Help Desk.
          </Alert>
        )}
        {failure === "network" && (
          <Alert tone="error" title="Can’t reach UniBridge">
            Check your connection and try again.
          </Alert>
        )}
        {failure === "server" && (
          <Alert tone="error" title="Something went wrong on our side">
            Please try again in a moment.
          </Alert>
        )}
      </View>

      <View className="mt-6 space-y-4">
        <TextField
          ref={idRef}
          label="Institutional email or full name"
          icon={UserRound}
          placeholder="name@unibridge.edu or full name"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect={false}
          value={identity}
          onChangeText={(text) => update("identity", text)}
          error={errors.identity}
          disabled={loading}
        />
        <TextField
          ref={codeRef}
          label="University / entity ID code"
          icon={Fingerprint}
          placeholder="e.g. 20231457"
          autoCapitalize="characters"
          autoCorrect={false}
          value={code}
          onChangeText={(text) => update("code", text)}
          error={errors.code}
          hint="Your student, staff or administrator code, issued by the university."
          disabled={loading}
        />
        <PasswordField
          ref={passwordRef}
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChangeText={(text) => update("password", text)}
          error={errors.password}
          disabled={loading}
        />
      </View>

      <View className="mt-5 flex items-center justify-center gap-1">
        <Text className="text-[14px] text-slate-500">New student?</Text>
        <TextLink onPress={onGetStarted}>Set up your account</TextLink>
      </View>
    </AuthLayout>
  );
}
