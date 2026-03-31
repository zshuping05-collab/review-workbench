import { Injectable } from "@nestjs/common";
import { prisma } from "@review-workbench/db";
import { ExportPreviewResponse } from "./export.types";

@Injectable()
export class ExportService {
  async getPreview(projectId: string): Promise<ExportPreviewResponse> {
    const [project, reviewQuestion, sourceRecords, screening, extraction, latestRun] = await Promise.all([
      prisma.project.findUnique({
        where: { id: projectId },
        select: {
          title: true,
          reviewType: true,
          domain: true,
          status: true,
        },
      }),
      prisma.reviewQuestion.findUnique({
        where: { projectId },
        select: {
          frameworkType: true,
          population: true,
          interventionOrExposure: true,
          comparator: true,
          outcomesText: true,
          inclusionCriteria: true,
          exclusionCriteria: true,
        },
      }),
      prisma.sourceRecord.findMany({
        where: { projectId },
        select: { id: true },
      }),
      prisma.screeningDecision.findMany({
        where: { projectId },
        select: { stage: true, decision: true },
      }),
      prisma.outcomeData.findMany({
        where: {
          study: { projectId },
        },
        include: {
          study: {
            select: {
              studyLabel: true,
            },
          },
          outcomeDefinition: {
            select: {
              name: true,
              preferredEffectSize: true,
            },
          },
        },
      }),
      prisma.analysisRun.findFirst({
        where: { projectId },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    if (!project) {
      throw new Error("项目不存在");
    }

    const titleAbstractIncluded = screening.filter((item) => item.stage === "title_abstract" && item.decision === "include").length;
    const titleAbstractExcluded = screening.filter((item) => item.stage === "title_abstract" && item.decision === "exclude").length;
    const fullTextIncluded = screening.filter((item) => item.stage === "full_text" && item.decision === "include").length;
    const fullTextExcluded = screening.filter((item) => item.stage === "full_text" && item.decision === "exclude").length;

    const extractionLines = extraction.length > 0
      ? extraction.map((item) => `- ${item.study.studyLabel} / ${item.outcomeDefinition.name} / ${item.outcomeDefinition.preferredEffectSize}`).join("\n")
      : "- 暂无提取记录";

    const latestRunResult = latestRun?.resultJson ? JSON.parse(latestRun.resultJson) : null;

    const markdown = `# ${project.title}\n\n## 项目概况\n- 类型：${project.reviewType}\n- 学科方向：${project.domain}\n- 当前状态：${project.status}\n\n## 研究设计\n- 框架：${reviewQuestion?.frameworkType ?? "待补充"}\n- Population：${reviewQuestion?.population ?? "待补充"}\n- Intervention / Exposure：${reviewQuestion?.interventionOrExposure ?? "待补充"}\n- Comparator：${reviewQuestion?.comparator ?? "待补充"}\n- Outcomes：${reviewQuestion?.outcomesText ?? "待补充"}\n\n### 纳入标准\n${reviewQuestion?.inclusionCriteria ?? "待补充"}\n\n### 排除标准\n${reviewQuestion?.exclusionCriteria ?? "待补充"}\n\n## PRISMA 基础统计\n- 导入文献：${sourceRecords.length}\n- 初筛纳入：${titleAbstractIncluded}\n- 初筛排除：${titleAbstractExcluded}\n- 复筛纳入：${fullTextIncluded}\n- 复筛排除：${fullTextExcluded}\n\n## 已提取数据\n${extractionLines}\n\n## 最近一次分析结果\n- 总效应：${latestRunResult?.totalEffect ?? "未运行"}\n- 95% CI：${latestRunResult?.confidenceInterval ?? "未运行"}\n- I²：${latestRunResult?.heterogeneity ?? "未运行"}\n- 纳入研究数：${latestRunResult?.includedStudies ?? 0}\n`;

    const html = `
      <article>
        <h1>${project.title}</h1>
        <h2>项目概况</h2>
        <ul>
          <li>类型：${project.reviewType}</li>
          <li>学科方向：${project.domain}</li>
          <li>当前状态：${project.status}</li>
        </ul>
        <h2>研究设计</h2>
        <ul>
          <li>框架：${reviewQuestion?.frameworkType ?? "待补充"}</li>
          <li>Population：${reviewQuestion?.population ?? "待补充"}</li>
          <li>Intervention / Exposure：${reviewQuestion?.interventionOrExposure ?? "待补充"}</li>
          <li>Comparator：${reviewQuestion?.comparator ?? "待补充"}</li>
          <li>Outcomes：${reviewQuestion?.outcomesText ?? "待补充"}</li>
        </ul>
        <h3>纳入标准</h3>
        <p>${reviewQuestion?.inclusionCriteria ?? "待补充"}</p>
        <h3>排除标准</h3>
        <p>${reviewQuestion?.exclusionCriteria ?? "待补充"}</p>
        <h2>PRISMA 基础统计</h2>
        <ul>
          <li>导入文献：${sourceRecords.length}</li>
          <li>初筛纳入：${titleAbstractIncluded}</li>
          <li>初筛排除：${titleAbstractExcluded}</li>
          <li>复筛纳入：${fullTextIncluded}</li>
          <li>复筛排除：${fullTextExcluded}</li>
        </ul>
        <h2>最近一次分析结果</h2>
        <ul>
          <li>总效应：${latestRunResult?.totalEffect ?? "未运行"}</li>
          <li>95% CI：${latestRunResult?.confidenceInterval ?? "未运行"}</li>
          <li>I²：${latestRunResult?.heterogeneity ?? "未运行"}</li>
          <li>纳入研究数：${latestRunResult?.includedStudies ?? 0}</li>
        </ul>
      </article>
    `;

    const reportHtml = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${project.title} - 报告</title>
          <style>
            body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 40px; }
            h1, h2, h3 { color: #0f172a; }
            .section { margin-bottom: 28px; }
            .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
            .box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; }
            .muted { color: #475569; }
          </style>
        </head>
        <body>
          <h1>${project.title}</h1>
          <div class="section grid">
            <div class="box"><strong>项目类型</strong><div class="muted">${project.reviewType}</div></div>
            <div class="box"><strong>学科方向</strong><div class="muted">${project.domain}</div></div>
            <div class="box"><strong>当前状态</strong><div class="muted">${project.status}</div></div>
            <div class="box"><strong>研究框架</strong><div class="muted">${reviewQuestion?.frameworkType ?? "待补充"}</div></div>
          </div>
          <div class="section box">
            <h2>研究设计</h2>
            <p><strong>Population：</strong>${reviewQuestion?.population ?? "待补充"}</p>
            <p><strong>Intervention / Exposure：</strong>${reviewQuestion?.interventionOrExposure ?? "待补充"}</p>
            <p><strong>Comparator：</strong>${reviewQuestion?.comparator ?? "待补充"}</p>
            <p><strong>Outcomes：</strong>${reviewQuestion?.outcomesText ?? "待补充"}</p>
          </div>
          <div class="section box">
            <h2>PRISMA 基础统计</h2>
            <p>导入文献：${sourceRecords.length}</p>
            <p>初筛纳入：${titleAbstractIncluded}；初筛排除：${titleAbstractExcluded}</p>
            <p>复筛纳入：${fullTextIncluded}；复筛排除：${fullTextExcluded}</p>
          </div>
          <div class="section box">
            <h2>分析结果摘要</h2>
            <p>总效应：${latestRunResult?.totalEffect ?? "未运行"}</p>
            <p>95% CI：${latestRunResult?.confidenceInterval ?? "未运行"}</p>
            <p>I²：${latestRunResult?.heterogeneity ?? "未运行"}</p>
            <p>纳入研究数：${latestRunResult?.includedStudies ?? 0}</p>
          </div>
        </body>
      </html>
    `;

    return { markdown, html, reportHtml };
  }
}
