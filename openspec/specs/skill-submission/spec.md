# skill-submission Specification

## Purpose
TBD - created by archiving change add-skill-lifecycle. Update Purpose after archive.
## Requirements
### Requirement: 提交技能表单
系统 SHALL 在受登录保护的 `/submit` 提供上传优先表单；解析预览 MUST 显示输入类型、原始根目录、规范化文件树、候选根与字段来源，用户选择根并确认或覆盖元数据后方可创建技能。

#### Scenario: 包装目录预览
- **WHEN** 用户选择 `blueprint-design` 文件夹或同结构 zip
- **THEN** 两种输入显示一致的规范化文件树和解析结果

#### Scenario: 校验失败保留输入
- **WHEN** 解析或提交校验失败
- **THEN** 系统显示可操作错误并保留解析结果与覆盖值

#### Scenario: 成功提交
- **WHEN** 用户确认合法预览与元数据
- **THEN** 系统创建完整技能并跳转详情页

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

### Requirement: 发布时确认指南
系统 SHALL 在 skill 发布流程中展示解析出的使用/部署指南候选，并允许发布者确认、编辑或清空指南内容。最终保存内容 MUST 优先使用发布者确认后的值。

#### Scenario: 确认解析出的指南
- **WHEN** 上传预览解析到使用指南候选
- **THEN** 表单展示指南编辑区，用户提交后系统保存确认后的指南

#### Scenario: 发布者编辑指南
- **WHEN** 发布者修改自动解析的指南内容后提交
- **THEN** 系统保存修改后的指南，而不是覆盖回自动解析结果

### Requirement: 保留附属说明文件
系统 SHALL 在发布多文件 skill 时保留包内 references、README 和其他说明文件的规范化相对路径，使详情页文件预览和下载能够访问这些附属文件。

#### Scenario: 发布包含 references 的包
- **WHEN** 用户上传包含 `references/guide.md` 的合法 skill 包并提交
- **THEN** 系统保存该文件并在详情页文件列表中显示其相对路径

