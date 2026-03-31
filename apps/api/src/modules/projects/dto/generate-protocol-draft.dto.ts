import { IsNotEmpty, IsString } from "class-validator";

export class GenerateProtocolDraftDto {
  @IsString()
  @IsNotEmpty()
  topic!: string;
}
