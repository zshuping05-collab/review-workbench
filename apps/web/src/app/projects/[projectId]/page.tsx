import { fetchAnalysis, fetchExportPreview, fetchExtraction, fetchLiterature, fetchProject, fetchReviewQuestion, fetchScreening, fetchSearchStrategy } from "@/lib/api";
import { submitAnalysis } from "./analysis-actions";
import { submitExtraction } from "./extraction-actions";
import { addManualLiterature } from "./literature-actions";
import { createProtocolDraft } from "./protocol-draft-actions";
import { saveReviewQuestion } from "./review-question-actions";
import { submitScreeningDecision } from "./screening-actions";
import { requestExtractionSuggestion } from "./suggest-extraction-actions";

type ProjectDetailPageProps = {
  params: Promise<{ projectId: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const workflowSteps = [
  "研究问题定义",
  "文献导入与去重",
  "标题摘要筛选",
  "全文筛选",
  "数据提取",
  "Meta 分析",
  "写作导出",
];

export default async function ProjectDetailPage({ params, searchParams }: ProjectDetailPageProps) {
  const { projectId } = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const project = await fetchProject(projectId);
  const reviewQuestion = await fetchReviewQuestion(projectId);
  const literatureItems = await fetchLiterature(projectId);
  const screening = await fetchScreening(projectId);
  const extraction = await fetchExtraction(projectId);
  const analysis = await fetchAnalysis(projectId);
  const exportPreview = await fetchExportPreview(projectId);
  const searchStrategy = reviewQuestion ? await fetchSearchStrategy(projectId) : null;

  const getParam = (key: string) => {
    const value = resolvedSearchParams[key];
    return Array.isArray(value) ? value[0] ?? "" : value ?? "";
  };

  const prefill = {
    sourceRecordId: getParam("sourceRecordId"),
    studyLabel: getParam("studyLabel"),
    designType: getParam("designType"),
    sampleSize: getParam("sampleSize"),
    outcomeName: getParam("outcomeName"),
    preferredEffectSize: getParam("preferredEffectSize") || "OR",
    arm1Label: getParam("arm1Label"),
    arm2Label: getParam("arm2Label"),
  };

  return (
    <main className="grid" style={{ gap: 20 }}>
      <section className="card">
        <span className="badge">项目 {project.id}</span>
        <h1>{project.title}</h1>
        <p className="muted">
          {project.reviewType} · {project.domain} · 当前状态：{project.status}
        </p>
      </section>

      <section className="grid grid-3">
        <article className="card">
          <h2>研究设计</h2>
          <p className="muted">
            {project.reviewQuestion
              ? `${project.reviewQuestion.frameworkType} 已定义，纳入 / 排除标准已保存。`
              : "尚未配置研究问题与纳排标准。"}
          </p>
        </article>
        <article className="card">
          <h2>结局定义</h2>
          <p className="muted">已定义 {project.outcomeDefinitions.length} 个结局字段。</p>
        </article>
        <article className="card">
          <h2>文献样本</h2>
          <p className="muted">当前已关联 {project.sourceRecords.length} 条文献记录（展示前 5 条）。</p>
        </article>
      </section>

      <form action={createProtocolDraft.bind(null, projectId)} className="card grid" style={{ gap: 16 }}>
        <h2>研究主题输入</h2>
        <p className="muted">输入研究主题后，系统会先生成分析类型与 PICO / PECO 草案，并自动写入研究设计表单。</p>

        <div>
          <label htmlFor="topic">研究主题</label>
          <textarea id="topic" name="topic" rows={4} placeholder="例如：线上教学对护理本科生学习成绩的影响" required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#0f766e", color: "white", fontWeight: 600 }}>
          生成分析类型与 PICOS 草案
        </button>
      </form>

      <section className="card">
        <h2>工作流</h2>
        <ol className="list muted">
          {workflowSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2>检索策略（专业版）</h2>
        {searchStrategy ? (
          <div className="grid" style={{ gap: 12 }}>
            <p className="muted">分析类型：{searchStrategy.analysisType}</p>
            <p className="muted">问题框架：{searchStrategy.frameworkType}</p>
            <div>
              <strong>MeSH 主题词</strong>
              <div className="muted" style={{ marginTop: 8 }}>
                {searchStrategy.meshTerms.join(" / ") || "暂无"}
              </div>
            </div>
            <div>
              <strong>Emtree 主题词</strong>
              <div className="muted" style={{ marginTop: 8 }}>
                {searchStrategy.emtreeTerms.join(" / ") || "暂无"}
              </div>
            </div>
            <div>
              <strong>自由词扩展</strong>
              <div className="muted" style={{ marginTop: 8 }}>
                {searchStrategy.freeTextTerms.join(" / ") || "暂无"}
              </div>
            </div>
            <div>
              <strong>PubMed 检索式</strong>
              <pre style={{ whiteSpace: "pre-wrap", marginTop: 8, padding: 12, borderRadius: 12, background: "#f8fafc", overflowX: "auto" }}>{searchStrategy.pubmedQuery}</pre>
            </div>
            <div>
              <strong>Embase 检索式</strong>
              <pre style={{ whiteSpace: "pre-wrap", marginTop: 8, padding: 12, borderRadius: 12, background: "#f8fafc", overflowX: "auto" }}>{searchStrategy.embaseQuery}</pre>
            </div>
          </div>
        ) : (
          <p className="muted">先通过研究主题生成协议草案，才能形成检索策略。</p>
        )}
      </section>

      <form action={saveReviewQuestion.bind(null, projectId)} className="card grid" style={{ gap: 16 }}>
        <h2>研究设计</h2>

        <div>
          <label htmlFor="frameworkType">问题框架</label>
          <select id="frameworkType" name="frameworkType" defaultValue={reviewQuestion?.frameworkType ?? "PICO"} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            <option value="PICO">PICO</option>
            <option value="PECO">PECO</option>
          </select>
        </div>

        <div>
          <label htmlFor="population">Population</label>
          <input id="population" name="population" defaultValue={reviewQuestion?.population ?? ""} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="interventionOrExposure">Intervention / Exposure</label>
          <input id="interventionOrExposure" name="interventionOrExposure" defaultValue={reviewQuestion?.interventionOrExposure ?? ""} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="comparator">Comparator</label>
          <input id="comparator" name="comparator" defaultValue={reviewQuestion?.comparator ?? ""} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="outcomesText">Outcomes</label>
          <textarea id="outcomesText" name="outcomesText" defaultValue={reviewQuestion?.outcomesText ?? ""} rows={4} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="studyTypes">Study Types</label>
          <input id="studyTypes" name="studyTypes" defaultValue={reviewQuestion?.studyTypes ?? ""} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="inclusionCriteria">纳入标准</label>
          <textarea id="inclusionCriteria" name="inclusionCriteria" defaultValue={reviewQuestion?.inclusionCriteria ?? ""} rows={5} required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <div>
          <label htmlFor="exclusionCriteria">排除标准</label>
          <textarea id="exclusionCriteria" name="exclusionCriteria" defaultValue={reviewQuestion?.exclusionCriteria ?? ""} rows={5} required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>

        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#1d4ed8", color: "white", fontWeight: 600 }}>
          保存研究设计
        </button>
      </form>

      <section className="card">
        <h2>已定义结局</h2>
        {project.outcomeDefinitions.length > 0 ? (
          <ul className="list muted">
            {project.outcomeDefinitions.map((outcome) => (
              <li key={outcome.id}>
                {outcome.name}（{outcome.category} / {outcome.dataType} / {outcome.preferredEffectSize}）
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">暂无结局定义。</p>
        )}
      </section>

      <form action={addManualLiterature.bind(null, projectId)} className="card grid" style={{ gap: 16 }}>
        <h2>手工录入文献</h2>
        <div>
          <label htmlFor="title">标题</label>
          <input id="title" name="title" required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="doi">DOI</label>
          <input id="doi" name="doi" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="pmid">PMID</label>
          <input id="pmid" name="pmid" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="year">年份</label>
          <input id="year" name="year" type="number" min="1900" max="2100" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="abstract">摘要</label>
          <textarea id="abstract" name="abstract" rows={4} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#7c3aed", color: "white", fontWeight: 600 }}>
          添加文献到文献库
        </button>
      </form>

      <section className="card">
        <h2>文献库</h2>
        {literatureItems.length > 0 ? (
          <ul className="list muted">
            {literatureItems.map((record) => (
              <li key={record.id}>
                <strong>{record.title}</strong>
                {record.year ? ` (${record.year})` : ""}
                {record.doi ? ` · DOI: ${record.doi}` : ""}
                {record.pmid ? ` · PMID: ${record.pmid}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">暂无文献记录。</p>
        )}
      </section>

      <section className="card">
        <h2>PRISMA 流程图（基础版）</h2>
        <div className="grid" style={{ gap: 10 }}>
          <div className="prisma-node">
            <strong>导入文献</strong>
            <div className="muted" style={{ marginTop: 6 }}>{screening.prisma.imported}</div>
          </div>
          <div className="prisma-arrow">↓</div>
          <div className="prisma-node">
            <strong>标题摘要筛选</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              纳入 {screening.prisma.titleAbstractIncluded} · 排除 {screening.prisma.titleAbstractExcluded} · 待定 {screening.prisma.titleAbstractMaybe}
            </div>
          </div>
          <div className="prisma-arrow">↓</div>
          <div className="prisma-node">
            <strong>全文复筛</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              纳入 {screening.prisma.fullTextIncluded} · 排除 {screening.prisma.fullTextExcluded} · 待定 {screening.prisma.fullTextMaybe}
            </div>
          </div>
          <div className="prisma-arrow">↓</div>
          <div className="prisma-node">
            <strong>进入提取 / 分析</strong>
            <div className="muted" style={{ marginTop: 6 }}>可分析记录 {extraction.readyCount}</div>
          </div>
        </div>
      </section>

      <section className="card grid" style={{ gap: 16 }}>
        <h2>标题摘要筛选</h2>
        {screening.items.length > 0 ? (
          screening.items.map((item) => (
            <form key={`ta-${item.sourceRecordId}`} action={submitScreeningDecision.bind(null, projectId)} className="card grid" style={{ gap: 12, background: "#f8fafc" }}>
              <input type="hidden" name="sourceRecordId" value={item.sourceRecordId} />
              <input type="hidden" name="stage" value="title_abstract" />

              <div>
                <strong>{item.title}</strong>
                {item.year ? ` (${item.year})` : ""}
              </div>

              <div className="muted">{item.abstract || "暂无摘要"}</div>

              <div className="muted">去重状态：{item.dedupeStatus} · AI 建议：{item.aiRecommendation}</div>
              <div className="muted">AI 理由：{item.aiSuggestionReason}</div>

              <div className="muted">
                当前决策：{item.titleAbstractDecision?.decision ?? "未处理"}
                {item.titleAbstractDecision?.exclusionReasonCode ? ` · 原因：${item.titleAbstractDecision.exclusionReasonCode}` : ""}
              </div>

              <div>
                <label htmlFor={`decision-${item.sourceRecordId}`}>筛选结果</label>
                <select id={`decision-${item.sourceRecordId}`} name="decision" defaultValue={item.titleAbstractDecision?.decision ?? item.aiRecommendation ?? "maybe"} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
                  <option value="include">纳入</option>
                  <option value="exclude">排除</option>
                  <option value="maybe">待定</option>
                </select>
              </div>

              <div>
                <label htmlFor={`reason-${item.sourceRecordId}`}>排除原因</label>
                <input id={`reason-${item.sourceRecordId}`} name="exclusionReasonCode" defaultValue={item.titleAbstractDecision?.exclusionReasonCode ?? ""} placeholder="如：与研究问题不相关" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
              </div>

              <div>
                <label htmlFor={`rationale-${item.sourceRecordId}`}>备注</label>
                <textarea id={`rationale-${item.sourceRecordId}`} name="rationale" defaultValue={item.titleAbstractDecision?.rationale ?? ""} rows={3} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
              </div>

              <button type="submit" style={{ padding: "10px 14px", borderRadius: 12, border: 0, background: "#ea580c", color: "white", fontWeight: 600 }}>
                保存初筛决策
              </button>
            </form>
          ))
        ) : (
          <p className="muted">先录入文献，才能开始筛选。</p>
        )}
      </section>

      <section className="card grid" style={{ gap: 16 }}>
        <h2>全文复筛</h2>
        {screening.items.filter((item) => item.titleAbstractDecision?.decision === "include").length > 0 ? (
          screening.items
            .filter((item) => item.titleAbstractDecision?.decision === "include")
            .map((item) => (
              <form key={`ft-${item.sourceRecordId}`} action={submitScreeningDecision.bind(null, projectId)} className="card grid" style={{ gap: 12, background: "#fefce8" }}>
                <input type="hidden" name="sourceRecordId" value={item.sourceRecordId} />
                <input type="hidden" name="stage" value="full_text" />

                <div>
                  <strong>{item.title}</strong>
                  {item.year ? ` (${item.year})` : ""}
                </div>

                <div className="muted">
                  当前全文决策：{item.fullTextDecision?.decision ?? "未处理"}
                  {item.fullTextDecision?.exclusionReasonCode ? ` · 原因：${item.fullTextDecision.exclusionReasonCode}` : ""}
                </div>

                <div>
                  <label htmlFor={`full-decision-${item.sourceRecordId}`}>复筛结果</label>
                  <select id={`full-decision-${item.sourceRecordId}`} name="decision" defaultValue={item.fullTextDecision?.decision ?? "maybe"} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
                    <option value="include">纳入</option>
                    <option value="exclude">排除</option>
                    <option value="maybe">待定</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`full-reason-${item.sourceRecordId}`}>排除原因</label>
                  <input id={`full-reason-${item.sourceRecordId}`} name="exclusionReasonCode" defaultValue={item.fullTextDecision?.exclusionReasonCode ?? ""} placeholder="如：无全文或数据不完整" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
                </div>

                <div>
                  <label htmlFor={`full-rationale-${item.sourceRecordId}`}>备注</label>
                  <textarea id={`full-rationale-${item.sourceRecordId}`} name="rationale" defaultValue={item.fullTextDecision?.rationale ?? ""} rows={3} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
                </div>

                <button type="submit" style={{ padding: "10px 14px", borderRadius: 12, border: 0, background: "#ca8a04", color: "white", fontWeight: 600 }}>
                  保存复筛决策
                </button>
              </form>
            ))
        ) : (
          <p className="muted">初筛纳入后，文献会进入全文复筛区域。</p>
        )}
      </section>

      <section className="card">
        <h2>分析准备状态</h2>
        <div className="grid grid-3">
          <div>
            <strong>已具备分析条件</strong>
            <div className="muted">{extraction.readyCount}</div>
          </div>
          <div>
            <strong>待补字段</strong>
            <div className="muted">{extraction.blockedCount}</div>
          </div>
          <div>
            <strong>已提取记录</strong>
            <div className="muted">{extraction.items.length}</div>
          </div>
        </div>
      </section>

      <form action={requestExtractionSuggestion.bind(null, projectId)} className="card grid" style={{ gap: 16, background: "#eff6ff" }}>
        <h2>AI 候选提取</h2>
        <p className="muted">先选择一篇文献，生成候选提取结果，再人工确认后写入正式提取数据。</p>
        <div>
          <label htmlFor="sourceRecordIdSuggestion">来源文献</label>
          <select id="sourceRecordIdSuggestion" name="sourceRecordId" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            {literatureItems.map((record) => (
              <option key={record.id} value={record.id}>
                {record.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#0f766e", color: "white", fontWeight: 600 }}>
          生成 AI 提取候选
        </button>
      </form>

      <form action={submitExtraction.bind(null, projectId)} className="card grid" style={{ gap: 16 }}>
        <h2>基础数据提取</h2>
        <div>
          <label htmlFor="sourceRecordId">来源文献</label>
          <select id="sourceRecordId" name="sourceRecordId" defaultValue={prefill.sourceRecordId || literatureItems[0]?.id} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            {literatureItems.map((record) => (
              <option key={record.id} value={record.id}>
                {record.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="studyLabel">研究标签</label>
          <input id="studyLabel" name="studyLabel" defaultValue={prefill.studyLabel} required style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="designType">研究设计</label>
          <input id="designType" name="designType" defaultValue={prefill.designType} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="sampleSize">样本量</label>
          <input id="sampleSize" name="sampleSize" type="number" min="0" defaultValue={prefill.sampleSize} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="outcomeName">结局名称</label>
          <input id="outcomeName" name="outcomeName" defaultValue={prefill.outcomeName} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <div>
          <label htmlFor="preferredEffectSize">效应量类型</label>
          <select id="preferredEffectSize" name="preferredEffectSize" defaultValue={prefill.preferredEffectSize} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            <option value="OR">OR</option>
            <option value="RR">RR</option>
            <option value="MD">MD</option>
            <option value="SMD">SMD</option>
          </select>
        </div>
        <div className="grid grid-3">
          <div>
            <label htmlFor="arm1Label">组 1 标签</label>
            <input id="arm1Label" name="arm1Label" defaultValue={prefill.arm1Label} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm1N">组 1 N</label>
            <input id="arm1N" name="arm1N" type="number" min="0" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm1Events">组 1 事件数</label>
            <input id="arm1Events" name="arm1Events" type="number" min="0" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
        </div>
        <div className="grid grid-3">
          <div>
            <label htmlFor="arm1Mean">组 1 Mean</label>
            <input id="arm1Mean" name="arm1Mean" type="number" step="0.01" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm1Sd">组 1 SD</label>
            <input id="arm1Sd" name="arm1Sd" type="number" step="0.01" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div />
        </div>
        <div className="grid grid-3">
          <div>
            <label htmlFor="arm2Label">组 2 标签</label>
            <input id="arm2Label" name="arm2Label" defaultValue={prefill.arm2Label} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm2N">组 2 N</label>
            <input id="arm2N" name="arm2N" type="number" min="0" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm2Events">组 2 事件数</label>
            <input id="arm2Events" name="arm2Events" type="number" min="0" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
        </div>
        <div className="grid grid-3">
          <div>
            <label htmlFor="arm2Mean">组 2 Mean</label>
            <input id="arm2Mean" name="arm2Mean" type="number" step="0.01" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div>
            <label htmlFor="arm2Sd">组 2 SD</label>
            <input id="arm2Sd" name="arm2Sd" type="number" step="0.01" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
          </div>
          <div />
        </div>
        <button type="submit" style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: "#2563eb", color: "white", fontWeight: 600 }}>
          保存提取数据
        </button>
      </form>

      <section className="card">
        <h2>已提取数据</h2>
        {extraction.items.length > 0 ? (
          <ul className="list muted">
            {extraction.items.map((item) => (
              <li key={`${item.studyId}-${item.outcomeName}`}>
                <strong>{item.studyLabel}</strong> · {item.outcomeName} · {item.preferredEffectSize} · {item.analysisReady ? "可分析" : "待补字段"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">暂无提取记录。</p>
        )}
      </section>

      <section className="card">
        <h2>分析可用结局</h2>
        {analysis.readyOutcomes.length > 0 ? (
          <ul className="list muted">
            {analysis.readyOutcomes.map((item) => (
              <li key={item.outcomeDefinitionId}>
                <strong>{item.outcomeName}</strong> · 默认效应量 {item.preferredEffectSize} · 可分析研究数 {item.readyStudyCount}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">暂无可用于分析的结局。</p>
        )}
      </section>

      <form action={submitAnalysis.bind(null, projectId)} className="card grid" style={{ gap: 16 }}>
        <h2>运行 Meta 分析</h2>
        <div>
          <label htmlFor="outcomeDefinitionId">选择结局</label>
          <select id="outcomeDefinitionId" name="outcomeDefinitionId" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            {analysis.readyOutcomes.map((item) => (
              <option key={item.outcomeDefinitionId} value={item.outcomeDefinitionId}>
                {item.outcomeName}（{item.readyStudyCount} 项研究）
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="effectMeasure">效应量</label>
          <select id="effectMeasure" name="effectMeasure" defaultValue="OR" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            {analysis.supportedMeasures.map((measure) => (
              <option key={measure} value={measure}>{measure}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="modelType">模型类型</label>
          <select id="modelType" name="modelType" defaultValue="random" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }}>
            {analysis.supportedModels.map((model) => (
              <option key={model} value={model}>{model}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="subgroupField">亚组字段（可选）</label>
          <input id="subgroupField" name="subgroupField" placeholder="如：study design" style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "1px solid #cbd5e1" }} />
        </div>
        <button type="submit" disabled={analysis.readyOutcomes.length === 0} style={{ padding: "12px 16px", borderRadius: 12, border: 0, background: analysis.readyOutcomes.length === 0 ? "#94a3b8" : "#059669", color: "white", fontWeight: 600 }}>
          运行分析
        </button>
      </form>

      <section className="card">
        <h2>最近一次分析结果</h2>
        {analysis.latestRun ? (
          <div className="grid" style={{ gap: 16 }}>
            <div className="grid grid-3">
              <div>
                <strong>总效应</strong>
                <div className="muted">{analysis.latestRun.result.totalEffect}</div>
              </div>
              <div>
                <strong>95% CI</strong>
                <div className="muted">{analysis.latestRun.result.confidenceInterval}</div>
              </div>
              <div>
                <strong>I²</strong>
                <div className="muted">{analysis.latestRun.result.heterogeneity}</div>
              </div>
              <div>
                <strong>纳入研究数</strong>
                <div className="muted">{analysis.latestRun.result.includedStudies}</div>
              </div>
              <div>
                <strong>效应量</strong>
                <div className="muted">{analysis.latestRun.effectMeasure}</div>
              </div>
              <div>
                <strong>模型</strong>
                <div className="muted">{analysis.latestRun.modelType}</div>
              </div>
            </div>

            <div className="grid" style={{ gap: 16 }}>
              {analysis.latestRun.artifactUrls?.forestPlot ? (
                <div>
                  <strong>森林图</strong>
                  <div style={{ marginTop: 10, padding: 12, borderRadius: 12, border: "1px solid #cbd5e1", background: "#fff" }}>
                    <img src={analysis.latestRun.artifactUrls.forestPlot} alt="Forest plot" style={{ width: "100%", height: "auto", display: "block", borderRadius: 8 }} />
                  </div>
                </div>
              ) : (
                <div>
                  <strong>森林图占位</strong>
                  <div className="result-bar" style={{ marginTop: 10 }}>
                    <span style={{ width: `${Math.min(100, Number(analysis.latestRun.result.totalEffect) * 35)}%` }} />
                  </div>
                </div>
              )}

              {analysis.latestRun.artifactUrls?.funnelPlot ? (
                <div>
                  <strong>漏斗图</strong>
                  <div style={{ marginTop: 10, padding: 12, borderRadius: 12, border: "1px solid #cbd5e1", background: "#fff" }}>
                    <img src={analysis.latestRun.artifactUrls.funnelPlot} alt="Funnel plot" style={{ width: "100%", height: "auto", display: "block", borderRadius: 8 }} />
                  </div>
                </div>
              ) : null}

              <p className="muted">
                {analysis.latestRun.artifactUrls?.forestPlot ? "当前结果已接入 R 生成的正式图形输出。" : "当前仍使用占位图，待 R 图形产物可用后会自动切换为正式输出。"}
              </p>
            </div>
          </div>
        ) : (
          <p className="muted">尚未运行分析。</p>
        )}
      </section>

      <section className="card grid" style={{ gap: 16 }}>
        <h2>导出预览</h2>
        <div>
          <strong>Markdown 预览</strong>
          <pre style={{ whiteSpace: "pre-wrap", marginTop: 10, padding: 16, borderRadius: 12, background: "#0f172a", color: "#e2e8f0", overflowX: "auto" }}>
            {exportPreview.markdown}
          </pre>
        </div>
        <div>
          <strong>HTML 预览</strong>
          <div style={{ marginTop: 10, padding: 16, borderRadius: 12, border: "1px solid #cbd5e1", background: "#fff" }} dangerouslySetInnerHTML={{ __html: exportPreview.html }} />
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a href={`/projects/${projectId}/print`} target="_blank" rel="noreferrer" className="badge" style={{ padding: "8px 14px" }}>
            打开打印友好版（可另存为 PDF）
          </a>
          <a href={`/projects/${projectId}/report`} target="_blank" rel="noreferrer" className="badge" style={{ padding: "8px 14px" }}>
            打开正式报告模板
          </a>
        </div>
      </section>
    </main>
  );
}
