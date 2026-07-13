## ADDED Requirements

### Requirement: 提交技能表单
系统 SHALL 在 `/submit`（受登录保护）提供技能提交表单，收集：技能名（kebab-case slug）、分类、图标 emoji、分类色、描述、触发词、标签，以及 `SKILL.md` 正文内容。提交 MUST 经 `POST /api/skills` 落库，提交者 MUST 记录为当前登录用户（`author` 取用户名、`authorId` 取用户 id）。

#### Scenario: 进入提交页
- **WHEN** 已登录用户访问 `/submit`
- **THEN** 渲染提交表单，含名称、分类、图标、描述、触发词、标签与 SKILL.md 正文输入区

#### Scenario: 成功提交
- **WHEN** 已登录用户填写合法内容并提交
- **THEN** 系统以当前用户为作者创建一条新技能、持久化，并跳转到该技能详情页 `/skill/<name>`

#### Scenario: 字段缺失或不合法
- **WHEN** 用户提交缺少必填字段或字段格式不合法（如名称非 slug、SKILL.md 为空）
- **THEN** 系统返回对应字段校验错误，不创建技能，表单保留已填内容

### Requirement: 提交技能名校验唯一
系统 SHALL 保证技能名全局唯一；提交已存在的名称 MUST 被拒绝。

#### Scenario: 名称冲突
- **WHEN** 用户提交的技能名已存在
- **THEN** 系统返回「该技能名已存在」错误，不创建重复技能

### Requirement: 提交后对市集可见
系统 SHALL 保证新提交且校验通过的技能立即可在市集列表、搜索、分类、热榜与详情页中被访问到，无需重新部署。

#### Scenario: 新技能出现在列表
- **WHEN** 一个技能被成功提交
- **THEN** 访问 `/` 能在网格中看到该技能卡片，访问 `/skill/<name>` 能看到其详情页

#### Scenario: 缺省详情字段自动补全
- **WHEN** 提交内容仅含必填字段（未单独提供 keywords/related/versions/md 之外的详情）
- **THEN** 系统自动补全展示字段（如由触发词派生 keywords、按分类派生 related、生成初始 version 记录），使详情页可完整渲染
