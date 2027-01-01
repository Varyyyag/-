'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CommandCenter } from '@/components/command/CommandCenter';

export default function CommandPage() {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<Record<string, any> | null>(null);
  const [profiles, setProfiles] = useState<Record<string, any>[]>([]);
  const [applications, setApplications] = useState<Record<string, any>[]>([]);
  const [alertStatus, setAlertStatus] = useState<Record<string, any> | null>(null);
  const [ranks, setRanks] = useState<Record<string, any>[]>([]);

  useEffect(() => {
    let active = true;

    async function loadCommandData() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [meRes, profRes, appRes, alertRes, ranksRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('auth_user_id', user.id).maybeSingle(),
        supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
        supabase
          .from('rookie_applications')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('public_alert_status').select('*').maybeSingle(),
        supabase.from('ranks').select('*').order('id', { ascending: true }),
      ]);

      if (!active) return;

      setCurrentUser(meRes.data || null);
      setProfiles(profRes.data || []);
      setApplications(appRes.data || []);
      setAlertStatus(alertRes.data || null);
      setRanks(ranksRes.data || []);
      setLoading(false);
    }

    loadCommandData();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !currentUser) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ИНИЦИАЛИЗАЦИЯ ПУЛЬТА УПРАВЛЕНИЯ ИГШ...
      </div>
    );
  }

  return (
    <CommandCenter
      currentUserProfile={currentUser}
      initialProfiles={profiles}
      initialApplications={applications}
      initialAlertStatus={alertStatus}
      ranks={ranks}
    />
  );
}
