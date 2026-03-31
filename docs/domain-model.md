# Meta 分析与系统综述工作台 Domain Model

## 1. 设计目标
本数据模型用于支持系统综述 / Meta 分析工作流，强调：
- 文献、筛选、提取、分析、写作分层
- 审计与追溯
- AI 候选结果与人工确认结果分离
- 分析结果可重复生成

## 2. 核心实体

### 2.1 User
表示系统用户。

关键字段：
- id
- name
- email
- role
- createdAt
- updatedAt

---

### 2.2 Workspace
表示团队 / 课题组 / 个人工作空间。

关键字段：
- id
- name
- ownerId
- createdAt
- updatedAt

关系：
- 一个 Workspace 有多个 User
- 一个 Workspace 有多个 Project

---

### 2.3 Project
表示一个系统综述 / Meta 分析项目。

关键字段：
- id
- workspaceId
- title
- reviewType
- domain
- status
- ownerId
- createdAt
- updatedAt

关系：
- 一个 Project 关联一个 ReviewQuestion
- 一个 Project 包含多个 SourceRecord
- 一个 Project 包含多个 OutcomeDefinition
- 一个 Project 包含多个 AnalysisRun
- 一个 Project 包含多个 ManuscriptSection

---

### 2.4 ReviewQuestion
表示研究问题与 protocol 级配置。

关键字段：
- id
- projectId
- frameworkType
- population
- interventionOrExposure
- comparator
- outcomesText
- studyTypes
- inclusionCriteria
- exclusionCriteria
- protocolDraft
- version
- createdAt
- updatedAt

说明：
- outcomesText 可先存文本，后续拆成结构化 OutcomeDefinition

---

### 2.5 OutcomeDefinition
表示项目级结局定义。

关键字段：
- id
- projectId
- name
- category
- dataType
- preferredEffectSize
- unit
- subgroupFieldsJson
- createdAt
- updatedAt

说明：
- `category`：primary / secondary
- `dataType`：binary / continuous
- `preferredEffectSize`：OR / RR / MD / SMD

---

### 2.6 SourceRecord
表示原始文献记录。

关键字段：
- id
- projectId
- sourceType
- externalId
- doi
- pmid
- title
- abstract
- authorsJson
- journal
- year
- rawMetadataJson
- normalizedMetadataJson
- dedupeClusterId
- importStatus
- createdAt
- updatedAt

说明：
- 原始 metadata 与标准化 metadata 分开保存
- `sourceType`：pubmed / crossref / ris / bibtex / manual

---

### 2.7 FullTextDocument
表示文献全文及解析结果。

关键字段：
- id
- sourceRecordId
- fileUrl
- parseStatus
- extractedText
- structuredSectionsJson
- parserVersion
- createdAt
- updatedAt

说明：
- 全文与书目记录拆分保存
- 解析失败不影响书目信息存在

---

### 2.8 ScreeningDecision
表示筛选决策。

关键字段：
- id
- projectId
- sourceRecordId
- stage
- reviewerId
- decision
- exclusionReasonCode
- rationale
- createdAt
- updatedAt

说明：
- `stage`：title_abstract / full_text
- `decision`：include / exclude / maybe
- 每个阶段的决策单独建表，便于审计

---

### 2.9 Study
表示纳入后的研究单元。

关键字段：
- id
- projectId
- sourceRecordId
- studyLabel
- country
- setting
- designType
- sampleSize
- notes
- createdAt
- updatedAt

说明：
- 一篇文献可能拆成多个研究单元

---

### 2.10 EvidenceSpan
表示原文证据片段。

关键字段：
- id
- fullTextDocumentId
- textSnippet
- page
- section
- charStart
- charEnd
- locatorJson
- createdAt

说明：
- 用于支撑字段提取与写作追溯

---

### 2.11 ExtractedField
表示字段级提取结果。

关键字段：
- id
- studyId
- fieldName
- candidateValue
- normalizedValue
- unit
- status
- sourceSpanId
- extractorType
- confirmedBy
- confirmedAt
- createdAt
- updatedAt

