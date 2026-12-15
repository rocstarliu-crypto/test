# Davflare 云盘读写测试 V1.0

状态：待实际验收，不是正式成果。

测试库为公开仓库，仅保存测试代码与无敏感信息的结果；不保存真实密钥、业务资料、分享链接或目录清单。

## 操作
1. 在本仓库 Settings → Secrets and variables → Actions → New repository secret 创建 `DAVFLARE_API_KEY`，Value 填仍有效的 Davflare 密钥（建议独立测试密钥）。
2. Actions → EIA cloud API and MCP test → Run workflow → main。首次提交工作流会执行一次网络探测；没有 Secret 时仅探测，不写入云盘。
3. 查看该次运行 Summary。网络探测、API 鉴权、独立目录、上传/下载/覆盖后下载、MCP 初始化/工具发现/读取/上传/下载校验均记录独立状态。
4. 每次运行使用 `LLM-Test/github-<run_id>-<run_attempt>/`，只覆盖本次新建测试文件，不删除任何文件。无重试循环、无定时运行；每小时不超过10次。
5. 全部通过后再将使用说明及成果归入 `验收/`，由用户决定最终存放位置。GitHub Actions 仍须在 `.github/workflows/` 下才能执行。

接口：`https://files.eia-ai.com`，原始地址 `https://llm-handoff-91db3400da.pages.dev`；密钥仅向自定义域名发送。API 使用 X-Api-Key；MCP 使用同样认证。原始域名只进行无凭据网络探测。

本测试不建立通用同步桥梁，不将私有资料复制到公开仓库。测试结果只记录状态和校验结论。
