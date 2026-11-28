import type { Course } from "@/features/professor/data";
import { Text } from "@/components/native";

export * from "@/components/ui";

export function CourseCode({ course }: { course: Course }) {
  return (
    <Text className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${course.tint}`}>
      {course.code}
    </Text>
  );
}
