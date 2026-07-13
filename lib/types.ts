export type Category =
  | '前端 / UI'
  | '后端 / API'
  | '数据库'
  | '数据分析'
  | 'AI / LLM'
  | '设计审美'
  | '测试 / QA'
  | '调试 / 诊断'
  | '安全'
  | 'DevOps / 部署'
  | '架构 / 重构'
  | '文档 / 写作'
  | '效率 / 自动化'
  | '工程流程'
  | '其他';

export interface Scores {
  t: number; // 触发准确性
  c: number; // 内容质量
  u: number; // 实用性
  r: number; // 可复现性
  st: number; // 结构规范度
}

export interface Version {
  ver: string;
  date: string;
  author: string;
  change: string;
  current?: boolean;
}

export interface Comment {
  id: string;
  name: string;
  avatar: number;
  miniScore?: number;
  date: string;
  text: string;
  isAuthor?: boolean;
  isReply?: boolean;
  likes: number;
}

export interface Skill {
  n: string;
  cat: Category;
  catColor: string;
  icon: string;
  icBg: string;
  author: string;
  av: number;
  desc: string;
  trigger: string;
  tags: string[];
  s: Scores;
  score: number;
  scCount: number;
  installs: string;
  fork?: boolean;
  from?: string;
  hotTrend?: string;
  // 详情页扩展（本期用 mock 填充）
  version?: string;
  publishedAt?: string;
  updatedAt?: string;
  md?: string;
  keywords?: string[];
  versions?: Version[];
  comments?: Comment[];
  related?: string[];
  // 持久化字段（可选，向后兼容既有 mock 写法）
  id?: string;
  authorId?: string;
  submittedAt?: string;
  package?: SkillPackageManifest;
  usageGuide?: SkillUsageGuide;
  source?: SkillSourceInfo;
  sourceCategory?: string;
  sourceRating?: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export type SafeUser = Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;

export interface ScoreSubmission {
  id: string;
  skillId: string;
  skillName: string;
  userId: string;
  s: Scores;
  comment?: string;
  createdAt: string;
}

export interface SkillPackageFile {
  path: string;
  size: number;
  mime: string;
  sha256: string;
  previewable?: boolean;
  previewKind?: 'markdown' | 'text' | 'code' | 'json' | 'yaml';
  guideRole?: 'usage' | 'deploy' | 'install' | 'reference' | 'readme';
}

export interface SkillPackageManifest {
  kind: 'single' | 'package';
  root: 'SKILL.md';
  totalBytes: number;
  files: SkillPackageFile[];
}

export interface ParsedSkillField {
  value: string;
  source: 'frontmatter' | 'heading' | 'section' | 'fallback';
}

export interface SkillParsePreview {
  uploadId: string;
  fields: {
    n?: ParsedSkillField;
    desc?: ParsedSkillField;
    trigger?: ParsedSkillField;
    tags?: ParsedSkillField;
  };
  manifest: SkillPackageManifest;
  warnings: string[];
  inputKind?: 'file' | 'folder' | 'zip' | 'paste';
  originalRoot?: string;
  selectedRoot?: string;
  guideCandidates?: SkillGuideCandidate[];
}

export interface PendingSkillUpload {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  manifest: SkillPackageManifest;
  md: string;
  inputKind?: 'file' | 'folder' | 'zip' | 'paste';
  originalRoot?: string;
  selectedRoot?: string;
  guideCandidates?: SkillGuideCandidate[];
}

export interface RatingReview {
  id: string;
  username: string;
  avatar: number;
  s: Scores;
  score: number;
  comment: string;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  skillId: string;
  createdAt: string;
}

export interface UserReview extends RatingReview {
  skillName: string;
}

export interface SkillGuideCandidate {
  title: string;
  sourcePath: string;
  kind: 'usage' | 'deploy' | 'install' | 'reference' | 'readme' | 'section';
  content: string;
}

export interface SkillUsageGuide {
  content: string;
  source?: string;
  updatedAt: string;
}

export interface SkillSourceInfo {
  type: 'user' | 'github' | 'external';
  url?: string;
  hash?: string;
  importedAt?: string;
}

export type IngestionCandidateStatus = 'candidate' | 'duplicate' | 'approved' | 'rejected' | 'failed';

export interface ExternalSkillCandidate {
  id: string;
  status: IngestionCandidateStatus;
  sourceUrl: string;
  sourceHash: string;
  discoveredAt: string;
  updatedAt: string;
  name?: string;
  description?: string;
  trigger?: string;
  tags?: string[];
  md?: string;
  manifest?: SkillPackageManifest;
  guideCandidates?: SkillGuideCandidate[];
  duplicateOf?: string;
  failureReason?: string;
  reviewReason?: string;
  sourceCategory?: string;
  sourceRating?: number;
}

export type IngestionTrigger = 'auto' | 'manual';

export interface IngestionRunSummary {
  id: string;
  startedAt: string;
  finishedAt: string;
  discovered: number;
  parsed: number;
  duplicates: number;
  failed: number;
  candidates: number;
  trigger?: IngestionTrigger;
  source?: 'seed' | 'env' | 'manual' | 'auto';
}

export interface IngestionSchedulerStatus {
  enabled: boolean;
  intervalMs: number;
  lastRunAt?: string;
  nextRunAt?: string;
  running?: boolean;
}
