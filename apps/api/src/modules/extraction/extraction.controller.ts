import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateExtractionDto } from "./dto/create-extraction.dto";
import { SuggestExtractionDto } from "./dto/suggest-extraction.dto";
import { ExtractionService } from "./extraction.service";
import { ExtractionItem, ExtractionSuggestionResponse, ExtractionSummaryResponse } from "./extraction.types";

@Controller("projects/:projectId/extraction")
export class ExtractionController {
  constructor(private readonly extractionService: ExtractionService) {}

  @Get()
  getSummary(@Param("projectId") projectId: string): Promise<ExtractionSummaryResponse> {
    return this.extractionService.getSummary(projectId);
  }

  @Post("suggest")
  suggestExtraction(
    @Param("projectId") projectId: string,
    @Body() body: SuggestExtractionDto,
  ): Promise<ExtractionSuggestionResponse> {
    return this.extractionService.suggestExtraction(projectId, body);
  }

  @Post()
  createExtraction(
    @Param("projectId") projectId: string,
    @Body() body: CreateExtractionDto,
  ): Promise<ExtractionItem> {
    return this.extractionService.createExtraction(projectId, body);
  }
}
