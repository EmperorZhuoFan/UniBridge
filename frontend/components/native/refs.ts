import type { ComponentRef } from "react";
import type { ScrollView as RNScrollView, TextInput as RNTextInput, View as RNView } from "react-native";

/** Instance types for refs (`useRef<TextInputRef>(null)`), replacing the DOM element types. */
export type TextInputRef = ComponentRef<typeof RNTextInput>;
export type ViewRef = ComponentRef<typeof RNView>;
export type ScrollViewRef = ComponentRef<typeof RNScrollView>;
