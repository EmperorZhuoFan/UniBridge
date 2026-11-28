import { api } from "@/services/api/client";

export type OpportunityRecommendation = {
  opportunity_id: string;
  title: string;
  type: string;
  provider: string;
  deadline: string;
  match_score: number;
  matched_skills: string[];
  prediction: "match";
  method: string;
};

export function fetchOpportunityRecommendations(): Promise<
  OpportunityRecommendation[]
> {
  return api<OpportunityRecommendation[]>("/career/recommendations");
}
