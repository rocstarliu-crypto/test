# 环评物料平衡 V1.3 开发测试版

0. 查看程序工作流程：基线 V1.2 → build.py 增量构建 → 单文件 HTML → 本地浏览器计算 → Excel/JSON 输出。

- 双击 `EIA_Material_Balance_V1.3_Dev.html` 离线使用；请使用独立测试项目，暂不作为正式报告成果。
- 源码：baseline_V1.2.html、build.py、workspace.js、phase_panel.js、backcalc.js；原版独立保存。
- 复现：`python build.py`；测试：`node test.js`。
- 计划及验收限制见 PLAN.md、CHANGELOG.md、TEST_REPORT.md、TEST_LOG.txt。
