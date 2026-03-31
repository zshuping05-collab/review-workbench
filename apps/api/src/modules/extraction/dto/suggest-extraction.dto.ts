import { IsString } from "class-validator";

export class SuggestExtractionDto {
  @IsString()
  sourceRecordId!: string;
}
