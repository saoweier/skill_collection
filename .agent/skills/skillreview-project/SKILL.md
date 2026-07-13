---
name: skillreview-project
description: Project context & contributor guide for the "skillreview" project (AI agent skill marketplace, Next.js 14 + TS + Tailwind). Load FIRST when starting any work on this project — adding features, fixing bugs, refactoring, or onboarding — to quickly understand architecture, conventions, the single data source, styling rules, and where things live. Avoids redundant codebase exploration.
license: MIT
metadata:
  author: skillreview
  version: "1.0"
---

# skillreview · 项目上下文技能

本技能用于让接手的 agent 在**新增功能 / 修 bug / 重构**前，用最短路径读懂本项目，而不是满目录翻找。
读完后你应该知道：项目是什么、怎么跑、代码在哪、有哪些**不可违反的约定**、以及常见改动怎么下手。

> 视觉权威：`mockup/index.html` 与 `mockup/detail.html` 是界面/交互的唯一参考。任何 UI 改动先对照蓝图。

## 一、项目是什么

`skillreview` —— 给 AI agent skill 的「复盘 / 评估 / 分享市集」。
核心体验：**逛（列表）→ 搜/筛/比 → 看详情 → 五维评估**。
当前是 **MVP**：页面 + 交互 + 类型化 mock 数据层，**无后端持久化、无账号**（评分/评论/Fork 均为静态展示）。

两个核心页面：
- `/` 市集列表页：Hero 统计带、本周热榜 TOP3、分类/标签侧栏、Tabs+排序、卡片网格、加载更多。
- `/skill/[name]` 详情页：标题块、SKILL.md 渲染、触发关键词、版本时间线、Fork 链路树、评论、SVG 五维雷达图、安装/来源/相关推荐、评分弹窗。

## 二、技术栈

- **Next.js 14**（App Router）+ **React 18** + **TypeScript**（strict）
- **Tailwind CSS v3**（仅布局/间距）+ 原生 **CSS 变量**（主题/复杂组件样式，见 `app/globals.css`）
- 字体：`next/font/google` —— Inter（正文）/ JetBrains Mono（等宽）/ Silkscreen（像素 logo/数字）
- 数据：类型化 mock 数据层（无 DB）

## 三、怎么跑 / 怎么验证（改动后必做）

```bash
npm run dev        # 开发服务器 http://localhost:3000
npm run build      # 生产构建（SSG，会预渲染所有 skill 详情页）
npm run lint       # next/core-web-vitals（应为 0 warning）
npm run typecheck  # tsc --noEmit
```

> **铁律**：完成任务前必须 `npm run lint` 与 `npm run typecheck` 全绿，`npm run build` 通过。这不是可选项。

## 四、目录地图

```
app/
  layout.tsx              根布局：next/font、ThemeProvider、Ambient、<head> 防 FOUC 脚本
  page.tsx                / 列表页（服务端取数 → <CatalogPage/>）
  globals.css             ★ 全部 CSS 变量 + 蓝图组件样式（改配色/布局先看这里）
  skill/[name]/page.tsx   详情页（服务端 getSkillByName → <SkillDetail/>，notFound() 兜底）
  api/skills/route.ts     GET 技能列表（备用）
components/
  layout/   Ambient · Nav(catalog/detail 双形态) · Footer · ThemeToggle
  catalog/  Hero · HotList · Sidebar · Tabs · SkillCard · CatalogPage
            CompareContext(状态) · CompareBar · CompareModal
  detail/   SkillDetail(壳) · ActionBar · TitleBlock · SkillMd · Keywords
            VersionTimeline · ForkTree · Comments · Radar · DimList
            InstallCard · RelatedList · RateModal · Panel
  ui/       Button · Tag · Pill · Medal · Stars（统一在 components/ui/index.tsx）
lib/
  types.ts                ★ 全部类型：Category / Scores / Version / Comment / Skill
  data/skills.ts          ★★ 唯一数据源（访问函数 + mock 数据 + 格式化工具）
  theme.tsx               ThemeProvider + useTheme
public/assets/            蓝图迁移来的图标/装饰素材
mockup/                   原 HTML 蓝图（视觉权威，勿删）
openspec/                 规范驱动开发：specs/(主规范) changes/ config.yaml
```

## 五、不可违反的约定（改代码前必读）

1. **数据层是唯一真相**：`lib/data/skills.ts` 导出访问函数（`getAllSkills` / `getSkillByName` / `getRelated` / `getTopHot` / `getCategories` / `getHotTags`）。
   **任何组件/页面都通过这些函数取数，绝不直接读内部 `skills` 数组。** 这样未来换数据库只改这一个文件。

