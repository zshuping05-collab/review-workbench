import { Module } from "@nestjs/common";
import { ScreeningAiService } from "./screening-ai.service";
import { ScreeningController } from "./screening.controller";
import { ScreeningService } from "./screening.service";

@Module({
  controllers: [ScreeningController],
  providers: [ScreeningService, ScreeningAiService],
})
export class ScreeningModule {}
