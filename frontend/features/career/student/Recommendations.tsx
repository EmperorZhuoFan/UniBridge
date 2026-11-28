import { useEffect, useState } from "react";
import { Sparkles } from "@/components/icons";
import { Button } from "@/components/Button";
import { Text, View } from "@/components/native";
import {
  fetchOpportunityRecommendations,
  type OpportunityRecommendation,
} from "@/services/student/careerService";

export function Recommendations({ enabled = true }: { enabled?: boolean }) {
  const [items, setItems] = useState<OpportunityRecommendation[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">(
    enabled ? "loading" : "ready",
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setState("loading");
    fetchOpportunityRecommendations()
      .then((recommendations) => {
        if (!active) return;
        setItems(recommendations);
        setState("ready");
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
  }, [enabled, attempt]);

  return (
    <View className="px-5" aria-label="Recommended opportunities">
      <View className="mb-2.5 flex items-center gap-2">
        <Sparkles className="size-4 text-brand-700" aria-hidden />
        <Text className="text-[16px] font-semibold tracking-tight text-slate-900">
          Best-fit opportunities
        </Text>
      </View>
      <View className="space-y-2.5">
        {!enabled ? (
          <Text className="rounded-xl border border-slate-200 bg-white p-3.5 text-[13px] leading-5 text-slate-600">
            Connect to the live UniBridge API to get personalized matches.
          </Text>
        ) : state === "loading" ? (
          <View
            className="rounded-xl border border-slate-200 bg-white p-3.5"
            role="status"
          >
            <Text className="text-[13px] text-slate-500">
              Checking your profile against open opportunities…
            </Text>
          </View>
        ) : state === "error" ? (
          <View
            className="rounded-xl border border-red-200 bg-red-50 p-3.5"
            role="alert"
          >
            <Text className="text-[13px] text-red-800">
              Couldn’t load your matches. Check your connection and try again.
            </Text>
            <Button
              variant="secondary"
              className="mt-2 h-9 w-auto"
              onPress={() => setAttempt((value) => value + 1)}
            >
              Retry
            </Button>
          </View>
        ) : items.length === 0 ? (
          <Text className="rounded-xl border border-slate-200 bg-white p-3.5 text-[13px] leading-5 text-slate-600">
            No strong matches yet. Add skills and interests to your profile, or
            check back when more opportunities are posted.
          </Text>
        ) : (
          items.map((item) => (
            <View
              key={item.opportunity_id}
              className="rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <View className="flex items-start justify-between gap-3">
                <View className="min-w-0 flex-1">
                  <Text className="text-[14px] font-semibold text-slate-900">
                    {item.title}
                  </Text>
                  <Text className="mt-0.5 text-[12.5px] text-slate-500">
                    {item.provider} · {item.type}
                  </Text>
                </View>
                <View className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-800">
                  {item.match_score}% match
                </View>
              </View>
              {item.matched_skills.length > 0 && (
                <Text className="mt-2 text-[12px] text-slate-600">
                  Matching skills: {item.matched_skills.join(", ")}
                </Text>
              )}
              <Text className="mt-1 text-[11px] text-slate-400">
                {item.method.startsWith("demo_")
                  ? "Demo ML prediction · trained on sample data"
                  : "Based on your saved skills and interests"}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
