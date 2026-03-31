import { fetchProjectDefaults } from "@/lib/api";
import { submitNewProject } from "./actions";

export default async function NewProjectPage() {
  const defaults = await fetchProjectDefaults();

  return (
    <main className="grid" style={{ gap: 20 }}>
      <section className="card">
        <span className="badge">项目创建</span>
        <h1>新建项目</h1>
        <p className="muted">
          先创建项目，再进入研究问题定义、文献导入和筛选流程。
        </p>
      </section>

      <form action={submitNewProject} className="card grid" style={{ gap: 16 }}>
        <div>
          <label htmlFor="title">项目标题</label>
          <input id="title" name="title" required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="reviewType">项目类型</label>
          <select id="reviewType" name="reviewType" defaultValue="Meta 分析" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            <option value="Meta 分析">Meta 分析</option>
            <option value="系统综述">系统综述</option>
          </select>
        </div>

        <div>
          <label htmlFor="domain">学科方向</label>
          <select id="domain" name="domain" defaultValue="医学 / 公卫" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            <option value="医学 / 公卫">医学 / 公卫</option>
            <option value="心理学">心理学</option>
            <option value="教育学">教育学</option>
            <option value="护理学">护理学</option>
          </select>
        </div>

        <input type="hidden" name="workspaceId" value={defaults.workspace.id} />
        <input type="hidden" name="ownerId" value={defaults.owner.id} />

        <section className="card" style={{ background: "#f8fafc" }}>
          <h2>默认上下文</h2>
          <p className="muted">工作空间：{defaults.workspace.name}</p>
          <p className="muted">负责人：{defaults.owner.name} / {defaults.owner.email}</p>
        </section>

        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#1d4ed8", color: "white", fontWeight: 600 }}>
          创建项目并进入详情页
        </button>
      </form>
    </main>
  );
}
