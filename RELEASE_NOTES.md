# Release Notes

## review-workbench initial release

### Summary

本版本完成了 `review-workbench` 的首个可运行闭环版本，覆盖：
- 前端工作台
- NestJS API
- Prisma + PostgreSQL 持久化
- R `meta` 分析
- 森林图 / 漏斗图正式产物输出

### Included

- 项目创建与默认上下文
- 研究设计与协议草案
- 文献录入
- 筛选流程
- 提取流程
- Meta 分析摘要与运行
- 导出预览
- 正式分析图接口

### Key fixes completed during validation

- 修复同项目同名 outcomeDefinition 未复用，导致多研究无法正确聚合的问题
- 修复 review-question 空响应触发的前端 JSON 解析错误
- 修复 R 脚本路径解析错误
- 修复 artifact 路由参数与内部字段映射问题
- API 支持环境变量覆盖端口
- 忽略本地临时分析产物，避免污染仓库

### Validation completed

已完成本地真实闭环验证：

- PostgreSQL 成功接入
- Prisma push / seed 成功
- 真实项目数据写入成功
- 同一结局聚合为 2 项研究
- R 正式分析成功返回结果
- 森林图接口返回 `200 image/png`
- 漏斗图接口返回 `200 image/png`
- 前端页面显示正式图形输出

### Current demo project

本地验证项目：

- Project ID: `cmnee4b1j0001us5sh7enr6ef`
- Latest run ID: `cmneguqio0001uslk0ijufc0x`

### Notes

- `.env` 未纳入版本控制
- 本地验证测试数据当前保留，便于继续演示
- 如需干净演示环境，可后续手动清理测试项目数据
