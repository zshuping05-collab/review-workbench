export type ProjectListItem = {
  id: string;
  title: string;
  reviewType: string;
  domain: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ProjectListResponse = {
  items: ProjectListItem[];
};

export type ReviewQuestionResponse = {
  frameworkType: string;
  population: string | null;
  interventionOrExposure: string | null;
  comparator: string | null;
  outcomesText: string | null;
  studyTypes: string | null;
  inclusionCriteria: string;
  exclusionCriteria: string;
} | null;

export type ProjectDetailResponse = {
  id: string;
  title: string;
  reviewType: string;
  domain: string;
  status: string;
  reviewQuestion: ReviewQuestionResponse;
  outcomeDefinitions: Array<{
    id: string;
    name: string;
    category: string;
    dataType: string;
    preferredEffectSize: string;
  }>;
  sourceRecords: Array<{
    id: string;
    title: string;
    doi: string | null;
    pmid: string | null;
    year: number | null;
  }>;
} | null;

export type CreateProjectResponse = {
  id: string;
  title: string;
  reviewType: string;
  domain: string;
  status: string;
  createdAt: Date;
};

export type ProjectDefaultsResponse = {
  owner: {
    id: string;
    name: string;
    email: string;
  };
  workspace: {
    id: string;
    name: string;
  };
};

export type SearchStrategyResponse = {
  topic: string;
  analysisType: "Meta 分析" | "系统综述";
  frameworkType: "PICO" | "PECO";
  meshTerms: string[];
  emtreeTerms: string[];
  freeTextTerms: string[];
  pubmedQuery: string;
  embaseQuery: string;
};

export type ProtocolDraftResponse = {
  analysisType: "Meta 分析" | "系统综述";
  frameworkType: "PICO" | "PECO";
  topic: string;
  population: string;
  interventionOrExposure: string;
  comparator: string;
  outcomesText: string;
  studyTypes: string;
  inclusionCriteria: string;
  exclusionCriteria: string;
  searchSeedTerms: string[];
};
