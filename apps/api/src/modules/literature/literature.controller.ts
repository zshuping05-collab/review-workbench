import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateLiteratureDto } from "./dto/create-literature.dto";
import { LiteratureService } from "./literature.service";
import { LiteratureItem, LiteratureListResponse } from "./literature.types";

@Controller("projects/:projectId/literature")
export class LiteratureController {
  constructor(private readonly literatureService: LiteratureService) {}

  @Get()
  list(@Param("projectId") projectId: string): Promise<LiteratureListResponse> {
    return this.literatureService.listByProject(projectId);
  }

  @Post("manual")
  createManual(
    @Param("projectId") projectId: string,
    @Body() body: CreateLiteratureDto,
  ): Promise<LiteratureItem> {
    return this.literatureService.createManual(projectId, body);
  }
}
