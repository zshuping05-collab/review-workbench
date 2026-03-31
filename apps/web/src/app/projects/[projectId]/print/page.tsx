import { fetchExportPreview, fetchProject } from "@/lib/api";

type PrintPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function PrintPage({ params }: PrintPageProps) {
  const { projectId } = await params;
  const project = await fetchProject(projectId);
  const preview = await fetchExportPreview(projectId);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px", background: "white" }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ marginBottom: 8 }}>{project.title}</h1>
        <p style={{ color: "#475569" }}>打印友好版，可直接使用浏览器打印为 PDF。</p>
      </header>

      <article
        style={{ lineHeight: 1.7, color: "#0f172a" }}
        dangerouslySetInnerHTML={{ __html: preview.html }}
      />
    </main>
  );
}
