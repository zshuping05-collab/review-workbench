import { fetchExportPreview, fetchProject } from "@/lib/api";

type ReportPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ReportPage({ params }: ReportPageProps) {
  const { projectId } = await params;
  const project = await fetchProject(projectId);
  const preview = await fetchExportPreview(projectId);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px 80px", background: "#ffffff" }}>
      <header style={{ marginBottom: 24, borderBottom: "2px solid #e2e8f0", paddingBottom: 16 }}>
        <h1 style={{ margin: 0 }}>{project.title}</h1>
        <p style={{ color: "#475569", marginTop: 8 }}>正式报告模板预览，可作为后续 PDF 渲染服务的基础。</p>
      </header>
      <article dangerouslySetInnerHTML={{ __html: preview.reportHtml }} />
    </main>
  );
}
