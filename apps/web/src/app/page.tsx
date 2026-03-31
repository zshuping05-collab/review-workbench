import Link from "next/link";

const metrics = [
  { label: "项目数", value: "3", note: "1 个项目已进入分析阶段" },
  { label: "纳入文献", value: "48", note: "12 篇待完成全文筛选" },
  { label: "可分析结局", value: "6", note: "2 个结局已生成图表" },
];

export default function HomePage() {
  return (
    <main className="grid" style={{ gap: 24 }}>
      <section className="card">
        <span className="badge">MVP 工作台</span>
        <h1>Meta 分析与系统综述工作台</h1>
        <p className="muted">
          面向研究生的系统综述 / Meta 分析工作流产品。用一条可追溯、可审计的流程完成建题、筛选、提取、分析与写作导出。
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <Link href="/projects" className="badge" style={{ padding: "8px 14px" }}>
            进入项目列表
          </Link>
        </div>
      </section>

      <section className="grid grid-3">
        {metrics.map((item) => (
          <article key={item.label} className="card">
            <div className="muted">{item.label}</div>
            <div style={{ fontSize: 32, fontWeight: 700, margin: "8px 0" }}>{item.value}</div>
            <div className="muted">{item.note}</div>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>当前产品原则</h2>
        <ul className="list muted">
          <li>没有来源的内容不能进入正式稿。</li>
          <li>没有人审确认的数值不能进入正式分析。</li>
          <li>统计结果必须来自确定性分析引擎。</li>
          <li>聊天不是入口，工作流才是入口。</li>
        </ul>
      </section>
    </main>
  );
}
