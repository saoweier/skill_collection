# skillreview

技能复盘 / 评估 / 分享市集 —— 把好用的 AI agent skill 沉淀下来，让经验不再只住在你一个人的配置里。

提交 · 五维评估 · Fork 改良 · 一键装到自己环境 —— 注册 / 登录后即可提交 skill、打分与下载。

本项目由 `mockup/` 下的两张静态 HTML 蓝图（`index.html`、`detail.html`）落地为 Next.js 全栈骨架（MVP）。

## 技术栈

- **Next.js 14**（App Router）+ **React 18** + **TypeScript**（strict）
- **Tailwind CSS v3**（布局/间距）+ 原生 CSS 变量（主题/复杂组件样式）
- 字体：`next/font/google` —— Inter / JetBrains Mono / Silkscreen
- 数据：类型化数据层 + 本地 JSON 文件持久化（`var/data/`），鉴权用 Node 内置 `crypto`（零外置依赖）

## 快速开始

```bash
npm install        # 安装依赖
npm run dev        # 开发服务器 http://localhost:3000
npm run build      # 生产构建
npm run start      # 运行生产构建，监听 0.0.0.0:9783
npm run lint       # ESLint（next/core-web-vitals）
npm run typecheck  # tsc --noEmit
```

## Docker 生产部署

Docker Compose 会把运行数据持久化到命名卷 `skillreview-data`。升级镜像、重建或重启容器都不会删除该卷中的用户、skill、评分、会话和完整技能包。

```bash
cp .env.example .env
# 编辑 .env，至少设置 ADMIN_USERNAMES；如需外部采集可设置 GITHUB_TOKEN
docker compose up -d --build
docker compose ps
```

应用默认运行在 `http://<服务器地址>:3000`。生产环境必须通过 HTTPS 反向代理（Nginx、Caddy 或云负载均衡）访问，因为登录 cookie 在生产模式下会启用 `Secure` 标志。

### 备份与恢复

```bash
# 备份（在宿主机生成一个 tar 文件）
docker run --rm -v skillreview-data:/data -v "$PWD":/backup alpine \
  tar czf /backup/skillreview-data-$(date +%F).tgz -C /data .

# 恢复前先停止应用；将备份解压回同一个命名卷
docker compose down
docker run --rm -v skillreview-data:/data -v "$PWD":/backup alpine \
  sh -c 'rm -rf /data/* && tar xzf /backup/skillreview-data-YYYY-MM-DD.tgz -C /data'
docker compose up -d
```

不要执行 `docker compose down -v`，它会删除 `skillreview-data` 卷和全部业务数据。单机 JSON 存储只支持单个应用实例；若要水平扩容，请先迁移到数据库。

## Windows Server 原生部署（推荐用于旧服务器）

1. 安装 Node.js 20 LTS，并将发布包放到例如 `C:\SkillReview\app`。
2. 创建一个**不在发布目录内**的数据目录，例如 `D:\SkillReviewData`；升级时绝不替换或删除它。
3. 在 `C:\SkillReview\app\.env.production` 写入：

```ini
NODE_ENV=production
PORT=9783
SKILLREVIEW_DATA_DIR=D:\SkillReviewData
# Only for HTTP-only deployments; login cookies can be intercepted on the network.
# SKILLREVIEW_ALLOW_INSECURE_COOKIES=true
ADMIN_USERNAMES=admin
```

4. 在 PowerShell 执行：

```powershell
cd C:\SkillReview\app

# 必须在项目根目录执行；这里应该能看到 package.json、app\、lib\。
Test-Path .\package.json
Test-Path .\lib\auth\users.ts
Test-Path .\lib\auth\password.ts

# 构建依赖已随生产依赖安装；如果换过发布包，先清理旧依赖和旧构建。
Remove-Item -Recurse -Force .\node_modules -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .\.next -ErrorAction SilentlyContinue
npm ci --omit=dev
npm run build

$env:NODE_ENV='production'
$env:PORT='9783'
$env:SKILLREVIEW_DATA_DIR='D:\SkillReviewData'
npm run start
```

启动成功后会监听 `0.0.0.0:9783`。在服务器本机可访问 `http://127.0.0.1:9783`，外部浏览器访问 `http://服务器公网 IP:9783`。如果云厂商安全组已经放行但仍无法访问，请同时检查 Windows Defender 防火墙是否允许 TCP `9783` 入站。

