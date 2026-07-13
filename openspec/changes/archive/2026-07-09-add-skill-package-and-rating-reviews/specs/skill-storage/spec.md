## ADDED Requirements

### Requirement: 持久化完整技能包
系统 SHALL 在元数据之外持久化技能包原始文件及规范化文件清单，并通过数据层提供读取主文档、文件树与下载包的入口。

#### Scenario: 重启后包完整
- **WHEN** 多文件技能提交后服务重启
- **THEN** 主文档、references、scripts、assets 与相对路径保持不变

### Requirement: 兼容已有单文件技能
系统 MUST 将仅有 `Skill.md` 字段的已有记录视为单文件包，无需破坏性迁移。

#### Scenario: 读取旧记录
- **WHEN** 详情页访问没有 package manifest 的旧技能
- **THEN** 系统继续渲染和下载其 `md` 内容
