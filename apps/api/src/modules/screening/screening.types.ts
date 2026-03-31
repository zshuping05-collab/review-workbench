export type ScreeningItem = {
  sourceRecordId: string;
  title: string;
  abstract: string | null;
  year: number | null;
  dedupeStatus: string;
  aiRecommendation: "include" | "exclude" | "maybe";
  aiSuggestionReason: string;
  titleAbstractDecision: {
    decision: string;
    exclusionReasonCode: string | null;
    rationale: string | null;
  } | null;
  fullTextDecision: {
    decision: string;
    exclusionReasonCode: string | null;
    rationale: string | null;
  } | null;
};

export type PrismaSummary = {
  imported: number;
  titleAbstractIncluded: number;
  titleAbstractExcluded: number;
  titleAbstractMaybe: number;
  fullTextIncluded: number;
  fullTextExcluded: number;
  fullTextMaybe: number;
};

export type ScreeningSummaryResponse = {
  items: ScreeningItem[];
  prisma: PrismaSummary;
};

export type ScreeningDecisionResponse = {
  id: string;
  projectId: string;
  sourceRecordId: string;
  stage: string;
  decision: string;
  exclusionReasonCode: string | null;
  rationale: string | null;
  updatedAt: Date;
};
