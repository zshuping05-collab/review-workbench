import { Module } from "@nestjs/common";
import { LiteratureController } from "./literature.controller";
import { LiteratureService } from "./literature.service";

@Module({
  controllers: [LiteratureController],
  providers: [LiteratureService],
})
export class LiteratureModule {}
