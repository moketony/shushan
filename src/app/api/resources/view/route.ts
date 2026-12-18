import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { resourceId, userId } = await request.json();

    if (!resourceId || !userId) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const supabase = await createClient();

    if (!supabase) {
      // Demo mode — silently succeed
      return NextResponse.json({ success: true });
    }

    // Increment view count
    const { error } = await supabase.rpc('increment_view', { resource_id: resourceId });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log view
    await supabase.from('view_logs').insert({
      user_id: userId,
      resource_id: resourceId,
      progress_percent: 0,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 });
  }
}
