'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [statusText, setStatusText] = useState('СИНХРОНИЗАЦИЯ СЕССИИ DISCORD...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function processUser(user: {
      id: string;
      user_metadata?: Record<string, any>;
      identities?: Array<{ id?: string }>;
    }) {
      if (!active) return;
      setStatusText('ПРОВЕРКА ДОПУСКА И ПРИВЯЗКА ЛИЧНОГО ДЕЛА...');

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

      if (!active) return;

      if (rpcError) {
        setErrorMsg(`Ошибка БД (${rpcError.code || 'RPC'}): ${rpcError.message}`);
        return;
      }

      const target = resolveRedirectPath(String(status || 'pending_screening'));
      window.location.href = target;
    }

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user) {
          processUser(session.user);
        }
      }
    );

    supabase.auth.getUser().then(({ data, error }) => {
      if (data?.user) {
        processUser(data.user);
      } else if (error) {
        // Ждём срабатывания onAuthStateChange после обмена кода
        setTimeout(async () => {
          const retry = await supabase.auth.getUser();
          if (retry.data?.user) {
            processUser(retry.data.user);
          } else if (active) {
            setErrorMsg(retry.error?.message || error.message || 'Сессия не получена');
          }
        }, 2500);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
      <div className="border border-[#C9A84C]/30 bg-[#14171D] p-6 rounded-sm text-center space-y-4 max-w-sm w-full">
        {errorMsg ? (
          <>
            <div className="text-xs font-mono uppercase tracking-wider text-[#E06C6C]">
              СБОЙ АВТОРИЗАЦИИ
            </div>
            <p className="text-xs text-[#9A9890] break-words">{errorMsg}</p>
            <a
              href="/login"
              className="inline-block bg-[#C9A84C] text-[#0D0F12] font-bold text-xs font-mono uppercase px-4 py-2 rounded-sm"
            >
              ВЕРНУТЬСЯ НА ЭКРАН ВХОДА
            </a>
          </>
        ) : (
          <>
            <div className="h-2.5 w-2.5 rounded-full bg-[#C9A84C] animate-pulse mx-auto" />
            <div className="text-xs font-mono uppercase tracking-widest text-[#C9A84C]">
              {statusText}
            </div>
          </>
        )}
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
