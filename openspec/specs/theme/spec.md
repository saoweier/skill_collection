# theme Specification

## Purpose
TBD - created by archiving change init-skillreview-mvp. Update Purpose after archive.
## Requirements
### Requirement: 明暗主题切换
系统 SHALL 提供全站明/暗双主题，通过根 `<html>` 的 `data-theme="light|dark"` 属性驱动所有 CSS 变量。顶栏的主题切换按钮 MUST 在点击时切换主题并立即反映到全站。

#### Scenario: 切换主题
- **WHEN** 用户点击顶栏主题切换按钮
- **THEN** 根 `<html>` 的 `data-theme` 在 light/dark 间切换，按钮图标在太阳/月亮间切换，全站配色立即更新

#### Scenario: 图标随主题变化
- **WHEN** 当前为暗色主题
- **THEN** 切换按钮显示太阳图标（提示切回亮色）；当前为亮色时显示月亮图标

### Requirement: 主题持久化
系统 SHALL 将用户选择的主题持久化到 `localStorage`，使刷新或再次进入站点时沿用上次选择。主题 key 与读取逻辑 MUST 与首屏防闪烁脚本保持一致。

#### Scenario: 刷新沿用主题
- **WHEN** 用户曾选择暗色主题后刷新页面
- **THEN** 页面以暗色主题加载，`data-theme="dark"` 在首帧即为暗色

### Requirement: 首屏防闪烁
系统 SHALL 在 React 水合前、`<head>` 内同步执行一段阻塞脚本，从 `localStorage` 读取主题并在首帧设置 `data-theme`，避免暗色用户看到亮色闪一下再变暗（FOUC）。

#### Scenario: 暗色用户首屏不闪
- **WHEN** 用户偏好暗色且 `localStorage` 已记录 dark
- **THEN** 文档首帧渲染时 `data-theme` 已为 dark，不出现亮→暗的闪烁

#### Scenario: 无记录默认亮色
- **WHEN** 用户首次访问、`localStorage` 无主题记录
- **THEN** 首帧以亮色（light）加载

### Requirement: 主题作用范围
系统 SHALL 保证主题切换同时作用于市集列表页与详情页，主题相关的 CSS 变量（`--bg`、`--card`、`--text`、`--text-muted`、`--border`、`--orange*`、`--teal*`、`--gold`、`--shadow*`、`--nav-bg` 等）MUST 在两种主题下都有对应取值，无变量缺失导致的透明/错位。

#### Scenario: 详情页主题切换
- **WHEN** 用户在详情页切换主题
- **THEN** 详情页所有面板、雷达图、时间线、评论、右侧栏均跟随主题变化，无残留配色

