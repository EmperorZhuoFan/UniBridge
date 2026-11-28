import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";

/** Lifts content above the iOS software keyboard (Android resizes the window itself). */
export function KeyboardShell({ children, className = "flex-1" }: { children: ReactNode; className?: string }) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className={className}>
      {children}
    </KeyboardAvoidingView>
  );
}