2. **主题走 CSS 变量，不走 Tailwind dark:**：颜色一律 `var(--xxx)`，由 `<html data-theme="light|dark">` 驱动。
   - 加新色/改配色 → `app/globals.css` 的 `:root` 与 `[data-theme="dark"]` 两个块都要改。
   - 复杂自绘组件（雷达图、对比条、时间线）保留蓝图原生 CSS 类；布局/间距才用 Tailwind 工具类。

3. **防 FOUC 不能破坏**：`app/layout.tsx` 的 `<head>` 里有一段阻塞 inline script，在 React 水合前从 localStorage 读主题设 `data-theme`。动布局时别误删。

4. **Server vs Client 边界**：
   - `app/page.tsx`、`app/skill/[name]/page.tsx` 是**服务端组件**，负责取数（调 `lib/data`），把数据作为 props 传给客户端壳。
   - `CatalogPage`、`SkillDetail` 标了 `'use client'`，持有交互状态（搜索/筛选/排序/对比/评分弹窗开合）。
   - 需要交互（useState/onClick/useRouter）的组件必须 `'use client'`。

5. **字段名沿用蓝图短键**：`Skill` 用 `n`(name)/`s`(scores: t,c,u,r,st)/`scCount`/`av`(avatar id)/`icBg` 等。改类型时保持向后兼容，因为 mock 数据按此填写。

6. **图片用 `<img>` 而非 `next/image`**：头像走外部 `pravatar.cc`。已在 `.eslintrc.json` 关闭 `@next/next/no-img-element`，别重新开启。

## 六、两个页面的数据流（改交互看这里）

**列表页**：`app/page.tsx`(server) → `getAllSkills/getCategories/getHotTags/getTopHot` → 把数据序列化传给 `<CatalogPage>`(client)。`CatalogPage` 用 `useState` 管理查询/分类/标签/排序/分页，并用 `<CompareProvider>` 包裹全页管理对比选区（最多 3 个）。`Nav` 的搜索框与网格共享同一 `query` 状态。

**详情页**：`app/skill/[name]/page.tsx`(server) → `getSkillByName`(找不到 `notFound()`) + `getRelated` + `getAllSkills` → 传给 `<SkillDetail>`(client)。`SkillDetail` 用一个 `rateOpen` state 贯穿 ActionBar / DimList / RateModal 三处「我要评分」入口。

## 七、常见改动速查（recipes）

- **加一个新 skill**：只在 `lib/data/skills.ts` 的 `skills` 数组加一项即可，列表页/详情页/热榜/对比全自动跟上。详情页字段（md/keywords/versions/comments/related）缺省时由 `withDefaults()` 自动补，所以最小只需填列表字段。
- **改主题色/配色**：改 `app/globals.css` 顶部的 `:root` 和 `[data-theme="dark"]`。别在组件里写死颜色。
- **加页面/路由**：在 `app/` 下建目录 + `page.tsx`；需要交互就拆一个 `'use client'` 壳组件接收 props。
- **加 UI 原子**：放进 `components/ui/index.tsx` 统一导出。
- **改界面外观**：先打开 `mockup/*.html` 对照，再去 `app/globals.css` 改对应类，或用 Tailwind 工具类微调布局。
- **新增/修改能力规范**：用 OpenSpec 走 `/opsx-propose` → `/opsx-apply` → `/opsx-archive` 流程，主规范在 `openspec/specs/`。

## 八、已知限制（后续变更的落点）

- 无 DB 持久化：评分/评论提交、Fork 真实计算、提交技能表单均为 TODO。
- 无账号/鉴权。
- 对比选区不跨页持久化（跳详情再返回会清空）—— 已知限制，非 bug。
- 头像依赖 `pravatar.cc` 联网。
- 「新晋/最新」等排序基于静态数据的近似排序键（见 `CatalogPage` 的 sort switch）。

## 九、OpenSpec 工作流（本项目的规范驱动开发）

- `openspec/specs/` 是主规范基线（skill-catalog / skill-detail / theme 三个能力）。
- 起新功能：`/opsx-propose "想法"` 生成 proposal/design/specs/tasks → `/opsx-apply` 实现 → `/opsx-archive` 归档并同步主规范。
- 改 bug 或加小功能也可走同一流程，让规范与实现保持一致。

## 十、开工检查清单

开始任何任务前，确认你已知道：
- [ ] 改的是哪个页面/组件？去 `app/` 还是 `components/catalog|detail/`？
- [ ] 涉及数据吗？→ 只动 `lib/data/skills.ts` 的访问函数，别在组件里直读数组。
- [ ] 涉及样式/配色吗？→ 改 `app/globals.css` 的 CSS 变量，别写死颜色。
- [ ] 涉及交互吗？→ 组件要 `'use client'`，状态放合适的 client 壳里。
- [ ] 蓝图里长啥样？→ 先看 `mockup/index.html` / `mockup/detail.html`。
- [ ] 改完跑 `npm run lint && npm run typecheck && npm run build` 全绿。
