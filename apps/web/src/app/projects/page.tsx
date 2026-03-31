import Link from "next/link";
import { fetchProjects } from "@/lib/api";

const statusMap: Record<string, string> = {
  draft: "草稿",
  protocol_defined: "研究问题已定义",
  literature_imported: "已导入文献",
  deduplicated: "已去重",
  title_abstract_screening_in_progress: "标题摘要筛选中",
  title_abstract_screening_done: "标题摘要筛选完成",
  full_text_screening_in_progress: "全文筛选中",
  full_text_screening_done: "全文筛选完成",
  extraction_in_progress: "数据提取中",
  analysis_ready: "可进入分析",
  analysis_done: "已完成分析",
  draft_ready: "草稿已生成",
  completed: "已完成",
};

export default async function ProjectsPage() {
  const projects = await fetchProjects();

  return (
    <main className="grid" style={{ gap: 20 }}>
      <section className="card" style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
        <div>
          <h1>项目列表</h1>
          <p className="muted">先围绕项目推进工作流，而不是从聊天开始。</p>
        </div>
        <Link href="/projects/new" className="badge" style={{ padding: "8px 14px" }}>
          新建项目
        </Link>
      </section>

      <section className="grid">
        {projects.map((project) => (
          <article key={project.id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <div>
                <h2 style={{ marginBottom: 8 }}>{project.title}</h2>
                <div className="muted">项目类型：{project.reviewType}</div>
                <div className="muted">学科方向：{project.domain}</div>
                <div className="muted">当前阶段：{statusMap[project.status] ?? project.status}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="badge">{statusMap[project.status] ?? project.status}</div>
                <div style={{ marginTop: 12 }}>
                  <Link href={`/projects/${project.id}`}>查看项目详情</Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
