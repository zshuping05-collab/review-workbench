import { IsIn, IsOptional, IsString } from "class-validator";

export class SaveScreeningDecisionDto {
  @IsString()
  sourceRecordId!: string;

  @IsString()
  @IsIn(["include", "exclude", "maybe"])
  decision!: "include" | "exclude" | "maybe";

  @IsString()
  @IsIn(["title_abstract", "full_text"])
  stage!: "title_abstract" | "full_text";

  @IsString()
  @IsOptional()
  exclusionReasonCode?: string;

  @IsString()
  @IsOptional()
  rationale?: string;
}
