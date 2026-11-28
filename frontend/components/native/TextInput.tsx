import { forwardRef, useContext } from "react";
import { TextInput as RNTextInput, type TextInputProps as RNTextInputProps } from "react-native";
import type { TextInputRef } from "./refs";
import { FormContext } from "./context";
import { parseClasses } from "./tw";

export type TextInputProps = RNTextInputProps & {
  className?: string;
  disabled?: boolean;
};

/** Single/multi-line text entry: the native counterpart of `input` and `textarea`. */
export const TextInput = forwardRef<TextInputRef, TextInputProps>(function TextInput(
  { className, disabled, multiline, editable, onSubmitEditing, placeholderTextColor, ...rest },
  ref,
) {
  const form = useContext(FormContext);
  const parsed = parseClasses(className, "input");
  const t = parsed.text;
  let cls = parsed.className;
  if (!t.color) cls += " text-slate-900";
  if (!t.weight) cls += " font-inter-normal";
  if (!t.size) cls += " text-base";
  return (
    <RNTextInput
      ref={ref as never}
      textAlignVertical={multiline ? "top" : "center"}
      underlineColorAndroid="transparent"
      placeholderTextColor={placeholderTextColor ?? parsed.placeholder ?? "#94a3b8"}
      selectionColor="#3e54c0"
      cursorColor="#2f43a6"
      {...rest}
      multiline={multiline}
      editable={editable ?? !disabled}
      onSubmitEditing={onSubmitEditing ?? (!multiline && form ? form.submit : undefined)}
      className={cls}
    />
  );
});
