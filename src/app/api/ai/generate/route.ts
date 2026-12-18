// ─────────────────────────────────────────
// POST /api/ai/generate — AI 智能生成书籍内容
// ─────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server';
import { getLlmAdapter } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sourceMaterial, formats, context } = body;

    if (!sourceMaterial || typeof sourceMaterial !== 'string') {
      return NextResponse.json(
        { error: '缺少必要参数 sourceMaterial' },
        { status: 400 }
      );
    }

    if (sourceMaterial.trim().length < 10) {
      return NextResponse.json(
        { error: '素材内容过短，请至少输入 10 个字符' },
        { status: 400 }
      );
    }

    const adapter = getLlmAdapter();

    console.log(`[AI/API] 开始生成，素材长度: ${sourceMaterial.length} 字，适配器: ${adapter.name}`);

    const result = await adapter.generate({
      sourceMaterial,
      formats,
      context,
    });

    console.log(`[AI/API] 生成完成，标题: "${result.title}"`);

    return NextResponse.json({
      success: true,
      data: result,
      adapter: adapter.name,
    });
  } catch (error) {
    console.error('[AI/API] 生成失败:', error);
    const message = error instanceof Error ? error.message : '未知错误';
    return NextResponse.json(
      { error: `AI 生成失败: ${message}` },
      { status: 500 }
    );
  }
}
