import { useEffect, useRef } from "react";
import { BackHandler } from "react-native";

/**
 * Android hardware back / dismiss gesture (the native counterpart of pressing Escape).
 * The handler is only registered while `active` is true; returning nothing consumes the event.
 */
export function useBackPress(handler: () => void, active = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      ref.current();
      return true;
    });
    return () => sub.remove();
  }, [active]);
}
