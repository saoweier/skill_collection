## Why

当前市场已经具备登录、上传、多文件包保存、收藏和评价能力，但用户入口仍分散，详情页对附属文件的可读性不足，库内容也依赖人工上传。要让 skill reviewer 更像一个可持续运营的 skill 市场，需要把用户管理、包内容阅读、外部优质 skill 入库和发布后的使用指引补齐。

## What Changes

- 在顶部导航栏的已登录用户区域加入自动出现的下拉菜单，收纳“我的内容库”、资料设置、密码修改、头像/名称修改、退出登录等入口。
- 增强用户资料管理：允许用户修改公开名称、头像和密码，并在相关页面同步显示更新后的用户信息。
- 在 skill 详情页顶部加入文件预览区：多文件 skill 默认预览 `SKILL.md`，并允许切换预览包内其他安全文本文件。
- 增加外部 skill 采集入库能力：可定期从主流 skill 来源（首期以 GitHub/公开仓库来源为目标）抓取候选 skill，解析、去重、审核后入库。
- 在发布/详情/下载语境中支持“部署指南 / 使用指南”：尤其对 OpenSpec 这类需要 init、配置或命令式启动的 skill，必须展示清晰的安装与使用步骤。
- 无破坏性变更；现有登录、上传、收藏、评论和评分流程继续可用。

## Capabilities

### New Capabilities

- `external-skill-ingestion`: 定期发现、解析、去重、审核并导入外部优质 skill。
- `skill-usage-guides`: 为需要额外初始化、部署或运行步骤的 skill 提供可发布、可展示的使用/部署指南。

### Modified Capabilities

- `user-auth`: 已登录用户导航入口与资料/密码修改要求。
- `user-library`: 用户个人空间与导航菜单中的内容管理入口。
- `skill-detail`: 多文件 skill 的详情顶部文件预览与指南展示。
- `skill-package-upload`: 上传包解析时识别指南类文件和可预览文本文件。
- `skill-submission`: 发布流程允许确认/编辑使用指南，并保留包内附属说明文件。

## Impact

- 前端：`components/layout/Nav.tsx`、用户菜单/资料设置组件、`app/me` 或新增账户设置页面、`components/detail/*` 文件预览与指南展示组件、`components/submit/SubmitForm.tsx`。
- API：当前用户资料更新、密码修改、包内文件读取/预览、外部采集任务触发或管理接口。
- 数据层：`lib/data/skills.ts` 继续作为唯一访问入口；扩展用户资料、skill 包文件索引、指南元数据、外部来源与导入状态。
- 包解析：`lib/packages/index.ts` 继续统一处理文件夹/zip/粘贴输入，增加指南文件识别、文本预览安全限制与来源元数据。
- 运营/后台：需要一个可审查的外部 skill 候选入库流程，避免未经审核直接污染市场数据。
