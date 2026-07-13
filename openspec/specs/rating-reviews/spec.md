# rating-reviews Specification

## Purpose
TBD - created by archiving change add-skill-package-and-rating-reviews. Update Purpose after archive.
## Requirements
### Requirement: 评分与评价为同一记录
系统 SHALL 将五维评分、可选评价正文、评分用户和提交时间保存为同一条记录，并向详情页提供脱敏后的用户名、头像、五维分数、综合星级、正文和时间。

#### Scenario: 提交带评价的评分
- **WHEN** 已登录用户提交五维评分并填写使用评价
- **THEN** 详情页显示该用户的综合星级、五维评分和评价正文

#### Scenario: 提交无文字评分
- **WHEN** 用户只提交五维评分
- **THEN** 评分参与聚合，但评论列表不生成空白评价卡片

### Requirement: 用户更新自己的评分评价
系统 SHALL 保证同一用户对同一技能最多有一条评分记录；重复提交 MUST 更新原记录、更新时间和评价，并基于去重后的记录重新聚合。

#### Scenario: 重复评分更新
- **WHEN** 同一用户再次评价同一技能
- **THEN** 系统更新原记录且评分总人数不增加

### Requirement: 真实评分评价列表
系统 SHALL 在详情页按最新评价优先展示真实评分记录中的非空评价，并 SHALL 在提交或更新后刷新评分概览与评价列表。

#### Scenario: 评价提交后可见
- **WHEN** 用户在评分弹窗填写评价并成功提交
- **THEN** 弹窗关闭后详情页显示该评价及对应评分

### Requirement: 管理自己的评分评价
系统 SHALL 在用户内容库展示当前用户的评分评价，并允许删除；删除后 MUST 重新计算技能聚合分和评分人数。

#### Scenario: 删除自己的评分
- **WHEN** 用户在“我的评价”确认删除一条评分
- **THEN** 系统删除记录并重新聚合对应技能

#### Scenario: 禁止删除他人评分
- **WHEN** 用户请求删除不属于自己的评分
- **THEN** 系统返回 403

