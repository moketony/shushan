// ─────────────────────────────────────────
// AI 适配器 — OpenAI 兼容适配器
// 支持 OpenAI / DeepSeek / 通义千问 等兼容接口
// ─────────────────────────────────────────

import type {
  ILlmAdapter,
  AiGenerateRequest,
  AiGenerateResult,
  LlmAdapterConfig,
} from './types';

const SYSTEM_PROMPT = `你是一位专业的古籍研究学者和内容编辑。你的任务是根据用户提供的古籍原文素材，生成结构化的书籍内容。

请严格按照以下 JSON 格式返回（不要添加 markdown 代码块标记，只返回纯 JSON）：

{
  "title": "典籍名称（如「论语精解」）",
  "classic_name": "经典书名（如「论语」）",
  "subtitle": "副标题（一句话概括精髓）",
  "author": "作者",
  "dynasty": "朝代",
  "description": "详细描述（200-500字，介绍本书内容和价值）",
  "tags": ["标签1", "标签2", ...],
  "vernacular_text": "白话译文（markdown格式，包含原文和白话对照）",
  "summary_text": "精华摘要（markdown格式，提炼核心要点）",
  "graded_content": {
    "L1": "入门版内容（适合初学者，语言通俗）",
    "L2": "进阶版内容（适合有一定基础的读者）",
    "L3": "深度版内容（适合研究者，包含学术视角）"
  },
  "quotes": [
    { "text": "原文金句", "translation": "白话翻译" }
  ],
  "annotation_text": "难句解析（markdown格式，针对疑难句子的详细注解）",
  "mindmap_outline": "思维导图大纲（层级结构）",
  "suggested_points": 30,
  "suggested_reading_time": 60
}

要求：
1. 所有文字使用中文
2. 内容准确、有深度，符合学术规范
3. 分级阅读的三个版本要有明显的难度递进
4. 金句至少 3-5 条
5. 白话译文要忠实原文，同时通俗易懂`;

const SYSTEM_PROMPT_LIGHT = `你是一位专业的古籍研究学者。请根据用户提供的古籍原文素材，生成结构化的 JSON 数据。

返回格式（纯 JSON，不要 markdown 标记）：
{
  "title": "书名", "classic_name": "经典书名", "subtitle": "副标题",
  "author": "作者", "dynasty": "朝代",
  "description": "书籍描述(200-500字)",
  "tags": ["标签..."],
  "vernacular_text": "白话译文(markdown)",
  "summary_text": "精华摘要(markdown)",
  "graded_content": {"L1":"入门","L2":"进阶","L3":"深度"},
  "quotes": [{"text":"原文","translation":"译文"}],
  "annotation_text": "难句解析(markdown)",
  "mindmap_outline": "思维导图大纲",
  "suggested_points": 30,
  "suggested_reading_time": 60
}`;

export class OpenAiAdapter implements ILlmAdapter {
  readonly name = 'openai';
  private config: Required<Pick<LlmAdapterConfig, 'apiEndpoint' | 'apiKey' | 'model'>> & Pick<LlmAdapterConfig, 'maxTokens' | 'temperature'>;

  constructor(config: LlmAdapterConfig) {
    this.config = {
      apiEndpoint: config.apiEndpoint || 'https://api.openai.com/v1/chat/completions',
      apiKey: config.apiKey || '',
      model: config.model || 'gpt-4o-mini',
      maxTokens: config.maxTokens || 4096,
      temperature: config.temperature ?? 0.7,
    };
  }

  isAvailable(): boolean {
    return Boolean(this.config.apiKey);
  }

  async generate(request: AiGenerateRequest): Promise<AiGenerateResult> {
    if (!this.config.apiKey) {
      throw new Error('OpenAI API Key 未配置，请在环境变量中设置 OPENAI_API_KEY');
    }

    const isLongMaterial = request.sourceMaterial.length > 2000;
    const systemPrompt = isLongMaterial ? SYSTEM_PROMPT_LIGHT : SYSTEM_PROMPT;

    const userMessage = isLongMaterial
      ? `以下是要加工的素材（共 ${request.sourceMaterial.length} 字）：\n\n${request.sourceMaterial.slice(0, 4000)}`
      : `以下是要加工的素材：\n\n${request.sourceMaterial}`;

    const response = await fetch(this.config.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        response_format: { type: 'json_object' }, // 强制 JSON 输出（OpenAI 支持）
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`LLM API 调用失败 (${response.status}): ${errorText.slice(0, 200)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('LLM 返回内容为空');
    }

    return this.parseResponse(content);
  }

  /** 解析 LLM 返回的 JSON */
  private parseResponse(raw: string): AiGenerateResult {
    // 尝试清理可能的 markdown 代码块
    let json = raw.trim();
    if (json.startsWith('```json')) {
      json = json.slice(7);
    } else if (json.startsWith('```')) {
      json = json.slice(3);
    }
    if (json.endsWith('```')) {
      json = json.slice(0, -3);
    }
    json = json.trim();

    const parsed = JSON.parse(json);

    return {
      title: parsed.title || '',
      classic_name: parsed.classic_name || '',
      subtitle: parsed.subtitle || '',
      author: parsed.author || '',
      dynasty: parsed.dynasty || '',
      description: parsed.description || '',
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      vernacular_text: parsed.vernacular_text || null,
      summary_text: parsed.summary_text || null,
      graded_content: parsed.graded_content || null,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : null,
      annotation_text: parsed.annotation_text || null,
      mindmap_outline: parsed.mindmap_outline || null,
      suggested_points: Number(parsed.suggested_points) || 20,
      suggested_reading_time: Number(parsed.suggested_reading_time) || 45,
    };
  }
}
