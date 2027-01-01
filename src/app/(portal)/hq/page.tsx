'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { StaffRegistry } from '@/components/staff/StaffRegistry';

export default function HqPage() {
  const [loading, setLoading] = useState(true);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [ranks, setRanks] = useState<any[]>([]);
  const [alertStatus, setAlertStatus] = useState<any>(null);
  const [assemblies, setAssemblies] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    async function loadHq() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [myRes, profRes, rankRes, alertRes, asmRes, attRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('auth_user_id', user.id).maybeSingle(),
        supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
        supabase.from('ranks').select('*').order('rank_order', { ascending: true }),
        supabase.from('public_alert_status').select('*').maybeSingle(),
        supabase.from('military_assemblies').select('*').order('scheduled_at', { ascending: false }),
        supabase.from('assembly_attendance').select('*'),
      ]);

      if (!active) return;

      setCurrentProfile(myRes.data || null);
      setProfiles(profRes.data || []);
      setRanks(rankRes.data || []);
      setAlertStatus(alertRes.data || null);
      setAssemblies(asmRes.data || []);
      setAttendance(attRes.data || []);
      setLoading(false);
    }

    loadHq();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !currentProfile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА РЕЕСТРА ЛИЧНОГО СОСТАВА...
      </div>
    );
  }

  return (
    <StaffRegistry
      currentUserProfile={currentProfile}
      profiles={profiles}
      ranks={ranks}
      initialAlertStatus={alertStatus}
      initialAssemblies={assemblies}
      initialAttendance={attendance}
    />
  );
}
