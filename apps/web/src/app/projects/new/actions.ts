"use server";

import { redirect } from "next/navigation";
import { createProject } from "@/lib/api";

export async function submitNewProject(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const reviewType = String(formData.get("reviewType") ?? "").trim();
  const domain = String(formData.get("domain") ?? "").trim();
  const workspaceId = String(formData.get("workspaceId") ?? "").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();

  if (!title || !reviewType || !domain || !workspaceId || !ownerId) {
    throw new Error("项目字段不完整");
  }

  const project = await createProject({
    title,
    reviewType,
    domain,
    workspaceId,
    ownerId,
  });

  redirect(`/projects/${project.id}`);
}
