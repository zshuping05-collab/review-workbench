const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

export type ProjectListItem = {
  id: string;
  title: string;
  reviewType: string;
  domain: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewQuestion = {
  frameworkType: string;
  population: string | null;
  interventionOrExposure: string | null;
  comparator: string | null;
  outcomesText: string | null;
  studyTypes: string | null;
  inclusionCriteria: string;
  exclusionCriteria: string;
};

export type ProjectDetail = {
  id: string;
  title: string;
  reviewType: string;
  domain: string;
  status: string;
  reviewQuestion: ReviewQuestion | null;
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
};

export type UpsertReviewQuestionInput = {
  frameworkType: string;
  population?: string;
  interventionOrExposure?: string;
  comparator?: string;
  outcomesText?: string;
  studyTypes?: string;
  inclusionCriteria: string;
  exclusionCriteria: string;
};

export type ProjectDefaults = {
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

export type SearchStrategy = {
  topic: string;
  analysisType: "Meta 分析" | "系统综述";
  frameworkType: "PICO" | "PECO";
  meshTerms: string[];
  emtreeTerms: string[];
  freeTextTerms: string[];
  pubmedQuery: string;
  embaseQuery: string;
};

export type ProtocolDraft = {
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

export type LiteratureItem = {
  id: string;
  title: string;
  doi: string | null;
  pmid: string | null;
  year: number | null;
  abstract: string | null;
  sourceType: string;
  importStatus: string;
  createdAt: string;
};

export type CreateLiteratureInput = {
  title: string;
  doi?: string;
  pmid?: string;
  year?: number;
  abstract?: string;
};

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

export type ScreeningSummary = {
  imported: number;
  titleAbstractIncluded: number;
  titleAbstractExcluded: number;
  titleAbstractMaybe: number;
  fullTextIncluded: number;
  fullTextExcluded: number;
  fullTextMaybe: number;
};

export type CreateProjectInput = {
  title: string;
  reviewType: string;
  domain: string;
  workspaceId: string;
  ownerId: string;
};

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

export type CreateExtractionInput = {
  sourceRecordId: string;
  studyLabel: string;
  designType?: string;
  sampleSize?: number;
  outcomeName?: string;
  preferredEffectSize?: string;
  arm1Label?: string;
  arm1N?: number;
  arm1Events?: number;
  arm1Mean?: number;
  arm1Sd?: number;
  arm2Label?: string;
  arm2N?: number;
  arm2Events?: number;
  arm2Mean?: number;
  arm2Sd?: number;
};

export type ExtractionSuggestion = {
  sourceRecordId: string;
  studyLabel: string;
  designType: string | null;
  sampleSize: number | null;
  outcomeName: string | null;
  preferredEffectSize: string | null;
  arm1Label: string | null;
  arm2Label: string | null;
};

export type AnalysisReadyOutcome = {
  outcomeDefinitionId: string;
  outcomeName: string;
  preferredEffectSize: string;
  readyStudyCount: number;
};

export type AnalysisRunResult = {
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
  artifactUrls?: {
    forestPlot?: string;
    funnelPlot?: string;
  } | null;
};

export type ExportPreview = {
  markdown: string;
  html: string;
  reportHtml: string;
};

export async function fetchProjects(): Promise<ProjectListItem[]> {
  const response = await fetch(`${API_BASE_URL}/projects`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取项目列表失败");
  }

  const data = await response.json();
  return data.items;
}

export async function fetchProject(projectId: string): Promise<ProjectDetail> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取项目详情失败");
  }

  return response.json();
}

export async function fetchProjectDefaults(): Promise<ProjectDefaults> {
  const response = await fetch(`${API_BASE_URL}/projects/defaults/context`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取默认上下文失败");
  }

  return response.json();
}

export async function createProject(input: CreateProjectInput) {
  const response = await fetch(`${API_BASE_URL}/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("创建项目失败");
  }

  return response.json() as Promise<{ id: string }>;
}

export async function fetchReviewQuestion(projectId: string): Promise<ReviewQuestion | null> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/review-question`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取研究设计失败");
  }

  const text = await response.text();
  return text ? JSON.parse(text) as ReviewQuestion | null : null;
}

export async function upsertReviewQuestion(projectId: string, input: UpsertReviewQuestionInput) {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/review-question`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("保存研究设计失败");
  }

  return response.json() as Promise<ReviewQuestion>;
}

export async function generateProtocolDraft(projectId: string, topic: string): Promise<ProtocolDraft> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/protocol-draft`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ topic }),
  });

  if (!response.ok) {
    throw new Error("生成研究草案失败");
  }

  return response.json();
}

export async function fetchSearchStrategy(projectId: string): Promise<SearchStrategy> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/search-strategy`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取检索策略失败");
  }

  return response.json();
}

export async function fetchLiterature(projectId: string): Promise<LiteratureItem[]> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/literature`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取文献列表失败");
  }

  const data = await response.json();
  return data.items;
}

export async function createManualLiterature(projectId: string, input: CreateLiteratureInput) {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/literature/manual`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("录入文献失败");
  }

  return response.json() as Promise<LiteratureItem>;
}

export async function fetchScreening(projectId: string): Promise<{ items: ScreeningItem[]; prisma: ScreeningSummary }> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/screening`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取筛选数据失败");
  }

  return response.json();
}

export async function saveScreeningDecision(
  projectId: string,
  input: {
    sourceRecordId: string;
    decision: "include" | "exclude" | "maybe";
    stage: "title_abstract" | "full_text";
    exclusionReasonCode?: string;
    rationale?: string;
  },
) {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/screening/decision`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("保存筛选决策失败");
  }

  return response.json();
}

export async function fetchExtraction(projectId: string): Promise<{ items: ExtractionItem[]; readyCount: number; blockedCount: number }> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/extraction`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取提取数据失败");
  }

  return response.json();
}

export async function createExtraction(projectId: string, input: CreateExtractionInput) {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/extraction`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("保存提取数据失败");
  }

  return response.json() as Promise<ExtractionItem>;
}

export async function suggestExtraction(projectId: string, sourceRecordId: string): Promise<ExtractionSuggestion> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/extraction/suggest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sourceRecordId }),
  });

  if (!response.ok) {
    throw new Error("生成 AI 提取建议失败");
  }

  return response.json();
}

export async function fetchAnalysis(projectId: string): Promise<{
  supportedMeasures: string[];
  supportedModels: string[];
  readyOutcomes: AnalysisReadyOutcome[];
  latestRun: AnalysisRunResult | null;
}> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/analysis`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取分析摘要失败");
  }

  return response.json();
}

export async function runAnalysis(
  projectId: string,
  input: {
    outcomeDefinitionId: string;
    effectMeasure: "OR" | "RR" | "MD" | "SMD";
    modelType: "fixed" | "random";
    subgroupField?: string;
  },
) {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/analysis/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("运行分析失败");
  }

  return response.json() as Promise<AnalysisRunResult>;
}

export async function fetchExportPreview(projectId: string): Promise<ExportPreview> {
  const response = await fetch(`${API_BASE_URL}/projects/${projectId}/export/preview`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("获取导出预览失败");
  }

  return response.json();
}
