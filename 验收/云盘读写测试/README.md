# EIA 私有云盘 — GPT 经 GitHub Actions 读写原理、配置与使用说明 V1.1

- 使用说明版本：V1.1（2026-12-15，扩充原理、配置、操作口令和故障处理）。
- 已验收程序版本：V1.0，未修改程序、接口或密钥。
- 验收日期：2026-12-15；13/13 PASS。
- [真实验收运行记录 49484844961](https://github.com/rocstarliu-crypto/test/actions/runs/49484844961)；[测试触发提交](https://github.com/rocstarliu-crypto/test/commit/99fafe1de3621512eabd7a9889ae998f696156e7)。

## 一、建设目的与实现原理

### 1.1 要解决什么问题

建立统一的私有云盘，让 GPT、Claude、Codex 等 LLM 不必人工来回传递文件，能够读取项目资料、编辑文件、将成果写回云盘。用户只说任务及目标位置，不必自己编写 curl、Python 或 Git 命令。

普通 GPT 对话中的 Python 数据分析环境不具备直接调用外部 API 的网络能力；本次已经验证 GitHub Actions 可以作为独立的联网执行环境。密钥只解决身份鉴权，并不赋予 GPT 网络执行能力。

### 1.2 总体关系图

```text
用户（自然语言提出任务）
          │
          ▼
GPT（理解任务、编写内容、组织操作指令、复核结果）
          │ 已授权的 GitHub 连接器
          ▼
GitHub 仓库 rocstarliu-crypto/test
          │ 提交 commit；符合指定路径才触发
          ▼
GitHub Actions 云端 Runner（Ubuntu + Python）
          │ 读取 GitHub Secret：DAVFLARE_API_KEY
          │ HTTPS 请求；X-Api-Key 鉴权
          ├───────────────┐
          ▼               ▼
 Davflare HTTP API    Davflare MCP
          └───────┬───────┘
                  ▼
 Cloudflare Pages（网盘界面、鉴权及文件管理）
                  │ BUCKET 绑定
                  ▼
 Cloudflare R2（实际文件字节）
                  │
                  ▼
 Actions 校验读回内容 → 日志 / Summary → GitHub 连接器 → GPT 汇报
```

上述链路的固定合成文件测试已经通过。普通 GPT 任意业务文件的读取与回传仍需开发安全的数据通道，不能把测试通过误解为已经建成通用操作工具。

### 1.3 每个组件负责什么

| 组件 | 作用 | 是否存业务文件 |
|---|---|---|
| GPT | 理解任务、决定内容、生成操作指令、核查 | 非长期存储 |
| GitHub 连接器 | 让 GPT 创建或修改仓库文件、提交及读取 Actions 结果 | 不负责运行云盘 API |
| GitHub test 库 | 测试代码、触发入口、验收说明 | 公开库，禁止存私有业务资料 |
| GitHub Actions | 实际运行 Python、发出联网 API/MCP 请求 | 临时执行环境 |
| GitHub Secrets | 保存密钥并在运行时注入环境变量 | 仅凭据，不是文件仓库 |
| Davflare | 网盘界面、API、MCP、鉴权及文件操作 | 管理 R2 对象 |
| Cloudflare Pages | 托管 Davflare 服务 | 非主要文件存储 |
| Cloudflare R2 | 保存实际文件 | 是 |
| files.eia-ai.com | 网盘访问地址、API/MCP 域名 | 不是独立存储空间 |

域名、邮箱和 DO 工作台彼此独立；本方案不修改邮箱、DO 或其他仓库。绑定域名不等于开启 R2 公共访问。

### 1.4 API、MCP、分享链接如何选择

| 方式 | 作用 | 本方案状态 |
|---|---|---|
| HTTP API | 通过 GET/POST 等请求读写、覆盖、创建目录；适合程序执行及大文件 | Actions 实测读写、覆盖及校验通过 |
| MCP | 将 API 封装为 LLM 可调用工具；远程 Streamable HTTP | Actions 实测 initialize、tools/list、list、upload、download 通过 |
| 分享链接 | 免登录临时下载、收集上传；分别授权；收集最长7天 | 非本次 Actions 验收对象，不能直接覆盖原文件 |
| GPT 原生 MCP | 客户端直接接入网盘 | 本次没有验收 |
| Claude / Codex 直接 API 或 MCP | 在具备联网及认证能力的客户端使用，避免 GitHub 中转 | 本次没有验收 |

API 和 MCP 访问同一个云盘，不需要复制两套资料。有联网能力的客户端优先直连；普通 GPT 缺少直连能力时可采用 Actions 中转。Davflare 不是 Git：没有 Git commit/diff/merge 等完整版本控制。

## 二、已完成的配置和文件位置

### 2.1 Cloudflare 与 Davflare

| 项目 | 配置值或要求 |
|---|---|
| Pages 项目 | llm-handoff-91db3400da |
| 自定义域名 | https://files.eia-ai.com |
| 原始地址 | https://llm-handoff-91db3400da.pages.dev |
| DNS | files 子域名 CNAME 指向上述 Pages 域名 |
| R2 绑定 | BUCKET（实际桶名以控制台为准） |
| 公共读取 | WEBDAV_PUBLIC_READ=0；R2 不开放公开访问 |
| API 地址 | https://files.eia-ai.com/api/ |
| MCP 地址 | https://files.eia-ai.com/mcp |
| 功能开关 | API Key 与 MCP 均须开启 |
| API 鉴权 | X-Api-Key: <有效密钥>；或 Authorization: Bearer <有效密钥> |

管理密码和 API Key 不同；不需要将 Cloudflare 管理员账号、密码或 R2 全权限密钥交给 LLM。官方接口依据：[Davflare 固定版本中文 API 文档](https://github.com/fanchenggang/Davflare/blob/c5ac9600b9dc5ae9032d754edf8d5781bc81b78d/docs/API.zh-CN.md)。

### 2.2 GitHub 设置（已完成，不用重复操作）

1. [test 仓库](https://github.com/rocstarliu-crypto/test)，默认分支 main，公开。
2. Settings → Secrets and variables → Actions → Repository secrets → New repository secret。
3. Name 填 DAVFLARE_API_KEY，Value 填 Davflare 生成的有效 API Key。已经创建并通过鉴权测试。不要填在 Deploy keys（SSH）中。
4. 密钥到期后，在 [Actions Secrets](https://github.com/rocstarliu-crypto/test/settings/secrets/actions) 编辑同名 Secret；不需要修改工作流、不需要重新部署云盘。
5. Actions 读取 Secret 的表达式是 `secrets.DAVFLARE_API_KEY`，运行时注入同名环境变量。GPT 不需要读取真实值；GitHub 不会通过普通文件接口返回 Secret 明文。
6. 工作流运行权限为 contents: read；这是 Runner 的 GitHub 仓库权限，不是 Davflare 的文件权限。Davflare 密钥本身权限较广，不能假定已限制到某个测试目录。

### 2.3 仓库目录结构及管理规则

```text
test/
  .github/workflows/
    eia-cloud-test.yml                 实际运行程序 V1.0
  云盘读写测试/
    README.md                         测试入口、指向验收说明
    run-request.txt                   提交触发信号，不是任意命令解析器
  验收/
    云盘读写测试/
      README.md                       本说明 V1.1
      eia-cloud-test-V1.0.yml          已验收源码快照（不直接执行）
```

测试过程放 test 对应项目目录；测试通过后将成果快照和使用说明归入 验收/项目名称/；最终存放位置由用户决定。GitHub 要求实际运行的工作流在 .github/workflows 下，因此保留执行入口。归档文档修改不会触发测试。

## 三、GPT 说到做到：每次操作如何运行

### 3.1 当前已经可执行的固定验收

| 步骤 | 执行者 | 实际动作 |
|---|---|---|
| 1 | 用户 | 说“通过 GitHub Actions 测试私盘读写” |
| 2 | GPT | 读取本说明和现有工作流，检查是否有足够运行次数 |
| 3 | GPT | 更新 云盘读写测试/run-request.txt，提交至 main |
| 4 | GitHub | 根据 push 路径过滤自动启动一次 Actions |
| 5 | Runner | 读取 Secret，访问两个域名；仅向自定义域名发送凭据 |
| 6 | Runner | API 读取根目录、新建独立目录、上传、下载、覆盖并再次下载 |
| 7 | Runner | MCP initialize、tools/list、list、upload、download |
| 8 | Runner | SHA256 对比实际下载字节，输出 PASS/FAIL/BLOCKED |
| 9 | GPT | 按触发 commit 查找运行编号、读取 job 日志，逐项汇报 |
| 10 | 用户/GPT | 查看云盘测试成果；验收通过后归档说明 |

也可在 [Actions 页面](https://github.com/rocstarliu-crypto/test/actions) 选择 EIA cloud API and MCP test → Run workflow → main 手动运行。

重要：V1.0 不读取 run-request.txt 的内容，只把该文件的变化当成启动信号。不能在里面随便写业务文件名就声称可以读写任意文件。每次运行执行同一套合成文件测试。

### 3.2 实际接口与操作

| 操作 | 接口或 MCP 工具 | V1.0 验收情况 |
|---|---|---|
| 查询目录 | GET /api/list?path= | PASS |
| 创建目录 | POST /api/mkdir，JSON {path} | PASS |
| 上传 | POST /api/upload?path=目录/；X-File-Name + 原始字节 | PASS |
| 下载 | GET /api/download?path=完整文件键 | PASS |
| 修改覆盖 | POST /api/upload?path=目录/&overwrite=1 | PASS，仅独立测试文件 |
| MCP 发现工具 | POST /mcp，initialize、tools/list | PASS |
| MCP 调用工具 | POST /mcp，tools/call（list/upload/download） | PASS |
| MCP 覆盖编辑 | 依照实际工具参数定义 | 未单独测试 |
| 复制、移动、删除、打包、大文件 | Davflare 官方接口 | 本次未测试 |

中文文件路径由 Python URL 编码；密钥放 HTTP 标头，不放 URL。API 默认不覆盖同名文件，只有明确 overwrite=1 才覆盖；V1.0 仅覆盖当次自己创建的测试文件。SHA256 一致说明文件字节一致，不代表业务内容正确。

### 3.3 执行限制与保护

- 每次运行生成 LLM-Test/github-<run_id>-<run_attempt>/，避免影响历史或业务资料。
- 工作流仅监听 main 上指定两个路径的 push，另有手动触发；没有定时或无限重试。
- 并发组 eia-cloud-test，cancel-in-progress: false；单次 job 超时5分钟，单个 HTTP 请求超时15秒。
- 每小时 Actions 不超过10次为用户管理规则，并非现有代码已实现自动计数；执行前需要核对近期运行。不要以多次空提交轮询结果。
- HTTP 客户端不跟随重定向，密钥只发送至自定义域名；原始 Pages 地址仅匿名探测。
- 公开日志只写测试名、状态、错误类别及状态码，不打印目录明细、密钥或业务文件内容。
- 不删除现有文件，不修改 GitHub Actions 其他工作流、邮箱或其他仓库。

## 四、以后只需要怎么说（用户操作口令）

本说明将“私盘”“私有云盘”“EIA云盘”统一指 https://files.eia-ai.com；“Git 中转”“Action 中转”指 GPT 使用 GitHub 连接器及 Actions 执行 HTTP 请求。优先使用已确认的直连接口；普通 GPT 无直连时采用已验收的 Actions 路线。每次先区分固定测试与业务操作。

| 你可以直接说 | GPT 应如何理解与执行 | 当前状态 |
|---|---|---|
| 再测试一下我的私盘 | 通过 test 库现有工作流执行 API/MCP 全套验收，读回日志 | 已具备 |
| 通过 Git Action 测试私盘能不能编辑 | 同一固定工作流，重点核查 API overwrite 及修改后 SHA256 | 已具备 |
| 查一下刚才私盘测试结果 | 读取指定或最近相关运行日志，不重复触发 | 已具备 |
| 私盘密钥换了，重新测试 | 用户更新同名 Secret 后，触发一次完整验收 | 已具备 |
| 把本次测试成果放到验收目录 | 保存源码快照及证据、完整使用说明，最终位置由用户决定 | 已具备 |
| 通过 Git Action 读取私盘中某目录/某文件 | 指定真实路径，读取内容并安全回传 GPT | 通用业务桥待开发 |
| 把这个文件上传到我的私盘某目录 | 使用真实文件字节，上传后读回校验，默认不覆盖 | 通用业务桥待开发 |
| 修改私盘中的某文件，另存 V1.1 | 读取原文件、按要求编辑、新文件上传、复核 | 通用业务桥待开发 |
| 按 Git 的方式管理我的私盘 | 采用明确版本号、修改记录、备份及冲突保护 | 完整版本管理待开发 |

未来业务指令至少明确动作、云盘路径、文件或修改要求；已有上下文明确的内容不要求用户重复。默认只读或新增版本，不能自行删除、移动或覆盖原有业务文件。若用户明确要求覆盖，仍需先检查原文件版本及冲突、保留备份并重新读取校核。

### 4.1 推荐给 GPT 的一句话

“通过 GitHub Actions 操作我的 EIA 私盘，按 test 库验收目录的云盘读写测试使用说明执行；不要重新问密钥，不要公开业务资料，实际操作后重新读取验证并汇报结果。”

对固定测试可以直接执行；对真实业务文件，该句表示开发或使用安全通用桥的需求，不代表 V1.0 已经具备任意文件操作能力。没有安全通道时必须说明阻塞，不得将文件放进公开仓库绕过限制。

## 五、真实验收记录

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

真实测试目录：`LLM-Test/github-49484844961-1/`。
- api-test.txt：初始 EIA GitHub Actions API test V1.0 加换行；最终 EIA GitHub Actions API edited V1.1 加换行。
- mcp-test.txt：EIA GitHub Actions MCP test V1.0 加换行。
- 两个文件下载字节均通过 SHA256 校验；未删除文件、未修改业务资料。
- 第一次运行 [49482553949](https://github.com/rocstarliu-crypto/test/actions/runs/49482553949) 两项网络探测通过，其余因未配置 Secret 被阻塞；添加 Secret 后第二次运行全部通过。

## 六、故障判断与修复

| 表现 | 含义 | 处理 |
|---|---|---|
| 匿名访问返回401或403 | 预期的权限保护，不代表网络故障 | 固定测试继续 |
| 带有效密钥预期读取却返回401 | 可能密钥错误、过期或 API 开关关闭 | 查 Secret 及 Davflare 设置 |
| MCP 返回404 | 可能接口地址或功能开关问题 | 检查 /mcp、API Key 与 MCP 开关 |
| DNS、HTTPS、超时错误 | 网络或域名链路异常 | 核查 DNS、证书、Pages 状态；不盲目重部署 |
| BLOCKED: DAVFLARE_API_KEY not configured | Runner 未收到 Secret | 检查仓库 Repository secrets 名称 |
| 下载 SHA256 不一致 | 实际返回的字节与预期不同 | 保留测试文件、检查响应和目标路径 |
| 工作流未出现 | 可能触发路径不匹配或 Actions 未启用 | 查 commit、分支、路径及 Actions 状态 |
| 普通 GPT 仍无法直接调用 API | 与 Actions 网络是不同运行环境 | 用已验收中转路线；不重复索要密钥 |
| API/MCP 测试通过但业务文件未回传 | 固定测试不是通用桥 | 建设安全的数据回传方案 |

日志结果只认实际执行；不能把接口文档、计划、网页打开或 HTTP 200 单独当作文件写入成功。

## 七、后续正式使用需要补齐的部分

1. 通用任务指令：明确 list/read/upload/edit 等操作、路径、版本、覆盖授权；白名单校验，不执行任意 shell 指令。
2. 安全文件传输：GPT 需要读到实际业务内容并能把生成文件传给 Runner。公开 test 库及其日志、产物不能充当私有资料中转站；另行设计私有授权通道并验收。
3. 权限保护：Davflare 密钥可执行广泛文件操作；需要限制路径与动作、独立密钥及轮换。
4. 并发和版本：读取原版本标识，写前复核，冲突时停止；默认生成递增版本并记录变更。
5. 正式验收：实际 Word/Excel/MD/ZIP 文件读取、编辑、写回、下载及完整性校验，GPT 与 Claude 双向交接。另行测试 MCP 覆盖。
6. 通过后把通用工具及使用说明归档 test/验收，最终部署位置由用户决定。

本次 V1.1 仅完善说明，没有修改 V1.0 的工作流、运行触发入口、云盘、密钥或其他仓库；不会因此发起新的 Actions。
