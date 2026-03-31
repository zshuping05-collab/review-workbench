import { Body, Controller, Get, NotFoundException, Param, Post, Put } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto";
import { GenerateProtocolDraftDto } from "./dto/generate-protocol-draft.dto";
import { UpsertReviewQuestionDto } from "./dto/upsert-review-question.dto";
import { ProjectsService } from "./projects.service";
import {
  CreateProjectResponse,
  ProjectDefaultsResponse,
  ProjectDetailResponse,
  ProjectListResponse,
  ProtocolDraftResponse,
  ReviewQuestionResponse,
  SearchStrategyResponse,
} from "./projects.types";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  listProjects(): Promise<ProjectListResponse> {
    return this.projectsService.listProjects();
  }

  @Get("defaults/context")
  getDefaults(): Promise<ProjectDefaultsResponse> {
    return this.projectsService.getDefaults();
  }

  @Get(":projectId")
  async getProject(@Param("projectId") projectId: string): Promise<Exclude<ProjectDetailResponse, null>> {
    const project = await this.projectsService.getProject(projectId);

    if (!project) {
      throw new NotFoundException("项目不存在");
    }

    return project;
  }

  @Get(":projectId/review-question")
  getReviewQuestion(@Param("projectId") projectId: string): Promise<ReviewQuestionResponse> {
    return this.projectsService.getReviewQuestion(projectId);
  }

  @Post(":projectId/protocol-draft")
  generateProtocolDraft(
    @Param("projectId") projectId: string,
    @Body() body: GenerateProtocolDraftDto,
  ): Promise<ProtocolDraftResponse> {
    return this.projectsService.generateProtocolDraft(projectId, body);
  }

  @Get(":projectId/search-strategy")
  getSearchStrategy(@Param("projectId") projectId: string): Promise<SearchStrategyResponse> {
    return this.projectsService.getSearchStrategy(projectId);
  }

  @Put(":projectId/review-question")
  upsertReviewQuestion(
    @Param("projectId") projectId: string,
    @Body() body: UpsertReviewQuestionDto,
  ): Promise<Exclude<ReviewQuestionResponse, null>> {
    return this.projectsService.upsertReviewQuestion(projectId, body);
  }

  @Post()
  createProject(@Body() body: CreateProjectDto): Promise<CreateProjectResponse> {
    return this.projectsService.createProject(body);
  }
}
