'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { mockGetCurrentUser } from '@/lib/mock-auth';
import { useAuthStore } from '@/stores';
import type { User } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try {
  supabase = createClient();
} catch {
  // Supabase not configured
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    if (!supabase) {
      // 无 Supabase → 尝试 mock 认证
      const mockUser = mockGetCurrentUser();
      setUser(mockUser);
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          setUser(profile as User);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          setUser(profile as User);
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [setUser, setLoading]);

  return <>{children}</>;
}
