# EIA 私有云盘 GitHub Actions 读写验收 V1.0

验收日期：2026-12-15。结果：13/13 PASS。
运行证据：[Actions 49484844961](https://github.com/rocstarliu-crypto/test/actions/runs/49484844961)，提交 99fafe1de3621512eabd7a9889ae998f696156e7。

## 一、架构与适用范围

GPT → GitHub 连接器（提交测试指令）→ GitHub Actions（HTTPS）→ Davflare API / MCP → Cloudflare R2。
本次仅验证测试通道和合成文件读写；未建立任意业务文件中转、自动双向同步、普通 GPT 原生 MCP 或 Claude 接入。公开 test 仓库不得存储业务文件、目录清单、私有分享链接或真实凭据。

## 二、真实测试结果

| 项目 | 结果 |
|---|---|
| 自定义域名 HTTPS / 匿名访问拒绝 | PASS，401 |
| Pages 域名 HTTPS / 匿名访问拒绝 | PASS，401 |
| API 鉴权读取目录 | PASS |
| API 创建测试目录 | PASS |
| API 上传 | PASS |
| API 下载 SHA256 | PASS |
| API 覆盖修改 | PASS |
| API 修改后下载 SHA256 | PASS |
| MCP initialize | PASS |
| MCP tools/list | PASS |
| MCP list | PASS |
| MCP upload | PASS |
| MCP download SHA256 | PASS |

云盘测试目录：`LLM-Test/github-49484844961-1/`（首次运行 attempt 1）。
`api-test.txt` 初始字节为 EIA GitHub Actions API test V1.0 加换行；最终为 EIA GitHub Actions API edited V1.1 加换行。
`mcp-test.txt` 为 EIA GitHub Actions MCP test V1.0 加换行。
没有删除任何文件；没有修改现有业务资料。MCP 覆盖编辑未单独测试。

## 三、使用说明

1. 仓库 Settings → Secrets and variables → Actions → Repository secrets，设置 `DAVFLARE_API_KEY`（仍有效的 Davflare 密钥）；不在源码或日志里填密钥。
2. 在 Actions 中选择 EIA cloud API and MCP test → Run workflow → main；或由 GPT 修改 `云盘读写测试/run-request.txt` 并提交一次。密钥轮换后只更新 Secret。
3. 查看运行 Summary 或日志，13项全部 PASS 才认定读写通过。每次使用新的 run_id/attempt 测试目录，仅覆盖本次独立创建的合成文件。
4. 401 检查密钥是否过期或 API 开关；404 检查 MCP 开关或路径；网络探测失败检查 DNS/HTTPS。无密钥时仅执行网络探测，其他项目 BLOCKED。失败不自动无限重试。
5. 每小时 Actions 不超过10次；不设置定时运行。修改归档文档不触发测试。

## 四、配置与文件位置

域名 https://files.eia-ai.com；MCP https://files.eia-ai.com/mcp；API 鉴权 X-Api-Key。
原始 pages.dev 域名仅用于匿名网络探测，不发送凭据。
执行文件仍在 `.github/workflows/eia-cloud-test.yml`；本目录保留同版本源码快照。GitHub 工作流必须位于 .github/workflows 才能运行。
测试库只用于测试及验收存档，最终成果存放位置由用户决定。

## 五、后续开发边界

若要让 GPT 按自然语言读写任意私有业务资料，需要另行实现受控任务指令、私有结果传输、权限限制及并发冲突保护；不要将私有文件写入公开 test 仓库或公开 Actions 日志/产物。API 密钥权限较广，建议测试结束后撤销或轮换。Davflare 不提供 Git 式完整版本控制；未经授权不覆盖、删除业务文件。
