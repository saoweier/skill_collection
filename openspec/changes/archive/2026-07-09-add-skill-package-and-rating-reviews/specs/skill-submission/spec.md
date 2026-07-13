## MODIFIED Requirements

### Requirement: 提交技能表单
系统 SHALL 在受登录保护的 `/submit` 提供上传优先的技能提交表单，支持单个 `SKILL.md`、文件夹、zip 与粘贴文本；系统 MUST 解析 `SKILL.md` 自动预填元数据，并允许用户确认或覆盖后通过 `POST /api/skills` 创建技能。提交者 MUST 记录为当前登录用户。

#### Scenario: 进入提交页
- **WHEN** 已登录用户访问 `/submit`
- **THEN** 页面优先提供文件、文件夹与 zip 上传，并提供粘贴文本备用入口

#### Scenario: 成功提交
- **WHEN** 用户上传合法技能包、确认解析字段并提交
- **THEN** 系统持久化元数据与完整包，并跳转 `/skill/<name>`

#### Scenario: 校验失败保留输入
- **WHEN** 解析或提交校验失败
- **THEN** 系统显示字段级或包级错误，并保留已解析字段和用户覆盖值

### Requirement: 提交技能名校验唯一
系统 SHALL 保证解析或用户覆盖后的最终技能名全局唯一。

#### Scenario: 名称冲突
- **WHEN** 最终技能名已存在
- **THEN** 系统拒绝提交且不写入技能包

### Requirement: 提交后对市集可见
系统 SHALL 保证成功提交的单文件或多文件技能立即可在市集与详情页访问。

#### Scenario: 多文件技能可见
- **WHEN** 多文件技能包提交成功
- **THEN** 列表显示该技能，详情页显示主文档与包文件树