说明：
- `status`：suggested / confirmed / rejected / edited / needs_manual_fill
- `extractorType`：ai / manual / imported
- 保留候选值和确认值分层

---

### 2.12 OutcomeData
表示进入分析层的结局数据记录。

关键字段：
- id
- studyId
- outcomeDefinitionId
- arm1Label
- arm1N
- arm1Events
- arm1Mean
- arm1Sd
- arm2Label
- arm2N
- arm2Events
- arm2Mean
- arm2Sd
- effectSizeInputComplete
- confirmationStatus
- createdAt
- updatedAt

说明：
- 用于 Meta 分析的结构化输入
- 不直接替代字段级提取，而是分析层视图

---

### 2.13 AnalysisRun
表示一次确定性统计分析运行。

关键字段：
- id
- projectId
- outcomeDefinitionId
- modelType
- effectMeasure
- subgroupField
- paramsJson
- includedStudyIdsJson
- resultJson
- artifactUrlsJson
- status
- errorLog
- createdBy
- createdAt
- updatedAt

说明：
- `status`：pending / running / done / failed
- 保存图表地址、结果摘要、模型参数

---

### 2.14 ManuscriptSection
表示写作草稿片段。

关键字段：
- id
- projectId
- sectionType
- contentDraft
- citationLinksJson
- evidenceLinksJson
- status
- version
- createdAt
- updatedAt

说明：
- `sectionType`：introduction / methods / results / discussion / appendix
- MVP 主要支持 methods / results

---

### 2.15 AuditEvent
表示审计事件。

关键字段：
- id
- projectId
- actorId
- entityType
- entityId
- action
- beforeJson
- afterJson
- createdAt

说明：
- 记录筛选、提取确认、分析运行、导出等关键动作

## 3. 关键关系

### Project 相关
- Workspace 1:N Project
- Project 1:1 ReviewQuestion
- Project 1:N OutcomeDefinition
- Project 1:N SourceRecord
- Project 1:N Study
- Project 1:N AnalysisRun
- Project 1:N ManuscriptSection
- Project 1:N AuditEvent

### Literature 相关
- SourceRecord 1:0..1 FullTextDocument
- SourceRecord 1:N ScreeningDecision
- SourceRecord 1:N Study

### Extraction 相关
- Study 1:N ExtractedField
- Study 1:N OutcomeData
- ExtractedField N:1 EvidenceSpan

### Analysis 相关
- OutcomeDefinition 1:N OutcomeData
- OutcomeDefinition 1:N AnalysisRun

## 4. 状态模型建议

### Project.status
- draft
- protocol_defined
- literature_imported
- deduplicated
- title_abstract_screening_in_progress
- title_abstract_screening_done
- full_text_screening_in_progress
- full_text_screening_done
- extraction_in_progress
- analysis_ready
- analysis_done
- draft_ready
- completed

### ExtractedField.status
- suggested
- confirmed
- rejected
- edited
- needs_manual_fill

### AnalysisRun.status
- pending
- running
- done
- failed

## 5. 数据模型原则

1. 原始数据与标准化数据分开保存
2. AI 候选结果与人工确认结果分开保存
3. 字段提取与分析输入分层保存
4. 文本输出与证据来源保持关联
5. 所有关键操作都写入 AuditEvent

## 6. MVP 实现建议

MVP 阶段可先按以下优先级建表：
1. User / Workspace / Project
2. ReviewQuestion / OutcomeDefinition
3. SourceRecord / FullTextDocument
4. ScreeningDecision
5. Study / ExtractedField / EvidenceSpan
6. OutcomeData / AnalysisRun
7. ManuscriptSection / AuditEvent

## 7. 后续扩展预留
- ReviewAssignment：多人筛选分配
- ConflictResolution：筛选冲突解决
- RiskOfBiasAssessment：偏倚评估
- ExportJob：导出任务记录
- TemplateLibrary：课题组模板库
- Comment / Annotation：审阅批注
