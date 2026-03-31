# meta-r service

这个目录现在用于第一版 R 统计服务接入。

当前内容：
- `run_meta_analysis.R`：Rscript 可执行分析脚本

当前职责：
- 接收确认后的 outcome 数据
- 返回结构化 JSON 结果
- 作为 Analysis 模块的优先执行引擎

当前状态：
- 已接入 Node 调用链
- 默认使用 `RSCRIPT_PATH` 或 `D:/R/R-4.5.2/bin/Rscript.exe`
- 当前脚本先输出第一版真实 R 结果协议
- 下一步替换为 `metafor` / `meta` 的正式实现，并补森林图/漏斗图产物
