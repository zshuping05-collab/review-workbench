# review-workbench

面向系统综述 / Meta 分析工作流的全栈原型项目。

项目包含：
- Next.js 前端工作台
- NestJS API
- Prisma + PostgreSQL 数据持久化
- R `meta` 包正式分析
- 森林图 / 漏斗图图形产物输出

## 当前能力

- 创建项目并进入综述工作流
- 维护研究问题、纳排标准与检索策略草案
- 录入文献并进行筛选
- 填写提取数据并生成可分析结局
- 运行 Meta 分析并返回正式结果
- 通过 API 访问森林图 / 漏斗图
- 在前端页面展示正式分析图形与结果摘要

## 技术栈

- Web: Next.js 15
- API: NestJS 11
- Database: PostgreSQL + Prisma
- Analysis: R + `meta` / `metafor`
- Package manager: pnpm

## 目录结构

```text
apps/
  api/        NestJS API
  web/        Next.js 前端
packages/
  db/         Prisma schema、client、seed
services/
  meta-r/     R 分析脚本
docs/         产品、流程与领域文档
```

## 环境变量

参考 `.env.example`：

```env
DATABASE_URL="postgresql://user:password@localhost:5432/review_workbench"
NEXT_PUBLIC_API_BASE_URL="http://localhost:3001/api"
RSCRIPT_PATH="D:/R/R-4.5.2/bin/Rscript.exe"
ANTHROPIC_API_KEY="your_api_key"
```

本地开发时实际使用 `.env`，该文件不会提交到仓库。

## 本地启动

### 1. 安装依赖

```bash
pnpm install
```

### 2. 准备数据库

确保本机 PostgreSQL 已可用，然后执行：

```bash
pnpm --filter @review-workbench/db db:generate
pnpm --filter @review-workbench/db exec prisma db push
pnpm --filter @review-workbench/db db:seed
```

### 3. 启动 API

PowerShell / Windows：

```powershell
$env:DATABASE_URL="postgresql://..."
pnpm --filter api start:dev
```

或者使用现有 `.env` 后直接启动。

默认端口：`3001`

### 4. 启动 Web

```powershell
$env:NEXT_PUBLIC_API_BASE_URL="http://localhost:3001/api"
pnpm --filter web dev
```

生产模式验证：

```powershell
pnpm --filter web build
$env:PORT="3003"
pnpm --filter web start
```

## 已完成验证

项目已经完成真实 PostgreSQL + R 闭环验证：

- PostgreSQL 接入成功
- Prisma schema / seed 成功
- 真实项目、文献、提取数据写入成功
- 同名 outcomeDefinition 可在同一项目内复用
- R 正式分析可返回结果与 artifact URLs
- 森林图 / 漏斗图接口返回 `200 image/png`
- 前端项目详情页可显示正式图形输出

## 关键修复点

- 修复提取阶段同项目同名 outcomeDefinition 复用逻辑
- 修复 review-question 空响应导致的前端解析错误
- 修复 R 脚本路径解析
- 修复 artifact 路由参数与内部字段映射
- API 支持通过 `PORT` 覆盖默认端口

## 仓库说明

当前仓库已初始化并推送到 GitHub，可继续用于：
- 演示原型流程
- 后续功能开发
- 接入真实数据库与分析样本扩展
