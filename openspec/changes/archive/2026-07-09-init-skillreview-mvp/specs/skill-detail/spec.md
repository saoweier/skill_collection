## ADDED Requirements

### Requirement: 详情页整体结构
系统 SHALL 在 `/skill/[name]` 提供技能详情页，按 `mockup/detail.html` 的视觉与信息架构呈现：粘性顶栏（含返回广场逻辑的 logo）、动作条（返回广场 / 收藏 / Fork 改良 / 我要评分 / 安装）、标题块、主体两栏（左主区 / 右粘性栏）。技能数据 MUST 通过 `getSkillByName(name)` 获取；找不到该技能时 MUST 返回 404。

#### Scenario: 进入详情页
- **WHEN** 用户访问 `/skill/ui-ux-pro-max`
- **THEN** 页面渲染动作条、标题块、左侧主区各面板、右侧粘性栏各卡片，数据来自该技能

#### Scenario: 技能不存在
- **WHEN** 用户访问 `/skill/不存在的名字`
- **THEN** 系统返回 404（not found）

#### Scenario: 返回广场
- **WHEN** 用户点击动作条的"返回广场"
- **THEN** 导航回 `/`

### Requirement: 标题块与元信息
系统 SHALL 在标题块显示技能图标、名称、版本号、（若为 Fork）Fork 来源徽标、描述、作者（头像 + 名）、发布日期、更新时间、分类 pill、标签集合。

#### Scenario: Fork 技能标题
- **WHEN** 技能为 Fork（如 `ui-ux-pro-max` fork 自 `frontend-design`）
- **THEN** 标题旁显示版本号与 `forked from <来源>` 徽标

### Requirement: SKILL.md 内容渲染
系统 SHALL 在左侧主区渲染该技能的 SKILL.md 内容（标题、段落、列表、代码、引用块），样式遵循蓝图 `.md` 规则。

#### Scenario: 渲染 markdown
- **WHEN** 技能含 `md` 字段
- **THEN** 主区渲染对应标题/段落/列表/代码/引用，且代码与引用遵循蓝图的橙色/teal 强调样式

### Requirement: 触发关键词
系统 SHALL 在左侧主区显示该技能的触发关键词集合，以等宽字体 pill 呈现。

#### Scenario: 展示关键词
- **WHEN** 技能含 `keywords`
- **THEN** 主区显示这些关键词 pill，样式为等宽字体、teal 底色

### Requirement: 版本历史时间线
系统 SHALL 在左侧主区以时间线展示该技能的版本历史，当前版本节点高亮（橙色实心点 + 光环），其余节点为空心；每项含版本号、日期、作者、变更说明。

#### Scenario: 当前版本高亮
- **WHEN** 渲染版本时间线
- **THEN** 标记为 `current` 的版本节点为橙色实心点带光环并带"当前"标签，其余为空心点

### Requirement: Fork 链路树
系统 SHALL 在左侧主区以缩进树展示该技能的 Fork 链路（原创上游 → 当前技能 → 其衍生 Fork），当前技能节点高亮为橙色。

#### Scenario: 渲染 Fork 树
- **WHEN** 技能有 Fork 链路（如 fork 自 `frontend-design`，并被 `critique` fork）
- **THEN** 主区展示树状链路，当前技能节点以橙色加粗高亮，上游与衍生可点击

### Requirement: 评分与评论展示
系统 SHALL 在左侧主区展示该技能的评分与评论列表：每条评论含头像、用户名、（可选）迷你评分、日期、正文、点赞/回复/引用操作行；作者回复以缩进嵌套呈现。MVP 阶段评论数据来自静态 mock，不涉及提交。

#### Scenario: 渲染评论
- **WHEN** 技能含 `comments`
- **THEN** 主区显示评论列表，含用户名、头像、日期、正文、操作行；标记为作者回复的评论带"作者"徽标并缩进

### Requirement: 五维雷达图与分项
系统 SHALL 在右侧粘性栏渲染：大号综合分（X.X /5）、基于 N 条评分说明、SVG 五维雷达图（触发准确性 / 内容质量 / 实用性 / 可复现性 / 结构规范度）、五维分项横向条与数值。

#### Scenario: 渲染雷达与分项
- **WHEN** 技能含五维 `s` 与综合分
- **THEN** 右侧栏显示综合分、评分条数、SVG 雷达图（含网格、轴、数据多边形）及五维横向条与数值

### Requirement: 安装与来源卡片
系统 SHALL 在右侧粘性栏显示安装卡片（安装路径 + 复制按钮 + zip 下载说明）与来源卡片（若 Fork，显示"派生自 <来源>"与被 fork 次数）。

#### Scenario: 复制安装路径
- **WHEN** 用户点击安装路径旁的"复制"
- **THEN** 将安装路径复制到剪贴板，按钮临时变为"✓ 已复制"

#### Scenario: Fork 技能显示来源
- **WHEN** 技能为 Fork
- **THEN** 来源卡片显示"派生自 <来源>"及"已被 fork N 次"

### Requirement: 相关推荐
系统 SHALL 在右侧粘性栏显示相关推荐列表，每项含图标、技能名、评分与安装量；点击 MUST 跳转到对应技能详情页。

#### Scenario: 点击相关推荐
- **WHEN** 用户点击相关推荐中的某技能
- **THEN** 导航到 `/skill/<该技能名>`

### Requirement: 评分弹窗（仅 UI）
系统 SHALL 提供"我要评分"入口（标题块动作按钮与右侧栏按钮均可触发），弹出评分弹窗：五个维度各 1–5 星输入（含 hover 预览与维度引导提示）、可选使用心得文本框、提交/取消按钮。MVP 阶段提交仅前端校验与关闭弹窗，不落库。

#### Scenario: 打开评分弹窗
- **WHEN** 用户点击"我要评分"
- **THEN** 弹出评分弹窗，含五个维度的星级输入、维度引导文本、心得文本框

#### Scenario: hover 星级预览
- **WHEN** 用户在某维度星级上 hover
- **THEN** 该维度临时填亮至 hover 位置，移出后回到已选值

#### Scenario: 提交评分（MVP）
- **WHEN** 用户点击"提交评分"
- **THEN** 弹窗关闭（本期不持久化数据）
