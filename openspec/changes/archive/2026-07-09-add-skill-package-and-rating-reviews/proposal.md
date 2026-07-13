## Why

当前技能提交要求用户重复填写名称、描述、触发词和标签，即使这些信息通常已经存在于 `SKILL.md` 的 frontmatter 与正文中；同时系统只保存一个 Markdown 字符串，无法完整承载包含 `references/`、`scripts/`、`assets/` 等资源的真实 skill。评分接口虽然已经保存可选 `comment`，详情页评论区却仍读取旧的静态 `Skill.comments`，导致用户提交的使用心得不可见，评分与评价也无法对应。

## What Changes

- 提交入口改为“上传优先”：支持选择单个 `SKILL.md`、整个 skill 文件夹或 zip 包，并保留粘贴 Markdown 作为轻量备用方式。
- 解析 `SKILL.md` 的 YAML frontmatter 与常见章节，自动预填技能名、描述、触发条件、标签等可推导字段；用户可在提交前检查并覆盖解析结果。
- 对多文件 skill 保留相对目录结构，校验必须存在且只能存在一个根 `SKILL.md`，安全拒绝路径穿越、超限文件和不允许的内容。
- 技能包与展示元数据分别持久化；详情页继续渲染主 `SKILL.md`，同时展示包内文件树，下载改为：单文件 skill 可下载 Markdown，多文件 skill 下载完整 zip。
- 将“评论”明确为评分记录中的可选使用评价：评分弹窗提供醒目的评价输入区，提交后详情页立即显示评分者、综合星级、五维评分、评价正文与时间。
- 详情页评分与评论数量、空状态和列表均以真实 `scores.json` 为准，不再依赖 `Skill.comments` 静态字段；没有文字评价的评分仍计入聚合分，但不生成空评论卡片。
- 同一用户对同一 skill 的重复评分采用更新已有评分的语义，避免一个人通过重复提交改变样本权重；评价随该评分一起更新。

## Capabilities

### New Capabilities

- `skill-package-upload`: 单文件、文件夹与 zip skill 包的接收、安全校验、结构保留、`SKILL.md` 元数据解析和预填能力。
- `rating-reviews`: 将五维评分与用户评价作为同一条持久化记录展示，并支持同一用户更新自己的评分与评价。

### Modified Capabilities

- `skill-submission`: 提交方式由手工填写单个 Markdown 扩展为上传/解析优先、人工确认与覆盖的 skill 包提交流程。
- `skill-storage`: 除展示元数据和评分 JSON 外，持久化完整 skill 包及其文件清单，并提供安全读取接口。
- `skill-download`: 根据技能包类型下载原始 `SKILL.md` 或完整 zip 包。
- `skill-detail`: 展示 skill 包文件树，并将评分区改为真实评分评价列表。
- `skill-scoring`: 评分记录关联可选文字评价和评分者，同一用户对同一技能重复提交时更新原记录并重新聚合。

## Impact

- 提交 UI 与 API：`components/submit/SubmitForm.tsx`、`app/api/skills/route.ts`，并新增上传解析/预览接口或 multipart 处理。
- 数据与类型：`lib/types.ts`、`lib/data/skills.ts`、`lib/store/`；新增包文件清单、解析结果与可公开评分评价类型。
- 详情与下载：`components/detail/Comments.tsx`、`RateModal.tsx`、`SkillDetail.tsx`、下载 route，并新增文件树组件。
- 存储：在受 git 忽略的 `var/data/` 下增加 package 存储目录；现有单 Markdown 技能保持可读、可下载，实施时进行惰性兼容而非破坏性迁移。
- 依赖：需要一个纯 JavaScript zip 读写库和一个安全的 YAML frontmatter 解析库，避免自行实现不完整的归档与 YAML 解析。
