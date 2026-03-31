import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { SaveScreeningDecisionDto } from "./dto/save-screening-decision.dto";
import { ScreeningService } from "./screening.service";
import { ScreeningDecisionResponse, ScreeningSummaryResponse } from "./screening.types";

@Controller("projects/:projectId/screening")
export class ScreeningController {
  constructor(private readonly screeningService: ScreeningService) {}

  @Get()
  getSummary(@Param("projectId") projectId: string): Promise<ScreeningSummaryResponse> {
    return this.screeningService.getSummary(projectId);
  }

  @Post("decision")
  saveDecision(
    @Param("projectId") projectId: string,
    @Body() body: SaveScreeningDecisionDto,
  ): Promise<ScreeningDecisionResponse> {
    return this.screeningService.saveDecision(projectId, body);
  }
}
