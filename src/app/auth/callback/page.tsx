'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [statusText, setStatusText] = useState('СИНХРОНИЗАЦИЯ СЕССИИ DISCORD...');

  useEffect(() => {
    let active = true;

    async function completeAuth() {
      const supabase = createClient();

      // 1. Если в URL есть ?code=... — обмениваем его на сессию в браузере
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }

      // 2. Получаем активную сессию (подхватывает как code, так и #access_token из hash)
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        await new Promise((r) => setTimeout(r, 800));
        const retry = await supabase.auth.getSession();
        if (!retry.data.session?.user) {
          if (active) router.replace('/login?error=session_missing');
          return;
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (active) router.replace('/login?error=user_missing');
        return;
      }

      if (active) setStatusText('ПРОВЕРКА ДОПУСКА И ПРИВЯЗКА ЛИЧНОГО ДЕЛА...');

      const discordId =
        user.user_metadata?.provider_id ||
        user.user_metadata?.sub ||
        user.identities?.[0]?.id ||
        '';

      const discordUsername =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.user_metadata?.custom_claims?.global_name ||
        'Боец';

      const discordAvatar = user.user_metadata?.avatar_url || null;

      const { data: status, error: rpcError } = await supabase.rpc(
        'sync_discord_profile',
        {
          p_discord_id: discordId,
          p_discord_username: discordUsername,
          p_discord_avatar: discordAvatar,
        }
      );

      if (rpcError) {
        if (active) {
          router.replace(
            `/login?error=db_${encodeURIComponent(rpcError.code || 'rpc')}`
          );
        }
        return;
      }

      const target = resolveRedirectPath(String(status || 'pending_screening'));
      if (active) {
        router.replace(target);
        router.refresh();
      }
    }

    completeAuth();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
      <div className="border border-[#C9A84C]/30 bg-[#14171D] p-6 rounded-sm text-center space-y-3 max-w-sm w-full">
        <div className="h-2.5 w-2.5 rounded-full bg-[#C9A84C] animate-pulse mx-auto" />
        <div className="text-xs font-mono uppercase tracking-widest text-[#C9A84C]">
          {statusText}
        </div>
      </div>
    </div>
  );
}

function resolveRedirectPath(status: string): string {
  switch (status) {
    case 'blacklisted':
      return '/onboarding/blacklisted';
    case 'pending_screening':
    case 'rejected_screening':
      return '/onboarding/screening';
    case 'approved_rookie':
    case 'in_training_kmb':
      return '/onboarding/register';
    case 'active_duty':
      return '/profile';
    default:
      return '/onboarding/screening';
  }
}
