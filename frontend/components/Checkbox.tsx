import { Check } from "@/components/icons";
import { Pressable, Text, View } from "@/components/native";

export function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onPress={() => onChange(!checked)}
      className="flex min-h-11 items-center gap-2.5"
    >
      <View
        aria-hidden
        className={`grid size-5 place-items-center rounded-md border ${checked ? "border-brand-700 bg-brand-700" : "border-slate-300 bg-white"}`}
      >
        {checked && <Check className="size-3.5 text-white" strokeWidth={3} />}
      </View>
      <Text className="text-[14px] text-slate-700">{label}</Text>
    </Pressable>
  );
}
