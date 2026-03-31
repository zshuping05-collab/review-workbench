import { Module } from "@nestjs/common";
import { AnalysisController } from "./analysis.controller";
import { AnalysisRService } from "./analysis-r.service";
import { AnalysisService } from "./analysis.service";

@Module({
  controllers: [AnalysisController],
  providers: [AnalysisService, AnalysisRService],
})
export class AnalysisModule {}
