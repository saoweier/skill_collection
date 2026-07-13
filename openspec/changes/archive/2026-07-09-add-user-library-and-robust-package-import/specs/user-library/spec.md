## ADDED Requirements

### Requirement: 我的内容库
系统 SHALL 为已登录用户提供 `/me` 内容库，并按“我的上传 / 我的收藏 / 我的评价”分区展示仅属于当前用户的数据。

#### Scenario: 查看内容库
- **WHEN** 已登录用户访问 `/me`
- **THEN** 系统展示该用户的上传、收藏和评分评价统计及列表

#### Scenario: 匿名访问
- **WHEN** 未登录用户访问 `/me`
- **THEN** 系统重定向到 `/login?next=/me`

### Requirement: 用户内容状态与导航
系统 SHALL 为各分区提供空状态、分页或合理数量限制，并允许从列表进入对应技能详情或管理动作。

#### Scenario: 无收藏空状态
- **WHEN** 用户尚未收藏技能
- **THEN** 收藏分区展示引导浏览市集的空状态
