'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CommandCenter } from '@/components/command/CommandCenter';

export default function CommandPage() {
  const [loading, setLoading] = useState(true);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [ranks, setRanks] = useState<any[]>([]);
  const [alertStatus, setAlertStatus] = useState<any>(null);
  const [disciplinary, setDisciplinary] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    async function loadCommandData() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [myRes, profRes, appRes, rankRes, alertRes, discRes, compRes, repRes] =
        await Promise.all([
          supabase.from('profiles').select('*').eq('auth_user_id', user.id).maybeSingle(),
          supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
          supabase
            .from('rookie_applications')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase.from('ranks').select('*').order('rank_order', { ascending: true }),
          supabase.from('public_alert_status').select('*').maybeSingle(),
          supabase
            .from('disciplinary_records')
            .select('*, profiles(callsign, department_code)')
            .order('created_at', { ascending: false })
            .limit(25),
          supabase.from('isb_complaints').select('*').order('created_at', { ascending: false }).limit(25),
          supabase
            .from('reports')
            .select('*, profiles(callsign, department_code)')
            .order('created_at', { ascending: false })
            .limit(25),
        ]);

      if (!active) return;

      const profList = profRes.data || [];
      const enrichedApps = (appRes.data || []).map((a: any) => ({
        ...a,
        profiles: profList.find((p: any) => p.id === (a.applicant_id || a.profile_id)) || null,
      }));

      setCurrentProfile(myRes.data || null);
      setProfiles(profList);
      setApplications(enrichedApps);
      setRanks(rankRes.data || []);
      setAlertStatus(alertRes.data || null);
      setDisciplinary(discRes.data || []);
      setComplaints(compRes.data || []);
      setReports(repRes.data || []);
      setLoading(false);
    }

    loadCommandData();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !currentProfile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА ПУЛЬТА УПРАВЛЕНИЯ ИГШ...
      </div>
    );
  }

  return (
    <CommandCenter
      currentProfile={currentProfile}
      initialProfiles={profiles}
      initialApplications={applications}
      ranks={ranks}
      initialAlert={alertStatus}
      initialDisciplinary={disciplinary}
      initialComplaints={complaints}
      initialReports={reports}
    />
  );
}
