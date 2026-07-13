## MODIFIED Requirements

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
