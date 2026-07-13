# skill-ownership Specification

## Purpose
TBD - created by archiving change add-user-library-and-robust-package-import. Update Purpose after archive.
## Requirements
### Requirement: 管理自己的上传
系统 SHALL 允许技能所有者编辑展示元数据、预览并更新完整技能包，以及删除技能；非所有者 MUST 被拒绝。

#### Scenario: 更新元数据
- **WHEN** 所有者修改描述、分类、图标、触发词或标签
- **THEN** 系统保存变更并立即更新列表与详情

#### Scenario: 非所有者修改
- **WHEN** 其他用户请求修改或删除该技能
- **THEN** 系统返回 403 且不改变数据

### Requirement: 更新技能包
系统 SHALL 在所有者确认前展示新旧文件摘要差异，并原子替换包内容；失败 MUST 保留旧版本。

#### Scenario: 确认更新包
- **WHEN** 所有者上传新包并确认文件增删改摘要
- **THEN** 系统原子替换包、更新主文档和更新时间

### Requirement: 删除技能级联清理
系统 SHALL 在所有者明确确认后删除技能元数据、包目录、评分评价和收藏关系。

#### Scenario: 删除自己的技能
- **WHEN** 所有者确认删除
- **THEN** 技能及关联数据被删除，详情页随后返回 404

