# skill-usage-guides Specification

## Purpose
TBD - created by archiving change add-user-profile-preview-and-skill-ingestion. Update Purpose after archive.
## Requirements
### Requirement: 发布使用指南
系统 SHALL 为每个 skill 支持可选的使用指南和部署指南字段。指南内容 MUST 可来自上传解析结果、发布者编辑内容或外部导入解析结果。

#### Scenario: 保存发布者指南
- **WHEN** 发布者在发布或编辑 skill 时填写使用/部署指南
- **THEN** 系统保存指南并在详情页展示

#### Scenario: 外部导入保存指南
- **WHEN** 外部候选解析到指南并被审核入库
- **THEN** 正式 skill 保留该指南内容和来源提示

### Requirement: 指南内容结构
系统 SHALL 对命令型或需要初始化的 skill 指南展示前置条件、安装/初始化步骤、常用命令和验证方式。系统 MUST 允许普通 skill 只展示简短使用说明。

#### Scenario: 命令型 skill 指南
- **WHEN** skill 指南包含 init、install、deploy 或 run 命令
- **THEN** 详情页以清晰步骤展示命令、说明和验证方式

#### Scenario: 普通 skill 指南
- **WHEN** skill 只有简短使用说明
- **THEN** 详情页展示该说明，不强制要求部署步骤

