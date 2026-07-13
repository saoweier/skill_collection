## Context

当前 `skillreview` 是一个 Next.js 14 App Router 的 MVP：列表页 `/` 与详情页 `/skill/[name]` 全部由 `lib/data/skills.ts` 里写死的 12 条 mock 驱动；没有用户账号，评分弹窗提交后什么都不发生，顶栏「提交技能」是空按钮，安装卡的下载是占位。项目铁律是「数据访问层是唯一真相、调用点零改动」——这为本设计提供了天然接缝：只要把访问函数的实现从「内存数组」换成「持久化存储层」，上游页面/组件一行不用改。

本次变更要把项目从「静态骨架」推进到一条真实闭环：**注册/登录 → 提交 skill（元信息 + SKILL.md 内容）→ 持久化存储 → 市集展示 → 五维打分落库 → 下载安装**，并把示例数据清空让项目回到完全初始化、由真实提交驱动的状态。

利益相关方：skill 的使用者与贡献者（最终用户）、后续要在本骨架上接真正数据库的开发同学。

约束：
- 视觉与交互以 `mockup/` 两张 HTML 为权威参考，不删除。
- 保持「数据访问函数签名不变」的既有约定，使换库时调用点零改动。
- 开发环境为 Windows，避免需要原生编译的依赖（如 `better-sqlite3`、`bcrypt`）。
- UI 文案沿用蓝图中文风格；不写注释（除非被要求）。

## Goals / Non-Goals

**Goals:**
- 用户可注册 / 登录 / 登出，登录态在 httpOnly cookie 中维持，客户端能读取当前用户。
- 已登录用户可在 `/submit` 提交一个 skill（元信息 + `SKILL.md` 内容），提交后立即可在列表/详情看到。
- 已登录用户可在详情页提交五维评分，评分落库并实时聚合成综合分与评分条数。
- 详情页可真正下载该 skill 的 `SKILL.md` 内容为文件。
- 引入一个持久化存储层（本地 JSON 文件），实现到现有访问函数签名之下；清空 12 条示例 mock，项目从空状态启动。
- `lib/data/skills.ts` 对外导出的函数名/签名保持不变，上游页面/组件零改动。

**Non-Goals:**
- 生产级数据库（Postgres/SQLite）与多实例水平扩展——本期用 JSON 文件，靠抽象层使后续替换局部化。
- 邮箱验证、密码找回、第三方 OAuth、角色权限与审核流。
- 评论提交落库、Fork 真实计算、安装量真实计数（本期保留既有静态/近似展示）。
- 文件附件上传（图片、zip 包）——skill 内容以粘贴的 `SKILL.md` 文本为准；下载即导出该文本。
- 单元/集成测试框架引入（项目目前无测试基建）；验收以 `lint`/`typecheck`/`build` 全绿 + 人工走查为准。

## Decisions

### 1. 存储后端：本地 JSON 文件存储（零原生依赖）
- **选择**：在受 git 忽略的 `var/data/` 下按域分文件：`users.json`、`skills.json`、`scores.json`、`sessions.json`。`lib/store/` 提供读写原子化（写临时文件再 rename）+ 进程内串行写队列的小工具。
- **理由**：零原生依赖、零配置，Windows 上无需编译工具链，可肉眼检查数据；契合既有「单一数据源」哲学；写文件用 temp+rename 保证不会写到一半。
- **备选**：① `better-sqlite3`——更接近真实 DB，但需原生编译，Windows 上易踩坑，否。② Prisma + SQLite——要 codegen 与 schema 迁移，本期过度。③ 纯内存（重启即丢）——不是真正的后端，否。

### 2. 鉴权：scrypt 哈希 + 服务端 session（httpOnly cookie）
- **选择**：注册时用 Node 内置 `crypto.scrypt` 逐用户加盐哈希密码（`salt` + `passwordHash` 存 `users.json`）；登录成功生成 `crypto.randomBytes` 的 session token，存 `{token → userId, createdAt}` 到 `sessions.json`，并以 `sr_session` httpOnly + `SameSite=Lax`（生产加 `Secure`）cookie 下发。`lib/auth/session.ts` 提供 `getCurrentUser()`（读 cookie → 查 session → 查 user）供服务端组件/路由使用；`GET /api/auth/me` 供客户端读取。
- **理由**：全程用 Node 内置 `crypto`，零新依赖；服务端 session 可即时登出（删 session），比无状态 JWT 更可控；httpOnly + SameSite 降低 XSS/CSRF 风险。
- **备选**：① JWT——需密钥管理且无状态吊销困难，否。② NextAuth/Auth.js——Provider 配置对「邮箱+密码」单场景偏重，且引入依赖，否。

### 3. 受保护入口：Next 中间件 + 服务端守卫
- **选择**：`middleware.ts` 拦截 `/submit` 与写操作路由，未登录重定向到 `/login?next=...`；API 写路由在 handler 内再用 `getCurrentUser()` 校验，未登录返回 401。
- **理由**：中间件做页面级快速拦截，handler 内做权威校验形成纵深防御；不依赖单一关卡。
- **备选**：仅在每个 handler 里校验——页面级体验差（未登录直接看到表单再被拒），否。

### 4. 数据模型演进（`lib/types.ts`，保持蓝图短键兼容）
- **选择**：
  - 新增 `User { id; email; username; salt; passwordHash; createdAt }`。
  - 新增 `ScoreSubmission { id; skillId; userId; s: Scores; comment?; createdAt }`。
  - `Skill` 追加可选持久化字段 `id?; authorId?; submittedAt?`，其余蓝图短键（`n`/`s`/`scCount`/`av`/`icBg` 等）保持不变，确保既有组件与 mock 兼容。
  - 提交入库时仍由 `withDefaults()` 自动补展示字段（`keywords`/`related`/`md`/`versions`），保证详情页对最小提交也能渲染。
