'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { MilpacDashboard } from '@/components/profile/MilpacDashboard';

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [rankInfo, setRankInfo] = useState<Record<string, any> | null>(null);
  const [awards, setAwards] = useState<Record<string, any>[]>([]);
  const [certificates, setCertificates] = useState<Record<string, any>[]>([]);
  const [disciplinary, setDisciplinary] = useState<Record<string, any>[]>([]);

  useEffect(() => {
    let active = true;

    async function loadMilpac() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (!prof || !active) return;

      const rankVal = Number(prof.rank_id ?? 1);

      const [rankRes, awardsRes, certsRes, discRes] = await Promise.all([
        supabase.from('ranks').select('*').eq('rank_order', rankVal).maybeSingle(),
        supabase
          .from('soldier_awards')
          .select('*')
          .eq('profile_id', prof.id)
          .order('awarded_at', { ascending: false }),
        supabase
          .from('soldier_certificates')
          .select('*')
          .eq('profile_id', prof.id)
          .order('issued_at', { ascending: false }),
        supabase
          .from('disciplinary_records')
          .select('*')
          .eq('profile_id', prof.id)
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      const resolvedRank = rankRes.data
        ? { ...rankRes.data, title: rankRes.data.name || rankRes.data.title }
        : { title: 'Генерал-майор' };

      setProfile(prof);
      setRankInfo(resolvedRank);
      setAwards(awardsRes.data || []);
      setCertificates(certsRes.data || []);
      setDisciplinary(discRes.data || []);
      setLoading(false);
    }

    loadMilpac();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА ЛИЧНОГО ДЕЛА (MILPAC)...
      </div>
    );
  }

  return (
    <MilpacDashboard
      profile={profile}
      rankInfo={rankInfo}
      awards={awards}
      certificates={certificates}
      disciplinary={disciplinary}
    />
  );
}
