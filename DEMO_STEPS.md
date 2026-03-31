# 演示步骤

本文档用于快速演示 `review-workbench` 的真实工作流。

## 演示前准备

确认以下服务已启动：

- API: `http://localhost:3001`
- Web: `http://localhost:3003`

确认 PostgreSQL 已接入，且 `.env` 已正确配置。

## 推荐演示入口

如果保留了本地验证项目，可直接打开：

```text
http://localhost:3003/projects/cmnee4b1j0001us5sh7enr6ef
```

该项目已包含：
- 真实 PostgreSQL 数据
- 2 条文献
- 2 条提取记录
- 已运行完成的 R 正式分析
- 森林图 / 漏斗图

## 演示顺序

### 1. 展示项目列表 / 新建项目

- 打开首页或项目列表页
- 说明系统支持创建系统综述 / Meta 分析项目
- 展示默认工作空间和负责人上下文

### 2. 展示项目详情页

重点说明页面包含：
- 研究设计
- 文献录入
- 筛选
- 提取
- 分析
- 导出预览

### 3. 展示文献与提取数据

说明当前验证项目已有：
- 2 条文献
- 2 条提取数据
- 统一结局：`考试通过率`

强调：
- 同一项目内同名结局会复用同一个 outcomeDefinition
- 因此多研究能够正确聚合进入同一 meta outcome

### 4. 展示分析摘要

说明分析摘要中：
- 可分析结局数已正确聚合
- `考试通过率` 对应 `2` 项研究

### 5. 展示正式分析结果

展示页面中的结果区块：
- 总效应：`2.26`
- 95% CI：`1.27 to 4.01`
- I²：`0%`
- 纳入研究数：`2`

说明这是正式 R 分析结果，而不是 fallback 占位结果。

### 6. 展示森林图 / 漏斗图

在页面中展示正式图形。

如需单独验证接口，可打开：

```text
http://localhost:3001/api/projects/cmnee4b1j0001us5sh7enr6ef/analysis/runs/cmneguqio0001uslk0ijufc0x/artifacts/forest-plot
```

```text
http://localhost:3001/api/projects/cmnee4b1j0001us5sh7enr6ef/analysis/runs/cmneguqio0001uslk0ijufc0x/artifacts/funnel-plot
```

### 7. 展示导出预览

展示：
- Markdown 预览
- HTML 预览
- 打印友好版 / 报告页入口

## 演示时可强调的亮点

- 全流程不是纯静态页面，而是接了真实 PostgreSQL
- 分析不是占位逻辑，而是走了真实 R 脚本
- 图形结果支持通过 API 单独访问
- 前后端已经完成一轮真实闭环验证

## 如果需要从头演示

可按下面顺序重新走一遍：

1. 新建项目
2. 手工录入文献
3. 录入提取数据
4. 查看分析摘要
5. 运行分析
6. 查看森林图 / 漏斗图
7. 查看导出预览
