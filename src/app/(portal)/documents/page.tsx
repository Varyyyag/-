'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DocumentsLibrary } from '@/components/documents/DocumentsLibrary';
import { ReportsAndComplaints } from '@/components/documents/ReportsAndComplaints';

export default function DocumentsPage() {
  const [loading, setLoading] = useState(true);
  const [defaultCms, setDefaultCms] = useState(false);
  const [portalSection, setPortalSection] = useState<'library' | 'reports'>('library');

  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [kbo, setKbo] = useState<any[]>([]);
  const [allies, setAllies] = useState<any[]>([]);
  const [banned, setBanned] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [blacklist, setBlacklist] = useState<any[]>([]);
  const [myReports, setMyReports] = useState<any[]>([]);
  const [myComplaints, setMyComplaints] = useState<any[]>([]);
  const [myPenalties, setMyPenalties] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    if (typeof window !== 'undefined' && window.location.search.includes('cms=1')) {
      setDefaultCms(true);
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

      if (!prof || !active) return;
      setProfile(prof);

      const [
        allProfRes,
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
        supabase.from('profiles').select('id, callsign, department_code').order('callsign', { ascending: true }),
        supabase.from('documents_library').select('*').order('created_at', { ascending: false }),
        supabase.from('kbo_kits').select('*').order('created_at', { ascending: false }),
        supabase.from('diplomacy_allies').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_banned').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_agreements').select('*').order('created_at', { ascending: true }),
        supabase.from('blacklist_registry').select('*').order('created_at', { ascending: false }),
        supabase.from('reports').select('*').eq('profile_id', prof.id).order('created_at', { ascending: false }),
        supabase.from('isb_complaints').select('*').eq('author_id', prof.id).order('created_at', { ascending: false }),
        supabase
          .from('disciplinary_records')
          .select('*')
          .eq('profile_id', prof.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      setAllProfiles(allProfRes.data || []);
      setDocs(docsRes.data || []);
      setKbo(kboRes.data || []);
      setAllies(alliesRes.data || []);
      setBanned(bannedRes.data || []);
      setAgreements(agrRes.data || []);
      setBlacklist(blRes.data || []);
      setMyReports(repRes.data || []);
      setMyComplaints(compRes.data || []);
      setMyPenalties(penRes.data || []);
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
        ЗАГРУЗКА НОРМАТИВНОГО И ДОКУМЕНТАЛЬНОГО КОНТУРА...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={() => setPortalSection('library')}
          className={`py-2.5 px-3 rounded-[4px] border uppercase ${
            portalSection === 'library'
              ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
              : 'border-[#C5A059]/30 bg-[#181A1F] text-[#DFC07A]'
          }`}
        >
          УСТАВЫ, КБО И ДИПЛОМАТИЯ
        </button>

        <button
          type="button"
          onClick={() => setPortalSection('reports')}
          className={`py-2.5 px-3 rounded-[4px] border uppercase ${
            portalSection === 'reports'
              ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
              : 'border-[#C5A059]/30 bg-[#181A1F] text-[#DFC07A]'
          }`}
        >
          РАПОРТЫ И ЗАЯВЛЕНИЯ ИСБ
        </button>
      </div>

      {portalSection === 'library' ? (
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
      ) : (
        <ReportsAndComplaints
          profile={profile}
          allProfiles={allProfiles}
          initialReports={myReports}
          initialComplaints={myComplaints}
          myActivePenalties={myPenalties}
        />
      )}
    </div>
  );
}
