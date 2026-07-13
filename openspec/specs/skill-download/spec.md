# skill-download Specification

## Purpose
TBD - created by archiving change add-skill-lifecycle. Update Purpose after archive.
## Requirements
### Requirement: 下载技能内容
系统 SHALL 在详情页提供下载入口；单文件技能下载 `<name>.md`，多文件技能下载包含原目录结构的 `<name>.zip`。

#### Scenario: 下载单文件技能
- **WHEN** 用户下载仅含 `SKILL.md` 的技能
- **THEN** 浏览器下载内容一致的 `<name>.md`

#### Scenario: 下载多文件技能
- **WHEN** 用户下载含附属资源的技能
- **THEN** 浏览器下载含全部已存文件与相对路径的 `<name>.zip`

#### Scenario: 下载不存在技能
- **WHEN** 请求不存在技能
- **THEN** 系统返回 404

### Requirement: 下载内容正确性
系统 SHALL 保证下载结果与持久化技能包一致。

#### Scenario: zip 文件清单一致
- **WHEN** 下载多文件技能并解包
- **THEN** 文件路径和文件字节与存储清单一致

