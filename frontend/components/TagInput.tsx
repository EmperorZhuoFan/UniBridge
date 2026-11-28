import { useState } from "react";
import { Plus } from "@/components/icons";
import { Chip } from "@/components/app";
import { Pressable, Text, TextInput, View } from "@/components/native";

export function TagInput({
  label,
  placeholder,
  items,
  disabled,
  onChange,
  max = 10,
}: {
  max?: number;
  label: string;
  placeholder: string;
  items: string[];
  disabled?: boolean;
  onChange: (v: string[]) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const id = `tag-${label.toLowerCase().replace(/\s+/g, "-")}`;

  function add() {
    const v = value.trim();
    if (!v) return;
    if (items.some((i) => i.toLowerCase() === v.toLowerCase()))
      return setError(`“${v}” is already added.`);
    if (items.length >= max) return setError(`You can add up to ${max} ${label.toLowerCase()}.`);
    onChange([...items, v]);
    setValue("");
    setError(undefined);
  }

  return (
    <View>
      <View className="mb-1.5 flex items-baseline justify-between">
        <Text className="text-[13px] font-medium text-slate-700">
          {label}
        </Text>
        <Text className="text-[12.5px] text-slate-400">
          {items.length}/{max}
        </Text>
      </View>
      <View className="flex gap-2">
        <TextInput
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChangeText={(text) => {
            setValue(text);
            setError(undefined);
          }}
          className={`h-12 min-w-0 flex-1 rounded-[10px] border px-3.5 text-[15px] outline-none transition placeholder:text-slate-400 focus:ring-4 ${error ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
        />
        <Pressable
          onPress={add}
          disabled={disabled || !value.trim()}
          aria-label={`Add ${label.toLowerCase()}`}
          className="grid size-12 shrink-0 place-items-center rounded-[10px] bg-brand-50 text-brand-700 hover:bg-brand-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:bg-slate-100 disabled:text-slate-400"
        >
          <Plus className="size-5" aria-hidden />
        </Pressable>
      </View>
      {error && (
        <Text className="mt-1.5 text-[13px] text-red-600">
          {error}
        </Text>
      )}
      {items.length > 0 ? (
        <View className="mt-3 flex flex-wrap gap-2">
          {items.map((s) => (
            <Chip
              key={s}
              onRemove={disabled ? undefined : () => onChange(items.filter((i) => i !== s))}
            >
              {s}
            </Chip>
          ))}
        </View>
      ) : (
        <Text className="mt-2 text-[13px] text-slate-400">No {label.toLowerCase()} added yet.</Text>
      )}
    </View>
  );
}
