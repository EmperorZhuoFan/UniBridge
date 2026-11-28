import { useMemo } from "react";
import { FormContext, type SubmitEvent } from "./context";
import { View, type BoxProps } from "./View";

export type FormProps = BoxProps & { onSubmit?: (e: SubmitEvent) => void };

/** Groups fields; submit buttons (`type="submit"`) and the keyboard's Done key call `onSubmit`. */
export function Form({ onSubmit, ...rest }: FormProps) {
  const value = useMemo(
    () => ({ submit: () => onSubmit?.({ preventDefault() {} }) }),
    [onSubmit],
  );
  return (
    <FormContext.Provider value={value}>
      <View {...rest} />
    </FormContext.Provider>
  );
}
