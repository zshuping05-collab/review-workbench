import { Injectable } from "@nestjs/common";
import { prisma } from "@review-workbench/db";
import { CreateExtractionDto } from "./dto/create-extraction.dto";
import { SuggestExtractionDto } from "./dto/suggest-extraction.dto";
import { ExtractionAiService } from "./extraction-ai.service";
import { ExtractionItem, ExtractionSuggestionResponse, ExtractionSummaryResponse } from "./extraction.types";

@Injectable()
export class ExtractionService {
  constructor(private readonly extractionAiService: ExtractionAiService) {}
  async getSummary(projectId: string): Promise<ExtractionSummaryResponse> {
    const outcomeData = await prisma.outcomeData.findMany({
      where: {
        study: {
          projectId,
        },
      },
      include: {
        study: {
          include: {
            sourceRecord: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        outcomeDefinition: {
          select: {
            name: true,
            preferredEffectSize: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const items: ExtractionItem[] = outcomeData.map((item) => ({
      studyId: item.studyId,
      sourceRecordId: item.study.sourceRecord.id,
      sourceTitle: item.study.sourceRecord.title,
      studyLabel: item.study.studyLabel,
      designType: item.study.designType,
      sampleSize: item.study.sampleSize,
      outcomeName: item.outcomeDefinition.name,
      preferredEffectSize: item.outcomeDefinition.preferredEffectSize,
      arm1Label: item.arm1Label,
      arm1N: item.arm1N,
      arm1Events: item.arm1Events,
      arm1Mean: item.arm1Mean,
      arm1Sd: item.arm1Sd,
      arm2Label: item.arm2Label,
      arm2N: item.arm2N,
      arm2Events: item.arm2Events,
      arm2Mean: item.arm2Mean,
      arm2Sd: item.arm2Sd,
      analysisReady: item.effectSizeInputComplete,
    }));

    return {
      items,
      readyCount: items.filter((item) => item.analysisReady).length,
      blockedCount: items.filter((item) => !item.analysisReady).length,
    };
  }

  async suggestExtraction(projectId: string, input: SuggestExtractionDto): Promise<ExtractionSuggestionResponse> {
    const sourceRecord = await prisma.sourceRecord.findFirst({
      where: {
        id: input.sourceRecordId,
        projectId,
      },
      select: {
        id: true,
        title: true,
        abstract: true,
      },
    });

    if (!sourceRecord) {
      throw new Error("文献不存在");
    }

    const suggestion = await this.extractionAiService.suggest({
      title: sourceRecord.title,
      abstract: sourceRecord.abstract,
    });

    return {
      sourceRecordId: sourceRecord.id,
      studyLabel: suggestion.studyLabel,
      designType: suggestion.designType,
      sampleSize: suggestion.sampleSize,
      outcomeName: suggestion.outcomeName,
      preferredEffectSize: suggestion.preferredEffectSize,
      arm1Label: suggestion.arm1Label,
      arm2Label: suggestion.arm2Label,
    };
  }

  async createExtraction(projectId: string, input: CreateExtractionDto): Promise<ExtractionItem> {
    const study = await prisma.study.create({
      data: {
        projectId,
        sourceRecordId: input.sourceRecordId,
        studyLabel: input.studyLabel,
        designType: input.designType,
        sampleSize: input.sampleSize,
      },
    });

    const outcomeName = input.outcomeName?.trim() || "主要结局";
    const dataType = input.arm1Mean != null || input.arm2Mean != null ? "continuous" : "binary";
    const preferredEffectSize = input.preferredEffectSize || "OR";

    const existingOutcomeDefinition = await prisma.outcomeDefinition.findFirst({
      where: {
        projectId,
        name: outcomeName,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    const outcomeDefinition = existingOutcomeDefinition ?? await prisma.outcomeDefinition.create({
      data: {
        projectId,
        name: outcomeName,
        category: "primary",
        dataType,
        preferredEffectSize,
      },
    });

    const analysisReady =
      (input.arm1Events != null && input.arm2Events != null && input.arm1N != null && input.arm2N != null) ||
      (input.arm1Mean != null && input.arm2Mean != null && input.arm1Sd != null && input.arm2Sd != null);

    const outcomeData = await prisma.outcomeData.create({
      data: {
        studyId: study.id,
        outcomeDefinitionId: outcomeDefinition.id,
        arm1Label: input.arm1Label,
        arm1N: input.arm1N,
        arm1Events: input.arm1Events,
        arm1Mean: input.arm1Mean,
        arm1Sd: input.arm1Sd,
        arm2Label: input.arm2Label,
        arm2N: input.arm2N,
        arm2Events: input.arm2Events,
        arm2Mean: input.arm2Mean,
        arm2Sd: input.arm2Sd,
        effectSizeInputComplete: analysisReady,
        confirmationStatus: analysisReady ? "confirmed" : "needs_manual_fill",
      },
      include: {
        study: {
          include: {
            sourceRecord: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        outcomeDefinition: {
          select: {
            name: true,
            preferredEffectSize: true,
          },
        },
      },
    });

    return {
      studyId: outcomeData.studyId,
      sourceRecordId: outcomeData.study.sourceRecord.id,
      sourceTitle: outcomeData.study.sourceRecord.title,
      studyLabel: outcomeData.study.studyLabel,
      designType: outcomeData.study.designType,
      sampleSize: outcomeData.study.sampleSize,
      outcomeName: outcomeData.outcomeDefinition.name,
      preferredEffectSize: outcomeData.outcomeDefinition.preferredEffectSize,
      arm1Label: outcomeData.arm1Label,
      arm1N: outcomeData.arm1N,
      arm1Events: outcomeData.arm1Events,
      arm1Mean: outcomeData.arm1Mean,
      arm1Sd: outcomeData.arm1Sd,
      arm2Label: outcomeData.arm2Label,
      arm2N: outcomeData.arm2N,
      arm2Events: outcomeData.arm2Events,
      arm2Mean: outcomeData.arm2Mean,
      arm2Sd: outcomeData.arm2Sd,
      analysisReady,
    };
  }
}
