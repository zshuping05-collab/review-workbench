"use server";

import { revalidatePath } from "next/cache";
import { saveScreeningDecision } from "@/lib/api";

export async function submitScreeningDecision(projectId: string, formData: FormData) {
  const sourceRecordId = String(formData.get("sourceRecordId") ?? "").trim();
  const stage = String(formData.get("stage") ?? "title_abstract").trim() as "title_abstract" | "full_text";
  const decision = String(formData.get("decision") ?? "maybe").trim() as "include" | "exclude" | "maybe";
  const exclusionReasonCode = String(formData.get("exclusionReasonCode") ?? "").trim();
  const rationale = String(formData.get("rationale") ?? "").trim();

  if (!sourceRecordId) {
    throw new Error("缺少文献记录 ID");
  }

  await saveScreeningDecision(projectId, {
    sourceRecordId,
    stage,
    decision,
    exclusionReasonCode: exclusionReasonCode || undefined,
    rationale: rationale || undefined,
  });

  revalidatePath(`/projects/${projectId}`);
}
