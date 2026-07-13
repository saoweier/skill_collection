# user-auth Specification

## Purpose
TBD - created by archiving change add-skill-lifecycle. Update Purpose after archive.
## Requirements
### Requirement: 用户注册
系统 SHALL 提供 `/register` 注册页与 `POST /api/auth/register` 接口，允许访客用邮箱 + 用户名 + 密码创建账号。密码 MUST 在服务端用 scrypt 逐用户加盐哈希后存储，明文密码绝不落库或返回。注册成功后 MUST 自动建立登录会话并跳回 `next`（默认 `/`）。

#### Scenario: 成功注册
- **WHEN** 访客在 `/register` 填写合法邮箱、用户名（≥2 字符）、密码（≥8 字符）并提交
- **THEN** 系统创建用户（密码以 scrypt 哈希存储）、建立会话、下发 `sr_session` httpOnly cookie，并跳转回 `next` 目标页

#### Scenario: 邮箱或用户名已存在
- **WHEN** 访客提交的邮箱或用户名已被占用
- **THEN** 系统返回校验错误，不创建账号，表单保留已填字段并提示冲突项

#### Scenario: 字段不合法
- **WHEN** 访客提交邮箱格式错误、用户名过短或密码不足最小长度
- **THEN** 系统返回对应字段的校验错误，不创建账号

### Requirement: 用户登录
系统 SHALL 提供 `/login` 登录页与 `POST /api/auth/login` 接口，允许已注册用户用邮箱 + 密码登录。登录 MUST 校验密码与存储的 scrypt 哈希匹配；匹配则建立会话，不匹配则不泄露具体失败原因。

#### Scenario: 成功登录
- **WHEN** 用户在 `/login` 提交正确邮箱与密码
- **THEN** 系统创建会话 token、写入 `sr_session` httpOnly + SameSite=Lax cookie，并跳回 `next` 目标页

#### Scenario: 凭据错误
- **WHEN** 用户提交的邮箱不存在或密码不匹配
- **THEN** 系统返回统一的「邮箱或密码错误」提示，不区分邮箱是否存在，不建立会话

### Requirement: 登出
系统 SHALL 提供 `POST /api/auth/logout`，使当前会话立即失效并清除 `sr_session` cookie。

#### Scenario: 登出
- **WHEN** 已登录用户触发登出
- **THEN** 服务端删除该 session 记录、清除 cookie，用户回到未登录态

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

### Requirement: 受保护操作要求登录
系统 SHALL 对需要身份的能力（提交技能、提交评分）执行登录校验：匿名访问这些页面 MUST 重定向到 `/login?next=<原路径>`，匿名调用这些 API MUST 返回 401。

#### Scenario: 匿名访问受保护页面
- **WHEN** 未登录用户访问 `/submit`
- **THEN** 重定向到 `/login?next=/submit`

#### Scenario: 匿名调用受保护 API
- **WHEN** 未登录用户 `POST /api/skills` 或 `POST /api/skills/<name>/score`
- **THEN** 系统返回 401 未授权

### Requirement: 已登录用户导航下拉菜单
系统 SHALL 在顶部导航栏为已登录用户显示头像/名称入口，并通过点击或悬停打开用户下拉菜单。菜单 MUST 收纳我的内容库、资料设置、修改密码、上传 skill 和退出登录入口。

#### Scenario: 打开用户菜单
- **WHEN** 已登录用户在顶部导航栏点击或悬停用户入口
- **THEN** 系统显示包含“我的内容库”“资料设置”“修改密码”“上传 skill”“退出登录”的下拉菜单

#### Scenario: 未登录用户不显示用户菜单
- **WHEN** 未登录访客访问任意页面
- **THEN** 顶部导航栏显示登录/注册入口而不是用户下拉菜单

### Requirement: 修改公开资料
系统 SHALL 允许已登录用户修改公开显示名称和头像。公开资料更新后，导航栏、评论、评分、上传归属和个人内容库 MUST 使用最新公开资料展示。

#### Scenario: 成功修改显示名称和头像
- **WHEN** 已登录用户提交合法的显示名称和头像
- **THEN** 系统保存新的公开资料并在后续页面展示中使用新资料

#### Scenario: 资料字段校验失败
- **WHEN** 用户提交空显示名称、过长显示名称或不支持的头像地址
- **THEN** 系统拒绝保存并返回可操作的校验错误

### Requirement: 修改密码
系统 SHALL 允许已登录用户通过验证当前密码来修改密码。新密码 MUST 使用与注册相同的服务端 scrypt 加盐哈希策略保存，明文密码 MUST NOT 落库或返回。

#### Scenario: 成功修改密码
- **WHEN** 已登录用户提交正确当前密码和合法新密码
- **THEN** 系统更新密码哈希并提示修改成功

#### Scenario: 当前密码错误
- **WHEN** 已登录用户提交错误当前密码
- **THEN** 系统拒绝修改并返回统一的密码校验错误

