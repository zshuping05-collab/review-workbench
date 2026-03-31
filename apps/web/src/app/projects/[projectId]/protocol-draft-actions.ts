"use server";

import { revalidatePath } from "next/cache";
import { generateProtocolDraft, upsertReviewQuestion } from "@/lib/api";

export async function createProtocolDraft(projectId: string, formData: FormData) {
  const topic = String(formData.get("topic") ?? "").trim();

  if (!topic) {
    throw new Error("研究主题不能为空");
  }

  const draft = await generateProtocolDraft(projectId, topic);

  await upsertReviewQuestion(projectId, {
    frameworkType: draft.frameworkType,
    population: draft.population,
    interventionOrExposure: draft.interventionOrExposure,
    comparator: draft.comparator,
    outcomesText: draft.outcomesText,
    studyTypes: draft.studyTypes,
    inclusionCriteria: draft.inclusionCriteria,
    exclusionCriteria: draft.exclusionCriteria,
  });

  revalidatePath(`/projects/${projectId}`);
}
