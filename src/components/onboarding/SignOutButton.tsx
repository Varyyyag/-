'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className="inline-flex items-center gap-2 border border-white/15 hover:border-[#A63A3A] bg-[#0D0F12] px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#9A9890] hover:text-[#E06C6C] rounded-sm transition-colors disabled:opacity-50"
    >
      <LogOut className="h-3.5 w-3.5" />
      <span>{loading ? 'ВЫХОД...' : 'ЗАВЕРШИТЬ СЕССИЮ'}</span>
    </button>
  );
}
