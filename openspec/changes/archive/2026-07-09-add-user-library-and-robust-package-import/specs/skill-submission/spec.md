## MODIFIED Requirements

### Requirement: 提交技能表单
系统 SHALL 在受登录保护的 `/submit` 提供上传优先表单；解析预览 MUST 显示输入类型、原始根目录、规范化文件树、候选根与字段来源，用户选择根并确认或覆盖元数据后方可创建技能。

#### Scenario: 包装目录预览
- **WHEN** 用户选择 `blueprint-design` 文件夹或同结构 zip
- **THEN** 两种输入显示一致的规范化文件树和解析结果

#### Scenario: 校验失败保留输入
- **WHEN** 解析或提交校验失败
- **THEN** 系统显示可操作错误并保留解析结果与覆盖值

#### Scenario: 成功提交
- **WHEN** 用户确认合法预览与元数据
- **THEN** 系统创建完整技能并跳转详情页
