import { Children, Fragment, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { Modal, Pressable as RNPressable, ScrollView, View as RNView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

type OptionProps = { value?: string; disabled?: boolean; children?: ReactNode };
type GroupProps = { label: string; children?: ReactNode };

/** Declarative option marker, mirrors <option>. Rendered by <Select>, never on its own. */
export function Option(_props: OptionProps): null {
  return null;
}
/** Declarative group marker, mirrors <optgroup>. */
export function OptGroup(_props: GroupProps): null {
  return null;
}

type Entry =
  | { kind: "option"; value: string; label: string; disabled?: boolean }
  | { kind: "group"; label: string };

const textOf = (n: ReactNode): string =>
  Children.toArray(n)
    .map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : ""))
    .join("");

function collect(children: ReactNode, out: Entry[] = []): Entry[] {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const el = c as ReactElement<OptionProps & GroupProps>;
    if (el.type === Option) {
      const label = textOf(el.props.children);
      out.push({ kind: "option", value: el.props.value ?? label, label, disabled: el.props.disabled });
    } else if (el.type === OptGroup) {
      out.push({ kind: "group", label: el.props.label });
      collect(el.props.children, out);
    } else if (el.type === Fragment) collect(el.props.children, out);
  });
  return out;
}

export type SelectProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
  placeholder?: string;
  required?: boolean;
};

/** Native picker: a pressable field that opens an option sheet (counterpart of <select>). */
export function Select({ value, onValueChange, disabled, className, children, ...rest }: SelectProps) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const entries = collect(children);
  const current = entries.find((e) => e.kind === "option" && e.value === value) as
    | Extract<Entry, { kind: "option" }>
    | undefined;
  return (
    <>
      <Pressable
        role="combobox"
        aria-label={rest["aria-label"] ?? rest.placeholder}
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={className}
      >
        <Text numberOfLines={1} className="flex-1">
          {current?.label ?? ""}
        </Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <RNPressable style={{ flex: 1, backgroundColor: "rgba(2,6,23,0.45)" }} onPress={() => setOpen(false)} />
        <RNView
          style={{
            maxHeight: "70%",
            backgroundColor: "#fff",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingBottom: insets.bottom + 12,
          }}
        >
          <RNView style={{ alignItems: "center", paddingTop: 10, paddingBottom: 6 }}>
            <RNView style={{ width: 40, height: 6, borderRadius: 3, backgroundColor: "#cbd5e1" }} />
          </RNView>
          <ScrollView keyboardShouldPersistTaps="handled">
            {entries.map((e, i) =>
              e.kind === "group" ? (
                <Text key={`g${i}`} className="px-5 pb-1 pt-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  {e.label}
                </Text>
              ) : (
                <Pressable
                  key={`o${i}`}
                  disabled={e.disabled}
                  onPress={() => {
                    onValueChange?.(e.value);
                    setOpen(false);
                  }}
                  className="min-h-[48px] flex-row items-center justify-between px-5 active:bg-slate-50 disabled:opacity-40"
                >
                  <Text className={`text-[15px] ${e.value === value ? "font-semibold text-brand-800" : "text-slate-800"}`}>
                    {e.label}
                  </Text>
                  {e.value === value ? <Check size={18} color="#263687" strokeWidth={2.5} /> : null}
                </Pressable>
              ),
            )}
          </ScrollView>
        </RNView>
      </Modal>
    </>
  );
}
