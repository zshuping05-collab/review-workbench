import { Controller, Get, Param } from "@nestjs/common";
import { ExportService } from "./export.service";
import { ExportPreviewResponse } from "./export.types";

@Controller("projects/:projectId/export")
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get("preview")
  getPreview(@Param("projectId") projectId: string): Promise<ExportPreviewResponse> {
    return this.exportService.getPreview(projectId);
  }
}
