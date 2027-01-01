import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/onboarding/SignOutButton';

export default async function BlacklistedPage() {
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
  if (profile.onboarding_status !== 'blacklisted') redirect('/profile');

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#E8E6E1] flex items-center justify-center px-4">
      <div className="max-w-lg w-full border border-[#A63A3A] bg-[#14171D] p-6 rounded-sm space-y-4">
        <div className="text-xs font-mono uppercase tracking-widest text-[#E06C6C]">
          ДОСТУП ЗАБЛОКИРОВАН // КОНТУР БЕЗОПАСНОСТИ 8-ГО ОТО
        </div>
        <h1 className="text-xl font-bold uppercase text-[#E8E6E1]">
          Учётная запись внесена в Чёрный список
        </h1>
        <p className="text-sm text-[#9A9890] leading-relaxed">
          Регистрация и доступ к информационной системе 8-го ОТО «Имперский блок» для данного аккаунта ограничены решением командования.
        </p>
        <div className="pt-2">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
