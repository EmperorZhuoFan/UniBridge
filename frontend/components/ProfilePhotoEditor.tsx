import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Camera } from "@/components/icons";
import { Avatar } from "@/components/app";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";
import { ApiError, NetworkError } from "@/services/api/client";
import { removeProfilePhoto, updateProfilePhoto } from "@/services/auth";

const MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BASE64_LENGTH = 2_800_000;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = error.detail as { detail?: unknown } | undefined;
    return typeof detail?.detail === "string"
      ? detail.detail
      : "Could not save your profile photo. Please try again.";
  }
  if (error instanceof NetworkError) return "Could not reach UniBridge. Check your connection.";
  return error instanceof Error ? error.message : "Could not update your profile photo.";
}

export function ProfilePhotoEditor({
  size = 96,
  ring = false,
  showHint = true,
}: {
  size?: number;
  ring?: boolean;
  showHint?: boolean;
}) {
  const { user, updateUser } = useSession();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function pickPhoto() {
    if (saving) return;
    setError("");

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("Allow photo-library access to choose a profile photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.65,
        base64: true,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const mimeType = asset.mimeType ?? "image/jpeg";
      if (!MIME_TYPES.includes(mimeType)) {
        setError("Choose a JPG, PNG, or WebP image.");
        return;
      }
      if (!asset.base64 || asset.base64.length > MAX_BASE64_LENGTH) {
        setError("Choose an image smaller than 2 MB.");
        return;
      }

      setSaving(true);
      updateUser(
        await updateProfilePhoto(`data:${mimeType};base64,${asset.base64}`),
      );
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function clearPhoto() {
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      updateUser(await removeProfilePhoto());
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View className="items-center">
      <View className="relative">
        <Avatar
          src={user?.profilePhoto ? { uri: user.profilePhoto } : undefined}
          size={size}
          ring={ring}
        />
        <Pressable
          onPress={pickPhoto}
          disabled={saving}
          aria-label="Change profile photo"
          className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full bg-brand-700 text-white ring-4 ring-white hover:bg-brand-800 focus-visible:ring-brand-200 focus-visible:outline-none disabled:opacity-60"
        >
          <Camera className="size-4" aria-hidden />
        </Pressable>
      </View>
      {showHint && (
        <Text className="mt-3 text-center text-[13px] text-slate-500">
          {saving ? "Saving photo…" : "JPG, PNG, or WebP · up to 2 MB"}
        </Text>
      )}
      {user?.profilePhoto && (
        <Pressable
          onPress={clearPhoto}
          disabled={saving}
          className="mt-1 rounded px-2 py-1 text-[13px] font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-60"
        >
          Remove photo
        </Pressable>
      )}
      {showHint && saving && !user?.profilePhoto ? (
        <Text className="mt-3 text-center text-[13px] text-slate-500">Saving photo…</Text>
      ) : null}
      {error ? (
        <Text role="alert" className="mt-2 text-center text-[12.5px] text-red-600">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
