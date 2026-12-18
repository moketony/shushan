// ===== 用户 =====
export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'disabled';

export interface User {
  id: string;
  email: string;
  nickname: string;
  avatar_url: string | null;
  role: UserRole;
  points: number;
  knowledge_points: number; // 学识值
  onboarding_completed: boolean;
  registered_points_bonus: boolean;
  status: UserStatus;
  tags?: string[]; // 用户兴趣标签（非 DB 字段，客户端用）
  created_at: string;
  last_login_at: string | null;
}

// ===== 分类 =====
export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
  icon: string | null;
  description?: string;
  created_at?: string;
  children?: Category[];
}

// ===== 资源/典籍 =====
export type ResourceStatus = 'published' | 'draft' | 'archived';
export type AIFormat = 'vernacular' | 'mindmap' | 'summary' | 'graded' | 'card' | 'annotation' | 'quotes' | 'analysis';

export interface GradedContent {
  L1: string; // 入门
  L2: string; // 进阶
  L3: string; // 深度
}

export interface Quote {
  text: string;
  translation: string;
}

export interface Resource {
  id: string;
  classic_name: string;
  title: string;
  subtitle: string;
  author?: string;
  dynasty?: string;
  category_id: string;
  tags: string[];
  cover_url: string;
  ai_formats: AIFormat[];
  original_text_preview: string | null;
  vernacular_text: string | null;
  mindmap_url: string | null;
  graded_content: GradedContent | null;
  quotes: Quote[] | null;
  description: string;
  screenshots: string[];
  baidu_link: string | null;
  baidu_code: string | null;
  quark_link: string | null;
  quark_code: string | null;
  format: string | null;
  size: string | null;
  status: ResourceStatus;
  view_count: number;
  download_count: number;
  points_cost: number;
  recommend_weight: number;
  reading_time_avg: number;
  created_at: string;
  updated_at: string;
  // joined fields
  category?: Category;
  is_favorited?: boolean;
  user_progress?: number;
}

// ===== 收藏 =====
export interface Favorite {
  id: string;
  user_id: string;
  resource_id: string;
  noted_at: string | null;
  created_at: string;
  resource?: Resource;
}

// ===== 评论 =====
export type CommentStatus = 'visible' | 'hidden' | 'deleted';

export interface Comment {
  id: string;
  resource_id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  like_count: number;
  status: CommentStatus;
  created_at: string;
  user?: Pick<User, 'id' | 'nickname' | 'avatar_url'>;
  replies?: Comment[];
  is_liked?: boolean;
}

// ===== 积分 =====
export type PointLogType = 'earn' | 'spend' | 'recharge';
export type RechargePackage = '体验包(9.9/100)' | '畅读包(49.9/1000)' | '无限包(399/99999)';

export interface PointLog {
  id: string;
  user_id: string;
  type: PointLogType;
  action: string;
  points: number;
  balance: number;
  resource_id: string | null;
  recharge_amount: number | null;
  recharge_package: RechargePackage | null;
  operator_id: string | null;
  created_at: string;
}

// ===== 用户标签 =====
export type TagType = 'preference' | 'browse' | 'download' | 'favorite' | 'search';

export interface UserTag {
  id: string;
  user_id: string;
  tag_name: string;
  tag_type: TagType;
  weight: number;
  last_active_at: string;
  created_at: string;
}

// ===== 推荐 =====
export type RecommendAction = 'shown' | 'liked' | 'skipped' | 'collected' | 'downloaded';

export interface RecommendLog {
  id: string;
  user_id: string;
  resource_id: string;
  action: RecommendAction;
  created_at: string;
}

// ===== 题库 =====
export type QuestionType = 'single_choice' | 'multi_choice' | 'true_false';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionStatus = 'ai_draft' | 'published' | 'disabled';

export interface QuestionOption {
  key: string;
  text: string;
}

export interface ExamQuestion {
  id: string;
  resource_id: string;
  knowledge_tag: string | null;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  question: string;
  options: QuestionOption[];
  answer: string[];
  explanation: string;
  score: number;
  status: QuestionStatus;
  created_at: string;
}

// ===== 考试记录 =====
export type ExamRecordStatus = 'completed' | 'timeout';

export interface UserAnswer {
  question_id: string;
  answer: string[];
  correct: boolean;
}

export interface ExamRecord {
  id: string;
  user_id: string;
  resource_id: string;
  question_ids: string[];
  answers: UserAnswer[];
  total_score: number;
  user_score: number;
  accuracy: number;
  duration_seconds: number;
  knowledge_points_earned?: number;
  is_quick_test: boolean;
  status: ExamRecordStatus;
  started_at: string;
  submitted_at: string;
  resource?: Pick<Resource, 'id' | 'title' | 'classic_name' | 'cover_url'>;
}

// ===== 天梯榜 =====
export interface LeaderboardSnapshot {
  id: string;
  user_id: string;
  total_points: number;
  monthly_points: number;
  weekly_points: number;
  exams_completed: number;
  resources_tested: number;
  avg_accuracy: number;
  badges: string[];
  updated_at: string;
  user?: Pick<User, 'id' | 'nickname' | 'avatar_url'>;
}

// ===== 徽章 =====
export interface UserBadge {
  id: string;
  user_id: string;
  badge_code: string;
  badge_name: string;
  earned_at: string;
}

// ===== 知识图谱 =====
export type EntityType = 'person' | 'concept' | 'allusion';

export interface KGEntity {
  id: string;
  name: string;
  type: EntityType;
  aliases: string[];
  summary: string;
  detail: string | null;
  source_texts: string[];
  tags: string[];
  status: 'ai_draft' | 'reviewed' | 'published';
}

export interface KGRelation {
  id: string;
  from_entity: string;
  relation: string;
  to_entity: string;
  description: string;
  source_quote: string | null;
  source_text: string | null;
  confidence: number;
}

// ===== 浏览记录 =====
export interface ViewLog {
  id: string;
  user_id: string;
  resource_id: string;
  progress_percent: number;
  last_position: string | null;
  viewed_at: string;
}

// ===== 下载记录 =====
export type DownloadPlatform = 'baidu' | 'quark';

export interface DownloadLog {
  id: string;
  user_id: string;
  resource_id: string;
  platform: DownloadPlatform;
  clicked_at: string;
}

// ===== 管理后台统计 =====
export interface DashboardStats {
  total_resources: number;
  today_new_resources: number;
  total_users: number;
  today_new_users: number;
  top_viewed: Array<{ id: string; title: string; view_count: number }>;
  total_downloads: number;
  total_exams: number;
  avg_exam_score: number;
  active_leaderboard_users: number;
  today_recommend_shown: number;
  today_points_earned: number;
  today_points_spent: number;
  total_recharge_amount: number;
}

// ===== 推荐设置 =====
export interface RecommendSettings {
  daily_user_cards: number;      // 注册用户每日卡片数
  daily_guest_cards: number;     // 游客每日卡片数
  algorithm_mode: 'tag_first' | 'hot_first' | 'mixed';
  card_ratio: '3:4' | '1:1' | '16:9';
  tag_decay_days: number;
  tag_clear_days: number;
}
