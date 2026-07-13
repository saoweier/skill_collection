# external-skill-ingestion Specification

## Purpose
TBD - created by archiving change add-user-profile-preview-and-skill-ingestion. Update Purpose after archive.
## Requirements
### Requirement: 外部 skill 候选采集
系统 SHALL 支持从配置的外部公开来源发现 skill 候选。首期来源 MUST 至少支持 GitHub 公开仓库或搜索结果，并记录来源 URL、来源版本/hash、发现时间和抓取状态。

#### Scenario: 发现 GitHub 候选
- **WHEN** 采集任务从配置的 GitHub 来源发现包含 `SKILL.md` 的目录或仓库
- **THEN** 系统创建候选记录并保存来源 URL、来源 hash 和发现时间

#### Scenario: 采集失败记录原因
- **WHEN** 外部来源请求失败、限流或内容无法读取
- **THEN** 系统记录失败状态和原因，不创建正式 skill

### Requirement: 候选解析与去重
系统 SHALL 对外部候选复用本地 skill 包解析规则，提取元数据、文件索引和指南候选，并基于名称、来源 URL 和内容 hash 去重。

#### Scenario: 解析候选元数据
- **WHEN** 外部候选包含合法 `SKILL.md`
- **THEN** 系统解析名称、描述、标签、触发条件、文件索引和指南候选

#### Scenario: 重复候选
- **WHEN** 新候选与已存在 skill 或候选具有相同来源 URL、名称或内容 hash
- **THEN** 系统标记为重复或更新现有候选，不创建重复正式 skill

### Requirement: 审核后入库
系统 MUST NOT 将外部采集候选直接发布到市场。候选只有在被审核通过或由授权用户显式导入后，才 SHALL 写入正式 skill 数据并出现在市场与详情页。

#### Scenario: 审核通过
- **WHEN** 授权用户审核通过一个合法候选
- **THEN** 系统创建正式 skill，保留来源信息，并让该 skill 出现在市场列表和详情页

#### Scenario: 审核拒绝
- **WHEN** 授权用户拒绝候选
- **THEN** 系统保存拒绝状态和原因，候选不出现在正式市场

### Requirement: 定期采集入口
系统 SHALL 提供可被手动触发和定时任务调用的采集入口，使部署环境能够周期性补充外部 skill 候选。

#### Scenario: 手动触发采集
- **WHEN** 授权用户或开发环境调用采集入口
- **THEN** 系统执行一次采集并返回发现、解析、重复、失败的统计

#### Scenario: 定时触发采集
- **WHEN** 外部调度器按计划调用采集入口
- **THEN** 系统执行同一套采集逻辑并记录本次运行结果

