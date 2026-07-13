## Context

当前仓库只有 `mockup/index.html`（市集列表）与 `mockup/detail.html`（技能详情）两张静态蓝图，所有 `skills` 数据以 JS 字面量形式内联在页面 `<script>` 里，交互靠 DOM 字符串拼接，没有路由、没有组件化、没有类型约束。本次要在不破坏蓝图视觉的前提下，把它落地成一个可运行的 Next.js 全栈项目骨架（MVP）。

利益相关方：AI agent skill 的使用者与贡献者（最终用户）、以及后续要在本骨架上接评分/评论/Fork/账号体系的开发同学。本期把"逛、搜、筛、比、看详情 + 明暗主题"这条核心体验用真实组件 + 类型化 mock 数据层跑通，后端持久化留待后续变更。

约束：
- 视觉与交互以 `mockup/` 两张 HTML 为唯一权威参考（配色、字体、像素风 logo、五维评分体系、对比弹窗等）。
- 不引入数据库写入；数据层只读、可被前端与 API route 共享。
- 保留 `mockup/` 目录作为参考，不删除。

## Goals / Non-Goals

**Goals:**
- 用 Next.js App Router + TypeScript 建立可演进的项目骨架，`npm run dev` 即可看到与蓝图一致的页面。
- 把列表页（`/`）与详情页（`/skill/[name]`）拆成可复用组件，由统一 mock 数据层驱动，而非硬编码。
- 还原核心交互：搜索、分类/标签筛选、Tabs、排序、最多 3 选的技能对比（浮动栏 + 弹窗）、明暗主题切换与持久化。
- 确立数据模型（Skill / Scores / Version / Comment 等类型），使后续接数据库时 schema 基本对齐。
- 让后续接后端的工作有清晰边界（数据访问层是唯一替换点）。

**Non-Goals:**
- 真实数据库与持久化、用户账号/鉴权、提交技能表单的后端逻辑。
- 评分/评论的提交落库与 Fork 链路的真实计算（本期仅静态呈现）。
- 多语言、SEO 优化、SSR/ISR 数据获取优化、部署与 CI。
- 对 `mockup/` 的删除或归档（本期保留作参考）。
- 移动端以外的额外断点精修（仅保证 `@media (max-width:920px)` 等价行为）。

## Decisions

### 1. 技术栈：Next.js App Router + TypeScript + Tailwind CSS
- **选择**：单仓单包 Next.js 14（App Router），TypeScript 严格模式，Tailwind CSS 做样式，`lucide-react` + 内联 SVG 承担图标（保持蓝图里 Silkscreen/JetBrains Mono 像素风）。
- **理由**：单仓全栈最契合"MVP 跑通 + 后续接 API/数据库"的演进路径；App Router 的 `app/` 目录天然对应蓝图的两个页面；Tailwind 能把蓝图里大量内联 CSS 变量与原子样式低成本迁移。
- **备选**：① Vite + React 纯前端——更轻，但后续接后端要再搭一套，且无内置 API route。② 前后端分离（Vite + Express）——MVP 阶段过度工程。③ 保留原生 HTML——无法支撑后续评分/评论/Fork 等状态化功能。均被否。

### 2. 目录结构（仓库根即工程根）
```
/
├── app/
│   ├── layout.tsx                 # 根布局：字体、ThemeProvider、ambient 装饰层
│   ├── page.tsx                   # / 市集列表页
│   ├── skill/[name]/page.tsx      # /skill/[name] 详情页
│   ├── globals.css                # Tailwind 指令 + CSS 变量（迁移自蓝图）
│   └── api/skills/route.ts        # （可选）GET 技能列表，供搜索/筛选
├── components/
│   ├── layout/   {Nav, Footer, Ambient}
│   ├── catalog/  {Hero, HotList, Sidebar, Tabs, SortBar, SkillCard, CompareBar, CompareModal}
│   ├── detail/   {ActionBar, TitleBlock, SkillMd, Keywords, VersionTimeline, ForkTree, Comments, Radar, DimList, InstallCard, RelatedList}
│   └── ui/       {Tag, Pill, Button, Medal, Stars}
├── lib/
│   ├── types.ts                   # Skill / Scores / Version / Comment 类型
│   ├── data/skills.ts             # mock 数据层（唯一数据源）
│   └── theme.tsx                  # 主题 context/hook
├── public/assets/                 # 从 mockup/assets/ 迁移
├── mockup/                        # 保留作参考
└── openspec/
```
- **理由**：组件按"页面域"分组（catalog / detail）而非按原子性，与蓝图两张页一一对应，降低 MVP 的认知成本；`lib/data` 作为唯一数据访问点，后续换数据库只动这里。

### 3. 数据模型（`lib/types.ts`）
```ts
type Category = '前端 / UI' | '数据库' | '设计审美' | '调试 / 诊断' | '工程流程' | '其他';
interface Scores { t:number; c:number; u:number; r:number; st:number; } // 触发/内容/实用/可复现/结构
interface Version { ver:string; date:string; author:string; change:string; current?:boolean; }
interface Comment { id:string; name:string; avatar:number; miniScore?:number; date:string; text:string; isAuthor?:boolean; isReply?:boolean; likes:number; }
interface Skill {
  n:string; cat:Category; catColor:string; icon:string; icBg:string;
  author:string; av:number; desc:string; trigger:string; tags:string[];
  s:Scores; score:number; scCount:number; installs:string;
  fork?:boolean; from?:string;
  // 详情页扩展（本期用 mock 填充）
  version?:string; publishedAt?:string; updatedAt?:string;
  md?:string; keywords?:string[]; versions?:Version[]; comments?:Comment[]; related?:string[]; // related = skill names
}
```
- **理由**：字段名沿用蓝图 JS 里的短键（`n`/`s`/`scCount`）以最小化迁移成本，同时用 TS 类型把语义钉死；后续接数据库时 ORM schema 与之一一对应。

