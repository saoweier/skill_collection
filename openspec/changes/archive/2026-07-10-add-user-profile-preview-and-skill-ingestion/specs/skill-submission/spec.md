## ADDED Requirements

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

