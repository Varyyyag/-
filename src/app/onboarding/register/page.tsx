import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { RegisterPortal } from '@/components/onboarding/RegisterPortal';
import { SignOutButton } from '@/components/onboarding/SignOutButton';

export default async function RegisterPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  if (profile.onboarding_status === 'blacklisted') {
    redirect('/onboarding/blacklisted');
  }

  if (profile.onboarding_status === 'active') {
    redirect('/profile');
  }

  if (profile.onboarding_status !== 'approved_rookie') {
    redirect('/onboarding/screening');
  }

  const { data: step2App } = await supabase
    .from('rookie_applications')
