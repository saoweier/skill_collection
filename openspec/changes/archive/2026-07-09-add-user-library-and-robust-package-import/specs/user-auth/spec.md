## MODIFIED Requirements

### Requirement: 会话维持与当前用户
系统 SHALL 通过 `sr_session` 服务端 session 维持登录态；客户端可读取当前公开用户信息，顶栏用户名 MUST 链接到 `/me` 内容库。

#### Scenario: 已登录读取当前用户
- **WHEN** 已登录用户访问 `/api/auth/me`
- **THEN** 返回公开 id 与用户名，不含敏感字段

#### Scenario: 未登录读取当前用户
- **WHEN** 未登录用户访问 `/api/auth/me`
- **THEN** 返回未登录态

#### Scenario: 点击用户名
- **WHEN** 已登录用户点击顶栏用户名
- **THEN** 导航到 `/me`

#### Scenario: cookie 安全属性
- **WHEN** 系统下发 session cookie
- **THEN** cookie 为 httpOnly、SameSite=Lax，生产环境加 Secure
