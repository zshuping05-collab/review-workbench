"use server";

import { revalidatePath } from "next/cache";
import { createExtraction } from "@/lib/api";

export async function submitExtraction(projectId: string, formData: FormData) {
  const sourceRecordId = String(formData.get("sourceRecordId") ?? "").trim();
  const studyLabel = String(formData.get("studyLabel") ?? "").trim();
  const designType = String(formData.get("designType") ?? "").trim();
  const sampleSize = String(formData.get("sampleSize") ?? "").trim();
  const outcomeName = String(formData.get("outcomeName") ?? "").trim();
  const preferredEffectSize = String(formData.get("preferredEffectSize") ?? "").trim();
  const arm1Label = String(formData.get("arm1Label") ?? "").trim();
  const arm1N = String(formData.get("arm1N") ?? "").trim();
  const arm1Events = String(formData.get("arm1Events") ?? "").trim();
  const arm1Mean = String(formData.get("arm1Mean") ?? "").trim();
  const arm1Sd = String(formData.get("arm1Sd") ?? "").trim();
  const arm2Label = String(formData.get("arm2Label") ?? "").trim();
  const arm2N = String(formData.get("arm2N") ?? "").trim();
  const arm2Events = String(formData.get("arm2Events") ?? "").trim();
  const arm2Mean = String(formData.get("arm2Mean") ?? "").trim();
  const arm2Sd = String(formData.get("arm2Sd") ?? "").trim();

  if (!sourceRecordId || !studyLabel) {
    throw new Error("提取字段不完整");
  }

  await createExtraction(projectId, {
    sourceRecordId,
    studyLabel,
    designType: designType || undefined,
    sampleSize: sampleSize ? Number(sampleSize) : undefined,
    outcomeName: outcomeName || undefined,
    preferredEffectSize: preferredEffectSize || undefined,
    arm1Label: arm1Label || undefined,
    arm1N: arm1N ? Number(arm1N) : undefined,
    arm1Events: arm1Events ? Number(arm1Events) : undefined,
    arm1Mean: arm1Mean ? Number(arm1Mean) : undefined,
    arm1Sd: arm1Sd ? Number(arm1Sd) : undefined,
    arm2Label: arm2Label || undefined,
    arm2N: arm2N ? Number(arm2N) : undefined,
    arm2Events: arm2Events ? Number(arm2Events) : undefined,
    arm2Mean: arm2Mean ? Number(arm2Mean) : undefined,
    arm2Sd: arm2Sd ? Number(arm2Sd) : undefined,
  });

  revalidatePath(`/projects/${projectId}`);
}
