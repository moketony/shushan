-- ============================================
-- 典籍蒸馏平台 — 数据库 Schema (Supabase/PostgreSQL)
-- ============================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===== 用户资料表（扩展 Supabase auth.users）=====
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  points INTEGER NOT NULL DEFAULT 0,
  knowledge_points INTEGER NOT NULL DEFAULT 0,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  registered_points_bonus BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

-- 注册时自动创建 profile
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nickname, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nickname', split_part(NEW.email, '@', 1)),
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ===== 分类表 =====
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  icon TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 资源/典籍表 =====
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  classic_name TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  cover_url TEXT NOT NULL DEFAULT '',
  ai_formats TEXT[] DEFAULT '{}',
  original_text_preview TEXT,
  vernacular_text TEXT,
  mindmap_url TEXT,
  graded_content JSONB,
  quotes JSONB,
  description TEXT NOT NULL DEFAULT '',
  screenshots TEXT[] DEFAULT '{}',
  baidu_link TEXT,
  baidu_code TEXT,
  quark_link TEXT,
  quark_code TEXT,
  format TEXT,
  size TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft', 'archived')),
  view_count INTEGER NOT NULL DEFAULT 0,
  download_count INTEGER NOT NULL DEFAULT 0,
  points_cost INTEGER NOT NULL DEFAULT 10,
  recommend_weight INTEGER NOT NULL DEFAULT 50,
  reading_time_avg INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 浏览记录表 =====
CREATE TABLE view_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  progress_percent INTEGER NOT NULL DEFAULT 0,
  last_position TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 收藏表 =====
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  noted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, resource_id)
);

-- ===== 下载记录表 =====
CREATE TABLE download_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('baidu', 'quark')),
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 用户标签表 =====
CREATE TABLE user_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tag_name TEXT NOT NULL,
  tag_type TEXT NOT NULL CHECK (tag_type IN ('preference', 'browse', 'download', 'favorite', 'search')),
  weight FLOAT NOT NULL DEFAULT 0.5,
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 评论表 =====
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  like_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 评论点赞表 =====
CREATE TABLE comment_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(comment_id, user_id)
);

-- ===== 积分记录表 =====
CREATE TABLE point_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('earn', 'spend', 'recharge')),
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  balance INTEGER NOT NULL,
  resource_id UUID REFERENCES resources(id) ON DELETE SET NULL,
  recharge_amount DECIMAL(10,2),
  recharge_package TEXT CHECK (recharge_package IN ('体验包(9.9/100)', '畅读包(49.9/1000)', '无限包(399/99999)')),
  operator_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 推荐记录表 =====
CREATE TABLE recommend_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('shown', 'liked', 'skipped', 'collected', 'downloaded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 题库表 =====
CREATE TABLE exam_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  knowledge_tag TEXT,
  type TEXT NOT NULL CHECK (type IN ('single_choice', 'multi_choice', 'true_false')),
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]',
  answer TEXT[] NOT NULL DEFAULT '{}',
  explanation TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'ai_draft' CHECK (status IN ('ai_draft', 'published', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 考试记录表 =====
CREATE TABLE exam_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  question_ids UUID[] NOT NULL DEFAULT '{}',
  answers JSONB NOT NULL DEFAULT '[]',
  total_score INTEGER NOT NULL DEFAULT 0,
  user_score INTEGER NOT NULL DEFAULT 0,
  accuracy FLOAT NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  is_quick_test BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'timeout')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 天梯榜快照表 =====
CREATE TABLE leaderboard_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  total_points INTEGER NOT NULL DEFAULT 0,
  monthly_points INTEGER NOT NULL DEFAULT 0,
  weekly_points INTEGER NOT NULL DEFAULT 0,
  exams_completed INTEGER NOT NULL DEFAULT 0,
  resources_tested INTEGER NOT NULL DEFAULT 0,
  avg_accuracy FLOAT NOT NULL DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ===== 用户徽章表 =====
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL,
  badge_name TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== 知识图谱实体表 =====
CREATE TABLE kg_entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('person', 'concept', 'allusion')),
  aliases TEXT[] DEFAULT '{}',
  summary TEXT NOT NULL DEFAULT '',
  detail TEXT,
  source_texts UUID[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'ai_draft' CHECK (status IN ('ai_draft', 'reviewed', 'published'))
);

-- ===== 知识图谱关系表 =====
CREATE TABLE kg_relations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_entity UUID NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  to_entity UUID NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
  description TEXT NOT NULL DEFAULT '',
  source_quote TEXT,
  source_text UUID REFERENCES resources(id) ON DELETE SET NULL,
  confidence FLOAT NOT NULL DEFAULT 0.5
);

-- ===== 系统设置表 =====
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 插入默认推荐设置
INSERT INTO system_settings (key, value) VALUES ('recommend_settings', '{
  "daily_user_cards": 20,
  "daily_guest_cards": 5,
  "algorithm_mode": "tag_first",
  "card_ratio": "3:4",
  "tag_decay_days": 30,
  "tag_clear_days": 90
}');

-- 插入默认积分规则
INSERT INTO system_settings (key, value) VALUES ('point_rules', '{
  "sign_in": 5,
  "view_resource": 1,
  "comment": 3,
  "favorite": 2,
  "share": 5,
  "complete_exam": 10,
  "exam_80_percent_bonus": 5,
  "exam_100_percent_bonus": 10,
  "consecutive_7_days_bonus": 20
}');

