'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { StaffRegistry, type RankItem } from '@/components/staff/StaffRegistry';

export default function StaffPage() {
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<Record<string, any>[]>([]);
  const [ranks, setRanks] = useState<RankItem[]>([]);

  useEffect(() => {
    let active = true;

    async function loadStaff() {
      const supabase = createClient();

      const [profilesRes, ranksRes] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('ranks').select('id, title').order('id', { ascending: true }),
      ]);

      if (!active) return;

      setProfiles(profilesRes.data || []);
      setRanks((ranksRes.data as RankItem[]) || []);
      setLoading(false);
    }

    loadStaff();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА СТРОЕВОГО РЕЕСТРА 8-ГО ОТО...
      </div>
    );
  }

  return <StaffRegistry profiles={profiles} ranks={ranks} />;
}
