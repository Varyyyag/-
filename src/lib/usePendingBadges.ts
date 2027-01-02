'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface PortalBadges {
  command: number;
  unit: number;
  docs: number;
}

export function usePendingBadges(
  profile: Record<string, any>,
  hasCommandAccess: boolean,
  pathname: string
): PortalBadges {
  const [badges, setBadges] = useState<PortalBadges>({
    command: 0,
    unit: 0,
    docs: 0,
  });

  useEffect(() => {
    let active = true;

    async function fetchCounts() {
      if (!profile?.id) return;
      const supabase = createClient();

      const isHighCommand =
        Boolean(profile.is_cms_admin) ||
        profile.department_code === 'ИГШ' ||
        Number(profile.rank_id ?? 0) >= 9;

      const isIsoOrHigh =
        isHighCommand ||
        profile.department_code === 'ИСО' ||
        profile.attached_service === 'ИСО';

      const isIsbOrHigh = isHighCommand || profile.department_code === 'ИСБ';

      const isIsiInstructor =
        isHighCommand ||
        profile.department_code === 'ИСИ' ||
        profile.attached_service === 'ИСИ' ||
        Number(profile.rank_id ?? 0) >= 8;

      const isUnitCmd =
        isHighCommand ||
        profile.department_code === 'ИСБ' ||
        Number(profile.rank_id ?? 0) >= 6;

      let commandCount = 0;
      let unitCount = 0;
      let docsCount = 0;

      // 1. Счётчик для Пульта управления (/command)
      if (hasCommandAccess) {
        const [appsRes, repsRes, compRes] = await Promise.all([
          isIsoOrHigh
            ? supabase
                .from('rookie_applications')
                .select('id', { count: 'exact', head: true })
                .eq('status', 'pending')
            : Promise.resolve({ count: 0 }),
          isHighCommand
            ? supabase
                .from('reports')
                .select('id', { count: 'exact', head: true })
                .eq('status', 'pending')
            : Promise.resolve({ count: 0 }),
          isIsbOrHigh
            ? supabase
                .from('isb_complaints')
                .select('id', { count: 'exact', head: true })
                .in('status', ['pending', 'open'])
            : Promise.resolve({ count: 0 }),
        ]);

        commandCount =
          (appsRes.count || 0) + (repsRes.count || 0) + (compRes.count || 0);
      }

      // 2. Счётчик для Контура соединения (/unit)
      if (isIsiInstructor) {
        const { count: openTickets } = await supabase
          .from('isi_tickets')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'open');
        unitCount += openTickets || 0;
      }

      if (isUnitCmd) {
        const q = supabase
          .from('unit_reports')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending');

        const { count: unitReps } =
          isHighCommand || profile.department_code === 'ИСБ'
            ? await q
            : await q.eq('dept_code', profile.department_code || '');

        unitCount += unitReps || 0;
      } else if (profile.onboarding_status === 'in_training_kmb') {
        const { data: myTickets } = await supabase
          .from('isi_tickets')
          .select('status, messages')
          .eq('cadet_id', profile.id)
          .neq('status', 'passed');

        if (myTickets?.length) {
          const hasReply = myTickets.some((t: any) => {
            const msgs = Array.isArray(t.messages) ? t.messages : [];
            const last = msgs[msgs.length - 1];
            return last && last.sender_id !== profile.id;
          });
          if (hasReply) unitCount += 1;
        }
      }

      // 3. Счётчик для Документов/Рапортов (/docs) — если есть ответ от штаба/ИСБ
      const [myRepsRes, myCompsRes] = await Promise.all([
        supabase
          .from('reports')
          .select('messages')
          .eq('author_id', profile.id)
          .eq('status', 'pending'),
        supabase
          .from('isb_complaints')
          .select('messages')
          .eq('author_id', profile.id)
          .in('status', ['pending', 'open']),
      ]);

      const allMyOpen = [
        ...(myRepsRes.data || []),
        ...(myCompsRes.data || []),
      ];

      for (const item of allMyOpen) {
        const msgs = Array.isArray(item.messages) ? item.messages : [];
        const last = msgs[msgs.length - 1];
        if (last && last.sender_id !== profile.id) {
          docsCount += 1;
        }
      }

      if (active) {
        setBadges({
          command: commandCount,
          unit: unitCount,
          docs: docsCount,
        });
      }
    }

    fetchCounts();
    const timer = setInterval(fetchCounts, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [profile, hasCommandAccess, pathname]);

  return badges;
}
