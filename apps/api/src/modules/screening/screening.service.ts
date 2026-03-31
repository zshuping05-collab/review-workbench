import { Injectable } from "@nestjs/common";
import { prisma } from "@review-workbench/db";
import { SaveScreeningDecisionDto } from "./dto/save-screening-decision.dto";
import { ScreeningAiService } from "./screening-ai.service";
import { ScreeningDecisionResponse, ScreeningSummaryResponse } from "./screening.types";

@Injectable()
export class ScreeningService {
  constructor(private readonly screeningAiService: ScreeningAiService) {}
  async getSummary(projectId: string): Promise<ScreeningSummaryResponse> {
    const sourceRecords = await prisma.sourceRecord.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      include: {
        screeningDecisions: {
          select: {
            stage: true,
            decision: true,
            exclusionReasonCode: true,
            rationale: true,
            updatedAt: true,
          },
          orderBy: { updatedAt: "desc" },
        },
      },
    });

    const items: ScreeningSummaryResponse["items"] = [];

    for (const record of sourceRecords) {
      const titleAbstractDecision = record.screeningDecisions.find((item) => item.stage === "title_abstract") ?? null;
      const fullTextDecision = record.screeningDecisions.find((item) => item.stage === "full_text") ?? null;
      const aiSuggestion = await this.screeningAiService.suggest({
        title: record.title,
        abstract: record.abstract,
      });

      items.push({
        sourceRecordId: record.id,
        title: record.title,
        abstract: record.abstract,
        year: record.year,
        dedupeStatus: record.dedupeClusterId ? "待人工确认重复" : "未标记重复",
        aiRecommendation: aiSuggestion.decision,
        aiSuggestionReason: aiSuggestion.reason,
        titleAbstractDecision: titleAbstractDecision
          ? {
              decision: titleAbstractDecision.decision,
              exclusionReasonCode: titleAbstractDecision.exclusionReasonCode,
              rationale: titleAbstractDecision.rationale,
            }
          : null,
        fullTextDecision: fullTextDecision
          ? {
              decision: fullTextDecision.decision,
              exclusionReasonCode: fullTextDecision.exclusionReasonCode,
              rationale: fullTextDecision.rationale,
            }
          : null,
      });
    }

    const prismaCounts = {
      imported: sourceRecords.length,
      titleAbstractIncluded: items.filter((item) => item.titleAbstractDecision?.decision === "include").length,
      titleAbstractExcluded: items.filter((item) => item.titleAbstractDecision?.decision === "exclude").length,
      titleAbstractMaybe: items.filter((item) => item.titleAbstractDecision?.decision === "maybe").length,
      fullTextIncluded: items.filter((item) => item.fullTextDecision?.decision === "include").length,
      fullTextExcluded: items.filter((item) => item.fullTextDecision?.decision === "exclude").length,
      fullTextMaybe: items.filter((item) => item.fullTextDecision?.decision === "maybe").length,
    };

    return {
      items,
      prisma: prismaCounts,
    };
  }

  async saveDecision(projectId: string, input: SaveScreeningDecisionDto): Promise<ScreeningDecisionResponse> {
    const decision = await prisma.screeningDecision.upsert({
      where: {
        projectId_sourceRecordId_stage: {
          projectId,
          sourceRecordId: input.sourceRecordId,
          stage: input.stage,
        },
      },
      update: {
        decision: input.decision,
        exclusionReasonCode: input.exclusionReasonCode,
        rationale: input.rationale,
      },
      create: {
        projectId,
        sourceRecordId: input.sourceRecordId,
        stage: input.stage,
        decision: input.decision,
        exclusionReasonCode: input.exclusionReasonCode,
        rationale: input.rationale,
      },
      select: {
        id: true,
        projectId: true,
        sourceRecordId: true,
        stage: true,
        decision: true,
        exclusionReasonCode: true,
        rationale: true,
        updatedAt: true,
      },
    });

    return decision;
  }
}
