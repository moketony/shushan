// ─────────────────────────────────────────
// AI 适配器 — Mock 适配器（演示模式）
// 根据源素材关键词模拟生成结构化内容
// ─────────────────────────────────────────

import type { ILlmAdapter, AiGenerateRequest, AiGenerateResult } from './types';

/** 经典古籍模版数据 */
const CLASSIC_TEMPLATES: Record<string, Partial<AiGenerateResult>> = {
  '论语': {
    classic_name: '论语',
    title: '论语精解',
    subtitle: '半部论语治天下',
    author: '孔子及其弟子',
    dynasty: '春秋战国',
    description: '《论语》是儒家学派的经典著作之一，由孔子的弟子及再传弟子编纂而成，记录了孔子及其弟子的言行。本书以白话译文与精要解读相结合，带你领略儒家思想的深邃与智慧。',
    tags: ['儒家', '经典', '论语', '孔子', '哲学', '修身'],
    suggested_points: 30,
    suggested_reading_time: 60,
  },
  '孟子': {
    classic_name: '孟子',
    title: '孟子正义',
    subtitle: '仁政王道，浩然正气',
    author: '孟子及其弟子',
    dynasty: '战国',
    description: '《孟子》是儒家经典"四书"之一，记录了孟子的政治思想与哲学观点。本书涵盖白话译注、分级阅读及金句摘录，帮助读者由浅入深理解孟子"性善论"与"仁政"学说。',
    tags: ['儒家', '四书', '孟子', '仁政', '性善论', '哲学'],
    suggested_points: 35,
    suggested_reading_time: 75,
  },
  '道德经': {
    classic_name: '道德经',
    title: '老子道德经注',
    subtitle: '道可道，非常道',
    author: '老子（李耳）',
    dynasty: '春秋',
    description: '《道德经》是道家学派的奠基之作，以"道"为核心概念阐述了宇宙、自然、人生的根本规律。本书以通俗白话重新解读五千言，辅以思维导图与金句卡片，让玄妙之道变得触手可及。',
    tags: ['道家', '老子', '道德经', '哲学', '无为', '智慧'],
    suggested_points: 40,
    suggested_reading_time: 90,
  },
  '庄子': {
    classic_name: '庄子',
    title: '庄子今注今译',
    subtitle: '逍遥游于天地之间',
    author: '庄子（庄周）',
    dynasty: '战国',
    description: '《庄子》是道家学派的重要著作，以寓言说理，汪洋恣肆，想象奇伟。本书收录内篇七篇的白话译文与深度解读，带你体验"逍遥游"的精神自由。',
    tags: ['道家', '庄子', '逍遥游', '寓言', '哲学', '自由'],
    suggested_points: 35,
    suggested_reading_time: 80,
  },
};

/** 从文本中提取关键词，匹配模版 */
function matchTemplate(sourceMaterial: string): Partial<AiGenerateResult> | null {
  for (const [keyword, template] of Object.entries(CLASSIC_TEMPLATES)) {
    if (sourceMaterial.includes(keyword)) {
      return template;
    }
  }
  return null;
}

/** 通用模版 — 未匹配到已知典籍时使用 */
function generateGenericResult(sourceMaterial: string): AiGenerateResult {
  // 截取前 100 字作为书名参考
  const firstLine = sourceMaterial.trim().split('\n')[0].slice(0, 50);

  return {
    title: `${firstLine}精解`,
    classic_name: firstLine.replace(/[《》「」]/g, ''),
    subtitle: '经典智慧，白话解读',
    author: '佚名',
    dynasty: '',
    description: `本书对经典文本进行了全面的白话译注与深度解读，涵盖原文精讲、分级阅读、金句摘录等多种形式，帮助现代读者轻松读懂古籍精髓。\n\n源素材内容概要：${sourceMaterial.slice(0, 200)}...`,
    tags: ['经典', '古籍', '传统文化', '白话译注'],
    vernacular_text: generateVernacular(sourceMaterial),
    summary_text: generateSummary(sourceMaterial),
    graded_content: generateGraded(sourceMaterial),
    quotes: generateQuotes(sourceMaterial),
    annotation_text: generateAnnotation(sourceMaterial),
    mindmap_outline: generateMindmapOutline(sourceMaterial),
    suggested_points: 20,
    suggested_reading_time: 45,
  };
}

function generateVernacular(text: string): string {
  const lines = text.trim().split('\n').filter(l => l.trim());
  const selected = lines.slice(0, 6);
  if (selected.length === 0) return null as unknown as string;

  return selected
    .map(
      (line, i) =>
        `**原文：** ${line.slice(0, 80)}${line.length > 80 ? '…' : ''}\n\n**白话译文：** ${generateMockTranslation(line, i + 1)}\n`
    )
    .join('\n\n---\n\n');
}

function generateMockTranslation(line: string, index: number): string {
  const translations = [
    '这句话的意思是说，修行之道在于内心的自觉与外在的实践，两者相辅相成，缺一不可。',
    '此处强调了中庸之道的重要性，凡事过犹不及，唯有保持平衡才能达到最佳状态。',
    '古人以自然现象为喻，阐述了天地万物运行的规律，并引申到人事治理之上。',
    '这段话的核心在于"知"与"行"的统一，真正的智慧必然要落实到行动中去。',
    '作者在此提出了一个重要的道德命题，通过层层递进的论证，说服读者接受这一观点。',
    '这节文字用简练的语言概括了为人处世的基本原则，至今仍有深刻的现实意义。',
  ];
  return translations[(index - 1) % translations.length];
}

