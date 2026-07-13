# user-library Specification

## Purpose
TBD - created by archiving change add-user-library-and-robust-package-import. Update Purpose after archive.
## Requirements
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

### Requirement: 用户菜单进入个人管理
系统 SHALL 从顶部用户下拉菜单提供进入个人内容库和账户设置的入口，使用户能集中管理自己的上传、收藏、评价和资料。

#### Scenario: 从菜单进入我的内容库
- **WHEN** 已登录用户在下拉菜单点击“我的内容库”
- **THEN** 系统导航到 `/me` 并展示当前用户的上传、收藏和评价

#### Scenario: 从菜单进入账户设置
- **WHEN** 已登录用户在下拉菜单点击“资料设置”或“修改密码”
- **THEN** 系统导航到对应设置区域并仅允许当前用户修改自己的资料或密码

### Requirement: 个人内容与公开资料同步
系统 SHALL 在个人内容库中显示当前用户最新公开资料，并在用户更新资料后刷新与用户相关的上传、收藏、评价列表展示。

#### Scenario: 资料更新后个人页同步
- **WHEN** 用户修改公开显示名称或头像后返回 `/me`
- **THEN** `/me` 页面的用户摘要和列表项使用更新后的名称与头像

