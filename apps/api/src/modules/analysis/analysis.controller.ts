import { Body, Controller, Get, Header, NotFoundException, Param, Post } from "@nestjs/common";
import { RunAnalysisDto } from "./dto/run-analysis.dto";
import { AnalysisService } from "./analysis.service";
import { AnalysisArtifactPaths, AnalysisRunResponse, AnalysisSummaryResponse } from "./analysis.types";

@Controller("projects/:projectId/analysis")
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Get()
  getSummary(@Param("projectId") projectId: string): Promise<AnalysisSummaryResponse> {
    return this.analysisService.getSummary(projectId);
  }

  @Post("run")
  runAnalysis(
    @Param("projectId") projectId: string,
    @Body() body: RunAnalysisDto,
  ): Promise<AnalysisRunResponse> {
    return this.analysisService.run(projectId, body);
  }

  @Get("runs/:runId/artifacts/:artifact")
  @Header("Content-Type", "image/png")
  getArtifact(
    @Param("projectId") projectId: string,
    @Param("runId") runId: string,
    @Param("artifact") artifact: string,
  ): Promise<Buffer> {
    const artifactKey = artifact === "forest-plot"
      ? "forestPlot"
      : artifact === "funnel-plot"
        ? "funnelPlot"
        : null;

    if (!artifactKey) {
      throw new NotFoundException("analysis artifact not found");
    }

    return this.analysisService.getArtifact(projectId, runId, artifactKey);
  }
}
