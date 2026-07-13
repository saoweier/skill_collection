## MODIFIED Requirements

### Requirement: 评分与评论展示
系统 SHALL 在详情页展示来自真实评分记录的评价列表；每条含评分者头像与用户名、综合星级、五维分数、时间和评价正文。无文字评分 MUST 计入评分人数但不得生成空评价卡片。

#### Scenario: 渲染真实评价
- **WHEN** 技能存在带评价的评分记录
- **THEN** 评论区按最新优先显示评分者、分数和正文

#### Scenario: 无评价空状态
- **WHEN** 技能有评分但没有任何文字评价
- **THEN** 评分概览显示人数，评价区显示“暂无文字评价”

### Requirement: 评分弹窗（仅 UI）
系统 SHALL 提供五维评分与“使用评价（选填）”输入区，明确说明评价会公开展示并与本次评分关联；成功后 MUST 刷新评分概览与评价列表。

#### Scenario: 提交评分评价
- **WHEN** 用户填写五维评分和使用评价并提交
- **THEN** 系统保存关联记录并在详情页立即展示

## ADDED Requirements

### Requirement: 技能包文件树
系统 SHALL 在多文件技能详情页展示只读文件树，标识根 `SKILL.md` 及 references、scripts、assets 等附属文件。

#### Scenario: 查看多文件结构
- **WHEN** 技能包包含多个文件
- **THEN** 详情页显示保留相对路径的文件树
