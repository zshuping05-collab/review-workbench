import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnalysisArtifactPaths } from "./analysis.types";

const execFileAsync = promisify(execFile);

export type AnalysisRResult = {
  totalEffect: string;
  confidenceInterval: string;
  heterogeneity: string;
  includedStudies: number;
  engine: string;
} & AnalysisArtifactPaths;

@Injectable()
export class AnalysisRService {
  private readonly rscriptPath = process.env.RSCRIPT_PATH || "D:/R/R-4.5.2/bin/Rscript.exe";
  private readonly scriptPath = path.resolve(__dirname, "../../../../../services/meta-r/run_meta_analysis.R");
  private readonly tempDir = path.resolve(process.cwd(), ".tmp-analysis");

  async run(input: {
    effectMeasure: string;
    modelType: string;
    studies: Array<{
      studyId: string;
      arm1N: number | null;
      arm1Events: number | null;
      arm1Mean: number | null;
      arm1Sd: number | null;
      arm2N: number | null;
      arm2Events: number | null;
      arm2Mean: number | null;
      arm2Sd: number | null;
    }>;
  }): Promise<AnalysisRResult & { artifactPaths: AnalysisArtifactPaths | null }> {
    await fs.mkdir(this.tempDir, { recursive: true });

    const runDir = path.join(this.tempDir, randomUUID());
    const filePath = path.join(runDir, "input.json");
    await fs.mkdir(runDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(input), "utf-8");

    try {
      const { stdout } = await execFileAsync(this.rscriptPath, [this.scriptPath, filePath, runDir], {
        windowsHide: true,
      });

      const parsed = JSON.parse(stdout) as AnalysisRResult;
      const artifactPaths: AnalysisArtifactPaths = {};

      if (parsed.forestPlot) {
        artifactPaths.forestPlot = parsed.forestPlot;
      }

      if (parsed.funnelPlot) {
        artifactPaths.funnelPlot = parsed.funnelPlot;
      }

      return {
        ...parsed,
        artifactPaths: Object.keys(artifactPaths).length > 0 ? artifactPaths : null,
      };
    } finally {
      await fs.rm(filePath, { force: true });
    }
  }
}
