import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpsertReviewQuestionDto {
  @IsString()
  @IsNotEmpty()
  frameworkType!: string;

  @IsString()
  @IsOptional()
  population?: string;

  @IsString()
  @IsOptional()
  interventionOrExposure?: string;

  @IsString()
  @IsOptional()
  comparator?: string;

  @IsString()
  @IsOptional()
  outcomesText?: string;

  @IsString()
  @IsOptional()
  studyTypes?: string;

  @IsString()
  @IsNotEmpty()
  inclusionCriteria!: string;

  @IsString()
  @IsNotEmpty()
  exclusionCriteria!: string;
}
