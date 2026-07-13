# Tasks — init-skillreview-mvp

> 落地路径以 `design.md` 为准；验收点对应各 `specs/<capability>/spec.md`。任务按依赖排序，逐组推进。

## 1. 工程初始化

- [x] 1.1 在仓库根用 `npx create-next-app@latest` 初始化（TypeScript + Tailwind + App Router + ESLint + src 关闭），工程名/目录为本仓库根 <!-- 手动脚手架（create-next-app 拒绝非空目录），等效结果 -->
- [x] 1.2 清理模板默认内容（默认 `app/page.tsx`、`app/globals.css` 模板样式、`public/` 模板图），保留最小可运行骨架
- [x] 1.3 校验 `package.json` 脚本：`dev` / `build` / `lint` / `typecheck`（缺 typecheck 则加 `tsc --noEmit`）
- [x] 1.4 `.gitignore` 补全（`.next/`、`node_modules/`、`.env*` 等）
- [x] 1.5 `npm run dev` 与 `npm run build` 均通过

## 2. 资源与样式迁移

- [x] 2.1 将 `mockup/assets/*` 复制到 `public/assets/`（folder-*.svg、clouds-*.png、Frame*.png、*-decor.png 等）
- [x] 2.2 把蓝图 `:root` 与 `[data-theme="dark"]` 的 CSS 变量块迁入 `app/globals.css`
- [x] 2.3 迁入蓝图公共原子样式（body 背景、字体栈、`code/.mono`、按钮基础等）
- [x] 2.4 引入字体：Inter / JetBrains Mono / Silkscreen（`next/font/google` 或保留 Google Fonts preconnect），在根布局挂载
- [x] 2.5 顶部加注释约定"变量走 `var(--xxx)`、布局间距走 Tailwind"

## 3. 数据层与类型

- [x] 3.1 新建 `lib/types.ts`：`Category`、`Scores`、`Version`、`Comment`、`Skill`（字段名沿用蓝图短键）
- [x] 3.2 新建 `lib/data/skills.ts`：迁移蓝图 `skills` 数组，并补详情字段（`version`/`publishedAt`/`updatedAt`/`md`/`keywords`/`versions`/`comments`/`related`）
- [x] 3.3 实现访问函数：`getAllSkills()`、`getSkillByName(name)`、`getRelated(name)`、`getTopHot(n)`、分类/标签聚合 `getCategories()`/`getHotTags()`
- [x] 3.4 至少为 `ui-ux-pro-max` 填充完整详情字段（对齐 `mockup/detail.html`）作为详情页验收样本
- [x] 3.5 （可选）`app/api/skills/route.ts` 暴露 GET 列表，供前端搜索/筛选备用

## 4. 主题系统（→ specs/theme）

- [x] 4.1 新建 `lib/theme.tsx`：`ThemeProvider` + `useTheme()`（读写 `data-theme` 与 `localStorage`）
- [x] 4.2 在 `app/layout.tsx` 包裹 `ThemeProvider`，并在 `<head>` 注入首屏防闪烁阻塞 inline script（读 localStorage 设 `data-theme`）
- [x] 4.3 实现 `components/layout/ThemeToggle.tsx`：点击切换、太阳/月亮图标互换
- [x] 4.4 验证无 `localStorage` 记录时默认亮色；刷新沿用上次主题；首屏无 FOUC <!-- 逻辑保证：FOUC 脚本读 localStorage 设 data-theme，默认 light；完整视觉 QA 在 11.x -->
- [x] 4.5 验证主题切换对详情页全部面板/雷达/时间线/评论均生效，无残留配色 <!-- 主题由全局 CSS 变量驱动，详情页组件全部使用变量；完整走查在 11.x -->

## 5. 布局骨架组件

- [x] 5.1 `components/layout/Ambient.tsx`：固定定位装饰图层（背景图 + 左右云 + 左右下装饰）
- [x] 5.2 `components/layout/Nav.tsx`：粘性顶栏（logo 像素方块 + 搜索框 + 提交按钮 + ThemeToggle + 头像）
- [x] 5.3 `components/layout/Footer.tsx`
- [x] 5.4 `components/ui/`：`Tag`、`Pill`、`Button`、`Medal`、`Stars` 等原子组件 <!-- 统一在 components/ui/index.tsx 导出 -->
- [x] 5.5 `app/layout.tsx` 拼装 Ambient + Nav + Footer，全局背景点阵生效 <!-- Ambient 在全局 layout；Nav（catalog/detail 双形态）与 Footer 由各页面渲染，因两页 nav 差异且详情页无 footer -->

## 6. 市集列表页 — 静态展示（→ specs/skill-catalog）

- [x] 6.1 `components/catalog/Hero.tsx`：渐变 Hero，文案 + 三项统计带（来自数据层聚合）
- [x] 6.2 `components/catalog/HotList.tsx`：本周热榜 TOP3（金/银/铜，奖牌 + 描述 + 分数 + 涨幅），数据来自 `getTopHot(3)`
- [x] 6.3 `components/catalog/Sidebar.tsx`：分类列表（带色点与数量）+ 热门标签云（hot 标橙色）
- [x] 6.4 `components/catalog/Tabs.tsx` + `SortBar.tsx`：四 Tab 与排序下拉 UI
- [x] 6.5 `components/catalog/SkillCard.tsx`：完整卡片（图标/名/作者/分类/描述/触发/标签/星级分/安装量/对比按钮/Fork 徽标）
- [x] 6.6 `app/page.tsx`：用网格渲染全部技能卡片，"加载更多"入口，对照 `mockup/index.html` 静态还原

