"use server";

import { redirect } from "next/navigation";
import { suggestExtraction } from "@/lib/api";

export async function requestExtractionSuggestion(projectId: string, formData: FormData) {
  const sourceRecordId = String(formData.get("sourceRecordId") ?? "").trim();

  if (!sourceRecordId) {
    throw new Error("缺少文献记录 ID");
  }

  const suggestion = await suggestExtraction(projectId, sourceRecordId);

  const query = new URLSearchParams({
    sourceRecordId: suggestion.sourceRecordId,
    studyLabel: suggestion.studyLabel ?? "",
    designType: suggestion.designType ?? "",
    sampleSize: suggestion.sampleSize != null ? String(suggestion.sampleSize) : "",
    outcomeName: suggestion.outcomeName ?? "",
    preferredEffectSize: suggestion.preferredEffectSize ?? "",
    arm1Label: suggestion.arm1Label ?? "",
    arm2Label: suggestion.arm2Label ?? "",
  });

  redirect(`/projects/${projectId}?${query.toString()}`);
}
