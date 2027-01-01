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
  const [profile, setProfile] = useState<SoldierProfile | null>(null);
  const [alertStatus, setAlertStatus] = useState<PublicAlertStatus | null>(null);

  useEffect(() => {
    let active = true;

    async function initPortal() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        if (active) router.replace('/login');
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*, ranks(*)')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      let resolvedProfile = profileData as SoldierProfile | null;

      if (!resolvedProfile) {
        const { data: fallbackData } = await supabase
          .from('profiles')
          .select('*')
          .eq('auth_user_id', session.user.id)
          .maybeSingle();
        resolvedProfile = fallbackData as SoldierProfile | null;
      }

      if (!resolvedProfile) {
        if (active) router.replace('/auth/callback');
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

      if (
        resolvedProfile.onboarding_status === 'approved_rookie' ||
        resolvedProfile.onboarding_status === 'in_training_kmb'
      ) {
        if (active) router.replace('/onboarding/register');
        return;
      }

      const { data: alertData } = await supabase
        .from('public_alert_status')
        .select('*')
        .maybeSingle();

      if (active) {
        setProfile(resolvedProfile);
        setAlertStatus((alertData as PublicAlertStatus | null) || null);
        setLoading(false);
      }
    }

    initPortal();
    return () => {
      active = false;
    };
  }, [router]);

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
