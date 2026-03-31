export type AnalysisReadyOutcome = {
  outcomeDefinitionId: string;
  outcomeName: string;
  preferredEffectSize: string;
  readyStudyCount: number;
};

export type AnalysisArtifactUrls = {
  forestPlot?: string;
  funnelPlot?: string;
};

export type AnalysisArtifactPaths = {
  forestPlot?: string;
  funnelPlot?: string;
};

export type AnalysisRunResponse = {
  id: string;
  outcomeDefinitionId: string;
  effectMeasure: string;
  modelType: string;
  status: string;
  result: {
    totalEffect: string;
    confidenceInterval: string;
    heterogeneity: string;
    includedStudies: number;
    engine?: string;
  };
  artifactUrls?: AnalysisArtifactUrls | null;
};

export type AnalysisSummaryResponse = {
  supportedMeasures: string[];
  supportedModels: string[];
  readyOutcomes: AnalysisReadyOutcome[];
  latestRun: AnalysisRunResponse | null;
};
