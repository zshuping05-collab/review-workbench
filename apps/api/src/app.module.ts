import { Module } from "@nestjs/common";
import { ProjectsModule } from "./modules/projects/projects.module";
import { LiteratureModule } from "./modules/literature/literature.module";
import { ScreeningModule } from "./modules/screening/screening.module";
import { ExtractionModule } from "./modules/extraction/extraction.module";
import { AnalysisModule } from "./modules/analysis/analysis.module";
import { ExportModule } from "./modules/export/export.module";

@Module({
  imports: [
    ProjectsModule,
    LiteratureModule,
    ScreeningModule,
    ExtractionModule,
    AnalysisModule,
    ExportModule,
  ],
})
export class AppModule {}
