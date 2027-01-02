'use client';

import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface UnitHandbookTabProps {
  selectedUnit: string;
  isUnitCommander: boolean;
  defaultDocs: { title: string; code: string; desc: string }[];
  customDocs: Record<string, any>[];
  certificates: Record<string, any>[];
  allProfiles: Record<string, any>[];
  rpiiTemplates: string[];
  onCustomDocsChange: (updater: (prev: Record<string, any>[]) => Record<string, any>[]) => void;
  onMessage: (text: string | null) => void;
}

export function UnitHandbookTab({
  selectedUnit,
  isUnitCommander,
  defaultDocs,
  customDocs,
  certificates,
  allProfiles,
  rpiiTemplates,
  onCustomDocsChange,
  onMessage,
}: UnitHandbookTabProps) {
  const [newDocCode, setNewDocCode] = useState('');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');
  const [newDocDesc, setNewDocDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [hiddenDefaultTitles, setHiddenDefaultTitles] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('skipetr_hidden_unit_docs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const visibleDefaultDocs = defaultDocs.filter(
    (d) => !hiddenDefaultTitles.includes(`${selectedUnit}:${d.title}`)
  );

  const handleHideDefaultDoc = (title: string) => {
    const key = `${selectedUnit}:${title}`;
    const next = Array.from(new Set([...hiddenDefaultTitles, key]));
    setHiddenDefaultTitles(next);
    try {
      window.localStorage.setItem('skipetr_hidden_unit_docs', JSON.stringify(next));
    } catch {}
    onMessage('Стандартная карточка удалена. Создайте новую с прямой ссылкой в форме выше.');
  };

  const handleAddUnitDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;
    setBusy(true);
    onMessage(null);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('unit_docs')
      .insert({
        dept_code: selectedUnit,
        code: newDocCode.trim() || `${selectedUnit}-Д`,
        title: newDocTitle.trim(),
        doc_url: newDocUrl.trim() || null,
        description: newDocDesc.trim() || null,
      })
      .select()
      .single();

    if (!error && data) {
      onCustomDocsChange((prev) => [data, ...prev]);
      setNewDocCode('');
      setNewDocTitle('');
      setNewDocUrl('');
      setNewDocDesc('');
      onMessage('Документ со ссылкой добавлен в базу знаний соединения.');
    }
    setBusy(false);
  };

  const handleDeleteCustomDoc = async (docId: string) => {
    const supabase = createClient();
    await supabase.from('unit_docs').delete().eq('id', docId);
    onCustomDocsChange((prev) => prev.filter((d) => d.id !== docId));
    onMessage('Документ удалён из базы знаний.');
  };

  const copyTemplate = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-4">
      {isUnitCommander && (
        <TacticalCard className="p-4 sm:p-5 border-[#C5A059]/40 space-y-3">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            ДОБАВИТЬ ДОКУМЕНТ / ПОЛОЖЕНИЕ СО ССЫЛКОЙ ({selectedUnit})
          </div>
          <form onSubmit={handleAddUnitDoc} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newDocCode}
                onChange={(e) => setNewDocCode(e.target.value)}
                placeholder={`Шифр (напр. ${selectedUnit}-П №001)`}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
              <input
                type="text"
                required
                value={newDocTitle}
                onChange={(e) => setNewDocTitle(e.target.value)}
                placeholder="Название положения / табеля *"
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
            </div>
            <input
              type="url"
              value={newDocUrl}
              onChange={(e) => setNewDocUrl(e.target.value)}
              placeholder="Прямая ссылка (https://google.com...)"
              className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
            />
            <input
              type="text"
              value={newDocDesc}
              onChange={(e) => setNewDocDesc(e.target.value)}
              placeholder="Краткое описание (необязательно)"
              className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-1.5 rounded-[4px] bg-imperial-gold-grad py-2 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ДОБАВИТЬ ДОКУМЕНТ В {selectedUnit}</span>
            </button>
          </form>
        </TacticalCard>
      )}

      {customDocs.length > 0 && (
        <div className="space-y-2.5">
          <div className="font-mono text-xs uppercase text-[#DFC07A]">
            ДОКУМЕНТЫ И ПОЛОЖЕНИЯ СОЕДИНЕНИЯ ({selectedUnit})
          </div>
          {customDocs.map((d) => (
            <TacticalCard key={d.id} className="p-4 space-y-2 border-[#C5A059]/30">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10px] text-[#C5A059]">
                    {d.code} • ДСП // {selectedUnit}
                  </div>
                  <div className="text-sm font-bold text-[#F2F2F2]">{d.title}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {d.doc_url && (
                    <a
                      href={d.doc_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-[4px] border border-[#C5A059] bg-[#C5A059]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#DFC07A]"
                    >
                      <span>ОТКРЫТЬ ФАЙЛ</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {isUnitCommander && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomDoc(d.id)}
                      title="Удалить документ"
                      className="rounded-[4px] border border-[#E74C3C]/30 p-1.5 text-[#E74C3C] hover:bg-[#E74C3C]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {d.description && <p className="text-xs text-[#8E929B]">{d.description}</p>}
            </TacticalCard>
          ))}
        </div>
      )}

      {visibleDefaultDocs.length > 0 && (
        <div className="space-y-2.5">
          <div className="font-mono text-xs uppercase text-[#C5A059]">
            ВНУТРЕННИЕ ПОЛОЖЕНИЯ, ТАБЕЛИ И МАТЕРИАЛЫ ({selectedUnit})
          </div>
          {visibleDefaultDocs.map((d) => (
            <TacticalCard key={d.title} className="p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10px] text-[#C5A059]">
                    {d.code} • ДСП // {selectedUnit}
                  </div>
                  <div className="text-sm font-bold text-[#F2F2F2]">{d.title}</div>
                </div>
                {isUnitCommander && (
                  <button
                    type="button"
                    onClick={() => handleHideDefaultDoc(d.title)}
                    title="Удалить стандартную карточку"
                    className="shrink-0 rounded-[4px] border border-[#E74C3C]/30 p-1.5 text-[#E74C3C] hover:bg-[#E74C3C]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="text-xs text-[#8E929B]">{d.desc}</p>
            </TacticalCard>
          ))}
        </div>
      )}

      {selectedUnit === 'ИСБ' && (
        <TacticalCard className="p-4 sm:p-5 space-y-3 border-[#C5A059]/35">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            ШАБЛОНЫ ОПОВЕЩЕНИЙ ОПС ПРИ РЕЖИМЕ РПИИ (НАЖМИТЕ ДЛЯ КОПИРОВАНИЯ)
          </div>
          <div className="space-y-2">
            {rpiiTemplates.map((tpl, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 rounded-[4px] bg-[#121316] p-3 border border-white/10 text-xs text-[#F2F2F2]"
              >
                <span>{tpl}</span>
                <button
                  type="button"
                  onClick={() => copyTemplate(tpl, idx)}
                  className="shrink-0 rounded-[4px] border border-[#C5A059]/40 p-1.5 text-[#DFC07A]"
                >
                  {copiedIdx === idx ? (
                    <Check className="h-3.5 w-3.5 text-[#2ECC71]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </TacticalCard>
      )}

      {selectedUnit === 'ИСИ' && (
        <TacticalCard className="p-4 sm:p-5 space-y-2.5 border-[#C5A059]/35">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            ЕДИНЫЙ АРХИВ УЧЕБНЫХ СЕРТИФИКАТОВ АСИ ({certificates.length})
          </div>
          {certificates.length === 0 ? (
            <p className="text-xs text-[#8E929B]">Выпущенных сертификатов АСИ пока нет.</p>
          ) : (
            certificates.slice(0, 15).map((c) => {
              const student = allProfiles.find((p) => p.id === c.profile_id);
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-[4px] bg-[#121316] px-3 py-2 text-xs"
                >
                  <span className="text-[#F2F2F2]">
                    {student?.callsign || 'Курсант'} —{' '}
                    <strong className="text-[#DFC07A]">{c.title}</strong>
                  </span>
                  <span className="font-mono text-[10px] text-[#2ECC71]">АСИ-АРХИВ</span>
                </div>
              );
            })
          )}
        </TacticalCard>
      )}

      {selectedUnit === 'ИСО' && (
        <TacticalCard className="p-4 sm:p-5 space-y-2 border-[#C5A059]/35 text-xs text-[#8E929B]">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            КРИТЕРИИ ПЕРВИЧНОГО ОТБОРА КАНДИДАТОВ (ОКО ИСО)
          </div>
          <p>• Возраст от 16 лет; гражданство России / Беларуси; отсутствие в сторонних кланах Harekat 2.</p>
          <p>
            • Вербовка проводится на PVE/PVP серверах по 6-этапному регламенту ОКО (запрещено принимать кандидатов, которые сами вышли на связь без рекрутинга).
          </p>
        </TacticalCard>
      )}
    </div>
  );
}
