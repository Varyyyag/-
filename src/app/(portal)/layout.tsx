'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PortalShell } from '@/components/shell/PortalShell';
import type { SoldierProfile, PublicAlertStatus } from '@/types/database';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [profile, setProfile] = useState<SoldierProfile | null>(null);
  const [alertStatus, setAlertStatus] = useState<PublicAlertStatus | null>(null);

  useEffect(() => {
    let active = true;

    const failTimer = setTimeout(() => {
      if (active && loading) {
        setErrorMsg('Таймаут соединения с базой данных. Нажмите кнопку ниже для сброса кэша.');
      }
    }, 6000);

    async function initPortal() {
      try {
        const supabase = createClient();
        const { data: userData, error: userErr } = await supabase.auth.getUser();

        if (userErr || !userData?.user) {
          clearTimeout(failTimer);
          if (active) router.replace('/login');
          return;
        }

        const { data: profileData, error: profErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('auth_user_id', userData.user.id)
          .maybeSingle();

        if (profErr) {
          clearTimeout(failTimer);
          if (active) setErrorMsg(`Ошибка БД (${profErr.code}): ${profErr.message}`);
          return;
        }

        const resolvedProfile = profileData as SoldierProfile | null;

        if (!resolvedProfile) {
          clearTimeout(failTimer);
          if (active) setErrorMsg(`Профиль для ${userData.user.id} не найден`);
          return;
        }

        if (resolvedProfile.onboarding_status === 'blacklisted') {
          clearTimeout(failTimer);
          if (active) router.replace('/onboarding/blacklisted');
          return;
        }

        if (
          resolvedProfile.onboarding_status === 'pending_screening' ||
          resolvedProfile.onboarding_status === 'rejected_screening'
        ) {
          clearTimeout(failTimer);
          if (active) router.replace('/onboarding/screening');
          return;
        }

        if (
          resolvedProfile.onboarding_status === 'approved_rookie' ||
          resolvedProfile.onboarding_status === 'in_training_kmb'
        ) {
          clearTimeout(failTimer);
          if (active) router.replace('/onboarding/register');
          return;
        }

        const [{ data: alertData }, { data: rankData }] = await Promise.all([
          supabase.from('public_alert_status').select('*').maybeSingle(),
          supabase
            .from('ranks')
            .select('*')
            .eq('rank_order', Number(resolvedProfile.rank_id ?? 1))
            .maybeSingle(),
        ]);

        if (rankData) {
          (resolvedProfile as any).ranks = {
            ...rankData,
            title: rankData.name || rankData.title,
          };
        }

        clearTimeout(failTimer);
        if (active) {
          setProfile(resolvedProfile);
          setAlertStatus((alertData as PublicAlertStatus | null) || null);
          setLoading(false);
        }
      } catch (e: any) {
        clearTimeout(failTimer);
        if (active) setErrorMsg(e?.message || 'Сбой загрузки портала');
      }
    }

    initPortal();
    return () => {
      active = false;
      clearTimeout(failTimer);
    };
  }, [router]);

  const handleResetCache = async () => {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) await r.unregister();
    }
    window.location.href = '/login';
  };

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
        <div className="border border-[#A63A3A] bg-[#14171D] p-6 rounded-sm text-center space-y-4 max-w-sm w-full">
          <div className="text-xs font-mono uppercase tracking-wider text-[#E06C6C]">
            СТАТУС КОНТУРА
          </div>
          <p className="text-xs text-[#9A9890] break-words">{errorMsg}</p>
          <button
            type="button"
            onClick={handleResetCache}
            className="w-full bg-[#C9A84C] text-[#0D0F12] font-bold text-xs font-mono uppercase px-4 py-2.5 rounded-sm"
          >
            СБРОСИТЬ КЭШ И ВОЙТИ ЗАНОВО
          </button>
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
