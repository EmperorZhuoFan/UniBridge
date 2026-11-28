import { createContext } from "react";
import { ROOT_CTX, type TextCtx } from "./tw";

/** Text styles inherited from the nearest styled View/Pressable ancestor (RN doesn't cascade these). */
export const TextStyleContext = createContext<TextCtx>(ROOT_CTX);

/** True while rendering inside a <Text>; nested Text inherits natively. */
export const InTextContext = createContext(false);

export type SubmitEvent = { preventDefault: () => void };
export const FormContext = createContext<{ submit: () => void } | null>(null);
