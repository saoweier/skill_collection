# skill-package-upload Specification

## Purpose
TBD - created by archiving change add-skill-package-and-rating-reviews. Update Purpose after archive.
## Requirements
### Requirement: 支持三种技能输入方式
系统 SHALL 允许已登录用户上传单个 `SKILL.md`、选择包含 `SKILL.md` 的文件夹、上传 zip 技能包，或粘贴 Markdown 文本。文件夹和 zip MUST 使用相同的根目录发现与规范化规则，并保留规范化后的相对结构。

#### Scenario: 上传带包装目录的技能包
- **WHEN** 文件路径为 `blueprint-design/SKILL.md` 与 `blueprint-design/REFERENCE.md`
- **THEN** 系统剥离唯一公共包装目录，规范化为 `SKILL.md` 与 `REFERENCE.md`

#### Scenario: 粘贴单文件内容
- **WHEN** 用户直接粘贴合法的 `SKILL.md`
- **THEN** 系统将其作为单文件技能包处理

### Requirement: 解析并预填技能元数据
系统 SHALL 解析所选根 `SKILL.md` 的 YAML frontmatter 与常见章节，预填名称、描述、触发条件和标签；预览 MUST 显示字段来源、输入类型、原始根目录与规范化文件树，用户确认值 MUST 优先。

#### Scenario: 自动预填并说明来源
- **WHEN** `SKILL.md` 含 frontmatter
- **THEN** 表单预填字段并标明其来自 frontmatter

#### Scenario: 用户覆盖解析值
- **WHEN** 用户修改预填值后提交
- **THEN** 系统保存用户确认值，同时保留原始包内容

### Requirement: 安全校验技能包
系统 MUST 在规范化后要求唯一选定根 `SKILL.md`，拒绝路径穿越、绝对路径、符号链接与超限输入；若存在多个合法候选根，MUST 返回候选列表供用户选择，不得静默猜测。

#### Scenario: 多根候选
- **WHEN** 包中含 `a/SKILL.md` 与 `b/SKILL.md`
- **THEN** 预览返回两个候选并要求用户选择

#### Scenario: 拒绝路径穿越
- **WHEN** zip 包含 `../secret`
- **THEN** 系统拒绝且不写入文件

### Requirement: 识别包内可预览文件
系统 SHALL 在解析文件夹或 zip skill 包时生成规范化文件索引，标记每个文件的相对路径、大小、文本可预览性和指南候选类型。

#### Scenario: 识别多文件包的文本文件
- **WHEN** 用户上传包含 `SKILL.md`、`REFERENCE.md` 和 `assets/logo.png` 的 skill 包
- **THEN** 解析结果标记 `SKILL.md` 与 `REFERENCE.md` 为可预览文本，并标记 `assets/logo.png` 为不可文本预览

#### Scenario: 路径安全限制
- **WHEN** 包内文件路径包含绝对路径、路径穿越或非法规范化结果
- **THEN** 系统拒绝该文件或整个包，并返回安全校验错误

### Requirement: 识别使用指南和部署指南
系统 SHALL 从 `SKILL.md` 章节、`README.md`、`USAGE.md`、`INSTALL.md`、`DEPLOY.md`、`GUIDE.md` 和 references 说明文件中识别使用/部署指南候选。

#### Scenario: 从指南文件提取候选
- **WHEN** skill 包包含 `USAGE.md` 或 `DEPLOY.md`
- **THEN** 解析预览展示指南候选并在提交时允许用户确认或编辑

#### Scenario: 从 SKILL.md 章节提取候选
- **WHEN** `SKILL.md` 包含安装、初始化、部署或使用步骤章节
- **THEN** 系统将该章节作为指南候选并标明来源

