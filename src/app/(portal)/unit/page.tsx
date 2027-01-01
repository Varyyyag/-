'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UnitPortal } from '@/components/unit/UnitPortal';

export default function UnitPage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [unitReports, setUnitReports] = useState<any[]>([]);
  const [unitDirectives, setUnitDirectives] = useState<any[]>([]);
  const [ispkOps, setIspkOps] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [unitDocs, setUnitDocs] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    async function loadUnitData() {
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
      setProfile(prof);

      const [profilesRes, repRes, dirRes, ispkRes, certRes, docsRes] = await Promise.all([
        supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
        supabase.from('unit_reports').select('*').order('created_at', { ascending: false }),
        supabase.from('unit_directives').select('*').order('created_at', { ascending: false }),
        supabase.from('ispk_operations').select('*').order('created_at', { ascending: false }),
        supabase.from('soldier_certificates').select('*').order('created_at', { ascending: false }),
        supabase.from('unit_docs').select('*').order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      setAllProfiles(profilesRes.data || []);
      setUnitReports(repRes.data || []);
      setUnitDirectives(dirRes.data || []);
      setIspkOps(ispkRes.data || []);
      setCertificates(certRes.data || []);
      setUnitDocs(docsRes.data || []);
      setLoading(false);
    }

    loadUnitData();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ПРОВЕРКА ДОПУСКА В ПРИВАТНЫЙ КОНТУР СОЕДИНЕНИЯ...
      </div>
    );
  }

  return (
    <UnitPortal
      profile={profile}
      allProfiles={allProfiles}
      initialReports={unitReports}
      initialDirectives={unitDirectives}
      initialIspkOps={ispkOps}
      certificates={certificates}
      initialUnitDocs={unitDocs}
    />
  );
}
