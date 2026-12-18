// ─────────────────────────────────────────
// AI 适配器 — 工厂函数
// 根据环境变量自动选择适配器
// ─────────────────────────────────────────

import type { ILlmAdapter } from './types';
import { MockLlmAdapter } from './mock-adapter';
import { OpenAiAdapter } from './openai-adapter';

/**
 * 创建 LLM 适配器实例
 *
 * 优先级：
 * 1. OPENAI_API_KEY → OpenAI 兼容适配器
 * 2. 无配置 → Mock 适配器（演示模式）
 */
export function createLlmAdapter(): ILlmAdapter {
  const apiKey = process.env.OPENAI_API_KEY;
  const apiEndpoint = process.env.OPENAI_API_ENDPOINT;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  if (apiKey) {
    console.log(`[AI] 使用 OpenAI 适配器 (model: ${model})`);
    return new OpenAiAdapter({
      apiKey,
      apiEndpoint,
      model,
    });
  }

  console.log('[AI] 使用 Mock 适配器（演示模式，设置 OPENAI_API_KEY 以启用真实 AI）');
  return new MockLlmAdapter();
}

/** 全局单例 */
let _adapter: ILlmAdapter | null = null;

export function getLlmAdapter(): ILlmAdapter {
  if (!_adapter) {
    _adapter = createLlmAdapter();
  }
  return _adapter;
}