-- 插入充值套餐
INSERT INTO system_settings (key, value) VALUES ('recharge_packages', '[
  {"name": "体验包", "price": 9.9, "points": 100},
  {"name": "畅读包", "price": 49.9, "points": 1000},
  {"name": "无限包", "price": 399, "points": 99999}
]');

-- ===== 索引 =====
CREATE INDEX idx_resources_category ON resources(category_id);
CREATE INDEX idx_resources_status ON resources(status);
CREATE INDEX idx_resources_classic_name ON resources(classic_name);
CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_comments_resource ON comments(resource_id);
CREATE INDEX idx_view_logs_user ON view_logs(user_id);
CREATE INDEX idx_view_logs_resource ON view_logs(resource_id);
CREATE INDEX idx_point_logs_user ON point_logs(user_id);
CREATE INDEX idx_exam_questions_resource ON exam_questions(resource_id);
CREATE INDEX idx_exam_records_user ON exam_records(user_id);
CREATE INDEX idx_exam_records_resource ON exam_records(resource_id);
CREATE INDEX idx_user_tags_user ON user_tags(user_id);
CREATE INDEX idx_recommend_logs_user ON recommend_logs(user_id);
CREATE INDEX idx_leaderboard_total ON leaderboard_snapshots(total_points DESC);
CREATE INDEX idx_leaderboard_monthly ON leaderboard_snapshots(monthly_points DESC);

-- ===== RLS 策略（基本安全） =====
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_records ENABLE ROW LEVEL SECURITY;

-- profiles: 用户可读所有，只能改自己的
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- resources: 所有人可读已发布的
CREATE POLICY "Published resources are viewable by everyone" ON resources FOR SELECT USING (status = 'published');
CREATE POLICY "Admins can do all on resources" ON resources FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- comments: 所有人可读可见的
CREATE POLICY "Visible comments are viewable by everyone" ON comments FOR SELECT USING (status = 'visible');
CREATE POLICY "Users can insert comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- favorites: 用户只能看和操作自己的
CREATE POLICY "Users can view own favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- exam_records: 用户只能看自己的
CREATE POLICY "Users can view own exam records" ON exam_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own exam records" ON exam_records FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===== 预置分类数据 =====
INSERT INTO categories (name, slug, parent_id, sort_order) VALUES
  ('国学', 'guoxue', NULL, 1),
  ('中小学辅导材料', 'fudao', NULL, 2),
  ('其他资源', 'other', NULL, 3);

WITH guoxue AS (SELECT id FROM categories WHERE slug = 'guoxue')
INSERT INTO categories (name, slug, parent_id, sort_order) VALUES
  ('经部', 'jingbu', (SELECT id FROM guoxue), 1),
  ('史部', 'shibu', (SELECT id FROM guoxue), 2),
  ('子部', 'zibu', (SELECT id FROM guoxue), 3),
  ('集部', 'jibu', (SELECT id FROM guoxue), 4),
  ('蒙学', 'mengxue', (SELECT id FROM guoxue), 5);

WITH fudao AS (SELECT id FROM categories WHERE slug = 'fudao')
INSERT INTO categories (name, slug, parent_id, sort_order) VALUES
  ('小学', 'xiaoxue', (SELECT id FROM fudao), 1),
  ('初中', 'chuzhong', (SELECT id FROM fudao), 2),
  ('高中', 'gaozhong', (SELECT id FROM fudao), 3);

WITH other AS (SELECT id FROM categories WHERE slug = 'other')
INSERT INTO categories (name, slug, parent_id, sort_order) VALUES
  ('电子书', 'ebooks', (SELECT id FROM other), 1),
  ('软件工具', 'tools', (SELECT id FROM other), 2),
  ('设计素材', 'design', (SELECT id FROM other), 3),
  ('教程课程', 'courses', (SELECT id FROM other), 4);

-- ===== RPC 函数 =====

-- 增加资源浏览量
CREATE OR REPLACE FUNCTION increment_view(resource_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE resources
  SET view_count = view_count + 1
  WHERE id = resource_id;
END;
$$;

-- 增加学识值
CREATE OR REPLACE FUNCTION increment_knowledge_points(user_id UUID, amount INT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE profiles
  SET knowledge_points = knowledge_points + amount
  WHERE id = user_id;
END;
$$;

-- 提升用户标签权重
CREATE OR REPLACE FUNCTION boost_user_tag(user_id_param UUID, tag_name_param TEXT, boost_amount INT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 尝试更新已有标签
  UPDATE user_tags
  SET weight = weight + boost_amount,
      last_active_at = NOW()
  WHERE user_id = user_id_param AND tag_name = tag_name_param;

  -- 如果标签不存在则新建
  IF NOT FOUND THEN
    INSERT INTO user_tags (user_id, tag_name, tag_type, weight, last_active_at)
    VALUES (user_id_param, tag_name_param, 'browse', boost_amount, NOW());
  END IF;
END;
$$;

-- 插入系统设置（如果不存在）
INSERT INTO system_settings (key, value)
VALUES (
  'recommend_settings',
  '{
    "daily_user_cards": 20,
    "daily_guest_cards": 5,
    "algorithm_mode": "mixed",
    "card_ratio": "3:4",
    "tag_decay_days": 30,
    "tag_clear_days": 90
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
