## Context

当前提交表单把 `SKILL.md` 与展示元数据分开手填，API 只接收 JSON，`Skill` 也只保存一个 `md` 字符串。真实 agent skill 往往是目录包，除根 `SKILL.md` 外还包含 references、scripts、assets。评分接口已经把可选 `comment` 写入 `scores.json`，但详情页仍读取 `Skill.comments`，因此评论数据链路断开。此变更横跨上传 UI、API、归档安全、数据模型、详情页和下载。

## Goals / Non-Goals

**Goals:**

- 上传单文件、目录或 zip 后解析根 `SKILL.md`，自动预填元数据并允许覆盖。
- 原样保留安全的相对目录和文件字节，使多文件 skill 可完整下载。
- 评分、用户和文字评价一一关联，在详情页真实展示。
- 同一用户更新自己的评分，聚合人数按用户去重。
- 兼容现有只有 `md` 的技能记录。

**Non-Goals:**

- 在线编辑包内附属文件、执行用户脚本或预览任意二进制资源。
- 病毒扫描、内容审核、对象存储与多实例部署。
- 独立于评分的自由评论、回复、点赞和引用互动。
- 自动推断无法从文档可靠得到的分类与 emoji；这些仍由用户确认。

## Decisions

### 1. 统一为规范化 `SkillPackage`

客户端把单文件、目录选择和 zip 都转换为上传输入；服务端统一产出 `SkillPackageManifest { root, files, totalBytes }`。每个文件记录规范化 POSIX 相对路径、字节数、媒体类型与摘要。旧记录在读取时惰性映射成仅含 `SKILL.md` 的包。

选择统一模型可避免三套提交、详情和下载逻辑。备选方案是只接受 zip，但目录型 skill 的作者体验较差，且单文件场景过重。

### 2. multipart 分两阶段：解析预览 → 最终提交

新增受登录保护的解析接口接收 `multipart/form-data`，验证包后返回解析字段与临时上传 id；表单展示预填结果供用户修订。最终 `POST /api/skills` 提交临时上传 id 加确认后的元数据。临时包短期存于 `var/data/uploads/`，成功后原子移动到 `var/data/packages/<skill-id>/`。

两阶段避免在客户端实现 zip/YAML 安全解析，也避免把文件 base64 塞入 JSON。临时上传必须带用户 id、过期时间并在使用后删除。

### 3. 使用成熟纯 JavaScript 库解析 zip 与 YAML

使用无原生编译依赖的 zip 库处理解包/打包，使用 `gray-matter`（或等价纯 JS frontmatter 库）解析 YAML。服务端仍执行路径、数量和体积校验，不能仅信任库默认行为。

自行解析 zip/YAML 容易遗漏 zip bomb、编码和 YAML 边界情况；纯 JS 依赖符合 Windows 开发约束。

### 4. 元数据解析采用“确定字段优先，启发式仅预填”

frontmatter 的 `name`、`description`、`tags`、显式 trigger 字段优先；缺失时从标题、首段及“何时触发/触发条件”等章节提取候选。解析器返回每字段来源与置信提示。所有候选都由用户确认，服务端最终校验确认值。

分类和 emoji 不做强行智能推断，可给默认值但不得静默作为事实保存。

### 5. 包存文件系统，JSON 只存索引

包内容存 `var/data/packages/<skill-id>/`，技能 JSON 仅存 manifest 与 package kind。写入先落临时目录，完整校验后 rename；失败清理临时目录。下载多文件时按 manifest 动态生成 zip，单文件继续返回 Markdown。

相比把二进制 base64 放进 JSON，这能控制 JSON 体积并保留原始字节；相比只存 zip，展开目录更便于读取根文档和后续浏览文件。

### 6. `scores.json` 成为评分评价的唯一真相

`ScoreSubmission` 增加公开展示所需的查询映射，但不复制用户名到记录；详情查询按 `userId` 关联 `users.json` 并返回 `RatingReview` 脱敏 DTO。`addScore` 改为 `(skillName, userId)` upsert，再基于去重记录聚合。`Skill.comments` 只作为旧 mock 兼容字段，不再参与真实详情。

评论不是独立实体：用户在评分弹窗填写“使用评价（选填）”，它随评分更新。这样列表中的每段评价都能回答“谁给了什么分、为什么”。

### 7. 详情页服务端注入评价与文件树

详情 page 通过数据层额外取得 `ratingReviews` 与 package manifest，作为 props 传入客户端壳。提交评分成功后 `router.refresh()` 更新雷达、人数和评价列表。文件树只展示路径/类型/大小，不提供服务器任意文件读取能力。

## Risks / Trade-offs

- **[Zip bomb、路径穿越、符号链接]** → 解包前后双重限制压缩包大小、解压总量、文件数、单文件大小和压缩比；拒绝绝对路径、`..`、空路径与链接。
- **[临时上传泄漏]** → 上传记录绑定用户并设置短 TTL；启动与请求时惰性清理过期目录。
- **[解析误判]** → 自动结果只预填，明确展示来源并允许覆盖；最终值重新做服务端校验。
- **[JSON 与包目录提交不一致]** → 先完成包目录原子移动，再串行更新技能索引；失败回滚新目录。
- **[现有重复评分]** → 首次读取/迁移时按 `(skillName,userId)` 保留最新记录，再聚合；迁移前备份 scores 文件。
- **[评价暴露邮箱]** → 公开 DTO 只含 username、派生头像和评分信息，绝不返回 email、salt、hash。

## Migration Plan

1. 扩展类型与 package store，加入 manifest、临时上传和安全路径工具。
2. 为旧 `md` 记录实现惰性单文件 package 适配，先保持现有下载可用。
3. 实现解析/预览接口和新的上传优先表单，再切换创建 API。
4. 实现多文件详情树与 zip 下载。
5. 将评分写入改为 upsert；对现有 scores 按用户去重并重新聚合。
6. 详情页改读真实 rating reviews，移除静态评论数据依赖。
7. 全链路验证单文件、目录、zip、恶意包、旧数据、评分更新和重启持久化。

回滚时保留新增包目录与字段，旧版本会忽略可选字段并继续读取 `md`；评分去重迁移前的备份用于恢复。

## Open Questions

- 首期是否允许所有二进制资源，还是采用扩展名白名单？设计默认允许常见文本、图片和小型资源，拒绝可执行文件与未知高风险类型。
- 上传限制的最终数值在实施前以开发场景定稿；建议起点：100 文件、单文件 2 MB、解压总量 10 MB、zip 5 MB。
