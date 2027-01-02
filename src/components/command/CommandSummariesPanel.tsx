'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Shield, Lock, Plus, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { buildSubunitsSummary, VUS_12_WITH_DEPT } from '@/lib/summaryEngine';

interface CommandSummariesPanelProps {
  mode: 'asu' | 'asb' | 'asi';
  activeActor: Record<string, any>;
  activeRoster: Record<string, any>[];
  disciplinaryList: Record<string, any>[];
  complaintsList: Record<string, any>[];
}

const OVK_CATEGORIES = [
  'Допуск к офицерскому составу',
  'Проверка кандидата в ИСпК',
  'Проверка утечки гостайны',
  'Проверка благонадёжности',
  'Служебное расследование',
];

const OVK_VERDICTS = [
  'На контроле',
  'Допущен',
  'Отказано',
  'Нарушение выявлено',
  'Закрыто',
];

export function CommandSummariesPanel({
  mode,
  activeActor,
  activeRoster,
  disciplinaryList,
  complaintsList,
}: CommandSummariesPanelProps) {
  const [certs, setCerts] = useState<Record<string, any>[]>([]);
  const [oolLogs, setOolLogs] = useState<Record<string, any>[]>([]);
  const [ovkRecords, setOvkRecords] = useState<Record<string, any>[]>([]);
  const [busy, setBusy] = useState(false);

  // Поля формы ОВК
  const [ovkTarget, setOvkTarget] = useState('');
  const [ovkDept, setOvkDept] = useState('ИСК');
  const [ovkCategory, setOvkCategory] = useState(OVK_CATEGORIES[0]);
  const [ovkVerdict, setOvkVerdict] = useState(OVK_VERDICTS[0]);
  const [ovkConclusion, setOvkConclusion] = useState('');

  const canAccessOvk =
    Boolean(activeActor.is_cms_admin) ||
    activeActor.department_code === 'ИГШ' ||
    Number(activeActor.rank_id ?? 0) >= 9 ||
    (activeActor.department_code === 'ИСБ' &&
      (Number(activeActor.rank_id ?? 0) >= 6 ||
        String(activeActor.position || '').toLowerCase().includes('овк') ||
        String(activeActor.position || '').toLowerCase().includes('куратор')));

  useEffect(() => {
    let active = true;
    async function loadExtraStats() {
      const supabase = createClient();
      if (mode === 'asi') {
        const [certRes, oolsRes] = await Promise.all([
          supabase.from('soldier_certificates').select('*'),
          supabase.from('training_sessions').select('*'),
        ]);
        if (!active) return;
        setCerts(certRes.data || []);
        setOolLogs(oolsRes.data || []);
      } else if (mode === 'asb' && canAccessOvk) {
        const { data } = await supabase
          .from('ovk_records')
          .select('*')
          .order('created_at', { ascending: false });
        if (!active) return;
        setOvkRecords(data || []);
      }
    }
    loadExtraStats();
    return () => {
      active = false;
    };
  }, [mode, canAccessOvk]);

  const handleAddOvk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ovkTarget.trim()) return;
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('ovk_records')
      .insert({
        target_name: ovkTarget.trim(),
        dept_code: ovkDept,
        category: ovkCategory,
        verdict: ovkVerdict,
        curator_id: activeActor.id,
        curator_callsign: activeActor.callsign || 'Куратор ОВК',
        conclusion: ovkConclusion.trim() || null,
      })
      .select()
      .single();

    if (!error && data) {
      setOvkRecords((prev) => [data, ...prev]);
      setOvkTarget('');
      setOvkConclusion('');
    }
    setBusy(false);
  };

  const handleUpdateOvkVerdict = async (id: string, nextVerdict: string) => {
    const supabase = createClient();
    await supabase.from('ovk_records').update({ verdict: nextVerdict }).eq('id', id);
    setOvkRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, verdict: nextVerdict } : r))
    );
  };

  // ==================== 1. СВОДКА АСУ ====================
  if (mode === 'asu') {
    const officers = activeRoster.filter((p) => Number(p.rank_id ?? 0) >= 6).length;
    const soldiers = activeRoster.filter((p) => Number(p.rank_id ?? 0) < 6).length;
    const subunits = buildSubunitsSummary(activeRoster);

    const deptCounts = [
      { code: 'ИГШ', name: 'Имперский Генеральный Штаб', count: activeRoster.filter((p) => p.department_code === 'ИГШ').length },
      { code: 'ИСК', name: 'Имперский сухопутный корпус', count: activeRoster.filter((p) => p.department_code === 'ИСК').length },
      { code: 'ИВК', name: 'Имперский воздушный корпус', count: activeRoster.filter((p) => p.department_code === 'ИВК').length },
      { code: 'ИСпК', name: 'Имперский специальный корпус', count: activeRoster.filter((p) => p.department_code === 'ИСпК').length },
      { code: 'ИСБ', name: 'Имперская служба безопасности', count: activeRoster.filter((p) => p.department_code === 'ИСБ').length },
      { code: 'ИСИ', name: 'Имперская служба инструктирования (прикомандир.)', count: activeRoster.filter((p) => p.attached_service === 'ИСИ' || p.department_code === 'ИСИ').length },
      { code: 'ИСО', name: 'Имперская служба обеспечения (прикомандир.)', count: activeRoster.filter((p) => p.attached_service === 'ИСО' || p.department_code === 'ИСО').length },
    ];

    return (
      <div className="space-y-4">
        <TacticalCard className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
            <BarChart3 className="h-4 w-4" />
            <span>ОПЕРАТИВНАЯ СВОДКА АСУ (БШДР) // РАЗДЕЛ I</span>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-center">
            <div className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3">
              <div className="text-[10px] text-[#8E929B]">8-Е ОТО (ВСЕГО)</div>
              <div className="mt-1 text-lg font-bold text-[#F2F2F2]">{activeRoster.length}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3">
              <div className="text-[10px] text-[#8E929B]">ОФИЦЕРЫ</div>
              <div className="mt-1 text-lg font-bold text-[#DFC07A]">{officers}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3">
              <div className="text-[10px] text-[#8E929B]">СОЛДАТЫ/СЕРЖ.</div>
              <div className="mt-1 text-lg font-bold text-[#2ECC71]">{soldiers}</div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            {deptCounts.map((d) => (
              <div
                key={d.code}
                className="flex items-center justify-between rounded-[4px] bg-[#121316] px-3 py-2 text-xs"
              >
                <span className="text-[#F2F2F2]">
                  <strong className="font-mono text-[#C5A059] mr-2">{d.code}</strong>
                  {d.name}
                </span>
                <span className="font-mono font-bold text-[#DFC07A]">{d.count} чел.</span>
              </div>
            ))}
          </div>
        </TacticalCard>

        <TacticalCard className="p-4 sm:p-5 space-y-2.5">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            РАЗДЕЛ II // ШТАТНАЯ УКОМПЛЕКТОВАННОСТЬ 16 ПОДРАЗДЕЛЕНИЙ
          </div>
          <div className="space-y-1.5">
            {subunits.map((sub) => (
              <div
                key={sub.name}
                className="flex items-center justify-between gap-2 rounded-[4px] border border-white/5 bg-[#121316] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-[#C5A059] mr-2">[{sub.dept}]</span>
                  <span className="text-[#F2F2F2] font-medium">{sub.name}</span>
                </div>
                <div className="shrink-0 flex items-center gap-2 font-mono text-[10px]">
                  <span className="text-[#8E929B]">
                    {sub.count}/{sub.limit}
                  </span>
                  <span
                    className={
                      sub.count > 0 ? 'text-[#2ECC71] font-bold' : 'text-[#8E929B]'
                    }
                  >
                    {sub.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </TacticalCard>
      </div>
    );
  }

  // ==================== 2. СВОДКА АСИ ====================
  if (mode === 'asi') {
    const kmbCount = certs.filter((c) => String(c.title || '').toUpperCase().includes('КМБ')).length;
    const kusCount = certs.filter((c) => String(c.title || '').toUpperCase().includes('КУС')).length;
    const kpsCount = certs.filter((c) => String(c.title || '').toUpperCase().includes('КПС')).length;

    return (
      <div className="space-y-4">
        <TacticalCard className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
            <BarChart3 className="h-4 w-4" />
            <span>ОПЕРАТИВНАЯ СВОДКА ОБУЧЕНИЯ (АСИ) // РАЗДЕЛ I</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-center">
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
              <div className="text-[10px] text-[#8E929B]">КМБ-ВЫП</div>
              <div className="mt-1 text-base font-bold text-[#2ECC71]">{kmbCount}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
              <div className="text-[10px] text-[#8E929B]">КУС-ВЫП</div>
              <div className="mt-1 text-base font-bold text-[#DFC07A]">{kusCount}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
              <div className="text-[10px] text-[#8E929B]">КПС-ВЫП</div>
              <div className="mt-1 text-base font-bold text-[#C5A059]">{kpsCount}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
              <div className="text-[10px] text-[#8E929B]">ООЛС-УЧ</div>
              <div className="mt-1 text-base font-bold text-[#F2F2F2]">{oolLogs.length}</div>
            </div>
          </div>
        </TacticalCard>

        <TacticalCard className="p-4 sm:p-5 space-y-2">
          <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
            РАЗДЕЛ II // ВЫПУСК СПЕЦИАЛИСТОВ ПО 12 ПРОФИЛЯМ ВУС
          </div>
          {VUS_12_WITH_DEPT.map((v) => {
            const prepared = certs.filter((c) =>
              String(c.title || '').toLowerCase().includes(v.title.toLowerCase())
            ).length;
            return (
              <div
                key={v.title}
                className="flex items-center justify-between rounded-[4px] bg-[#121316] px-3 py-2 text-xs"
              >
                <span>
                  <strong className="font-mono text-[10px] text-[#C5A059] mr-2">[{v.dept}]</strong>
                  <span className="text-[#F2F2F2]">{v.title}</span>
                </span>
                <span className="font-mono text-[11px] text-[#DFC07A] font-bold">
                  {prepared > 0 ? `${prepared} спец.` : 'Выпусков не числится'}
                </span>
              </div>
            );
          })}
        </TacticalCard>
      </div>
    );
  }

  // ==================== 3. СВОДКА АСБ И ЗАКРЫТЫЙ УЧЁТ ОВК ====================
  const activePenalties = disciplinaryList.filter((d) => d.is_active !== false);
  const appealCount = complaintsList.filter(
    (c) => c.status === 'pending' || c.status === 'open'
  ).length;
  const archivedPenalties = disciplinaryList.filter((d) => d.is_active === false).length;

  return (
    <div className="space-y-4">
      <TacticalCard className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
          <Shield className="h-4 w-4" />
          <span>ОПЕРАТИВНАЯ СВОДКА ДИСЦИПЛИНЫ (АСБ) // РАЗДЕЛ I</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-center">
          <div className="rounded-[4px] border border-[#E74C3C]/30 bg-[#121316] p-2.5">
            <div className="text-[10px] text-[#8E929B]">ОВП-АКТ</div>
            <div className="mt-1 text-base font-bold text-[#E74C3C]">{activePenalties.length}</div>
          </div>
          <div className="rounded-[4px] border border-[#F39C12]/30 bg-[#121316] p-2.5">
            <div className="text-[10px] text-[#8E929B]">АПЕЛЛЯЦИИ</div>
            <div className="mt-1 text-base font-bold text-[#F39C12]">{appealCount}</div>
          </div>
          <div className="rounded-[4px] border border-[#2ECC71]/30 bg-[#121316] p-2.5">
            <div className="text-[10px] text-[#8E929B]">АРХИВ-ОВП</div>
            <div className="mt-1 text-base font-bold text-[#2ECC71]">{archivedPenalties}</div>
          </div>
          <div className="rounded-[4px] border border-[#C5A059]/30 bg-[#121316] p-2.5">
            <div className="text-[10px] text-[#8E929B]">ОВК-ВСЕГО</div>
            <div className="mt-1 text-base font-bold text-[#DFC07A]">{ovkRecords.length}</div>
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="font-mono text-[10px] uppercase text-[#8E929B]">
            РАЗДЕЛ II // СТАТИСТИКА НАРУШЕНИЙ ПО 6 СОЕДИНЕНИЯМ
          </div>
          {['ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО'].map((dept) => {
            const deptPenCount = activePenalties.filter(
              (d) => d.profiles?.department_code === dept
            ).length;
            return (
              <div
                key={dept}
                className="flex items-center justify-between rounded-[4px] bg-[#121316] px-3 py-2 text-xs font-mono"
              >
                <span className="text-[#F2F2F2] font-bold">{dept}</span>
                <span className={deptPenCount > 0 ? 'text-[#E74C3C]' : 'text-[#2ECC71]'}>
                  {deptPenCount > 0
                    ? `Активных взысканий: ${deptPenCount}`
                    : 'Нарушений не числится'}
                </span>
              </div>
            );
          })}
        </div>
      </TacticalCard>

      {/* ЗАКРЫТЫЙ КОНТУР: ОПЕРАТИВНЫЙ УЧЁТ КОНТРРАЗВЕДКИ (ОВК) */}
      {canAccessOvk && (
        <TacticalCard className="p-4 sm:p-5 space-y-4 border-[#E74C3C]/35">
          <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#E74C3C]">
              <Lock className="h-4 w-4" />
              <span>ЗАКРЫТЫЙ КОНТУР // ОПЕРАТИВНЫЙ УЧЁТ КОНТРРАЗВЕДКИ (ОВК)</span>
            </div>
            <span className="font-mono text-[10px] text-[#8E929B]">ДОСТУП: ОВК / НАЧ. ИСБ / ИГШ</span>
          </div>

          <form onSubmit={handleAddOvk} className="space-y-2.5 border-b border-white/10 pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={ovkTarget}
                onChange={(e) => setOvkTarget(e.target.value)}
                placeholder="Объект проверки (позывной / ник) *"
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
              <select
                value={ovkDept}
                onChange={(e) => setOvkDept(e.target.value)}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
              >
                {['ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО', 'ИГШ'].map((d) => (
                  <option key={d} value={d}>
                    Соединение: {d}
                  </option>
                ))}
              </select>
              <select
                value={ovkCategory}
                onChange={(e) => setOvkCategory(e.target.value)}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              >
                {OVK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={ovkVerdict}
                onChange={(e) => setOvkVerdict(e.target.value)}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
              >
                {OVK_VERDICTS.map((v) => (
                  <option key={v} value={v}>
                    Вердикт: {v}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={ovkConclusion}
                onChange={(e) => setOvkConclusion(e.target.value)}
                placeholder="Фабула / оперативное заключение ОВК..."
                className="sm:col-span-2 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-1.5 rounded-[4px] bg-imperial-gold-grad py-2 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ЗАРЕГИСТРИРОВАТЬ МАТЕРИАЛ ОВК</span>
            </button>
          </form>

          {ovkRecords.length === 0 ? (
            <div className="text-xs text-[#8E929B]">Материалов ОВК пока не зарегистрировано.</div>
          ) : (
            <div className="space-y-2">
              {ovkRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-[4px] border border-white/10 bg-[#121316] p-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-[#F2F2F2]">
                      <span className="font-mono text-[#C5A059] mr-2">ОВК-{rec.case_number}</span>
                      {rec.target_name} ({rec.dept_code}) — <span className="text-[#DFC07A]">{rec.category}</span>
                    </div>
                    <select
                      value={rec.verdict}
                      onChange={(e) => handleUpdateOvkVerdict(rec.id, e.target.value)}
                      className="rounded-[4px] border border-[#C5A059]/30 bg-[#181A1F] px-2 py-1 font-mono text-[10px] text-[#2ECC71]"
                    >
                      {OVK_VERDICTS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  {rec.conclusion && <p className="text-[#8E929B]">{rec.conclusion}</p>}
                  <div className="flex items-center gap-1 font-mono text-[10px] text-[#8E929B]">
                    <CheckCircle2 className="h-3 w-3 text-[#C5A059]" />
                    <span>Куратор: {rec.curator_callsign || 'ОВК ИСБ'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TacticalCard>
      )}
    </div>
  );
}
