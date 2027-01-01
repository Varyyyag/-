'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
      onClick={handleLogout}
      className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#8E929B] transition-colors hover:border-[#E74C3C]/50 hover:text-[#E74C3C] active:scale-[0.98]"
    >
      <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
      <span>ЗАВЕРШИТЬ СЕССИЮ DISCORD</span>
    </button>
  );
}
import { LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
