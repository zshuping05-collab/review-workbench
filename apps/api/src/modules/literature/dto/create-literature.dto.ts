import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateLiteratureDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  doi?: string;

  @IsString()
  @IsOptional()
  pmid?: string;

  @IsInt()
  @Min(1900)
  @Max(2100)
  @IsOptional()
  year?: number;

  @IsString()
  @IsOptional()
  abstract?: string;
}
