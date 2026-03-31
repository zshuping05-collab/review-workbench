import { Injectable } from "@nestjs/common";
import { prisma } from "@review-workbench/db";
import { CreateLiteratureDto } from "./dto/create-literature.dto";
import { LiteratureItem, LiteratureListResponse } from "./literature.types";

@Injectable()
export class LiteratureService {
  async listByProject(projectId: string): Promise<LiteratureListResponse> {
    const items = await prisma.sourceRecord.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        doi: true,
        pmid: true,
        year: true,
        abstract: true,
        sourceType: true,
        importStatus: true,
        createdAt: true,
      },
    });

    return { items };
  }

  async createManual(projectId: string, input: CreateLiteratureDto): Promise<LiteratureItem> {
    const item = await prisma.sourceRecord.create({
      data: {
        projectId,
        sourceType: "manual",
        title: input.title,
        doi: input.doi,
        pmid: input.pmid,
        year: input.year,
        abstract: input.abstract,
      },
      select: {
        id: true,
        title: true,
        doi: true,
        pmid: true,
        year: true,
        abstract: true,
        sourceType: true,
        importStatus: true,
        createdAt: true,
      },
    });

    return item;
  }
}
