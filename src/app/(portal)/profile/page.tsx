import React from 'react';
import { redirect } from 'next/navigation';
import { ShieldCheck, Radio } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TacticalCard } from '@/components/ui/TacticalCard';
import type { SoldierProfile } from '@/types/database';

export default async function ProfilePlaceholderPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data } = await supabase
    .from('profiles')
    .select('*, ranks(*)')
    .eq('auth_user_id', user.id)
    .single();

  const profile = data as SoldierProfile | null;
  if (!profile) redirect('/login');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
            Личное дело военнослужащего
          </h1>
          <p className="text-xs font-mono text-[#8E929B]">
            УЗЕЛ СВЯЗИ // АВТОРИЗАЦИЯ ПОДТВЕРЖДЕНА
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-[4px] border border-[#2ECC71]/40 bg-[#2ECC71]/10 px-2.5 py-1 font-mono text-xs text-[#2ECC71]">
          <Radio className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>ONLINE</span>
        </span>
      </div>

      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <ShieldCheck className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          <div>
            <div className="font-mono text-xs text-[#C5A059]">
              ЖЕТОН: {profile.badge_number} • Л/Д №{profile.personal_file_num}
            </div>
            <div className="text-lg font-bold uppercase tracking-wider text-[#F2F2F2]">
              {profile.callsign} ({profile.game_fio})
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-[4px] bg-[#1E2128] p-3 border border-[#C5A059]/15">
            <div className="text-[#8E929B]">ВОИНСКОЕ ЗВАНИЕ</div>
            <div className="mt-1 font-semibold text-[#DFC07A]">
              {profile.ranks?.name}
            </div>
          </div>
          <div className="rounded-[4px] bg-[#1E2128] p-3 border border-[#C5A059]/15">
            <div className="text-[#8E929B]">СОЕДИНЕНИЕ</div>
            <div className="mt-1 font-semibold text-[#F2F2F2]">
              {profile.department_code}
            </div>
          </div>
          <div className="rounded-[4px] bg-[#1E2128] p-3 border border-[#C5A059]/15">
            <div className="text-[#8E929B]">ДОЛЖНОСТЬ</div>
            <div className="mt-1 font-semibold text-[#F2F2F2]">
              {profile.primary_position}
            </div>
          </div>
        </div>
      </TacticalCard>
    </div>
  );
}
