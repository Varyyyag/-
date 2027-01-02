import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { RegisterPortal } from '@/components/onboarding/RegisterPortal';
import { SignOutButton } from '@/components/onboarding/SignOutButton';

export default async function RegisterPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) redirect('/login');
  if (profile.onboarding_status === 'blacklisted') redirect('/onboarding/blacklisted');
  if (profile.onboarding_status === 'active_duty' || profile.onboarding_status === 'active') redirect('/profile');
  if (profile.onboarding_status !== 'approved_rookie') redirect('/onboarding/screening');

  const [{ data: step2App }, { data: libraryDocs }] = await Promise.all([
    supabase
      .from('rookie_applications')
      .select('*')
      .eq('profile_id', profile.id)
      .eq('step', 2)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('documents_library')
      .select('id, code, category, title, doc_url, content')
      .order('created_at', { ascending: false }),
  ]);

  return (
    <div className="min-h-screen bg-[#121316] text-[#F2F2F2] px-4 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-[#C5A059]/30 bg-[#181A1F] p-5 rounded-[4px]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C5A059]">
              КОНТУР C4ISR // 8-Й ОТО «ИМПЕРСКИЙ БЛОК»
            </div>
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide mt-1">
              СТУПЕНЬ 2: СПРАВОЧНИК НОВОБРАНЦА И РАПОРТ НА ОБУЧЕНИЕ
            </h1>
          </div>
          <SignOutButton />
        </div>

        <RegisterPortal
          profileId={profile.id}
          discordUsername={profile.discord_username || user.email || 'Кандидат'}
          existingApplication={step2App}
          libraryDocs={libraryDocs || []}
        />
      </div>
    </div>
  );
}