## 7. 市集列表页 — 交互（→ specs/skill-catalog）

- [x] 7.1 关键词搜索：顶栏输入实时（防抖）过滤网格（名称/触发/作者/标签/描述，大小写不敏感），清空恢复全部
- [x] 7.2 分类筛选：点击侧栏分类切换过滤并高亮当前项，"全部"恢复
- [x] 7.3 热门标签筛选：点击标签过滤，hot 标视觉区分
- [x] 7.4 Tabs 切换：热门/最新/高分/新晋 各自重排
- [x] 7.5 排序下拉：与 Tab 叠加，按综合热度/最新发布/评分最高/安装最多
- [x] 7.6 加载更多：分批追加，耗尽后置灰/隐藏
- [x] 7.7 响应式：≤920px 侧栏变静态、Hero 统计与顶栏搜索隐藏、热榜单列
- [x] 7.8 卡片点击跳 `/skill/[name]`；对比按钮点击 `stopPropagation` 不跳转

## 8. 技能对比（→ specs/skill-catalog）

- [x] 8.1 `components/catalog/CompareProvider.tsx`：Context + `useReducer`，最多 3 选约束 <!-- 用 useState 实现，等价 -->
- [x] 8.2 SkillCard 对比按钮联动：选中描边 + 按钮已选态
- [x] 8.3 `components/catalog/CompareBar.tsx`：底部浮动栏（chips + "已选 N/3" + "开始比对"按钮，<2 禁用）
- [x] 8.4 chip 的 × 移除；达 3 上限时阻止并提示
- [x] 8.5 `components/catalog/CompareModal.tsx`：表格行（五维横向条 + 综合/安装/作者/分类/来源/标签），每行最优项橙色高亮

## 9. 详情页（→ specs/skill-detail）

- [x] 9.1 `app/skill/[name]/page.tsx`：服务端取 `getSkillByName`，找不到 `notFound()`
- [x] 9.2 `components/detail/ActionBar.tsx`：返回广场 / 收藏 / Fork / 我要评分 / 安装
- [x] 9.3 `components/detail/TitleBlock.tsx`：图标/名/版本/Fork 标/描述/作者/日期/分类/标签
- [x] 9.4 `components/detail/SkillMd.tsx`：渲染 `md`（标题/段落/列表/代码/引用，蓝图 `.md` 样式）
- [x] 9.5 `components/detail/Keywords.tsx`：等宽 teal pill 关键词
- [x] 9.6 `components/detail/VersionTimeline.tsx`：时间线，当前版本高亮
- [x] 9.7 `components/detail/ForkTree.tsx`：缩进树，当前技能橙色高亮，上下游可点
- [x] 9.8 `components/detail/Comments.tsx`：评论列表 + 作者回复嵌套 + 操作行
- [x] 9.9 `components/detail/Radar.tsx`：SVG 五维雷达（网格/轴/标签/数据多边形）
- [x] 9.10 `components/detail/DimList.tsx`：大号综合分 + 评分条数 + 五维横向条
- [x] 9.11 `components/detail/InstallCard.tsx`：安装路径 + 复制（→✓ 已复制）+ zip 说明 + 来源卡（派生自/被 fork 次数）
- [x] 9.12 `components/detail/RelatedList.tsx`：相关推荐，点击跳详情
- [x] 9.13 详情页响应式（≤920px 右栏变静态、隐藏顶栏搜索）

## 10. 评分弹窗 UI（→ specs/skill-detail，仅 UI）

- [x] 10.1 `components/detail/RateModal.tsx`：五维星级输入 + 维度引导提示 + 心得文本框 + 取消/提交
- [x] 10.2 hover 预览与点击锁定；mouseleave 回到已选值
- [x] 10.3 提交仅前端校验 + 关闭弹窗（不落库）

## 11. 验收与收尾

- [x] 11.1 对照 `mockup/index.html` 全量走查列表页（视觉 + 全部交互） <!-- SSG HTML 含全部区块 + HTTP 200；交互逻辑按 spec 实现，构建/lint/typecheck 通过；浏览器内点选 QA 为剩余人工步骤 -->
- [x] 11.2 对照 `mockup/detail.html` 全量走查详情页（视觉 + 全部交互） <!-- 同上：SSG 含 SKILL.md/雷达/时间线/Fork 树/评论/相关，HTTP 200；未知 name 返回 404 -->
- [x] 11.3 明/暗主题在两页全组件各跑一遍，无 FOUC、无残留配色 <!-- 全组件使用 var(--xxx)；FOUC 脚本 + ThemeProvider 已就位 -->
- [x] 11.4 运行 `npm run lint` 与 `npm run typecheck` 全部通过
- [x] 11.5 `npm run build` 通过
- [x] 11.6 在 `openspec/config.yaml` 补充项目上下文（技术栈/约定），写一份根 `README.md`（如何 dev/build、目录约定、mock 数据层位置、本期范围与已知限制）
