import campus from "@/assets/images/campus.jpg";
import { Button } from "@/components/Button";
import { SafeTop } from "@/components/AuthLayout";
import { LogoLockup } from "@/components/Logo";
import { Image, Text, View } from "@/components/native";

export function WelcomeScreen({
  onLogin,
  onGetStarted,
}: {
  onLogin: () => void;
  onGetStarted: () => void;
}) {
  return (
    <View className="relative flex h-full flex-col overflow-hidden bg-brand-950 text-white">
      <Image
        source={campus}
        alt=""
        className="absolute inset-x-0 top-0 h-[66%] w-full object-cover object-[60%_center]"
      />
      <View
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(14_20_51/0.45)_0%,rgb(14_20_51/0)_22%,rgb(14_20_51/0.15)_40%,rgb(14_20_51/0.92)_58%,var(--color-brand-950)_68%)]"
      />
      <SafeTop />
      <View className="relative mt-auto px-6 pb-9">
        <LogoLockup inverse />
        <Text className="mt-7 text-[30px] leading-[1.15] font-bold tracking-tight">
          Your whole university,
          {"\n"}
          one bridge away.
        </Text>
        <Text className="mt-3 text-[15px] leading-6 text-white/75">
          Requests, opportunities, and your personal assistant, connected for students, faculty, and
          staff.
        </Text>
        <View className="mt-8 space-y-3">
          <Button variant="inverse" onPress={onGetStarted}>
            Get Started
          </Button>
          <Button variant="inverseOutline" onPress={onLogin}>
            Login
          </Button>
        </View>
        <Text className="mt-6 text-center text-[12px] leading-5 text-white/55">
          By continuing, you agree to the{" "}
          <Text className="font-medium text-white/80 underline underline-offset-2">
            Terms of Use
          </Text>{" "}
          and{" "}
          <Text className="font-medium text-white/80 underline underline-offset-2">
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </View>
  );
}