如果构建时报 `Cannot find module 'tailwindcss'`，请确认服务器上的 `package.json` 和 `package-lock.json` 都是最新版本，然后删除 `node_modules` 后重新执行 `npm ci --omit=dev`。如果构建时报 `Can't resolve '@/lib/auth/users'` 或 `@/lib/auth/password`，请确认服务器上的 `tsconfig.json` 包含 `"baseUrl": "."`，并且 `lib\auth\` 下的源码文件确实来自最新发布包。

首次运行会在 `D:\SkillReviewData` 创建 JSON、`packages` 与临时 `uploads` 目录。后续发布时，只替换 `C:\SkillReview\app`，并保持 `D:\SkillReviewData` 不动。

建议使用 NSSM 将 `npm run start` 注册为 Windows 服务，并为服务配置同样的环境变量与工作目录。服务账户必须对 `D:\SkillReviewData` 有修改权限。生产站点应通过 IIS 反向代理到 `http://127.0.0.1:9783` 并配置 HTTPS；否则生产模式的安全登录 cookie 无法正常工作。

```powershell
# 备份数据目录
Compress-Archive -Path D:\SkillReviewData\* -DestinationPath D:\Backups\skillreview-$(Get-Date -Format yyyyMMdd).zip
```

## 目录约定

```
app/
  layout.tsx              根布局：字体、ThemeProvider、Ambient、首屏防 FOUC 脚本
  page.tsx                / 市集列表页（服务端取数 → <CatalogPage/>）
  globals.css             Tailwind 指令 + 全部蓝图 CSS 变量与组件样式
  skill/[name]/page.tsx   /skill/[name] 详情页（服务端取数 → <SkillDetail/>）
  api/skills/route.ts     GET 技能列表（备用）
components/
  layout/                 Nav（catalog/detail 双形态）、Footer、Ambient、ThemeToggle
  catalog/                Hero、HotList、Sidebar、Tabs、SkillCard、CompareProvider/Bar/Modal、CatalogPage
  detail/                 ActionBar、TitleBlock、SkillMd、Keywords、VersionTimeline、ForkTree、Comments、Radar、DimList、InstallCard、RelatedList、RateModal、SkillDetail
  ui/                     Button、Tag、Pill、Medal、Stars 原子组件
lib/
  types.ts                Category / Scores / Version / Comment / Skill 类型
  data/skills.ts          ★ 唯一数据源（访问函数 + mock 数据 + 格式化工具）
  theme.tsx               ThemeProvider + useTheme
public/assets/            从 mockup/assets/ 迁移的图标与装饰素材
mockup/                   原 HTML 蓝图（权威视觉参考，请勿删除）
openspec/                 OpenSpec 规范与变更
```

## 样式约定

- 主题由 `<html data-theme="light|dark">` 驱动，所有颜色走 `var(--xxx)`（见 `app/globals.css` 顶部）。
- 布局与间距用 Tailwind 工具类；复杂自绘组件（雷达图、对比条、时间线等）保留蓝图原生 CSS 类。
- 暗/亮切换：`lib/theme.tsx` + 首屏阻塞脚本（防 FOUC），持久化到 `localStorage`。

## 数据层

所有技能数据通过 `lib/data/skills.ts` 的访问函数获取（`getAllSkills`、`getSkillByName`、`getRelated`、`getTopHot`、`getCategories`、`getHotTags`），**不要直接读取底层存储**。这些函数现在由持久化存储层（`lib/store/`，本地 JSON 文件）支撑，签名不变——未来换数据库时只需替换该层实现，调用点零改动。

- 纯展示用的格式化工具（`hexToRgba` / `installCount` / `folderForCategory` 等）在 `lib/data/format.ts`（客户端可导入）；`lib/data/skills.ts` 因含服务端文件 IO，仅供服务端组件 / API 路由使用。
- 写入口（`createSkill` / `addScore`）封装在 `lib/data/skills.ts`，由 API 路由调用。
- 持久化数据落在仓库内受 git 忽略的 `var/data/`（`users.json` / `skills.json` / `scores.json` / `sessions.json`），进程重启后仍在。
- 项目以「空」状态启动（不含示例数据），所有技能均来自真实用户提交。

## 用户与完整链路

- **注册 / 登录 / 登出**：`/register`、`/login` 页面 + `/api/auth/*`。密码用 Node 内置 `crypto.scrypt` 加盐哈希；登录态以 httpOnly cookie（`sr_session`）的服务端 session 维持。
- **提交技能**：登录后在 `/submit` 填写元信息 + `SKILL.md` 正文，`POST /api/skills` 落库后立刻出现在市集与详情页。
- **上传与自动解析**：提交页支持单个 `SKILL.md`、完整文件夹、zip 和粘贴文本。系统解析 YAML frontmatter 与“何时触发”等章节预填名称、描述、触发词和标签，提交前可人工覆盖。
- **完整技能包**：`references/`、`scripts/`、`assets/` 等附属文件会保留相对目录；详情页展示文件树，多文件 skill 下载完整 zip，旧单文件 skill 仍下载 Markdown。
- **五维评分**：详情页评分弹窗 `POST /api/skills/[name]/score`，评分落库并按维度取均值实时聚合进综合分。
- **评分评价关联**：使用评价与五维评分保存为同一条记录并展示评分者与各维度；同一用户再次评分会更新原记录，不重复增加评分人数。
- **个人内容库**：登录后点击顶栏用户名进入 `/me`，集中管理自己的上传、收藏与评分评价。
- **收藏与所有权管理**：详情页可收藏/取消收藏；技能作者可在内容库编辑描述、更新完整包或确认删除，关联评分和收藏会同步清理。
- **下载**：详情页安装卡 `GET /api/skills/[name]/download` 导出该技能 `SKILL.md` 为文件。
- 受保护操作（`/submit` 页与上述写 API）要求登录：匿名访问页面由 `middleware.ts` 重定向到 `/login?next=...`，匿名调 API 返回 401。

