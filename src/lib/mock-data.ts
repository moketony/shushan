/**
 * 本地 Mock 数据 — 用于 Supabase 未连接时的界面预览
 * 包含 5 组典籍资源 + 分类 + 天梯榜 + 评论 + 考试题目
 */

import type { Resource, Category, Comment, ExamRecord, ViewLog } from '@/types';

// ─────────────────────────────────────────
// 分类数据
// ─────────────────────────────────────────
export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: '国学经典',
    slug: 'guoxue',
    parent_id: null,
    description: '四书五经、诸子百家、史部集部',
    sort_order: 1,
    created_at: '2026-01-01T00:00:00Z',
    icon: '📜',
  },
  {
    id: 'cat-2',
    name: '中小学辅导',
    slug: 'fudao',
    parent_id: null,
    description: '语文古诗词、文言文精讲',
    sort_order: 2,
    created_at: '2026-01-01T00:00:00Z',
    icon: '📝',
  },
  {
    id: 'cat-3',
    name: '其他资源',
    slug: 'other',
    parent_id: null,
    description: '历史、哲学、文化延伸阅读',
    sort_order: 3,
    created_at: '2026-01-01T00:00:00Z',
    icon: '📦',
  },
];

// ─────────────────────────────────────────
// 典籍资源数据（5 组）
// ─────────────────────────────────────────
const BASE_RESOURCE = {
  original_text_preview: null,
  mindmap_url: null,
  quotes: null,
  screenshots: [] as string[],
  format: 'PDF + 图文',
  size: '约 50MB',
  recommend_weight: 100,
  reading_time_avg: 45,
};

