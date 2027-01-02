'use client';

import React, { useState } from 'react';
import {
  FileText,
  Shield,
  Globe,
  Ban,
  Database,
  Plus,
  Trash2,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface DocumentsLibraryProps {
  profile: Record<string, any>;
  initialDocs: Record<string, any>[];
  initialKbo: Record<string, any>[];
  initialAllies: Record<string, any>[];
  initialBanned: Record<string, any>[];
  initialAgreements: Record<string, any>[];
  initialBlacklist: Record<string, any>[];
  defaultCmsOpen?: boolean;
}

export function DocumentsLibrary({
  profile,
  initialDocs,
  initialKbo,
  initialAllies,
  initialBanned,
  initialAgreements,
  initialBlacklist,
  defaultCmsOpen = false,
}: DocumentsLibraryProps) {
  const [activeTab, setActiveTab] = useState<'charters' | 'kbo' | 'diplomacy' | 'blacklist'>('charters');
  const [cmsOpen, setCmsOpen] = useState(defaultCmsOpen);
  const [docs, setDocs] = useState(initialDocs);
  const [kbo, setKbo] = useState(initialKbo);
  const [allies, setAllies] = useState(initialAllies);
  const [banned, setBanned] = useState(initialBanned);
  const [agreements, setAgreements] = useState(initialAgreements);
  const [blacklist, setBlacklist] = useState(initialBlacklist);

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [docCode, setDocCode] = useState('');
  const [docCategory, setDocCategory] = useState('Устав');
  const [docTitle, setDocTitle] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docContent, setDocContent] = useState('');

  const isIgshAdmin =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    Number(profile.rank_id ?? 0) >= 9;

  const canManageBlacklist =
    isIgshAdmin ||
    profile.department_code === 'ИСБ' ||
    Number(profile.rank_id ?? 0) >= 8;

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || (!docUrl.trim() && !docContent.trim())) return;
    setBusy(true);
    setStatusMsg(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('documents_library')
      .insert({
        code: docCode.trim() || 'ИГШ-Д',
        category: docCategory,
        title: docTitle.trim(),
        doc_url: docUrl.trim() || null,
        content: docContent.trim() || 'Официальный нормативный документ (доступен по прямой ссылке).',
      })
      .select()
      .single();

    if (!error && data) {
      setDocs((prev) => [data, ...prev]);
      setDocCode('');
      setDocTitle('');
      setDocUrl('');
      setDocContent('');
      setStatusMsg('Документ со ссылкой опубликован в библиотеке.');
    }
    setBusy(false);
  };

  const handleDeleteDoc = async (id: string) => {
    const supabase = createClient();
    await supabase.from('documents_library').delete().eq('id', id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
    setStatusMsg('Документ удалён.');
  };

  const handleDeleteKbo = async (id: string) => {
    const supabase = createClient();
    await supabase.from('kbo_kits').delete().eq('id', id);
    setKbo((prev) => prev.filter((k) => k.id !== id));
    setStatusMsg('Карточка КБО удалена.');
  };

  const handleDeleteDiplomacy = async (table: 'diplomacy_allies' | 'diplomacy_banned' | 'diplomacy_agreements', id: string) => {
    const supabase = createClient();
    await supabase.from(table).delete().eq('id', id);
    if (table === 'diplomacy_allies') setAllies((prev) => prev.filter((x) => x.id !== id));
    if (table === 'diplomacy_banned') setBanned((prev) => prev.filter((x) => x.id !== id));
    if (table === 'diplomacy_agreements') setAgreements((prev) => prev.filter((x) => x.id !== id));
    setStatusMsg('Запись удалена из раздела дипломатии.');
  };

  const handleRemoveFromBlacklist = async (item: Record<string, any>) => {
    setBusy(true);
    setStatusMsg(null);
    const supabase = createClient();

    if (item.profile_id) {
      await supabase
        .from('profiles')
        .update({ onboarding_status: 'pending_screening' })
        .eq('id', item.profile_id);
    }

    if (item.discord_id) {
      await supabase
        .from('profiles')
        .update({ onboarding_status: 'pending_screening' })
        .eq('discord_id', item.discord_id);

      await supabase.from('blacklist_registry').delete().eq('discord_id', item.discord_id);
    }

    if (!item.is_virtual && item.id) {
      await supabase.from('blacklist_registry').delete().eq('id', item.id);
    }

    setBlacklist((prev) =>
      prev.filter(
        (b) =>
          b.id !== item.id &&
          (!item.discord_id || b.discord_id !== item.discord_id)
      )
    );
    setStatusMsg(`Пользователь «${item.target_name || item.discord_id}» исключён из Чёрного списка.`);
    setBusy(false);
  };

  const filteredDocs = docs.filter((d) => {
    const q = searchQuery.toLowerCase();
    return (
      String(d.title || '').toLowerCase().includes(q) ||
      String(d.code || '').toLowerCase().includes(q) ||
      String(d.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <FileText className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                НОРМАТИВНАЯ БАЗА 8-ГО ОТО // УСТАВЫ, КБО И РЕЕСТРЫ
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                Библиотека и внешние реестры
              </h1>
            </div>
          </div>

          {isIgshAdmin && (
            <button
              type="button"
              onClick={() => setCmsOpen(!cmsOpen)}
              className={`flex items-center gap-1.5 rounded-[4px] border px-3 py-2 font-mono text-[10px] font-bold uppercase ${
                cmsOpen
                  ? 'border-[#C5A059] bg-[#C5A059] text-[#121316]'
                  : 'border-[#C5A059]/40 bg-[#121316] text-[#DFC07A]'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>CMS // РЕДАКТОР ИГШ</span>
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
          {[
            { id: 'charters', label: `УСТАВЫ И ТАБЕЛИ (${docs.length})` },
            { id: 'kbo', label: `КБО (${kbo.length})` },
            { id: 'diplomacy', label: 'ДИПЛОМАТИЯ ИГШ' },
            { id: 'blacklist', label: `РЕЕСТР ЧС (${blacklist.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                activeTab === t.id
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </TacticalCard>

      {statusMsg && (
        <div className="rounded-[4px] border border-[#2ECC71]/40 bg-[#2ECC71]/10 p-3 font-mono text-xs text-[#2ECC71]">
          {statusMsg}
        </div>
      )}

      {isIgshAdmin && cmsOpen && (
        <TacticalCard className="p-5 border-[#C5A059]/45 space-y-4">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            CMS ИГШ // ДОБАВИТЬ ДОКУМЕНТ (ССЫЛКА НА ФАЙЛ ИЛИ ТЕКСТ)
          </div>

          <form onSubmit={handleAddDoc} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  ШИФР / НОМЕР *
                </label>
                <input
                  type="text"
                  required
                  value={docCode}
                  onChange={(e) => setDocCode(e.target.value)}
                  placeholder="Напр.: ОУ №001 или ИГШ-П №001"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  КАТЕГОРИЯ *
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                >
                  <option value="Устав">Устав</option>
                  <option value="Положение">Положение</option>
                  <option value="Табель">Табель</option>
                  <option value="Регламент">Регламент</option>
                  <option value="Директива">Директива / Приказ</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  НАЗВАНИЕ ДОКУМЕНТА *
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Напр.: Общевойсковой устав 8-го ОТО"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#C5A059] mb-1">
                ПРЯМАЯ ССЫЛКА НА ДОКУМЕНТ (GOOGLE DOCS / ЯНДЕКС.ДИСК / PDF)
              </label>
              <input
                type="url"
                value={docUrl}
                onChange={(e) => setDocUrl(e.target.value)}
                placeholder="https://docs.google.com/..."
                className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                КРАТКАЯ АННОТАЦИЯ ИЛИ ПОЛНЫЙ ТЕКСТ (НЕОБЯЗАТЕЛЬНО, ЕСЛИ ЕСТЬ ССЫЛКА)
              </label>
              <textarea
                rows={3}
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                placeholder="Краткое описание содержания документа..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-xs text-[#F2F2F2]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Plus className="h-4 w-4" />
              <span>ОПУБЛИКОВАТЬ ДОКУМЕНТ В БИБЛИОТЕКЕ</span>
            </button>
          </form>
        </TacticalCard>
      )}

      {activeTab === 'charters' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#8E929B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по шифру или названию документа..."
              className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] pl-10 pr-4 py-2.5 text-xs text-[#F2F2F2]"
            />
          </div>

          {filteredDocs.length === 0 ? (
            <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
              Документов по вашему запросу не найдено.
            </TacticalCard>
          ) : (
            filteredDocs.map((doc) => {
              const isExpanded = expandedDocId === doc.id;
              const rawUrl = doc.doc_url || (String(doc.content || '').match(/https?:\/\/[^\s]+/)?.[0] ?? null);

              return (
                <TacticalCard key={doc.id} className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#C5A059]">
                        <span>{doc.code || 'ИГШ'}</span>
                        <span>•</span>
                        <span>{doc.category || 'ДОКУМЕНТ'}</span>
                      </div>
                      <h3 className="mt-1 text-sm sm:text-base font-bold text-[#F2F2F2]">
                        {doc.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {rawUrl && (
                        <a
                          href={rawUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 rounded-[4px] border border-[#C5A059] bg-[#C5A059]/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#DFC07A] hover:bg-[#C5A059] hover:text-[#121316] transition-colors"
                        >
                          <span>ОТКРЫТЬ ФАЙЛ</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {isIgshAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="rounded-[4px] border border-[#E74C3C]/30 p-1.5 text-[#E74C3C] hover:bg-[#E74C3C]/10"
                          title="Удалить документ"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {doc.content && (
                    <div>
                      <p
                        className={`text-xs text-[#8E929B] whitespace-pre-line leading-relaxed ${
                          !isExpanded ? 'line-clamp-2' : ''
                        }`}
                      >
                        {doc.content}
                      </p>
                      {String(doc.content).length > 160 && (
                        <button
                          type="button"
                          onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] text-[#C5A059]"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3" /> СВЕРНУТЬ ТЕКСТ
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3" /> ПОКАЗАТЬ ПОЛНЫЙ ТЕКСТ
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </TacticalCard>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'kbo' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {kbo.length === 0 ? (
            <TacticalCard className="p-6 text-center text-xs text-[#8E929B] col-span-full">
              Карточки комплектов КБО пока не внесены.
            </TacticalCard>
          ) : (
            kbo.map((kit) => (
              <TacticalCard key={kit.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#C5A059]">
                  <span>{kit.dept_code || '8-Е ОТО'} • ТАБЕЛЬ КБО</span>
                  {isIgshAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteKbo(kit.id)}
                      className="rounded-[4px] border border-[#E74C3C]/30 p-1 text-[#E74C3C]"
                      title="Удалить карточку КБО"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="text-sm font-bold text-[#DFC07A]">{kit.title}</div>
                <p className="text-xs text-[#8E929B] whitespace-pre-line">{kit.items_text || kit.description}</p>
              </TacticalCard>
            ))
          )}
        </div>
      )}

      {activeTab === 'diplomacy' && (
        <div className="space-y-4">
          <TacticalCard className="p-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#2ECC71]">
              <Globe className="h-4 w-4" />
              <span>ДРУЖЕСТВЕННЫЕ ФОРМИРОВАНИЯ ({allies.length})</span>
            </div>
            {allies.map((a) => (
              <div key={a.id} className="rounded-[4px] bg-[#121316] p-3 text-xs flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-[#F2F2F2]">{a.clan_name}</div>
                  <div className="text-[#8E929B]">{a.notes || a.status}</div>
                </div>
                {isIgshAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDiplomacy('diplomacy_allies', a.id)}
                    className="rounded-[4px] border border-[#E74C3C]/30 p-1 text-[#E74C3C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </TacticalCard>

          <TacticalCard className="p-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#E74C3C]">
              <Shield className="h-4 w-4" />
              <span>НЕЖЕЛАТЕЛЬНЫЕ ОРГАНИЗАЦИИ — ИНО / ИТО / ВНО ({banned.length})</span>
            </div>
            {banned.map((b) => (
              <div key={b.id} className="rounded-[4px] bg-[#121316] p-3 text-xs flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-[#E74C3C]">{b.clan_name} ({b.category || 'ИНО'})</div>
                  <div className="text-[#8E929B]">{b.reason}</div>
                </div>
                {isIgshAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDiplomacy('diplomacy_banned', b.id)}
                    className="rounded-[4px] border border-[#E74C3C]/30 p-1 text-[#E74C3C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </TacticalCard>

          <TacticalCard className="p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-[#C5A059]">
              МЕЖКЛАНОВЫЕ ДОГОВОРЁННОСТИ ({agreements.length})
            </div>
            {agreements.map((ag) => (
              <div key={ag.id} className="rounded-[4px] bg-[#121316] p-3 text-xs flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-[#DFC07A]">{ag.title}</div>
                  <div className="text-[#8E929B]">{ag.details}</div>
                </div>
                {isIgshAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDiplomacy('diplomacy_agreements', ag.id)}
                    className="rounded-[4px] border border-[#E74C3C]/30 p-1 text-[#E74C3C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </TacticalCard>
        </div>
      )}

      {activeTab === 'blacklist' && (
        <div className="space-y-2.5">
          {blacklist.length === 0 ? (
            <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
              Реестр Чёрного списка пуст.
            </TacticalCard>
          ) : (
            blacklist.map((item) => (
              <TacticalCard
                key={item.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 border-[#E74C3C]/35"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#E74C3C]">
                    <Ban className="h-3.5 w-3.5" />
                    <span>{item.target_name || item.discord_id}</span>
                  </div>
                  <p className="text-xs text-[#8E929B]">{item.reason}</p>
                  {item.discord_id && (
                    <div className="font-mono text-[10px] text-[#8E929B]">
                      Discord ID: {item.discord_id}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] text-[#8E929B]">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString('ru-RU') : ''}
                  </span>

                  {canManageBlacklist && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemoveFromBlacklist(item)}
                      className="flex items-center gap-1.5 rounded-[4px] border border-[#2ECC71]/50 bg-[#2ECC71]/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#2ECC71] hover:bg-[#2ECC71] hover:text-[#121316] transition-colors"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>СНЯТЬ ЧС</span>
                    </button>
                  )}
                </div>
              </TacticalCard>
            ))
          )}
        </div>
      )}
    </div>
  );
}
