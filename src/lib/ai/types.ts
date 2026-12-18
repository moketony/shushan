// ─────────────────────────────────────────
// AI 适配器 — 公共类型定义
// ─────────────────────────────────────────

import type { AIFormat, Quote, GradedContent } from '@/types';

/** AI 生成请求 */
export interface AiGenerateRequest {
  /** 用户粘贴的源素材文本 */
  sourceMaterial: string;
  /** 需要生成的内容类型（默认全部） */
  formats?: AIFormat[];
  /** 额外上下文提示 */
  context?: string;
}

/** AI 生成结果 — 对应 Resource 的字段 */
export interface AiGenerateResult {
  /** 典籍名称（如「论语精解」） */
  title: string;
  /** 经典书名（如「论语」） */
  classic_name: string;
  /** 副标题 */
  subtitle: string;
  /** 作者 */
  author: string;
  /** 朝代 */
  dynasty: string;
  /** 描述 */
  description: string;
  /** 标签 */
  tags: string[];
  /** 白话译文 */
  vernacular_text: string | null;
  /** 精华摘要（markdown） */
  summary_text: string | null;
  /** 分级阅读 */
  graded_content: GradedContent | null;
  /** 金句摘录 */
  quotes: Quote[] | null;
  /** 难句解析 */
  annotation_text: string | null;
  /** 思维导图描述文本（可后续生成图片） */
  mindmap_outline: string | null;
  /** 建议的积分消耗 */
  suggested_points: number;
  /** 建议的阅读时长（分钟） */
  suggested_reading_time: number;
}

/** LLM 适配器接口 */
export interface ILlmAdapter {
  /** 适配器名称 */
  readonly name: string;
  /** 是否可用（例如检查 API Key） */
  isAvailable(): boolean;
  /** 根据素材生成内容 */
  generate(request: AiGenerateRequest): Promise<AiGenerateResult>;
}

/** 适配器配置 */
export interface LlmAdapterConfig {
  /** API endpoint（兼容 OpenAI 格式） */
  apiEndpoint?: string;
  /** API Key */
  apiKey?: string;
  /** 模型名称 */
  model?: string;
  /** 最大 token */
  maxTokens?: number;
  /** 温度 */
  temperature?: number;
}
