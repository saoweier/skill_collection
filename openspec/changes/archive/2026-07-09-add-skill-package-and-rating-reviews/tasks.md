## 1. 类型、依赖与包存储基础

- [x] 1.1 安装纯 JavaScript zip 与 YAML frontmatter 解析依赖，并确认 Windows 无原生编译步骤
- [x] 1.2 在 `lib/types.ts` 增加 package manifest/file、解析预览、临时上传与公开 `RatingReview` 类型
- [x] 1.3 新建 `lib/packages/`，实现 POSIX 相对路径规范化及绝对路径、`..`、符号链接拒绝
- [x] 1.4 实现文件数、单文件大小、总解压大小、zip 大小与压缩比限制
- [x] 1.5 实现 `var/data/uploads/` 临时上传和 `var/data/packages/<skill-id>/` 原子落盘、过期清理
- [x] 1.6 为旧 `Skill.md` 字段实现惰性单文件 package manifest 兼容适配

## 2. SKILL.md 解析与预览（→ skill-package-upload）

- [x] 2.1 实现根 `SKILL.md` 唯一性检查和 UTF-8 文本读取
- [x] 2.2 解析 YAML frontmatter 中的 name、description、tags 与显式 trigger 字段
- [x] 2.3 从标题、首段和“何时触发/触发条件”等章节提取缺失字段候选
- [x] 2.4 返回每个预填字段的值、来源与解析警告，分类/emoji 只给默认值
- [x] 2.5 新增受登录保护的 multipart 解析接口，支持单文件、目录文件集合和 zip
- [x] 2.6 验证合法单文件/目录/zip，以及缺 SKILL.md、双根文档、路径穿越和 zip bomb 拒绝

## 3. 上传优先提交体验（→ skill-submission）

- [x] 3.1 重做 `SubmitForm` 首屏为文件、文件夹、zip 上传区，并保留粘贴 Markdown 备用入口
- [x] 3.2 上传后展示包摘要、文件数量、解析警告与自动预填的可编辑元数据
- [x] 3.3 区分包级错误和字段级错误；失败后保留解析结果与用户覆盖值
- [x] 3.4 改 `POST /api/skills` 接收临时上传 id 与确认字段，重新校验归属、过期、名称唯一
- [x] 3.5 扩展 `createSkill` 原子持久化元数据、根 Markdown 与完整 package manifest
- [x] 3.6 验证成功后跳详情，列表/搜索/分类立即可见，旧粘贴方式仍可用

## 4. 文件树与完整下载（→ skill-storage, skill-detail, skill-download）

- [x] 4.1 数据层新增安全读取 package manifest、根 Markdown 和下载包入口
- [x] 4.2 新增详情页只读文件树组件，多文件时展示目录、文件类型与大小
- [x] 4.3 下载 route 对单文件返回 `<name>.md`，多文件按 manifest 生成 `<name>.zip`
- [x] 4.4 验证 zip 解包后的路径和字节与存储一致，不存在技能返回 404
- [x] 4.5 验证旧单 Markdown 技能详情和下载保持兼容

## 5. 评分评价数据链路（→ rating-reviews, skill-scoring）

- [x] 5.1 将 `addScore` 改为按 `(skillName,userId)` upsert，并基于去重记录重新聚合
- [x] 5.2 增加现有重复评分的确定性去重迁移/兼容逻辑，迁移前备份 scores
- [x] 5.3 数据层新增 `getRatingReviews(skillName)`，关联脱敏用户并只返回公开 DTO
- [x] 5.4 评分 API 校验评价长度并返回更新后的聚合分与当前用户评价
- [x] 5.5 验证首次评分人数 +1、重复评分人数不变、五维与综合分正确替换聚合

## 6. 详情页评分与评价一体化（→ rating-reviews, skill-detail）

- [x] 6.1 调整评分弹窗文案与评价输入区，明确评价选填、公开且与评分关联
- [x] 6.2 详情 page 从数据层注入真实 `ratingReviews`，不再以 `Skill.comments` 为真实数据源
- [x] 6.3 重做评论卡显示评分者、综合星级、五维分数、时间与评价正文
- [x] 6.4 无文字评分只计入概览；无评价时显示准确空状态
- [x] 6.5 提交或更新评分后刷新雷达图、分项条、评分人数和评价列表

## 7. 验收与文档

- [x] 7.1 全链路走查：单文件上传解析→覆盖字段→提交→详情→Markdown 下载
- [x] 7.2 全链路走查：目录与 zip 上传→文件树→完整 zip 下载→重启后保持
- [x] 7.3 安全走查：匿名上传、跨用户临时 id、过期 id、路径穿越、超限包均被拒绝
- [x] 7.4 评分走查：首次带评价评分→详情可见→更新评分评价→人数不增加
- [x] 7.5 更新 README：上传方式、解析规则、包限制、评分评价语义和存储目录
- [x] 7.6 `npm run lint`、`npm run typecheck` 与 `npm run build` 全部通过