### 4. 数据访问层：单一文件 `lib/data/skills.ts`
- **选择**：把蓝图里的 `skills` 数组抽到该文件，导出 `getAllSkills()`、`getSkillByName(name)`、`getRelated(name)`、`getTopHot(n)` 等纯函数；页面/组件只调这些函数，绝不直接读数组。
- **理由**：① 组件可测（函数纯）；② 后续把实现换成 Prisma/远程 fetch，调用点零改动；③ 列表页可在 Server Component 里直接调用（默认服务端取数），无需额外 API route。
- **备选**：每页各自 fetch `/api/skills`——MVP 阶段引入不必要的网络跳转与加载态，否。

### 5. 主题：`data-theme` + localStorage + 防首屏闪烁
- **选择**：根 `<html>` 上挂 `data-theme="light|dark"`；在 `<head>` 注入一段阻塞 inline script，在 React 之前从 localStorage 读取并设置 `data-theme`，避免暗色用户看到白屏闪烁；Tailwind 用 `dark:` + CSS 变量双轨（蓝图大量使用 `var(--xxx)`，直接迁移 CSS 变量成本最低）。
- **理由**：蓝图本来就是 CSS 变量驱动主题，迁移最直接；inline 阻塞脚本是 Next.js App Router 下防 FOUC 的标准做法。
- **备选**：`next-themes`——成熟但要额外依赖且其 className 策略与蓝图的 `data-theme` 略有出入，MVP 自实现更可控；若后续需求变复杂可替换。

### 6. 技能对比：客户端状态
- **选择**：对比选区（最多 3 个）用 React Context + `useReducer` 在列表页本地持有（`CompareProvider`），浮动对比栏与卡片按钮共享该状态；对比弹窗的五维横向条由各 skill 的 `s` 计算，最优项标橙。
- **理由**：选区是纯客户端、跨组件、无需持久化的临时态，Context 比逐层 props 或 URL query 更轻；上限 3 个用 reducer 约束。
- **备选**：把选区放 URL query——利于分享，但 MVP 增加复杂度，留作后续。

### 7. 样式迁移：CSS 变量 + Tailwind 并存
- **选择**：把蓝图的 `:root`/`[data-theme=dark]` 变量块原样迁进 `globals.css`；布局类用 Tailwind 工具类；复杂自绘组件（雷达图 SVG、对比条、时间线）保留蓝图的内联/模块样式。
- **理由**：逐行把蓝图 CSS 翻译成 Tailwind 既慢又易出错，保留 CSS 变量 + 复杂样式可保真，Tailwind 负责布局与间距，兼顾速度与还原度。

## Risks / Trade-offs

- **[视觉还原漂移]** 组件化重写可能偏离蓝图像素 → 以 `mockup/` 为对照基准，关键页面实现后人工对照；保留蓝图 CSS 变量与复杂样式块以降低漂移。
- **[mock 数据与未来真实 schema 不一致]** 类型若设计不当，接库时要大改 → 用 `lib/types.ts` 作为唯一契约，数据访问层封装，接库时只替换实现不改调用点。
- **[首屏主题闪烁（FOUC）]** App Router SSR 下主题类易闪 → head 内联阻塞脚本提前设 `data-theme`，开发期在 light/dark 两种默认下各验证一次。
- **[对比状态丢失]** 用户跳详情页再返回，选区清空 → 本期明确为已知限制（选区不跨页持久化），记录到 README/后续清单；必要时后续用 URL query 或 sessionStorage。
- **[字体加载性能]** Silkscreen/JetBrains Mono/Inter 三个字族 → 通过 `next/font/google` 自托管或保留 Google Fonts preconnect； Silkscreen 仅用于 logo/数字，控制用量。
- **[Tailwind + CSS 变量心智成本]** 两套样式并存可能让贡献者困惑 → 在 `globals.css` 顶部注释约定："变量走 `var(--xxx)`、布局间距走 Tailwind"。

## Migration Plan

1. 初始化 Next.js 工程（`npx create-next-app@latest`，TS + Tailwind + App Router + ESLint），清理模板默认样式。
2. 迁移 `mockup/assets/*` → `public/assets/*`；把蓝图 CSS 变量与 `globals.css` 关键样式并入。
3. 建 `lib/types.ts` + `lib/data/skills.ts`（迁移 `skills` 数组并补详情字段）。
4. 按组件域实现 layout → catalog → detail 组件，逐页对照蓝图接线。
5. 接搜索/筛选/Tabs/排序/对比/主题交互。
6. 本地 `npm run dev` 全流程走查，对照蓝图修正。

**回滚**：本期为绿地新增，不触碰既有线上系统；若结果不可用，删除新增工程文件即可，`mockup/` 与 `openspec/` 不受影响。
