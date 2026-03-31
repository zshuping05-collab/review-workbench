# Meta 分析与系统综述工作台 Workflow Spec

## 1. 工作流目标
定义系统综述 / Meta 分析项目从创建到导出的核心状态流转、输入输出、审批规则和异常处理逻辑。

## 2. 总体流程

1. 项目创建
2. 研究问题定义
3. 文献导入与标准化
4. 去重
5. 标题摘要筛选
6. 全文筛选
7. 数据提取
8. 数据确认
9. Meta 分析
10. 写作导出
11. 审计与复核

## 3. 流程节点说明

### 3.1 项目创建

#### 输入
- 项目名称
- 项目类型（系统综述 / Meta 分析）
- 学科方向

#### 输出
- Project 实例
- 初始状态：`draft`

#### 状态变化
- `draft` → `protocol_defined`

#### 规则
- 项目创建后必须先完成研究问题定义，才能进入文献导入阶段

---

### 3.2 研究问题定义

#### 输入
- PICO / PECO 字段
- 纳入标准
- 排除标准
- 主要结局
- 次要结局

#### 输出
- ReviewQuestion
- OutcomeDefinition 列表
- protocol 草稿

#### 状态变化
- `protocol_defined`

#### 规则
- 研究问题必须保存成功
- 至少定义一个主要结局
- 纳排标准不能为空

#### 异常处理
- 如果结局定义不完整，阻止进入筛选流程

---

### 3.3 文献导入与标准化

#### 输入
- DOI / PMID
- RIS 文件
- BibTeX 文件
- 手工录入元数据

#### 输出
- SourceRecord 列表
- 标准化 metadata

#### 状态变化
- `literature_imported`

#### 规则
- 所有导入记录都必须保留原始来源信息
- 标准化 metadata 与原始 metadata 分开存储

#### 异常处理
- 导入失败的记录进入 `import_error`
- 不阻塞其他成功记录继续流转

---

### 3.4 去重

#### 输入
- SourceRecord 列表

#### 输出
- 去重后的主记录
- duplicate cluster 信息

#### 状态变化
- `deduplicated`

#### 规则
- DOI / PMID 一致优先判定为重复
- 无 DOI/PMID 时用标题相似度 + 作者 + 年份辅助判断
- 必须允许人工覆盖自动去重结果

#### 异常处理
- 高相似但不确定的记录进入 `needs_review`

---

### 3.5 标题摘要筛选

#### 输入
- 去重后文献列表
- 标题
- 摘要
- 纳排标准

#### 输出
- ScreeningDecision(stage=`title_abstract`)

#### 状态变化
- `title_abstract_screening_in_progress`
- `title_abstract_screening_done`

#### 规则
- 每篇文献必须有 include / exclude / maybe 三选一
- exclude 必须记录 reason code
- AI 只提供建议，不可自动提交最终结果

#### 异常处理
- 摘要缺失的记录自动标记 `needs_manual_review`

---

### 3.6 全文筛选

#### 输入
- 标题摘要阶段通过或待定的文献
- 全文 PDF 或全文文本

#### 输出
- ScreeningDecision(stage=`full_text`)

#### 状态变化
- `full_text_screening_in_progress`
- `full_text_screening_done`

#### 规则
- 仅通过标题摘要筛选的记录允许进入全文筛选
- 全文排除也必须有 reason code
- 无全文的记录不能进入提取流程

#### 异常处理
- 全文缺失记录标记 `missing_full_text`

---

### 3.7 数据提取

#### 输入
- 全文纳入文献
- OutcomeDefinition
- 提取模板

#### 输出
- Study
- ExtractedField
- OutcomeData
- EvidenceSpan

#### 状态变化
- `extraction_in_progress`
- `extraction_ready_for_review`

#### 规则
- AI 提取值默认状态为 `suggested`
- 所有关键数值字段必须关联证据片段
- 同一 study 可对应多个 outcome 记录

#### 异常处理
- 提取失败的字段进入 `needs_manual_fill`
- 缺少关键数值字段时，该 outcome 标记 `not_analysis_ready`

---

### 3.8 数据确认

#### 输入
- suggested 状态字段
- 人工修正值

#### 输出
- confirmed / rejected / edited 的字段状态
- 可分析的 OutcomeData 集合

#### 状态变化
- `data_review_in_progress`
- `analysis_ready`

#### 规则
- 未 confirmed 的关键字段不得进入 Meta 分析
- 人工编辑必须记录编辑者与时间
- 一旦字段被修改，应保留原始候选值

#### 异常处理
- 冲突字段进入 `review_conflict`

---

### 3.9 Meta 分析

#### 输入
- 已确认的 OutcomeData
- 分析参数：effect size、模型类型、亚组字段

#### 输出
- AnalysisRun
- 结果 JSON
- 森林图
- 漏斗图
- 结果摘要

#### 状态变化
- `analysis_running`
- `analysis_done`
- `analysis_failed`

#### 规则
- 分析只能基于 confirmed 字段
- 所有分析必须记录模型参数
- 图表与数值结果必须可重复生成

#### 异常处理
- 缺失必要字段时阻止分析
- 计算失败时保留失败日志

---

### 3.10 写作导出

#### 输入
- ReviewQuestion
- ScreeningDecision 汇总
- AnalysisRun
- 已确认提取数据

#### 输出
- Methods 草稿
- Results 草稿
- 图表与表格清单
- 导出文档

#### 状态变化
- `draft_generation_in_progress`
- `draft_ready`

#### 规则
- 写作内容只能引用库内已导入文献
- 所有结果段落必须关联 AnalysisRun 或提取记录
- 无来源内容不得进入导出结果

#### 异常处理
- 如果引用映射失败，阻止正式导出

---

### 3.11 审计与复核

#### 输入
- 所有操作日志
- 所有状态流转记录

#### 输出
- AuditEvent
- PRISMA 流程数据
- 待确认项清单

#### 规则
- 所有筛选决策必须可追溯到操作人
- 所有提取确认必须保留历史
- 所有分析运行必须有唯一 run 记录

## 4. 状态机建议

### 4.1 项目级状态
- `draft`
- `protocol_defined`
- `literature_imported`
- `deduplicated`
- `title_abstract_screening_in_progress`
- `title_abstract_screening_done`
- `full_text_screening_in_progress`
- `full_text_screening_done`
- `extraction_in_progress`
- `analysis_ready`
- `analysis_done`
- `draft_ready`
- `completed`

### 4.2 字段级状态
- `suggested`
- `confirmed`
- `rejected`
- `edited`
- `needs_manual_fill`

### 4.3 分析级状态
- `pending`
- `running`
- `done`
- `failed`

## 5. AI 模块边界

### 5.1 AI 可以做的事
- protocol 草稿
- 筛选建议与解释
- 提取候选值
- 证据片段定位建议
- Methods / Results 草稿编排

### 5.2 AI 不可以做的事
- 最终纳入 / 排除拍板
- 最终确认关键数值字段
- 直接生成统计结果
- 编造引用
- 补造缺失数据

## 6. MVP 必须保证的约束

1. 所有 exclude 决策都有理由
2. 所有进入分析的数据都已经 confirmed
3. 所有导出内容都可回溯来源
4. 所有分析都有独立运行记录
5. 所有 AI 输出都可以被人工覆盖
