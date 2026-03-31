"use server";

import { revalidatePath } from "next/cache";
import { createManualLiterature } from "@/lib/api";

export async function addManualLiterature(projectId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const doi = String(formData.get("doi") ?? "").trim();
  const pmid = String(formData.get("pmid") ?? "").trim();
  const yearText = String(formData.get("year") ?? "").trim();
  const abstract = String(formData.get("abstract") ?? "").trim();

  if (!title) {
    throw new Error("文献标题不能为空");
  }

  await createManualLiterature(projectId, {
    title,
    doi: doi || undefined,
    pmid: pmid || undefined,
    year: yearText ? Number(yearText) : undefined,
    abstract: abstract || undefined,
  });

  revalidatePath(`/projects/${projectId}`);
}