## 本期范围

✅ 列表页：Hero 统计、本周热榜 TOP3、分类/标签侧栏、Tabs + 排序、卡片网格、加载更多、明暗主题、空状态引导
✅ 详情页：标题块、SKILL.md 渲染、触发关键词、版本时间线、Fork 链路树、评论、五维雷达图、安装卡（含下载）、来源、相关推荐
✅ 技能对比：最多 3 选、浮动对比栏、五维对比弹窗（最优项橙色高亮）
✅ 账号体系：注册 / 登录 / 登出 / 会话维持
✅ 完整链路：提交技能 → 持久化 → 市集展示 → 五维打分（落库聚合）→ 下载

## 外部 Skill 采集（自动定时）

系统会在进程启动时自动注册一个内置定时器，定期从内置优质 skill 来源发现并抓取候选 `SKILL.md`，经去重与解析进入候选池，**只有管理员审核通过后**才会发布到市场。

- **发现机制**：内置种子源指向 [`anbeime/skill`](https://github.com/anbeime/skill) 仓库，直接以仓库自身为权威来源：拉取 `data/local_skills.json`（含 14 类中文分类与核心技能星级），列出 `skills/` 目录下的技能包子目录，两者交叉产出候选。每个候选携带 anbeime 的原始分类（`sourceCategory`）与星级（`sourceRating`），审核入库后保留展示。因内容直接取自 anbeime 仓库内，稳定不 404。
- **定时机制**：进程内 `setInterval`（`instrumentation.ts`），零外部依赖。默认每 **24 小时**一次；启动时若距上次采集已超周期，会在 30 秒后补跑一次。进程重启会重置计时器（下次启动会按追赶逻辑补跑）。
- **审核权限**：仅环境变量 `ADMIN_USERNAMES`（逗号/换行分隔的用户名）命中的用户可手动触发采集与审核入库；普通登录用户对 `/ingestion` 只读可见。

相关环境变量：

| 变量 | 作用 | 默认 |
|---|---|---|
| `ADMIN_USERNAMES` | 管理员用户名清单（采集触发 / 候选审核） | 空（无管理员） |
| `SKILL_INGESTION_INTERVAL_MS` | 自动采集间隔（毫秒） | `86400000`（24h） |
| `GITHUB_TOKEN` | GitHub API token，启用仓库级递归发现 | 空（回退根目录） |
| `SKILL_INGESTION_SOURCES` | 额外源（优先级低于内置种子源，高于留空） | 空 |

> 单实例定时器：本机制依赖单个常驻进程。多实例水平扩展时需改用外部 cron 调度 `/api/ingestion/run`（需管理员会话）。

## 已知限制（留待后续变更）

- 持久化为本地 JSON 文件（`var/data/`）：仅适合开发 / 单实例，多实例水平扩展需替换为真实数据库（抽象层已就位，替换局部化）。
- 技能包存储在 `var/data/packages/<skill-id>/`；临时解析上传位于 `var/data/uploads/` 并在 30 分钟后清理。限制为最多 100 个文件、单文件 2 MB、解压总量 10 MB、zip 5 MB。
- 文件夹或 zip 带单层包装目录时会自动剥离（如 `blueprint-design/SKILL.md` → `SKILL.md`）；存在多个 `SKILL.md` 时必须在预览中明确选择根目录。
- 无邮箱验证、无密码找回、无第三方 OAuth、无角色权限与审核流。
- 评论提交、Fork 真实计算、安装量真实计数仍为静态/近似展示（评分已落库）。
- 对比选区仅存在于列表页会话内，跳转详情页再返回会清空（已知限制，非 bug）。
- 头像走外部 `pravatar.cc`，需联网（提交者的头像 id 由用户名派生）。

## OpenSpec

规范驱动开发，变更记录在 `openspec/changes/`。初始化命令：`/opsx-propose`、`/opsx-apply`、`/opsx-archive`。
