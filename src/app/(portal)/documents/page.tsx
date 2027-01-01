'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DocumentsLibrary } from '@/components/documents/DocumentsLibrary';

export default function DocumentsPage() {
  const [loading, setLoading] = useState(true);
  const [defaultCms, setDefaultCms] = useState(false);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [kbo, setKbo] = useState<any[]>([]);
  const [allies, setAllies] = useState<any[]>([]);
  const [banned, setBanned] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [blacklist, setBlacklist] = useState<any[]>([]);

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

      const [profRes, docsRes, kboRes, alliesRes, bannedRes, agrRes, blRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('auth_user_id', user.id).maybeSingle(),
        supabase.from('documents_library').select('*').order('created_at', { ascending: false }),
        supabase.from('kbo_kits').select('*').order('created_at', { ascending: false }),
        supabase.from('diplomacy_allies').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_banned').select('*').order('created_at', { ascending: true }),
        supabase.from('diplomacy_agreements').select('*').order('created_at', { ascending: true }),
        supabase.from('blacklist_registry').select('*').order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      setProfile(profRes.data || null);
      setDocs(docsRes.data || []);
      setKbo(kboRes.data || []);
      setAllies(alliesRes.data || []);
      setBanned(bannedRes.data || []);
      setAgreements(agrRes.data || []);
      setBlacklist(blRes.data || []);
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
        ЗАГРУЗКА УСТАВНОГО И ДИПЛОМАТИЧЕСКОГО КОНТУРА...
      </div>
    );
  }

  return (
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
  );
}
