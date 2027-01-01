import React from 'react';
import { redirect } from 'next/navigation';
import { ShieldAlert, Ban } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { SignOutButton } from '@/components/onboarding/SignOutButton';

export default async function BlacklistedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('discord_id, discord_username, onboarding_status')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) redirect('/login');
  if (profile.onboarding_status !== 'blacklisted') {
    redirect('/profile');
  }

  const { data: banRecord } = await supabase
    .from('blacklist_registry')
    .select('*')
    .eq('discord_id', profile.discord_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <TacticalCard className="w-full max-w-lg p-6 sm:p-8" alertPulse>
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[4px] border border-[#E74C3C]/50 bg-[#E74C3C]/10">
            <ShieldAlert className="h-9 w-9 text-[#E74C3C]" strokeWidth={1.5} />
