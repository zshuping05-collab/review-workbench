import { IsIn, IsOptional, IsString } from "class-validator";

export class RunAnalysisDto {
  @IsString()
  outcomeDefinitionId!: string;

  @IsString()
  @IsIn(["OR", "RR", "MD", "SMD"])
  effectMeasure!: "OR" | "RR" | "MD" | "SMD";

  @IsString()
  @IsIn(["fixed", "random"])
  modelType!: "fixed" | "random";

  @IsString()
  @IsOptional()
  subgroupField?: string;
}
