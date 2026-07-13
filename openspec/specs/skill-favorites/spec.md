# skill-favorites Specification

## Purpose
TBD - created by archiving change add-user-library-and-robust-package-import. Update Purpose after archive.
## Requirements
### Requirement: 收藏与取消收藏
系统 SHALL 允许已登录用户收藏或取消收藏技能，并保证同一用户与技能最多一条收藏关系。

#### Scenario: 收藏技能
- **WHEN** 已登录用户点击未收藏技能的收藏按钮
- **THEN** 系统持久化收藏并将按钮切换为已收藏状态

#### Scenario: 取消收藏
- **WHEN** 用户点击已收藏按钮
- **THEN** 系统删除该收藏并恢复未收藏状态

### Requirement: 收藏需登录
系统 SHALL 拒绝匿名收藏请求，并引导用户登录后返回原技能详情。

#### Scenario: 匿名收藏
- **WHEN** 未登录用户点击收藏
- **THEN** 系统导航到 `/login?next=/skill/<name>`

