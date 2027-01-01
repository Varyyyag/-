import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PortalShell } from '@/components/shell/PortalShell';
import type { SoldierProfile, PublicAlertStatus } from '@/types/database';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*, ranks(*)')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  const profile = profileData as SoldierProfile | null;

  if (!profile) {
    redirect('/auth/callback?sync=1');
  }

  if (profile.onboarding_status === 'blacklisted') {
    redirect('/onboarding/blacklisted');
  }

  if (
    profile.onboarding_status === 'pending_screening' ||
    profile.onboarding_status === 'rejected_screening'
  ) {
    redirect('/onboarding/screening');
  }

  if (
    profile.onboarding_status === 'approved_rookie' ||
    profile.onboarding_status === 'in_training_kmb'
  ) {
    redirect('/onboarding/register');
  }

  const { data: alertData } = await supabase
    .from('public_alert_status')
    .select('*')
    .maybeSingle();

  const alertStatus = alertData as PublicAlertStatus | null;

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
