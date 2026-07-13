## ADDED Requirements

### Requirement: 下载技能内容
系统 SHALL 在 `/skill/<name>` 详情页提供下载入口，并通过 `GET /api/skills/<name>/download` 导出该技能的 `SKILL.md` 正文内容为文件下载（带 `Content-Disposition: attachment`）。

#### Scenario: 下载 SKILL.md
- **WHEN** 用户在详情页点击下载入口
- **THEN** 浏览器下载一个包含该技能 `SKILL.md` 正文的文件，文件名基于技能名（如 `<name>.md`）

#### Scenario: 下载不存在技能
- **WHEN** 用户请求下载一个不存在的技能
- **THEN** 系统返回 404

### Requirement: 下载内容正确性
系统 SHALL 保证下载的文件内容与该技能当前持久化的 `SKILL.md` 正文完全一致。

#### Scenario: 内容与存储一致
- **WHEN** 技能被下载
- **THEN** 下载文件的正文字节与存储中该技能的 `md` 字段一致
