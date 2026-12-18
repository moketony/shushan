import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { resourceId } = await request.json();

    if (!resourceId) {
      return NextResponse.json({ error: '缺少资源ID' }, { status: 400 });
    }

    const supabase = await createClient();

    if (!supabase) {
      // Demo mode — silently succeed
      return NextResponse.json({ success: true });
    }

    const { error } = await supabase.rpc('increment_view', { resource_id: resourceId });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 });
  }
}