- **理由**：向后兼容是既有约定；持久化字段全部可选，避免破坏现有 mock 写法与组件 props。

### 5. 数据访问层改造（签名不变）
- **选择**：`lib/data/skills.ts` 内部由「读模块内数组」改为「读存储层」；`getAllSkills`/`getSkillByName`/`getRelated`/`getTopHot`/`getCategories`/`getHotTags` 名字与签名完全不变。新增写入口供 API 调用：`createSkill(input, author)`、`addScore(skillName, submission)`。`addScore` 重新计算该 skill 五维均值写入 `s`/`score`/`scCount`。
- **理由**：上游零改动，符合铁律；写入口集中在此文件，后续换库只动这里。
- **备选**：把写逻辑放进 API 路由——会绕过单一数据源、破坏可替换性，否。

### 6. API 路由面（`app/api/`）
- **选择**：
  - 鉴权：`POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`。
  - 技能：`POST /api/skills`（提交，需登录）、`POST /api/skills/[name]/score`（评分，需登录）、`GET /api/skills/[name]/download`（导出 `SKILL.md`，`Content-Disposition: attachment`）。
  - 全部做服务端输入校验（邮箱格式、用户名/密码长度、skill 名 slug 正则、markdown 体积上限），返回统一 JSON 错误。
- **理由**：App Router route handler 直接复用数据访问层与鉴权工具，无需额外服务进程。

### 7. 页面与组件接线
- **选择**：
  - 新增 `app/(auth)/login`、`app/(auth)/register`、`app/submit`（submit 受中间件保护，未登录跳登录）。
  - 列表页/详情页保持服务端组件直调访问函数（数据源换成存储层后自动动态）。
  - 详情页 `RateModal` 提交改为 fetch `/api/skills/[name]/score`，未登录则提示/跳登录；提交成功后刷新综合分。
  - 安装卡下载入口指向 `/api/skills/[name]/download`。
  - 顶栏「提交技能」按钮跳 `/submit`；顶栏根据登录态显示用户名/登出 或 登录/注册。
- **理由**：最大化复用既有 UI 组件，仅改「数据来源」与「按钮行为」两个接线点。

### 8. 示例数据清空与空状态
- **选择**：删除 `skills.ts` 中 12 条硬编码 mock，`skills.json` 初始为 `[]`；列表页在无数据时显示友好空状态（引导去提交），而非空白网格。
- **理由**：让项目从「空」开始、由真实提交驱动，符合用户「完全初始化」要求；空状态避免用户误以为页面坏了。
- **`mockup/`**：保留作视觉参考，不删。

## Risks / Trade-offs

- **[JSON 文件非多实例安全 / 规模上限]** → 本期单实例够用；抽象层使后续替换为真实 DB 局部化；写操作用 temp+rename + 进程内串行队列降低损坏/竞态风险。文档标注「多实例需换 DB」。
- **[并发写竞态]** → 进程内串行写队列 + 原子 rename 缓解；开发场景可接受。
- **[无邮箱验证 / 找回密码]** → 明确为 Non-Goal，写入已知限制；后续变更落点。
- **[清空示例数据后首屏空荡]** → 列表页加友好空状态引导提交。
- **[安全：纯密码无 2FA / 速率限制]** → 同源 + SameSite cookie 缓解 CSRF；注册/登录加最小延迟与基础校验；文档标注后续可加速率限制。
- **[详情页对最小提交的字段缺失]** → `withDefaults()` 已能补 `md`/`keywords`/`versions`/`related`，详情页对最小提交仍可渲染。
- **[类型扩展破坏既有 mock 写法]** → 持久化字段全部可选，保持蓝图短键兼容；`lint`/`typecheck` 守护。

## Migration Plan

1. 新增 `lib/store/`（JSON 读写原子化 + 串行队列）与 `lib/types.ts` 扩展（`User`/`ScoreSubmission`/`Skill` 可选持久化字段）。
2. 改造 `lib/data/skills.ts`：访问函数读存储层、清空 12 条 mock、新增 `createSkill`/`addScore` 写入口；`skills.json` 置空。
3. 列表页加空状态；验证「空」启动与「提交后出现」。
4. 新增 `lib/auth/`（scrypt 哈希、session、`getCurrentUser`）+ `middleware.ts` + `/api/auth/*` + `/login`、`/register` 页面。
5. 新增 `/submit` 页面 + `POST /api/skills`；验证提交后 skill 进列表与详情。
6. 新增 `POST /api/skills/[name]/score` 并接线 `RateModal`；验证综合分实时聚合。
7. 新增 `GET /api/skills/[name]/download` 并接线安装卡下载；验证文件下载。
8. `npm run lint && npm run typecheck && npm run build` 全绿；人工走查注册→登录→提交→打分→下载全链路。

**回滚**：本次为新增为主、仅清空示例数据。若存储层不可用，回退 `lib/data/skills.ts` 到内存数组版本即可恢复展示（功能链路则随回滚消失）。

## Open Questions

- 下载格式：仅导出 `SKILL.md`（单文件）是否足够，还是需要打包成含目录结构的 zip？→ 本期取最简：单 `SKILL.md` 文件；zip 留后续。
- 是否需要对 `Skill.author` 用真实用户名覆盖提交者的展示名？→ 是：提交时 `author` 取登录用户的 `username`，`authorId` 存内部 id。
