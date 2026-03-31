"use server";

import { revalidatePath } from "next/cache";
import { upsertReviewQuestion } from "@/lib/api";

export async function saveReviewQuestion(projectId: string, formData: FormData) {
  const frameworkType = String(formData.get("frameworkType") ?? "").trim();
  const population = String(formData.get("population") ?? "").trim();
  const interventionOrExposure = String(formData.get("interventionOrExposure") ?? "").trim();
  const comparator = String(formData.get("comparator") ?? "").trim();
  const outcomesText = String(formData.get("outcomesText") ?? "").trim();
  const studyTypes = String(formData.get("studyTypes") ?? "").trim();
  const inclusionCriteria = String(formData.get("inclusionCriteria") ?? "").trim();
  const exclusionCriteria = String(formData.get("exclusionCriteria") ?? "").trim();

  if (!frameworkType || !inclusionCriteria || !exclusionCriteria) {
    throw new Error("研究设计字段不完整");
  }

  await upsertReviewQuestion(projectId, {
    frameworkType,
    population,
    interventionOrExposure,
    comparator,
    outcomesText,
    studyTypes,
    inclusionCriteria,
    exclusionCriteria,
  });

  revalidatePath(`/projects/${projectId}`);
}