function generateSummary(text: string): string {
  const excerpt = text.slice(0, 500).trim() || '古籍原文素材';
  return `## 内容概要

本文档围绕古典文献的核心要义展开，通过白话译文与深度解读，帮助读者理解古籍的精髓。

### 核心要点

1. **思想脉络**：梳理文本的逻辑结构与思想主线
2. **关键概念**：解读文中出现的核心术语与哲学范畴
3. **现实意义**：探讨经典思想在当代的应用价值

### 内容摘要

> ${excerpt.slice(0, 150)}...

本文档适合对传统文化感兴趣的读者，建议结合原文阅读，以获得更全面的理解。`;
}

function generateGraded(text: string): { L1: string; L2: string; L3: string } {
  const excerpt = text.slice(0, 300) || '古籍原文内容';
  return {
    L1: `## 入门版（适合初学者）\n\n${excerpt.slice(0, 100)}...\n\n这篇文章主要讲述了一些基本道理，语言通俗易懂，适合初次接触古籍的读者。核心观点可以用一句话概括：做人的根本在于修身养性。`,
    L2: `## 进阶版（适合有一定基础的读者）\n\n${excerpt.slice(0, 150)}...\n\n从文章结构来看，作者采用了层层递进的方式展开论述。先提出核心命题，再通过典故引证，最后归结到实践层面。需要注意的是文中多个概念的关联性。`,
    L3: `## 深度版（适合研究者）\n\n${excerpt.slice(0, 200)}...\n\n从学术角度看，本文涉及多个重要的哲学范畴，需要结合历代注疏与同时期其他文献进行交叉比对。建议读者关注以下几个维度：版本校勘、义理分析、历史语境、后世影响。`,
  };
}

function generateQuotes(text: string): { text: string; translation: string }[] {
  const lines = text.trim().split('\n').filter(l => l.trim());
  const selected = lines.slice(0, 5);
  return selected.map((line, i) => ({
    text: line.slice(0, 60) + (line.length > 60 ? '…' : ''),
    translation: [
      '这句话告诉我们，内在的修养比外在的形式更为重要。',
      '此处揭示了事物发展变化的普遍规律。',
      '以简驭繁，把握核心，便能应对万变。',
      '真正的智慧不在于知识的多少，而在于运用。',
      '修身、齐家、治国、平天下，这是一个由内而外的过程。',
    ][i % 5],
  }));
}

function generateAnnotation(text: string): string {
  return `## 难句解析

原文中有以下几处值得深入探讨的难点：

1. **关键术语注解**：文中出现的核心概念如"道""德""仁""义"等，在不同语境下含义有所差异，需要结合上下文理解。

2. **句法结构分析**：部分句子采用了倒装、省略等古文常见结构，现代读者容易产生歧义。例如"…${text.slice(50, 100).trim() || '…'}…"一句，实际上是在强调动作的先后关系。

3. **文化背景补充**：文中涉及的历史典故和文化习俗，对当代读者可能较为陌生。建议配合相关史书资料进行拓展阅读。

4. **历代注疏对比**：不同时期的学者对同一段文字的解释存在差异，本文选取了最具代表性的三种观点供读者参考。`;
}

function generateMindmapOutline(text: string): string {
  const excerpt = text.slice(0, 200) || '古籍原文';
  return `# 思维导图大纲

## 中心主题
${excerpt.slice(0, 40)}...

## 一级分支
- 历史背景
  - 成书年代
  - 作者生平
  - 时代环境
- 核心思想
  - 主要论点
  - 哲学范畴
  - 逻辑结构
- 文本结构
  - 篇章划分
  - 论证方法
  - 修辞特点
- 后世影响
  - 历代注疏
  - 学派传承
  - 当代价值`;
}

export class MockLlmAdapter implements ILlmAdapter {
  readonly name = 'mock';

  isAvailable(): boolean {
    return true;
  }

  async generate(request: AiGenerateRequest): Promise<AiGenerateResult> {
    // 模拟 AI 生成延迟
    await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 1000));

    const template = matchTemplate(request.sourceMaterial);

    if (template) {
      // 使用模板 + 通用填充
      return {
        title: template.title || '',
        classic_name: template.classic_name || '',
        subtitle: template.subtitle || '',
        author: template.author || '',
        dynasty: template.dynasty || '',
        description: template.description || '',
        tags: template.tags || [],
        vernacular_text: generateVernacular(request.sourceMaterial),
        summary_text: generateSummary(request.sourceMaterial),
        graded_content: generateGraded(request.sourceMaterial),
        quotes: generateQuotes(request.sourceMaterial),
        annotation_text: generateAnnotation(request.sourceMaterial),
        mindmap_outline: generateMindmapOutline(request.sourceMaterial),
        suggested_points: template.suggested_points || 20,
        suggested_reading_time: template.suggested_reading_time || 45,
      };
    }

    return generateGenericResult(request.sourceMaterial);
  }
}
