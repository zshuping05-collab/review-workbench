export type ExtractionItem = {
  studyId: string;
  sourceRecordId: string;
  sourceTitle: string;
  studyLabel: string;
  designType: string | null;
  sampleSize: number | null;
  outcomeName: string;
  preferredEffectSize: string;
  arm1Label: string | null;
  arm1N: number | null;
  arm1Events: number | null;
  arm1Mean: number | null;
  arm1Sd: number | null;
  arm2Label: string | null;
  arm2N: number | null;
  arm2Events: number | null;
  arm2Mean: number | null;
  arm2Sd: number | null;
  analysisReady: boolean;
};

export type ExtractionSummaryResponse = {
  items: ExtractionItem[];
  readyCount: number;
  blockedCount: number;
};

export type ExtractionSuggestionResponse = {
  sourceRecordId: string;
  studyLabel: string;
  designType: string | null;
  sampleSize: number | null;
  outcomeName: string | null;
  preferredEffectSize: string | null;
  arm1Label: string | null;
  arm2Label: string | null;
};
