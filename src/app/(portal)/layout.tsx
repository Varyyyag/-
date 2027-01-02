'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PortalShell } from '@/components/shell/PortalShell';
import type { SoldierProfile, PublicAlertStatus } from '@/types/database';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [profile, setProfile] = useState<SoldierProfile | null>(null);
  const [alertStatus, setAlertStatus] = useState<PublicAlertStatus | null>(null);

  useEffect(() => {
    let active = true;

    async function initPortal() {
      try {
        const supabase = createClient();
        const { data: userData, error: userErr } = await supabase.auth.getUser();

        if (userErr || !userData?.user) {
          if (active) router.replace('/login');
          return;
        }

        const { data: profileData, error: profErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('auth_user_id', userData.user.id)
          .maybeSingle();

        if (profErr) {
          if (active) setErrorMsg(`Ошибка БД (${profErr.code}): ${profErr.message}`);
          return;
        }

        const resolvedProfile = profileData as any;

        if (!resolvedProfile) {
          if (active) setErrorMsg(`Профиль для ${userData.user.id} не найден`);
          return;
        }

        if (resolvedProfile.onboarding_status === 'blacklisted') {
          if (active) router.replace('/onboarding/blacklisted');
          return;
        }

        if (
          resolvedProfile.onboarding_status === 'pending_screening' ||
          resolvedProfile.onboarding_status === 'rejected_screening'
        ) {
          if (active) router.replace('/onboarding/screening');
          return;
        }

        if (resolvedProfile.onboarding_status === 'approved_rookie') {
          if (active) router.replace('/onboarding/register');
          return;
        }

        // Если курсант на КМБ зашёл в штаб (/hq), направляем его на учебный сервер ИСИ (/unit)
        if (resolvedProfile.onboarding_status === 'in_training_kmb' && pathname === '/hq') {
          if (active) router.replace('/unit');
          return;
        }

        const [{ data: alertData }, { data: rankData }] = await Promise.all([
          supabase.from('public_alert_status').select('*').maybeSingle(),
          supabase
            .from('ranks')
            .select('*')
            .eq('rank_order', Number(resolvedProfile.rank_id ?? 0))
            .maybeSingle(),
        ]);

        if (rankData) {
          resolvedProfile.ranks = {
            ...rankData,
            title: rankData.name || rankData.title,
          };
        } else if (Number(resolvedProfile.rank_id ?? 0) === 0) {
          resolvedProfile.ranks = {
            rank_order: 0,
            name: 'Курсант',
            title: 'Курсант',
          };
        }

        if (active) {
          setProfile(resolvedProfile as SoldierProfile);
          setAlertStatus((alertData as PublicAlertStatus | null) || null);
          setLoading(false);
        }
      } catch (e: any) {
        if (active) setErrorMsg(e?.message || 'Сбой загрузки портала');
      }
    }

    initPortal();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
        <div className="border border-[#A63A3A] bg-[#14171D] p-6 rounded-sm text-center space-y-4 max-w-sm w-full">
          <div className="text-xs font-mono uppercase tracking-wider text-[#E06C6C]">
            СТАТУС КОНТУРА
          </div>
          <p className="text-xs text-[#9A9890] break-words">{errorMsg}</p>
          <a
            href="/login"
            className="inline-block bg-[#C9A84C] text-[#0D0F12] font-bold text-xs font-mono uppercase px-4 py-2 rounded-sm"
          >
            НА ЭКРАН ВХОДА
          </a>
        </div>
      </div>
    );
  }

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
        <div className="border border-[#C9A84C]/30 bg-[#14171D] p-6 rounded-sm text-center space-y-3 max-w-sm w-full">
          <div className="h-2.5 w-2.5 rounded-full bg-[#C9A84C] animate-pulse mx-auto" />
          <div className="text-xs font-mono uppercase tracking-widest text-[#C9A84C]">
            ЗАГРУЗКА ШТАБНОГО КОНТУРА ИГШ...
          </div>
        </div>
      </div>
    );
  }

  const hasCommandAccess =
    profile.department_code === 'ИГШ' ||
    profile.department_code === 'ИСБ' ||
    profile.department_code === 'ИСИ' ||
    profile.department_code === 'ИСО' ||
    profile.attached_service === 'ИСИ' ||
    profile.attached_service === 'ИСО' ||
    profile.rank_id >= 8;

  const hasCmsAccess =
    profile.is_cms_admin ||
    profile.department_code === 'ИГШ' ||
    profile.rank_id >= 9;

  return (
    <PortalShell
      profile={profile}
      alertStatus={alertStatus}
      hasCommandAccess={hasCommandAccess}
      hasCmsAccess={hasCmsAccess}
    >
      {children}
    </PortalShell>
  );
}
