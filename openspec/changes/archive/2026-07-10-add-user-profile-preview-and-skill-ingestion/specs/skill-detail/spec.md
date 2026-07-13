## ADDED Requirements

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

