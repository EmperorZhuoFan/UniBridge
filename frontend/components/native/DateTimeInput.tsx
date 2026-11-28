import { useState } from "react";
import { Modal, Platform, Pressable as RNPressable, View as RNView } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pressable } from "./Pressable";
import { Text } from "./Text";
import { TextInput } from "./TextInput";

type Mode = "date" | "time";

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `YYYY-MM-DD` / `HH:MM` strings (the same values the web inputs produced) <-> Date. */
function parse(value: string | undefined, mode: Mode): Date {
  const d = new Date();
  if (!value) return d;
  if (mode === "date") {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  } else {
    const m = /^(\d{2}):(\d{2})$/.exec(value);
    if (m) d.setHours(+m[1], +m[2], 0, 0);
  }
  return d;
}
const format = (d: Date, mode: Mode) =>
  mode === "date"
    ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    : `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function display(value: string | undefined, mode: Mode): string {
  if (!value) return "";
  const d = parse(value, mode);
  if (mode === "date") return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const h = d.getHours();
  return `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? "AM" : "PM"}`;
}

export type DateTimeInputProps = {
  mode: Mode;
  /** Earliest selectable date (YYYY-MM-DD). */
  min?: string;
  value?: string;
  onChangeText?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
};

/** Native date/time picker field: Android dialog, iOS bottom sheet, text entry on web. */
export function DateTimeInput({ mode, min, value, onChangeText, disabled, placeholder, className }: DateTimeInputProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(() => parse(value, mode));
  const insets = useSafeAreaInsets();

  if (Platform.OS === "web") {
    return (
      <TextInput
        value={value}
        onChangeText={onChangeText}
        disabled={disabled}
        placeholder={placeholder ?? (mode === "date" ? "YYYY-MM-DD" : "HH:MM")}
        className={className}
      />
    );
  }

  const launch = () => {
    const current = parse(value, mode);
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: current,
        mode,
        minimumDate: min ? parse(min, "date") : undefined,
        is24Hour: false,
        onChange: (e, d) => {
          if (e.type === "set" && d) onChangeText?.(format(d, mode));
        },
      });
    } else {
      setDraft(current);
      setOpen(true);
    }
  };

  const shown = display(value, mode);
  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={launch}
        aria-label={shown ? `${mode === "date" ? "Date" : "Time"}: ${shown}` : `Choose ${mode}`}
        className={`${className ?? ""} justify-center`}
      >
        <Text className={`text-[15px] ${shown ? (disabled ? "text-slate-400" : "text-slate-900") : "text-slate-400"}`} numberOfLines={1}>
          {shown || placeholder || (mode === "date" ? "Select date" : "Select time")}
        </Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <RNPressable style={{ flex: 1, backgroundColor: "rgba(2,6,23,0.45)" }} onPress={() => setOpen(false)} />
        <RNView
          style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingBottom: insets.bottom + 12,
          }}
        >
          <RNView style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16 }}>
            <Pressable onPress={() => setOpen(false)} className="h-10 justify-center">
              <Text className="text-[15px] font-semibold text-slate-500">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onChangeText?.(format(draft, mode));
                setOpen(false);
              }}
              className="h-10 justify-center"
            >
              <Text className="text-[15px] font-semibold text-brand-700">Done</Text>
            </Pressable>
          </RNView>
          <DateTimePicker
            value={draft}
            mode={mode}
            minimumDate={min ? parse(min, "date") : undefined}
            display="spinner"
            themeVariant="light"
            onChange={(_, d) => d && setDraft(d)}
          />
        </RNView>
      </Modal>
    </>
  );
}
