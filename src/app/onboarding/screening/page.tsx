import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ScreeningForm } from '@/components/onboarding/ScreeningForm';
import { SignOutButton } from '@/components/onboarding/SignOutButton';

export default async function ScreeningPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, onboarding_status, discord_username')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  if (profile.onboarding_status === 'blacklisted') {
    redirect('/onboarding/blacklisted');
  }

  if (profile.onboarding_status === 'approved_rookie') {
    redirect('/onboarding/register');
  }

  if (profile.onboarding_status === 'active_duty' || profile.onboarding_status === 'active_member') {
    redirect('/profile');
  }

  const { data: existingApp } = await supabase
    .from('rookie_applications')
    .select('id, status, created_at, review_comment')
    .eq('profile_id', profile.id)
    .eq('step', 1)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] px-4 py-6 sm:py-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="border border-[#C9A84C]/30 bg-[#14171D] p-5 rounded-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono tracking-widest uppercase text-[#C9A84C]">
              8-Й ОТО «ИМПЕРСКИЙ БЛОК» // СТУПЕНЬ 1
            </p>
            <h1 className="text-lg sm:text-xl font-bold tracking-wide text-[#E8E6E1] mt-1">
              ПЕРВИЧНЫЙ ФИЛЬТР КАНДИДАТА
            </h1>
          </div>
          <SignOutButton />
        </header>

        {existingApp && existingApp.status === 'pending' ? (
          <div className="border border-[#C9A84C]/40 bg-[#14171D] p-6 rounded-sm space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C9A84C] animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#C9A84C]">
                СТАТУС: НА РАССМОТРЕНИИ В ИСО / ИСИ
              </span>
            </div>
            <p className="text-sm text-[#9A9890] leading-relaxed">
              Ваша первичная анкета зарегистрирована в системе АСС «СКИПЕТР».
              Ожидайте проверки инструкторским составом. После одобрения вам
              откроется доступ к «Справочнику» и подаче рапорта на обучение.
            </p>
            <div className="pt-2 border-t border-white/5 text-xs font-mono text-[#6E6C65]">
              УЧЁТНАЯ ЗАПИСЬ DISCORD: {profile.discord_username || 'НЕ УКАЗАНА'}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {existingApp && existingApp.status === 'rejected' && (
              <div className="border border-[#A63A3A]/60 bg-[#A63A3A]/10 p-4 rounded-sm space-y-1">
                <p className="text-xs font-mono uppercase text-[#E06C6C]">
                  ПРЕДЫДУЩАЯ АНКЕТА ОТКЛОНЕНА ИНСТРУКТОРОМ
                </p>
                {existingApp.review_comment && (
                  <p className="text-xs text-[#E8E6E1]/80">
                    Причина: {existingApp.review_comment}
                  </p>
                )}
              </div>
            )}

            <ScreeningForm
              profileId={profile.id}
              discordUsername={profile.discord_username || ''}
            />
          </div>
        )}
      </div>
    </div>
  );
}
