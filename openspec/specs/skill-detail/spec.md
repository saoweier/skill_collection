# skill-detail Specification

## Purpose
TBD - created by archiving change init-skillreview-mvp. Update Purpose after archive.
## Requirements
### Requirement: 详情页整体结构
系统 SHALL 在 `/skill/[name]` 提供技能详情页及真实动作条；收藏按钮 MUST 根据当前用户状态显示“收藏/已收藏”，技能所有者 MUST 看到管理入口。

#### Scenario: 登录用户查看详情
- **WHEN** 已登录用户进入技能详情
- **THEN** 页面显示真实收藏状态，所有者额外看到编辑入口

#### Scenario: 进入详情页
- **WHEN** 用户访问存在的技能详情
- **THEN** 页面渲染动作条、标题块、主体面板与右侧卡片

#### Scenario: 技能不存在
- **WHEN** 用户访问不存在的技能
- **THEN** 系统返回 404

#### Scenario: 返回广场
- **WHEN** 用户点击动作条的“返回广场”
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
系统 SHALL 在详情页展示来自真实评分记录的评价列表；每条含评分者头像与用户名、综合星级、五维分数、时间和评价正文。无文字评分 MUST 计入评分人数但不得生成空评价卡片。

#### Scenario: 渲染真实评价
- **WHEN** 技能存在带评价的评分记录
- **THEN** 评论区按最新优先显示评分者、分数和正文

#### Scenario: 无评价空状态
- **WHEN** 技能有评分但没有任何文字评价
- **THEN** 评分概览显示人数，评价区显示“暂无文字评价”

### Requirement: 五维雷达图与分项
系统 SHALL 在右侧粘性栏渲染：大号综合分（X.X /5）、基于 N 条评分说明、SVG 五维雷达图（触发准确性 / 内容质量 / 实用性 / 可复现性 / 结构规范度）、五维分项横向条与数值。

#### Scenario: 渲染雷达与分项
- **WHEN** 技能含五维 `s` 与综合分
- **THEN** 右侧栏显示综合分、评分条数、SVG 雷达图（含网格、轴、数据多边形）及五维横向条与数值

### Requirement: 安装与来源卡片
系统 SHALL 在右侧粘性栏显示安装卡片（安装路径 + 复制按钮 + 下载入口）与来源卡片（若 Fork，显示"派生自 <来源>"与被 fork 次数）。下载入口 SHALL 触发 `GET /api/skills/<name>/download` 真实导出该技能 `SKILL.md` 内容为文件（详见 `skill-download` 能力）。

#### Scenario: 复制安装路径
- **WHEN** 用户点击安装路径旁的"复制"
- **THEN** 将安装路径复制到剪贴板，按钮临时变为"✓ 已复制"

#### Scenario: 下载技能内容
- **WHEN** 用户点击安装卡的下载入口
- **THEN** 浏览器下载包含该技能 `SKILL.md` 正文的文件

#### Scenario: Fork 技能显示来源
- **WHEN** 技能为 Fork
- **THEN** 来源卡片显示"派生自 <来源>"及"已被 fork N 次"

### Requirement: 相关推荐
系统 SHALL 在右侧粘性栏显示相关推荐列表，每项含图标、技能名、评分与安装量；点击 MUST 跳转到对应技能详情页。

#### Scenario: 点击相关推荐
- **WHEN** 用户点击相关推荐中的某技能
- **THEN** 导航到 `/skill/<该技能名>`

### Requirement: 评分弹窗（仅 UI）
系统 SHALL 提供五维评分与公开使用评价输入；若当前用户已有评分，弹窗 MUST 预填现值并明确这是更新操作，成功后刷新概览和评价列表。

#### Scenario: 提交评分评价
- **WHEN** 用户填写五维评分和使用评价并提交
- **THEN** 系统保存关联记录并在详情页立即展示

#### Scenario: 编辑已有评分
- **WHEN** 已评分用户打开弹窗
- **THEN** 五维分数与评价正文预填为当前记录

### Requirement: 技能包文件树
系统 SHALL 在多文件技能详情页展示只读文件树，标识根 `SKILL.md` 及 references、scripts、assets 等附属文件。

#### Scenario: 查看多文件结构
- **WHEN** 技能包包含多个文件
- **THEN** 详情页显示保留相对路径的文件树

### Requirement: 详情页文件预览
系统 SHALL 在多文件 skill 详情页顶部显示文件预览区，默认预览规范化包内的 `SKILL.md`，并允许用户切换到其他可安全预览的文本文件。

#### Scenario: 默认预览 SKILL.md
- **WHEN** 用户访问包含多文件包的 skill 详情页
- **THEN** 文件预览区默认显示 `SKILL.md` 的渲染内容并高亮当前文件

#### Scenario: 切换预览附属说明文件
- **WHEN** 用户在文件列表中选择 `REFERENCE.md`、`README.md` 或其他安全文本文件
- **THEN** 文件预览区显示该文件内容且保留其规范化相对路径

#### Scenario: 不可预览文件
- **WHEN** 用户选择二进制文件、超限文件或不支持的文件类型
- **THEN** 系统显示不可预览提示，不执行文件内容

### Requirement: 详情页展示使用与部署指南
系统 SHALL 在 skill 详情页展示使用指南或部署指南。若 skill 需要 init、配置、命令执行或外部依赖，指南 MUST 展示前置条件、关键命令和验证方式。

#### Scenario: 展示 OpenSpec 类 skill 指南
- **WHEN** skill 元数据或包文件表明该 skill 需要 OpenSpec init 或命令式使用
- **THEN** 详情页显示包含初始化命令、使用步骤和验证方式的指南区

#### Scenario: 无指南时显示引导
- **WHEN** skill 没有可解析或发布者填写的指南
- **THEN** 详情页不生成虚假步骤，并显示简短的“暂无使用指南”状态或隐藏指南区

