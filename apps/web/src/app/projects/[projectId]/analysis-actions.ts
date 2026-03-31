"use server";

import { revalidatePath } from "next/cache";
import { runAnalysis } from "@/lib/api";

export async function submitAnalysis(projectId: string, formData: FormData) {
  const outcomeDefinitionId = String(formData.get("outcomeDefinitionId") ?? "").trim();
  const effectMeasure = String(formData.get("effectMeasure") ?? "OR").trim() as "OR" | "RR" | "MD" | "SMD";
  const modelType = String(formData.get("modelType") ?? "random").trim() as "fixed" | "random";
  const subgroupField = String(formData.get("subgroupField") ?? "").trim();

  if (!outcomeDefinitionId) {
    throw new Error("缺少 outcomeDefinitionId");
  }

  await runAnalysis(projectId, {
    outcomeDefinitionId,
    effectMeasure,
    modelType,
    subgroupField: subgroupField || undefined,
  });

  revalidatePath(`/projects/${projectId}`);
}
