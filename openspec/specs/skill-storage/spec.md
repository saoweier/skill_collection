# skill-storage Specification

## Purpose
TBD - created by archiving change add-skill-lifecycle. Update Purpose after archive.
## Requirements
### Requirement: 持久化存储后端
系统 SHALL 提供一个本地持久化存储后端，将用户、技能、评分、会话分别持久化到磁盘文件，使数据在进程重启后仍然存在。写操作 MUST 采用原子写（写临时文件后重命名）以避免半写损坏。

#### Scenario: 重启后数据保留
- **WHEN** 用户提交一个技能后进程重启
- **THEN** 重启后该技能仍可通过数据访问函数读取到

#### Scenario: 原子写不损坏
- **WHEN** 存储层执行一次写操作
- **THEN** 该写操作通过「写临时文件 → 重命名」完成，任意时刻读取到的存储文件都是完整一致的

### Requirement: 数据访问层向后兼容
系统 SHALL 把持久化存储实现到既有数据访问函数签名之下，使 `getAllSkills` / `getSkillByName` / `getRelated` / `getTopHot` / `getCategories` / `getHotTags` 的名字与签名保持不变。所有上游页面与组件 MUST 通过这些访问函数取数，绝不直接读取底层存储文件。

#### Scenario: 调用点零改动
- **WHEN** 存储后端由内存数组切换为持久化文件
- **THEN** 列表页与详情页的取数代码无需修改，行为由访问函数透明地改为读取持久化数据

#### Scenario: 新增写入口
- **WHEN** API 路由需要创建技能或写入评分
- **THEN** 这些写操作 MUST 通过数据层新增的写入口（`createSkill` / `addScore`）完成，而非各自直接操作存储文件

### Requirement: 初始化为空
系统 SHALL 以空状态启动：清空既有示例 mock 数据，初始存储中不含任何预置技能，所有技能均来自真实用户提交。

#### Scenario: 首次启动无预置技能
- **WHEN** 项目在全新存储状态下首次启动
- **THEN** `getAllSkills()` 返回空数组，市集列表页呈现空状态而非示例技能

### Requirement: 持久化完整技能包
系统 SHALL 在元数据之外持久化技能包原始文件及规范化文件清单，并通过数据层提供读取主文档、文件树与下载包的入口。

#### Scenario: 重启后包完整
- **WHEN** 多文件技能提交后服务重启
- **THEN** 主文档、references、scripts、assets 与相对路径保持不变

### Requirement: 兼容已有单文件技能
系统 MUST 将仅有 `Skill.md` 字段的已有记录视为单文件包，无需破坏性迁移。

#### Scenario: 读取旧记录
- **WHEN** 详情页访问没有 package manifest 的旧技能
- **THEN** 系统继续渲染和下载其 `md` 内容

