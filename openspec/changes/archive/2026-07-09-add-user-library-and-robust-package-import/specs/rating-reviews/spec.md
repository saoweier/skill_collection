## ADDED Requirements

### Requirement: 管理自己的评分评价
系统 SHALL 在用户内容库展示当前用户的评分评价，并允许删除；删除后 MUST 重新计算技能聚合分和评分人数。

#### Scenario: 删除自己的评分
- **WHEN** 用户在“我的评价”确认删除一条评分
- **THEN** 系统删除记录并重新聚合对应技能

#### Scenario: 禁止删除他人评分
- **WHEN** 用户请求删除不属于自己的评分
- **THEN** 系统返回 403
