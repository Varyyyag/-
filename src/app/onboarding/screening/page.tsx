import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ScreeningForm } from '@/components/onboarding/ScreeningForm';

export default async function ScreeningPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, discord_username, onboarding_status')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) redirect('/login');
