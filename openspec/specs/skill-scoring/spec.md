# skill-scoring Specification

## Purpose
TBD - created by archiving change add-skill-lifecycle. Update Purpose after archive.
## Requirements
### Requirement: 五维评分提交落库
系统 SHALL 允许已登录用户提交五维评分与可选使用评价，每条记录 MUST 关联用户与技能；同一用户重复提交 MUST 更新原记录。

#### Scenario: 首次提交
- **WHEN** 用户首次提交合法五维评分与评价
- **THEN** 系统创建一条评分评价记录

#### Scenario: 再次提交
- **WHEN** 同一用户再次提交
- **THEN** 系统更新原记录而非新增样本

#### Scenario: 非法评分
- **WHEN** 任一维度缺失或不在 1–5
- **THEN** 系统拒绝且不修改原记录

### Requirement: 评分聚合
系统 SHALL 基于每个用户的当前评分记录计算五维均分、综合分与评分人数。

#### Scenario: 更新评分后重新聚合
- **WHEN** 用户更新自己的评分
- **THEN** 聚合值使用新值替代旧值且人数不变

### Requirement: 评分需登录
系统 SHALL 拒绝匿名评分评价请求。

#### Scenario: 匿名评分被拒
- **WHEN** 未登录用户提交评分评价
- **THEN** 返回 401 且不落库