export const MOCK_RESOURCES: Resource[] = [
  {
    ...BASE_RESOURCE,
    id: 'res-1',
    title: '《论语》AI 完全解读包',
    subtitle: '孔子智慧的现代读法',
    classic_name: '论语',
    author: '孔子及弟子',
    dynasty: '春秋',
    category_id: 'cat-1',
    description: `<p>《论语》是儒家学派的核心经典，记录了孔子及其弟子的言行举止，集中体现了孔子的政治主张、伦理思想、道德观念及教育原则。</p>
<p>本解读包由 AI 深度解析，将两千五百年前的思想智慧，以现代人最易吸收的方式呈现：从「仁义礼智信」到职场处世，从交友之道到自我修养，每一句话都有落地的现实意义。</p>
<p>包含完整 20 篇全文白话译注、核心思想脑图、300+ 金句精选，以及小学、初中、高中三档分级精读版本。</p>`,
    vernacular_text: `<h3>学而篇第一</h3>
<p><strong>原文：</strong>子曰："学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？"</p>
<p><strong>白话译文：</strong>孔子说："学到的知识，经常温习、运用，不是很令人愉悦吗？有志同道合的朋友从远方来访，不是很快乐吗？别人不了解自己，却不感到恼怒怨恨，不正是一位君子应有的气度吗？"</p>
<p><strong>AI 解读：</strong>这三句话层层递进——从"自得"到"人和"到"心定"。孔子给出了一个完整的人生境界路径：先学会自我成长的乐趣，再建立良好的社交关系，最终达到内心平静不受外界干扰的君子境界。放在今天，这依然是一套有效的个人成长方法论。</p>
<h3>为政篇第二</h3>
<p><strong>原文：</strong>子曰："为政以德，譬如北辰，居其所而众星共之。"</p>
<p><strong>白话译文：</strong>孔子说："以道德来治理国家，就像北极星一样，稳稳立在它的位置上，其他星辰都环绕着它运行。"</p>
<p><strong>AI 解读：</strong>这是孔子的核心政治理念——德治。领导者不需要用强制力驱动他人，而是以自身的道德感召力，让所有人自愿朝向同一个方向。现代管理学中，"以身作则"的领导力与此一脉相承。</p>`,
    graded_content: {
      L1: `<h4>入门版：三句话读懂《论语》</h4>
<p>《论语》讲的是做人的道理。孔子认为，一个好人要做到三件事：<strong>学习</strong>（不断学习进步）、<strong>友善</strong>（对朋友真诚热情）、<strong>宽容</strong>（不因他人不理解自己而生气）。</p>
<p>书里最经典的一句话是：「己所不欲，勿施于人」—— 自己不想要的，就不要强加给别人。这是做人最基本的原则，也是两千年来中国人待人处世的黄金法则。</p>`,
      L2: `<h4>进阶版：儒家思想体系精读</h4>
<p>《论语》构建了以「仁」为核心的儒家价值体系。「仁」不是单一概念，而是包含了：</p>
<ul>
<li><strong>仁爱</strong>：对他人的关怀与体恤</li>
<li><strong>礼制</strong>：社会秩序的维护规范</li>
<li><strong>忠恕</strong>：对上忠诚，对人宽恕</li>
</ul>
<p>孔子的教育思想同样超前：「因材施教」「有教无类」，针对不同学生给出不同的人生建议，这在两千年前的教育实践中极为罕见。</p>`,
      L3: `<h4>深度版：政治哲学与伦理秩序</h4>
<p>《论语》的政治哲学核心在于「德治」对「法治」的超越。孔子认为，刑法只能约束行为，道德才能改变人心。「道之以政，齐之以刑，民免而无耻；道之以德，齐之以礼，有耻且格。」</p>
<p>从历史哲学视角看，《论语》代表了中国文明选择「内圣外王」路径的轴心时刻——通过个人道德修养向外延伸至家国天下，形成了区别于西方契约论的东方治理哲学体系。</p>`,
    },
    tags: ['儒家', '四书', '必读经典', '道德修养', '高考必备'],
    cover_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop',
    ai_formats: ['vernacular', 'mindmap', 'summary', 'graded', 'quotes', 'analysis'],
    baidu_link: 'https://pan.baidu.com/s/1example001',
    baidu_code: 'lun1',
    quark_link: 'https://pan.quark.cn/s/example001',
    quark_code: 'lu01',
    points_cost: 20,
    view_count: 18420,
    download_count: 3241,
    status: 'published',
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  },
  {
    ...BASE_RESOURCE,
    id: 'res-2',
    title: '《道德经》AI 完全解读包',
    subtitle: '老子五千言的终极白话指南',
    classic_name: '道德经',
    author: '老子',
    dynasty: '春秋',
    category_id: 'cat-1',
    description: `<p>《道德经》又称《老子》，共 81 章、五千余字，是中国历史上被翻译最多的典籍，在西方与《圣经》并列为影响力最广的古籍。</p>
<p>老子的核心思想是「道」——一种超越语言、先于万物的宇宙法则。「无为而无不为」「曲则全，枉则直」，这些看似矛盾的表述，恰恰指向了现代量子物理和混沌理论的核心洞见。</p>
<p>本解读包提供全 81 章完整译注，并结合现代管理学、心理学、物理学做跨界解读，让古老智慧焕发当代生命力。</p>`,
    vernacular_text: `<h3>第一章：道可道，非常道</h3>
<p><strong>原文：</strong>道可道，非常道。名可名，非常名。无名天地之始，有名万物之母。</p>
<p><strong>白话译文：</strong>能够用语言说清楚的"道"，就不是永恒的道了。能够用名字命名的"名"，就不是永恒的名了。"无"是天地的本源，"有"是万物的母亲。</p>
<p><strong>AI 解读：</strong>老子开篇就提出了一个"语言的边界"问题——真正的真理无法被完全描述，一旦被描述，就已经不是它本身了。这与维特根斯坦「对于不可言说之物，人必须保持沉默」的哲学命题惊人相似，相差两千五百年。</p>
<h3>第八章：上善若水</h3>
<p><strong>原文：</strong>上善若水。水善利万物而不争，处众人之所恶，故几于道。</p>
<p><strong>白话译文：</strong>最高境界的善，就像水一样。水滋润万物而不与万物争夺，停留在众人都不愿去的低洼处，所以最接近于"道"。</p>
<p><strong>AI 解读：</strong>水的七种品格：居善地、心善渊、与善仁、言善信、政善治、事善能、动善时——这是老子给出的完美处世模型。柔弱胜刚强，不是软弱，而是一种更高维度的力量策略。</p>`,
    graded_content: {
      L1: `<h4>入门版：三句话读懂《道德经》</h4>
<p>《道德经》讲的是宇宙的规律和人生的智慧。老子认为，世界运行有一个根本法则叫"道"，顺应它就会顺遂，违背它就会碰壁。</p>
<p>最重要的三个字是<strong>「无为」</strong>——不是什么都不做，而是不做违背自然规律的事。就像水往低处流，顺势而为，才能流遍天下。</p>`,
      L2: `<h4>进阶版：辩证思维与处世哲学</h4>
<p>《道德经》最精妙的地方在于它的辩证思维：有无相生、难易相成、长短相较、高下相倾。世界上的一切都是对立统一的。</p>
<p>老子政治哲学的核心是「小国寡民」，但其真正意涵是：统治者越是减少干预，社会反而越能自我运转。这与现代经济学的自由市场理论有深刻关联。</p>`,
      L3: `<h4>深度版：本体论与宇宙观</h4>
<p>《道德经》构建了中国哲学史上第一个完整的本体论体系。「道生一，一生二，二生三，三生万物」——这是一套从本体到现象的宇宙生成论，与大爆炸宇宙学的结构惊人相似。</p>
<p>从比较哲学看，老子的「道」与柏拉图的「理念」、海德格尔的「存在」处于同一追问层面，但老子更强调「道」的不可言说性与负面神学特征。</p>`,
    },
    tags: ['道家', '哲学', '处世智慧', '管理学', '人生必读'],
    cover_url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop',
    ai_formats: ['vernacular', 'mindmap', 'summary', 'graded', 'quotes', 'analysis'],
    baidu_link: 'https://pan.baidu.com/s/1example002',
    baidu_code: 'dao2',
    quark_link: 'https://pan.quark.cn/s/example002',
    quark_code: 'do02',
    points_cost: 20,
    view_count: 14380,
    download_count: 2876,
    status: 'published',
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  },
  {
    ...BASE_RESOURCE,
    id: 'res-3',
    title: '《孙子兵法》AI 完全解读包',
    subtitle: '战场智慧到商战谋略的全面解码',
    classic_name: '孙子兵法',
    author: '孙武',
    dynasty: '春秋',
    category_id: 'cat-1',
    description: `<p>《孙子兵法》成书于两千五百年前，共 13 篇、六千字，是世界上现存最早、最完整的军事理论著作，被哈佛商学院、西点军校列为必读教材。</p>
<p>「知己知彼，百战不殆」「兵者，诡道也」「上兵伐谋，其次伐交」——这些战略思想早已超越军事领域，成为商业竞争、谈判博弈、职场晋升的通用法则。</p>`,
    vernacular_text: `<h3>始计篇第一：战略核心</h3>
<p><strong>原文：</strong>兵者，国之大事，死生之地，存亡之道，不可不察也。</p>
<p><strong>白话译文：</strong>战争，是国家的大事，关乎军民的生死，国家的存亡，不可以不认真研究。</p>
<p><strong>AI 解读：</strong>孙子开篇即强调战略严肃性——任何重大决策都要经过五个维度的系统评估：道（人心向背）、天（时机环境）、地（客观条件）、将（领导能力）、法（制度规范）。</p>
<h3>谋攻篇第三：不战而屈人之兵</h3>
<p><strong>原文：</strong>是故百战百胜，非善之善者也；不战而屈人之兵，善之善者也。</p>
<p><strong>白话译文：</strong>百战百胜，并不是最高明的；不动一兵一卒，就让敌人屈服，才是真正的高手。</p>
<p><strong>AI 解读：</strong>这是孙子最颠覆性的洞见——最优雅的胜利方式是让对手主动放弃抵抗。在商业中，这意味着构建护城河、定义行业标准，让竞争对手在进入市场之前就已经失去胜算。</p>`,
    graded_content: {
      L1: `<h4>入门版：一句话读懂《孙子兵法》</h4>
<p>《孙子兵法》教你赢——但赢得最聪明、成本最低、风险最小。"知己知彼，百战不殆"是核心：了解自己，了解对手，再做决定，少走弯路。</p>`,
      L2: `<h4>进阶版：13 篇结构与战略逻辑</h4>
<p>《孙子兵法》的 13 篇构成完整的战略体系：从战前的信息分析（始计、作战）→ 进攻策略（谋攻、军形）→ 战场执行（兵势、虚实）→ 机动作战（军争、九变）→ 情报与间谍（用间）。</p>`,
      L3: `<h4>深度版：博弈论视角下的兵法解构</h4>
<p>用博弈论重读《孙子兵法》，孙子本质上在解决一个「不完全信息博弈」的优化问题：在信息不对称的条件下，如何通过欺骗、隐蔽、迂回取得最大收益？「兵者，诡道也」是博弈论中「混合策略」的最早表达。</p>`,
    },
    tags: ['兵法', '战略', '商业竞争', '领导力', '必读经典'],
    cover_url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300&h=400&fit=crop',
    ai_formats: ['vernacular', 'mindmap', 'summary', 'graded', 'quotes', 'analysis'],
    baidu_link: 'https://pan.baidu.com/s/1example003',
    baidu_code: 'sun3',
    quark_link: 'https://pan.quark.cn/s/example003',
    quark_code: 'su03',
    points_cost: 15,
    view_count: 22150,
    download_count: 5432,
    status: 'published',
    created_at: '2026-02-01T08:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  },
  {
    ...BASE_RESOURCE,
    id: 'res-4',
    title: '《大学》《中庸》精讲解读包',
    subtitle: '儒家修身齐家治国平天下完整路径',
    classic_name: '大学·中庸',
    author: '曾参 / 子思',
    dynasty: '战国',
    category_id: 'cat-1',
    description: `<p>《大学》和《中庸》同为四书之二，合称「内圣之书」。《大学》建立了儒家「格物-致知-诚意-正心-修身-齐家-治国-平天下」的完整成长路径；《中庸》则探讨「中庸之道」——不偏不倚、执两用中的智慧。</p>`,
    vernacular_text: `<h3>《大学》：八条目详解</h3>
<p><strong>原文：</strong>古之欲明明德于天下者，先治其国；欲治其国者，先齐其家；欲齐其家者，先修其身……</p>
<p><strong>白话译文：</strong>古时候想要在天下彰显美德的人，先要治理好自己的国家；想治理好国家，先要整齐自己的家庭；想整齐家庭，先要修炼自身……</p>
<p><strong>AI 解读：</strong>这是儒家最经典的「目标倒推法」——从最终目标出发，逐层拆解先决条件。现代 OKR 管理工具的核心逻辑，与此如出一辙。</p>`,
    graded_content: {
      L1: '<p>《大学》教你一件事：先做好自己，才能影响他人。修身是一切的起点，然后才是家庭、工作、社会。</p>',
      L2: '<p>《大学》的「三纲领八条目」构成了完整的儒家成长体系。三纲领是：明明德、亲民、止于至善。八条目是：格物、致知、诚意、正心、修身、齐家、治国、平天下。</p>',
      L3: '<p>从知识论看，《大学》的「格物致知」开创了儒家认识论的独特路径——通过研究事物的本质来获取知识，与科学实证方法有结构性相似，但目的指向是道德实践而非客观知识。</p>',
    },
    tags: ['四书', '儒家', '修身', '人生成长', '高考必备'],
    cover_url: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=300&h=400&fit=crop',
    ai_formats: ['vernacular', 'mindmap', 'summary', 'graded', 'quotes'],
    baidu_link: 'https://pan.baidu.com/s/1example004',
    baidu_code: 'daxue4',
    quark_link: null,
    quark_code: null,
    points_cost: 10,
    view_count: 9820,
    download_count: 1654,
    status: 'published',
    created_at: '2026-02-15T08:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  },
  {
    ...BASE_RESOURCE,
    id: 'res-5',
    title: '《史记》人物传记精选解读包',
    subtitle: '太史公笔下的千古风云人物',
    classic_name: '史记',
    author: '司马迁',
    dynasty: '西汉',
    category_id: 'cat-1',
    description: `<p>《史记》是中国历史上第一部纪传体通史，记载了上自黄帝、下至汉武帝约三千年的历史，共一百三十篇，五十二万余字。鲁迅称之为「史家之绝唱，无韵之离骚」。</p>
<p>本解读包精选《史记》中最具震撼力的 20 篇人物传记，通过 AI 深度解析，重现那个波澜壮阔的大时代。</p>`,
    vernacular_text: `<h3>项羽本纪·垓下之围</h3>
<p><strong>原文：</strong>项王军壁垓下，兵少食尽，汉军及诸侯兵围之数重。夜闻汉军四面皆楚歌，项王乃大惊，曰："汉皆已得楚乎？是何楚人之多也！"</p>
<p><strong>白话译文：</strong>项羽的军队驻扎在垓下，兵少粮尽，被汉军和诸侯联军重重包围。深夜，项羽听到四面都传来楚地的歌声，大为震惊，说："汉军难道已经全部得到楚地了吗？怎么楚人这么多！"</p>
<p><strong>AI 解读：</strong>「四面楚歌」是历史上最精妙的心理战之一。汉军用楚地民歌瓦解楚军的心理防线，让思乡之情转化为战斗意志的崩塌。这个故事揭示了一个深刻道理：再强大的人，也有心理防线；真正的失败往往从内心崩塌开始。</p>`,
    graded_content: {
      L1: '<p>《史记》是用故事讲历史的书。司马迁用生动的人物传记，把三千年历史变成了一个个跌宕起伏的人生故事，让你在故事中理解历史规律。</p>',
      L2: '<p>《史记》开创了「纪传体」的历史书写方式：以人物为中心而非以年代为中心。本纪、世家、列传、书、表五种体裁，构成了记录历史的完整框架，影响后世两千年的史学传统。</p>',
      L3: '<p>从叙事学看，司马迁的写作技法极为现代——他善用「互见法」（同一事件在不同篇章中给出不同视角）、「倒叙」和「心理描写」。《史记》的文学性甚至超越了许多同时代的纯文学作品。</p>',
    },
    tags: ['历史', '人物传记', '必读经典', '文言文', '高中必背'],
    cover_url: 'https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300&h=400&fit=crop',
    ai_formats: ['vernacular', 'mindmap', 'summary', 'graded', 'quotes', 'analysis'],
    baidu_link: 'https://pan.baidu.com/s/1example005',
    baidu_code: 'shiji5',
    quark_link: 'https://pan.quark.cn/s/example005',
    quark_code: 'sj05',
    points_cost: 25,
    view_count: 11680,
    download_count: 2130,
    status: 'published',
    created_at: '2026-03-01T08:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  },
];

// ─────────────────────────────────────────
// 天梯榜数据（10 名）
// ─────────────────────────────────────────
export const MOCK_TOP_USERS = [
  { nickname: '墨研书生', knowledge_points: 9850, resources_tested: 23, avg_accuracy: 0.94, badges: ['📚', '🏆', '⭐'] },
  { nickname: '清风读史', knowledge_points: 8620, resources_tested: 19, avg_accuracy: 0.91, badges: ['📖', '🎯'] },
  { nickname: '竹简先生', knowledge_points: 7430, resources_tested: 17, avg_accuracy: 0.88, badges: ['🎓', '📜'] },
  { nickname: '经纬学人', knowledge_points: 6280, resources_tested: 15, avg_accuracy: 0.85, badges: ['🌟'] },
  { nickname: '青灯夜读', knowledge_points: 5910, resources_tested: 14, avg_accuracy: 0.83, badges: ['🔥'] },
  { nickname: '子曰学社', knowledge_points: 4750, resources_tested: 12, avg_accuracy: 0.79, badges: [] },
  { nickname: '寒梅傲骨', knowledge_points: 3820, resources_tested: 10, avg_accuracy: 0.76, badges: [] },
  { nickname: '兰亭序迷', knowledge_points: 2940, resources_tested: 8, avg_accuracy: 0.72, badges: [] },
  { nickname: '桃李芬芳', knowledge_points: 2110, resources_tested: 6, avg_accuracy: 0.69, badges: [] },
  { nickname: '春风化雨', knowledge_points: 1380, resources_tested: 4, avg_accuracy: 0.65, badges: [] },
];

// ─────────────────────────────────────────
// 评论数据
// ─────────────────────────────────────────
export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'cmt-1',
    resource_id: 'res-1',
    user_id: 'user-1',
    parent_id: null,
    like_count: 24,
    content: '白话译文写得真好！以前读《论语》总觉得离自己很远，看了 AI 解读后，突然发现孔子说的很多话放在现代职场完全适用，「学而时习之」这句话让我重新理解了「刻意练习」的概念。',
    status: 'visible',
    created_at: '2026-06-20T14:30:00Z',
    user: { id: 'user-1', nickname: '清风读史', avatar_url: null },
  },
  {
    id: 'cmt-2',
    resource_id: 'res-1',
    user_id: 'user-2',
    parent_id: null,
    like_count: 18,
    content: '分级阅读功能太贴心了！我家初中的孩子用「进阶版」，我自己看「深度版」，同一本书两个人各取所需，体验非常好。强烈推荐！',
    status: 'visible',
    created_at: '2026-06-18T10:15:00Z',
    user: { id: 'user-2', nickname: '竹简先生', avatar_url: null },
  },
  {
    id: 'cmt-3',
    resource_id: 'res-1',
    user_id: 'user-3',
    parent_id: null,
    like_count: 31,
    content: '测一测功能超有意思，考完题目会显示解析，我才发现自己有好几个地方理解错了。学完再考，考完再学，闭环做得很好！',
    status: 'visible',
    created_at: '2026-06-15T09:00:00Z',
    user: { id: 'user-3', nickname: '墨研书生', avatar_url: null },
  },
  {
    id: 'cmt-4',
    resource_id: 'res-1',
    user_id: 'user-4',
    parent_id: null,
    like_count: 42,
    content: '作为一名语文老师，我非常赞赏这种把古籍做「蒸馏」处理的思路。AI 解读并不是替代原典，而是降低了入门门槛，让更多人有机会亲近经典。',
    status: 'visible',
    created_at: '2026-06-12T16:45:00Z',
    user: { id: 'user-4', nickname: '桃李芬芳', avatar_url: null },
  },
  {
    id: 'cmt-5',
    resource_id: 'res-1',
    user_id: 'user-5',
    parent_id: null,
    like_count: 15,
    content: '金句卡片做得精美，我已经截了好几张发朋友圈了哈哈。「己所不欲，勿施于人」这张配图特别有意境，青瓷风格很符合国学气质。',
    status: 'visible',
    created_at: '2026-06-10T11:30:00Z',
    user: { id: 'user-5', nickname: '兰亭序迷', avatar_url: null },
  },
];

// ─────────────────────────────────────────
// 最近考试记录
// ─────────────────────────────────────────
export const MOCK_EXAM_RECORDS: ExamRecord[] = [
  {
    id: 'er-1',
    user_id: 'mock-user',
    resource_id: 'res-1',
    question_ids: ['q-1', 'q-2', 'q-3', 'q-4', 'q-5'],
    answers: [],
    user_score: 85,
    total_score: 100,
    accuracy: 0.85,
    duration_seconds: 1240,
    knowledge_points_earned: 17,
    is_quick_test: false,
    status: 'completed',
    started_at: '2026-06-25T14:00:00Z',
    submitted_at: '2026-06-25T14:30:00Z',
    resource: { id: 'res-1', title: '《论语》AI 完全解读包', classic_name: '论语', cover_url: MOCK_RESOURCES[0].cover_url },
  },
  {
    id: 'er-2',
    user_id: 'mock-user',
    resource_id: 'res-3',
    question_ids: ['q-6', 'q-7', 'q-8'],
    answers: [],
    user_score: 70,
    total_score: 100,
    accuracy: 0.70,
    duration_seconds: 980,
    knowledge_points_earned: 14,
    is_quick_test: false,
    status: 'completed',
    started_at: '2026-06-22T09:40:00Z',
    submitted_at: '2026-06-22T10:00:00Z',
    resource: { id: 'res-3', title: '《孙子兵法》AI 完全解读包', classic_name: '孙子兵法', cover_url: MOCK_RESOURCES[2].cover_url },
  },
];

// ─────────────────────────────────────────
// 最近浏览记录
// ─────────────────────────────────────────
export const MOCK_VIEW_LOGS: (ViewLog & { resource?: Partial<Resource> })[] = [
  {
    id: 'vl-1',
    user_id: 'mock-user',
    resource_id: 'res-1',
    progress_percent: 80,
    last_position: null,
    viewed_at: '2026-06-25T14:00:00Z',
    resource: { title: '《论语》AI 完全解读包', cover_url: MOCK_RESOURCES[0].cover_url },
  },
  {
    id: 'vl-2',
    user_id: 'mock-user',
    resource_id: 'res-2',
    progress_percent: 45,
    last_position: null,
    viewed_at: '2026-06-24T20:00:00Z',
    resource: { title: '《道德经》AI 完全解读包', cover_url: MOCK_RESOURCES[1].cover_url },
  },
  {
    id: 'vl-3',
    user_id: 'mock-user',
    resource_id: 'res-3',
    progress_percent: 100,
    last_position: null,
    viewed_at: '2026-06-22T09:40:00Z',
    resource: { title: '《孙子兵法》AI 完全解读包', cover_url: MOCK_RESOURCES[2].cover_url },
  },
  {
    id: 'vl-4',
    user_id: 'mock-user',
    resource_id: 'res-4',
    progress_percent: 30,
    last_position: null,
    viewed_at: '2026-06-20T15:20:00Z',
    resource: { title: '《大学》《中庸》精讲解读包', cover_url: MOCK_RESOURCES[3].cover_url },
  },
];

// ─────────────────────────────────────────
// Mock 用户（演示模式）
// ─────────────────────────────────────────
export const MOCK_USER = {
  id: 'mock-user',
  email: 'demo@dianjizhengzhi.com',
  nickname: '典籍演示用户',
  avatar_url: null as null,
  role: 'user' as const,
  points: 200,
  knowledge_points: 850,
  tags: ['儒家', '道家', '历史'],
  status: 'active' as const,
  onboarding_completed: true,
  registered_points_bonus: true,
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: '2026-06-28T10:00:00Z',
};
