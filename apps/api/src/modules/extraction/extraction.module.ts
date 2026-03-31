import { Module } from "@nestjs/common";
import { ExtractionAiService } from "./extraction-ai.service";
import { ExtractionController } from "./extraction.controller";
import { ExtractionService } from "./extraction.service";

@Module({
  controllers: [ExtractionController],
  providers: [ExtractionService, ExtractionAiService],
})
export class ExtractionModule {}
