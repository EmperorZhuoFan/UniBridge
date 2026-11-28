import { useCallback } from "react";
import * as DocumentPicker from "expo-document-picker";

export type PickedFile = { name: string; size: number };

/**
 * Opens the system document picker (native counterpart of `<input type="file">`).
 * Resolves to the chosen files' name and byte size; empty when cancelled.
 */
export function useFilePicker(options: { multiple?: boolean; types?: string[] } = {}) {
  const { multiple = false, types } = options;
  return useCallback(async (): Promise<PickedFile[]> => {
    const res = await DocumentPicker.getDocumentAsync({
      multiple,
      copyToCacheDirectory: false,
      type: types ?? "*/*",
    });
    if (res.canceled) return [];
    return res.assets.map((a) => ({ name: a.name, size: a.size ?? 0 }));
  }, [multiple, types]);
}
