## ADDED Requirements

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

