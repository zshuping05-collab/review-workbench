import { IsInt, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateExtractionDto {
  @IsString()
  sourceRecordId!: string;

  @IsString()
  studyLabel!: string;

  @IsString()
  @IsOptional()
  designType?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  sampleSize?: number;

  @IsString()
  @IsOptional()
  outcomeName?: string;

  @IsString()
  @IsOptional()
  preferredEffectSize?: string;

  @IsString()
  @IsOptional()
  arm1Label?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  arm1N?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  arm1Events?: number;

  @IsNumber()
  @IsOptional()
  arm1Mean?: number;

  @IsNumber()
  @IsOptional()
  arm1Sd?: number;

  @IsString()
  @IsOptional()
  arm2Label?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  arm2N?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  arm2Events?: number;

  @IsNumber()
  @IsOptional()
  arm2Mean?: number;

  @IsNumber()
  @IsOptional()
  arm2Sd?: number;
}
