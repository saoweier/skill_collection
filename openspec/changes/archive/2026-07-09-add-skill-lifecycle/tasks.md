# Tasks — add-skill-lifecycle

> 落地路径以 `design.md` 为准；验收点对应各 `specs/<capability>/spec.md`。任务按依赖排序，逐组推进。铁律：完成前 `npm run lint && npm run typecheck && npm run build` 全绿。

## 1. 类型与持久化存储层（→ specs/skill-storage）

- [x] 1.1 在 `lib/types.ts` 新增 `User`（id/email/username/salt/passwordHash/createdAt）、`ScoreSubmission`（id/skillId/userId/s/Comment?/createdAt）；给 `Skill` 追加可选持久化字段（`id?`/`authorId?`/`submittedAt?`），保持蓝图短键兼容
- [x] 1.2 新建 `lib/store/`：按域分文件（`users.json`/`skills.json`/`scores.json`/`sessions.json`）的 JSON 读写工具，原子写（temp+rename）+ 进程内串行写队列；初始化空数组
- [x] 1.3 存储 dir 约定为仓库内受 git 忽略的 `var/data/`；在 `.gitignore` 补 `var/`
- [x] 1.4 单测级验证：写后读、重启（新进程/新 require 缓存）后仍可读到

## 2. 数据访问层改造与示例清空（→ specs/skill-storage, specs/skill-catalog）

- [x] 2.1 把 `lib/data/skills.ts` 内部由「读模块内 `skills` 数组」改为「读 `lib/store` 持久化层」；导出函数名/签名（`getAllSkills`/`getSkillByName`/`getRelated`/`getTopHot`/`getCategories`/`getHotTags`）完全不变
- [x] 2.2 删除 12 条示例 mock，使存储初始为空（`skills.json` = `[]`）；保留 `withDefaults`/`folderForCategory`/格式化工具
- [x] 2.3 新增写入口 `createSkill(input, author)`：落库 + 由 `withDefaults` 补展示字段（keywords/related/versions/md）；返回新技能
- [x] 2.4 新增写入口 `addScore(skillName, submission)`：追加评分、按维度取均值重算 `s`/`score`/`scCount` 并持久化
- [x] 2.5 验证 `app/page.tsx`、`app/skill/[name]/page.tsx` 取数代码零改动即读到持久化数据；空状态下 `getAllSkills()` 返回 `[]`

## 3. 鉴权基础（→ specs/user-auth）

- [x] 3.1 新建 `lib/auth/password.ts`：用 Node 内置 `crypto.scrypt` 逐用户加盐哈希与校验
- [x] 3.2 新建 `lib/auth/session.ts`：`createSession(userId)` 生成 `randomBytes` token 写 `sessions.json`；`readSession(token)` 解析；`destroySession(token)` 删除；cookie 名 `sr_session`，httpOnly + SameSite=Lax（生产加 Secure）
- [x] 3.3 新建 `lib/auth/get-current-user.ts`（服务端）：从请求 cookie 读 session → 查 user，返回脱敏用户或 null；`lib/auth/cookies.ts` 封装 set/clear
- [x] 3.4 新建 `middleware.ts`：拦截 `/submit` 与写操作路由，未登录重定向 `/login?next=<原路径>`

## 4. 注册/登录页面与会话接口（→ specs/user-auth）

- [x] 4.1 `POST /api/auth/register`：校验邮箱/用户名/密码 → scrypt 哈希落库 → 建会话 → 返回脱敏用户；重复邮箱/用户名报错
- [x] 4.2 `POST /api/auth/login`：校验 scrypt 哈希 → 建会话；不匹配返回统一「邮箱或密码错误」
- [x] 4.3 `POST /api/auth/logout`：删 session + 清 cookie
- [x] 4.4 `GET /api/auth/me`：返回当前脱敏用户或未登录态
- [x] 4.5 新建 `app/(auth)/login/page.tsx`、`app/(auth)/register/page.tsx`：表单 + `next` 回跳；失败保留已填字段并提示
- [x] 4.6 顶栏 `Nav` 据登录态显示「登录/注册」或当前用户名 + 登出（读 `/api/auth/me` 或服务端注入）

## 5. 技能提交闭环（→ specs/skill-submission）

- [x] 5.1 新建 `app/submit/page.tsx`：服务端 `getCurrentUser()`，未登录交给中间件；渲染提交表单（名称 slug/分类/图标/分类色/描述/触发词/标签/SKILL.md 正文）
- [x] 5.2 `POST /api/skills`：`getCurrentUser()` 校验登录（401）→ 服务端校验（必填、slug 正则、SKILL.md 非空、名称唯一）→ `createSkill` 落库 → 返回新技能名
- [x] 5.3 提交成功跳转 `/skill/<name>`；校验失败返回字段级错误、表单保留已填内容
- [x] 5.4 顶栏「提交技能」按钮跳 `/submit`
- [x] 5.5 验证：提交后 skill 立刻出现在列表网格、搜索、分类与详情页（最小提交也能渲染详情）

## 6. 五维评分落库（→ specs/skill-scoring, specs/skill-detail）

- [x] 6.1 `POST /api/skills/[name]/score`：`getCurrentUser()` 校验登录（401）→ 校验五维各 1–5 且无缺失 → `addScore` 落库聚合 → 返回新综合分
- [x] 6.2 改 `components/detail/RateModal.tsx`：提交改为 fetch `/api/skills/[name]/score`；未登录提示并跳 `/login?next=<详情页>`；成功后提示并刷新综合分展示
- [x] 6.3 验证：首条评分初始化（五维=该条、scCount=1）；多评分取均值；详情页雷达图/分项条/大号综合分随之更新

## 7. 技能下载（→ specs/skill-download, specs/skill-detail）

- [x] 7.1 `GET /api/skills/[name]/download`：找不到 404；找到则 `Content-Disposition: attachment; filename="<name>.md"` 返回 `md` 正文
- [x] 7.2 改 `components/detail/InstallCard.tsx`：下载入口指向下载接口；保留复制安装路径行为
- [x] 7.3 验证：下载文件字节与存储中 `md` 一致；不存在技能返回 404

## 8. 列表页接线与空状态（→ specs/skill-catalog）

- [x] 8.1 `CatalogPage`/网格在 `getAllSkills()` 为空时显示友好空状态（提示 + 跳 `/submit` 入口），非空白网格
- [x] 8.2 Hero 统计带（已收录数/活跃创作者/真实评分数）由存储层聚合计算，随提交/评分动态变化
- [x] 8.3 顶栏「提交技能」跳 `/submit`（未登录经中间件跳登录）

## 9. 验收与收尾

- [x] 9.1 全链路人工走查：注册 → 登录 → `/submit` 提交 → 列表/详情可见 → 详情页打分（综合分更新）→ 下载 → 登出
- [x] 9.2 匿名访问守卫：未登录访问 `/submit` 跳登录；未登录调 `POST /api/skills`、`POST /api/skills/<name>/score` 返回 401
- [x] 9.3 重启后数据仍在（提交的 skill 与评分经重启不丢）
- [x] 9.4 `npm run lint` 与 `npm run typecheck` 全部通过
- [x] 9.5 `npm run build` 通过
- [x] 9.6 更新根 `README.md`：新增账号/提交/评分/下载能力、存储层位置（`var/data/`）、已知限制（JSON 单实例、无邮箱验证/找回）
