import { Injectable } from "@nestjs/common";
import { prisma } from "@review-workbench/db";
import { CreateProjectDto } from "./dto/create-project.dto";
import { GenerateProtocolDraftDto } from "./dto/generate-protocol-draft.dto";
import { UpsertReviewQuestionDto } from "./dto/upsert-review-question.dto";
import {
  CreateProjectResponse,
  ProjectDefaultsResponse,
  ProjectDetailResponse,
  ProjectListResponse,
  ProtocolDraftResponse,
  ReviewQuestionResponse,
  SearchStrategyResponse,
} from "./projects.types";

@Injectable()
export class ProjectsService {
  async listProjects(): Promise<ProjectListResponse> {
    const items = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        reviewType: true,
        domain: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return { items };
  }

  async getProject(projectId: string): Promise<ProjectDetailResponse> {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        reviewQuestion: {
          select: {
            frameworkType: true,
            population: true,
            interventionOrExposure: true,
            comparator: true,
            outcomesText: true,
            studyTypes: true,
            inclusionCriteria: true,
            exclusionCriteria: true,
          },
        },
        outcomeDefinitions: {
          select: {
            id: true,
            name: true,
            category: true,
            dataType: true,
            preferredEffectSize: true,
          },
        },
        sourceRecords: {
          select: {
            id: true,
            title: true,
            doi: true,
            pmid: true,
            year: true,
          },
          take: 5,
        },
      },
    });

    if (!project) {
      return null;
    }

    return {
      id: project.id,
      title: project.title,
      reviewType: project.reviewType,
      domain: project.domain,
      status: project.status,
      reviewQuestion: project.reviewQuestion,
      outcomeDefinitions: project.outcomeDefinitions,
      sourceRecords: project.sourceRecords,
    };
  }

  async createProject(input: CreateProjectDto): Promise<CreateProjectResponse> {
    const project = await prisma.project.create({
      data: {
        title: input.title,
        reviewType: input.reviewType,
        domain: input.domain,
        workspaceId: input.workspaceId,
        ownerId: input.ownerId,
      },
      select: {
        id: true,
        title: true,
        reviewType: true,
        domain: true,
        status: true,
        createdAt: true,
      },
    });

    return project;
  }

  async getDefaults(): Promise<ProjectDefaultsResponse> {
    const workspace = await prisma.workspace.findFirst({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!workspace) {
      throw new Error("默认工作空间不存在，请先执行 seed");
    }

    return {
      owner: workspace.owner,
      workspace: {
        id: workspace.id,
        name: workspace.name,
      },
    };
  }

  async getReviewQuestion(projectId: string): Promise<ReviewQuestionResponse> {
    const reviewQuestion = await prisma.reviewQuestion.findUnique({
      where: { projectId },
      select: {
        frameworkType: true,
        population: true,
        interventionOrExposure: true,
        comparator: true,
        outcomesText: true,
        studyTypes: true,
        inclusionCriteria: true,
        exclusionCriteria: true,
      },
    });

    return reviewQuestion ?? null;
  }

  async generateProtocolDraft(
    projectId: string,
    input: GenerateProtocolDraftDto,
  ): Promise<ProtocolDraftResponse> {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        reviewType: true,
      },
    });

    if (!project) {
      throw new Error("项目不存在");
    }

    const normalizedTopic = input.topic.trim();
    const analysisType = normalizedTopic.includes("风险") || normalizedTopic.includes("影响") || normalizedTopic.includes("疗效")
      ? "Meta 分析"
      : (project.reviewType === "系统综述" ? "系统综述" : "Meta 分析");
    const frameworkType = normalizedTopic.includes("暴露") || normalizedTopic.includes("风险") ? "PECO" : "PICO";

    return {
      analysisType,
      frameworkType,
      topic: normalizedTopic,
      population: "目标人群待确认",
      interventionOrExposure: frameworkType === "PECO" ? "暴露因素待确认" : "干预措施待确认",
      comparator: "对照组或参考条件待确认",
      outcomesText: "主要结局待确认；次要结局待补充",
      studyTypes: analysisType === "Meta 分析" ? "RCT / cohort / case-control（待确认）" : "观察性研究 / 干预研究（待确认）",
      inclusionCriteria: `1. 与主题“${normalizedTopic}”直接相关；\n2. 提供可提取的结局指标；\n3. 具备明确研究对象与研究设计。`,
      exclusionCriteria: "1. 与研究问题无关；\n2. 无法获取全文；\n3. 缺少关键结局数据；\n4. 重复发表。",
      searchSeedTerms: [normalizedTopic, "systematic review", "meta-analysis", "outcome", "risk factor"],
    };
  }

  async getSearchStrategy(projectId: string): Promise<SearchStrategyResponse> {
    const reviewQuestion = await prisma.reviewQuestion.findUnique({
      where: { projectId },
      select: {
        frameworkType: true,
        population: true,
        interventionOrExposure: true,
        comparator: true,
        outcomesText: true,
        studyTypes: true,
      },
    });

    if (!reviewQuestion) {
      throw new Error("研究设计不存在");
    }

    const collectTerms = (...values: Array<string | null | undefined>) =>
      values
        .filter(Boolean)
        .flatMap((value) => String(value).split(/[；;，,\n]/))
        .map((term) => term.trim())
        .filter(Boolean);

    const freeTextTerms = collectTerms(
      reviewQuestion.population,
      reviewQuestion.interventionOrExposure,
      reviewQuestion.comparator,
      reviewQuestion.outcomesText,
    );

    const meshTerms = freeTextTerms.slice(0, 4).map((term) => `${term} [MeSH]`);
    const emtreeTerms = freeTextTerms.slice(0, 4).map((term) => `'${term}'/exp`);
    const pubmedQuery = freeTextTerms.length > 0
      ? freeTextTerms.map((term) => `("${term}"[Title/Abstract] OR "${term}"[MeSH Terms])`).join(" AND ")
      : "";
    const embaseQuery = freeTextTerms.length > 0
      ? freeTextTerms.map((term) => `('${term}':ti,ab OR '${term}'/exp)`).join(" AND ")
      : "";

    return {
      topic: freeTextTerms[0] ?? "待补充主题",
      analysisType: reviewQuestion.studyTypes?.includes("RCT") ? "Meta 分析" : "系统综述",
      frameworkType: reviewQuestion.frameworkType as "PICO" | "PECO",
      meshTerms,
      emtreeTerms,
      freeTextTerms,
      pubmedQuery,
      embaseQuery,
    };
  }

  async upsertReviewQuestion(projectId: string, input: UpsertReviewQuestionDto): Promise<Exclude<ReviewQuestionResponse, null>> {
    const reviewQuestion = await prisma.reviewQuestion.upsert({
      where: { projectId },
      update: {
        frameworkType: input.frameworkType,
        population: input.population,
        interventionOrExposure: input.interventionOrExposure,
        comparator: input.comparator,
        outcomesText: input.outcomesText,
        studyTypes: input.studyTypes,
        inclusionCriteria: input.inclusionCriteria,
        exclusionCriteria: input.exclusionCriteria,
        version: { increment: 1 },
      },
      create: {
        projectId,
        frameworkType: input.frameworkType,
        population: input.population,
        interventionOrExposure: input.interventionOrExposure,
        comparator: input.comparator,
        outcomesText: input.outcomesText,
        studyTypes: input.studyTypes,
        inclusionCriteria: input.inclusionCriteria,
        exclusionCriteria: input.exclusionCriteria,
      },
      select: {
        frameworkType: true,
        population: true,
        interventionOrExposure: true,
        comparator: true,
        outcomesText: true,
        studyTypes: true,
        inclusionCriteria: true,
        exclusionCriteria: true,
      },
    });

    await prisma.project.update({
      where: { id: projectId },
      data: {
        status: "protocol_defined",
      },
    });

    return reviewQuestion;
  }
}
