## MODIFIED Requirements

### Requirement: 评分弹窗（仅 UI）
系统 SHALL 提供"我要评分"入口（标题块动作按钮与右侧栏按钮均可触发），弹出评分弹窗：五个维度各 1–5 星输入（含 hover 预览与维度引导提示）、可选使用心得文本框、提交/取消按钮。提交 SHALL 经 `POST /api/skills/<name>/score` 真实落库（评分权限与聚合规则见 `skill-scoring` 能力），而非仅关闭弹窗。

#### Scenario: 打开评分弹窗
- **WHEN** 用户点击"我要评分"
- **THEN** 弹出评分弹窗，含五个维度的星级输入、维度引导文本、心得文本框

#### Scenario: hover 星级预览
- **WHEN** 用户在某维度星级上 hover
- **THEN** 该维度临时填亮至 hover 位置，移出后回到已选值

#### Scenario: 提交评分（已登录）
- **WHEN** 已登录用户填写五维分数并点击"提交评分"
- **THEN** 系统将评分落库并重新聚合该技能综合分，弹窗提示成功并关闭，详情页评分展示随之更新

#### Scenario: 未登录提交评分
- **WHEN** 未登录用户点击"提交评分"
- **THEN** 系统不落库，前端引导用户登录（如跳转 `/login?next=<当前详情页>`）后再评分

### Requirement: 安装与来源卡片
系统 SHALL 在右侧粘性栏显示安装卡片（安装路径 + 复制按钮 + 下载入口）与来源卡片（若 Fork，显示"派生自 <来源>"与被 fork 次数）。下载入口 SHALL 触发 `GET /api/skills/<name>/download` 真实导出该技能 `SKILL.md` 内容为文件（详见 `skill-download` 能力）。

#### Scenario: 复制安装路径
- **WHEN** 用户点击安装路径旁的"复制"
- **THEN** 将安装路径复制到剪贴板，按钮临时变为"✓ 已复制"

#### Scenario: 下载技能内容
- **WHEN** 用户点击安装卡的下载入口
- **THEN** 浏览器下载包含该技能 `SKILL.md` 正文的文件

#### Scenario: Fork 技能显示来源
- **WHEN** 技能为 Fork
- **THEN** 来源卡片显示"派生自 <来源>"及"已被 fork N 次"
