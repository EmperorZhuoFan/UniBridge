import { useState, type ReactNode, type Ref } from "react";
import type { TextInputRef } from "@/components/native";
import { CircleAlert, Eye, EyeOff, Lock, type LucideIcon } from "@/components/icons";
import { DateTimeInput, Pressable, Text, TextInput, View, type TextInputProps } from "@/components/native";

/** Web-style input kinds, mapped to keyboard/secure-entry props for the native TextInput. */
type FieldType = "text" | "email" | "tel" | "password" | "number" | "url" | "search" | "date" | "time";

type TextFieldProps = Omit<TextInputProps, "ref"> & {
  label: string;
  id?: string;
  /** Earliest selectable value for date fields (YYYY-MM-DD). */
  min?: string;
  required?: boolean;
  type?: FieldType;
  icon?: LucideIcon;
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
  ref?: Ref<TextInputRef>;
};

const typeProps = (type?: FieldType): Partial<TextInputProps> => {
  switch (type) {
    case "password":
      return { secureTextEntry: true, autoCapitalize: "none", autoCorrect: false };
    case "email":
      return { keyboardType: "email-address", autoCapitalize: "none", autoCorrect: false };
    case "tel":
      return { keyboardType: "phone-pad" };
    case "number":
      return { keyboardType: "numeric" };
    case "url":
      return { keyboardType: "url", autoCapitalize: "none", autoCorrect: false };
    default:
      return {};
  }
};

export function TextField({
  label,
  type,
  icon: Icon,
  error,
  hint,
  trailing,
  disabled,
  ref,
  id: _id,
  min,
  required: _required,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">{label}</Text>
      <View
        className={`group flex h-[52px] items-center gap-2.5 rounded-[10px] border px-3.5 ${
          disabled
            ? "border-slate-200 bg-slate-50"
            : error
              ? `border-red-500 bg-white ${focused ? "ring-4 ring-red-100" : ""}`
              : focused
                ? "border-brand-600 bg-white ring-4 ring-brand-100"
                : "border-slate-300 bg-white"
        }`}
      >
        {Icon && (
          <Icon
            aria-hidden
            className={`size-[18px] shrink-0 ${error ? "text-red-500" : focused ? "text-brand-600" : "text-slate-400"}`}
          />
        )}
        {type === "date" || type === "time" ? (
          <DateTimeInput
            mode={type}
            min={min}
            value={rest.value}
            onChangeText={rest.onChangeText}
            placeholder={rest.placeholder}
            disabled={disabled}
            className="h-full min-w-0 flex-1 bg-transparent"
          />
        ) : (
        <TextInput
          ref={ref}
          disabled={disabled}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 disabled:text-slate-400"
          {...typeProps(type)}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        )}
        {trailing}
      </View>
      {error ? (
        <View className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600">
          <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </View>
      ) : hint ? (
        <View className="mt-1.5 text-[13px] leading-[18px] text-slate-500">{hint}</View>
      ) : null}
    </View>
  );
}

export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <TextField
      icon={Lock}
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          disabled={props.disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-selected={visible}
          className="-mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-slate-500 active:bg-slate-100"
        >
          <Icon className="size-[18px]" aria-hidden />
        </Pressable>
      }
    />
  );
}
