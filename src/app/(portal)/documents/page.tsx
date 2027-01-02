'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DocumentsLibrary } from '@/components/documents/DocumentsLibrary';
import { ReportsAndComplaints } from '@/components/documents/ReportsAndComplaints';
import { OverviewHandbook } from '@/components/documents/OverviewHandbook';

export default function DocumentsPage() {
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<'overview' | 'library' | 'reports'>('overview');
  const [defaultCms, setDefaultCms] = useState(false);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [recruitment, setRecruitment] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [kbo, setKbo] = useState<any[]>([]);
  const [allies, setAllies] = useState<any[]>([]);
  const [banned, setBanned] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [blacklist, setBlacklist] = useState<any[]>([]);
  const [myReports, setMyReports] = useState<any[]>([]);
  const [myComplaints, setMyComplaints] = useState<any[]>([]);
  const [myActivePenalties, setMyActivePenalties] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    if (typeof window !== 'undefined' && window.location.search.includes('cms=1')) {
      setDefaultCms(true);
      setSection('library');
    }

    async function loadAll() {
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

      const [
        allProfRes,
        recRes,
        docsRes,
        kboRes,
        alliesRes,
        bannedRes,
        agrRes,
        blRes,
        repRes,
        compRes,
        penRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('recruitment_status').select('*').order('id', { ascending: true }),
        supabase.from('documents_library').select('*').order('created_at', { ascending: false }),
        supabase.from('kbo_kits').select('*').order('created_at', { ascending: false }),
        supabase.from('diplomacy_allies').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_banned').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_agreements').select('*').order('created_at', { ascending: true }),
        supabase.from('blacklist_registry').select('*').order('created_at', { ascending: false }),
        prof?.id
          ? supabase.from('reports').select('*').eq('author_id', prof.id).order('created_at', { ascending: false })
          : Promise.resolve({ data: [] }),
        prof?.id
          ? supabase.from('isb_complaints').select('*').eq('author_id', prof.id).order('created_at', { ascending: false })
          : Promise.resolve({ data: [] }),
        prof?.id
          ? supabase
              .from('penalties')
              .select('*')
              .eq('target_id', prof.id)
              .in('status', ['АКТИВНО', 'АПЕЛЛЯЦИЯ'])
              .order('created_at', { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);

      if (!active) return;

      const profilesList = allProfRes.data || [];
      const manualBlacklist = blRes.data || [];

      const bannedProfiles = profilesList
        .filter((p: any) => p.onboarding_status === 'blacklisted')
        .filter(
          (p: any) =>
            !manualBlacklist.some(
              (b: any) => b.discord_id && p.discord_id && String(b.discord_id) === String(p.discord_id)
            )
        )
        .map((p: any) => ({
          id: `prof_${p.id}`,
          profile_id: p.id,
          discord_id: p.discord_id || '—',
          callsign: p.callsign || p.discord_username || 'Нарушитель',
          target_name: p.callsign || p.discord_username || 'Нарушитель',
          reason: 'Исключён в ЧС приказом АСУ ИГШ',
          created_at: p.created_at,
        }));

      setProfile(prof || null);
      setAllProfiles(profilesList);
      setRecruitment(recRes.data || []);
      setDocs(docsRes.data || []);
      setKbo(kboRes.data || []);
      setAllies(alliesRes.data || []);
      setBanned(bannedRes.data || []);
      setAgreements(agrRes.data || []);
      setBlacklist([...manualBlacklist, ...bannedProfiles]);
      setMyReports(repRes.data || []);
      setMyComplaints(compRes.data || []);
      setMyActivePenalties(penRes.data || []);
      setLoading(false);
    }

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА ОБЩЕГО КОНТУРА 8-ГО ОТО...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] p-1.5 font-mono text-[10px] sm:text-xs">
        <button
          type="button"
          onClick={() => setSection('overview')}
          className={`rounded-[4px] py-2.5 text-center font-bold uppercase transition-colors ${
            section === 'overview'
              ? 'bg-[#C5A059] text-[#121316]'
              : 'text-[#8E929B] hover:text-[#F2F2F2]'
          }`}
        >
          ОБЗОР И СТАТУС
        </button>
        <button
          type="button"
          onClick={() => setSection('library')}
          className={`rounded-[4px] py-2.5 text-center font-bold uppercase transition-colors ${
            section === 'library'
              ? 'bg-[#C5A059] text-[#121316]'
              : 'text-[#8E929B] hover:text-[#F2F2F2]'
          }`}
        >
          УСТАВЫ И РЕЕСТРЫ
        </button>
        <button
          type="button"
          onClick={() => setSection('reports')}
          className={`rounded-[4px] py-2.5 text-center font-bold uppercase transition-colors ${
            section === 'reports'
              ? 'bg-[#C5A059] text-[#121316]'
              : 'text-[#8E929B] hover:text-[#F2F2F2]'
          }`}
        >
          РАПОРТЫ И ЗАЯВЛЕНИЯ
        </button>
      </div>

      {section === 'overview' && (
        <OverviewHandbook
          profile={profile}
          allProfiles={allProfiles}
          initialRecruitment={recruitment}
        />
      )}

      {section === 'library' && (
        <DocumentsLibrary
          profile={profile}
          initialDocs={docs}
          initialKbo={kbo}
          initialAllies={allies}
          initialBanned={banned}
          initialAgreements={agreements}
          initialBlacklist={blacklist}
          defaultCmsOpen={defaultCms}
        />
      )}

      {section === 'reports' && (
        <ReportsAndComplaints
          profile={profile}
          allProfiles={allProfiles}
          initialReports={myReports}
          initialComplaints={myComplaints}
          myActivePenalties={myActivePenalties}
        />
      )}
    </div>
  );
}
