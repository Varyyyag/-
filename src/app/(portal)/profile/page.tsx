'use client';

import React, { useEffect, useState } from 'react';
import { Shield, Award, CheckCircle2, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

export default function ProfilePage() {
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [rankTitle, setRankTitle] = useState<string>('Главнокомандующий');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (!prof || !active) return;

      setProfile(prof);

      if (prof.rank_id) {
        const { data: rankRow } = await supabase
          .from('ranks')
          .select('title')
          .eq('id', prof.rank_id)
          .maybeSingle();

        if (rankRow?.title && active) {
          setRankTitle(rankRow.title);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  if (!profile) {
    return (
      <div className="p-6 text-center font-mono text-xs uppercase tracking-widest text-[#C9A84C]">
        ЗАГРУЗКА ЛИЧНОГО ДЕЛА...
      </div>
    );
  }

  const personalNumber =
    profile.service_number ||
    profile.personal_number ||
    profile.military_id ||
    'ИГШ-001';

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/50 bg-[#121316]">
              <Shield className="h-9 w-9 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#C5A059]">
                <span>ЛИЧНЫЙ НОМЕР: {personalNumber}</span>
                <span className="text-[#2ECC71]">● В СТРОЮ</span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                {profile.callsign || 'Север'}
              </h1>
              <p className="text-xs text-[#8E929B]">
                {profile.game_fio || 'Главнокомандующий 8-го ОТО «Имперский блок»'}
              </p>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3.5 py-2 font-mono text-xs text-[#2ECC71] flex items-center gap-2 self-start">
            <UserCheck className="h-4 w-4" strokeWidth={1.5} />
            <span>DISCORD ПРИВЯЗАН</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ВОИНСКОЕ ЗВАНИЕ
            </div>
            <div className="mt-1 flex items-center gap-1.5 font-bold text-[#DFC07A]">
              <Award className="h-4 w-4 text-[#C5A059]" strokeWidth={1.5} />
              <span>{rankTitle}</span>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ПОДРАЗДЕЛЕНИЕ / ОРГАН
            </div>
            <div className="mt-1 font-bold text-[#F2F2F2]">
              {profile.department_code || 'ИГШ'}
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ДОЛЖНОСТЬ / ВУС
            </div>
            <div className="mt-1 font-bold text-[#F2F2F2]">
              {profile.position_title || profile.vus_code || 'Главнокомандующий'}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-[4px] border border-[#C5A059]/20 bg-[#1E2128] p-3.5 text-xs text-[#8E929B]">
          <CheckCircle2 className="h-4 w-4 text-[#2ECC71] shrink-0" strokeWidth={1.5} />
          <span>
            Базовый каркас и Модуль 0 активны. Личное дело синхронизировано с Discord ID{' '}
            <span className="font-mono text-[#F2F2F2]">{profile.discord_id}</span>.
          </span>
        </div>
      </TacticalCard>
    </div>
  );
}
