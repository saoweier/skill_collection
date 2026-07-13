## Why

`skillreview` 目前只有两张静态 HTML 蓝图（`mockup/index.html`、`mockup/detail.html`），所有数据硬编码在 `<script>` 里，无法路由、无法被真实搜索/筛选驱动，也无法演进。AI agent 的 skill 生态需要一个"提交 → 五维评估 → Fork 改良 → 一键安装"的市集；本次变更把蓝图落地为一个可运行的 Next.js 全栈项目骨架，先把"逛、搜、筛、比、看详情"这条核心体验跑通，为后续评分/评论/Fork/账号体系打好地基。

## What Changes

- **新增**：基于 Next.js 14 App Router + React + TypeScript + Tailwind CSS 的项目骨架（从零初始化，替代 `mockup/` 中的静态 HTML）。
- **新增**：`/` 技能市集列表页，还原蓝图：粘性顶栏（logo / 搜索框 / 提交按钮 / 主题切换 / 头像）、Hero 统计带、本周热榜 TOP3、左侧分类+热门标签侧栏、Tabs（热门/最新/高分/新晋）+ 排序下拉、响应式技能卡片网格、加载更多。
- **新增**：`/skill/[name]` 技能详情页，还原蓝图：动作条（返回/收藏/Fork/评分/安装）、标题块（图标/版本/Fork 标/元信息）、SKILL.md 渲染区、触发关键词、版本历史时间线、Fork 链路树、评论列表占位、右侧粘性雷达图+五维分条+安装命令+来源+相关推荐。
- **新增**：技能对比功能——卡片上的"加入对比"按钮（最多 3 个）、底部浮动对比栏、五维评分横向条对比弹窗（最优项橙色高亮）。
- **新增**：明/暗主题切换（含 localStorage 持久化 + `data-theme` 属性 + 避免首屏闪烁）。
- **新增**：TypeScript 类型化的 mock 技能数据层（基于现有 `skills` 数组扩展），通过 API route 或直接 import 供给前端；首页/详情页/对比均由该数据层驱动。
- **迁移**：把 `mockup/assets/` 的图标与装饰素材接入新前端资源管线（`public/`）。
- **保留**：原 `mockup/` 目录与 HTML 蓝图作为视觉与交互的唯一参考来源，不在本次删除。
- 本期**不含**（留待后续变更）：真实后端持久化（数据库写入）、用户账号/鉴权、评分/评论提交落库、Fork 链路真实计算、提交技能表单、部署。

## Capabilities

### New Capabilities
- `skill-catalog`: 技能市集的浏览与发现——列表展示、关键词搜索、分类筛选、热门标签、Tabs 切换、排序、本周热榜、加载更多，以及最多 3 选的技能对比（浮动栏 + 对比弹窗）。
- `skill-detail`: 单个技能的详情展示——标题与元信息、SKILL.md 内容渲染、触发关键词、版本历史时间线、Fork 链路树、五维雷达图与分项条、安装命令、来源、相关推荐。
- `theme`: 全站明/暗主题切换，含持久化与首屏防闪烁。

### Modified Capabilities
<!-- 绿地项目，openspec/specs/ 下无既有 spec。 -->

## Impact

- **新增代码**：整个 `apps/web`（或仓库根）的 Next.js 工程——`app/`（路由与页面）、`components/`（还原蓝图的 UI 组件）、`lib/` 或 `data/`（mock 数据层与类型）、`public/`（迁移自 `mockup/assets/`）。
- **依赖**：新增 `next`、`react`、`react-dom`、`typescript`、`tailwindcss` 及配套工具链；按需引入图标库（lucide-react 或内联 SVG，保持蓝图像素风格）。
- **配置文件**：`package.json`、`tsconfig.json`、`next.config.*`、`tailwind.config.ts`、`postcss.config.js`、`.gitignore`、`.eslintrc`。
- **既有产物**：`mockup/` 目录保留作参考；`openspec/config.yaml` 将补充项目上下文（技术栈、约定）。
- **暂不影响**：无既有线上系统、API 或数据库被改动；评分/评论/Fork 仅以静态数据呈现。
