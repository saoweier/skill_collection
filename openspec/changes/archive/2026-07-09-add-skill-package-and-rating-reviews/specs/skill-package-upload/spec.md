## ADDED Requirements

### Requirement: 支持三种技能输入方式
系统 SHALL 允许已登录用户上传单个 `SKILL.md`、选择包含 `SKILL.md` 的文件夹、上传 zip 技能包，或粘贴 Markdown 文本。文件夹和 zip MUST 保留包内相对目录结构。

#### Scenario: 上传多文件技能包
- **WHEN** 用户上传含根 `SKILL.md`、`references/guide.md` 与 `scripts/run.js` 的技能包
- **THEN** 系统识别根 `SKILL.md` 并保留全部文件及相对路径

#### Scenario: 粘贴单文件内容
- **WHEN** 用户直接粘贴合法的 `SKILL.md`
- **THEN** 系统将其作为单文件技能包处理

### Requirement: 解析并预填技能元数据
系统 SHALL 解析 `SKILL.md` 的 YAML frontmatter 与常见章节，预填可推导的名称、描述、触发条件和标签。解析结果 MUST 在最终提交前可见且可由用户覆盖，用户确认值 MUST 优先于解析值。

#### Scenario: 自动预填
- **WHEN** 上传的 `SKILL.md` 含 name、description、触发说明和标签
- **THEN** 提交表单自动显示解析后的对应字段

#### Scenario: 用户覆盖解析值
- **WHEN** 用户修改自动预填的描述后提交
- **THEN** 系统保存用户修改后的描述，同时保留原始包内容

### Requirement: 安全校验技能包
系统 MUST 要求包内恰好存在一个根 `SKILL.md`，并 MUST 拒绝路径穿越、绝对路径、符号链接、文件数量超限、单文件或总包体积超限的输入。

#### Scenario: 拒绝路径穿越
- **WHEN** zip 包含 `../secret` 或绝对路径条目
- **THEN** 系统返回包级校验错误且不写入任何文件

#### Scenario: 缺少根 SKILL.md
- **WHEN** 上传包没有根 `SKILL.md`
- **THEN** 系统提示必须包含根 `SKILL.md`，且不创建技能
