'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  Calendar,
  CheckCircle2,
  XCircle,
  Lock,
  Plus,
  Layers,
  Clock,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TACTICAL_SLOTS_CATALOG } from '@/lib/commandCatalogs';
import { buildSubunitsSummary } from '@/lib/summaryEngine';

interface StaffRegistryProps {
  currentUserProfile: Record<string, any>;
  profiles: Record<string, any>[];
  ranks: Record<string, any>[];
  initialAlertStatus?: Record<string, any> | null;
  initialAssemblies?: Record<string, any>[];
  initialAttendance?: Record<string, any>[];
}

const DEPARTMENTS = [
  { code: 'ALL', label: 'ВСЕ' },
  { code: 'ИГШ', label: 'ИГШ' },
  { code: 'ИСпК', label: 'ИСпК' },
  { code: 'ИСК', label: 'ИСК' },
  { code: 'ИВК', label: 'ИВК' },
  { code: 'ИСБ', label: 'ИСБ' },
  { code: 'ИСИ', label: 'ИСИ' },
  { code: 'ИСО', label: 'ИСО' },
];

const DEPT_PRIORITY: Record<string, number> = {
  ИГШ: 1,
  ИСпК: 2,
  ИСК: 3,
  ИВК: 4,
  ИСБ: 5,
  ИСИ: 6,
  ИСО: 7,
};

const UNIT_TECH_MAP: Record<string, string> = {
  'П-1': 'G TIGER / BRT-80A',
  'П-2': 'I-LMV / BPM-2',
  'П-3': 'TAYFUN / KAMAZ',
  'Т-1': 'ОБТ T-84',
  'Т-2': 'ОБТ T-84',
  'Т-3': 'ОБТ T-84',
  'Т-4': 'ОБТ T-84',
  'Т-5': 'ОБТ T-84',
  'Т-6': 'ОБТ T-84',
  'А-1': 'САУ T-155F',
  'А-2': 'САУ T-155F',
  'А-3': 'САУ T-155F',
  'А-4': 'САУ T-155F',
  'А-5': 'САУ T-155F',
  'А-6': 'САУ T-155F',
  'И-1': 'Истребитель БС',
  'И-2': 'Истребитель БС',
  'И-3': 'Истребитель БС',
  'И-4': 'Истребитель БС',
  'И-5': 'Истребитель БС',
  'В-1': 'Ударный К-52',
  'В-2': 'Ударный К-52',
  'В-3': 'Ударный К-52',
  'В-4': 'Ударный К-52',
  'В-5': 'Ударный К-52',
  'ТБ-1': 'М-17 / CRG-130',
  'ТБ-2': 'М-17 / CRG-130',
  'ТБ-3': 'М-17 / CRG-130',
  'ТБ-4': 'М-17 / CRG-130',
  'ТБ-5': 'М-17 / CRG-130',
  'ОСО-1': 'Спецтранспорт ОСО',
  'ОСО-2': 'Спецтранспорт ОСО',
  'ОАО-1': 'Закрытый контур',
  'ОАО-2': 'Закрытый контур',
  'ОПО-1': 'Закрытый контур',
};

const ALERT_BADGES: Record<string, { label: string; style: string; desc: string }> = {
  ПОВСЕДНЕВНЫЙ: {
    label: 'РЕЖИМ: ПОВСЕДНЕВНЫЙ',
    style: 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]',
    desc: 'Плановая служба, тренировки ООЛС и рекрутинг ОКО ИСО.',
  },
  УТ: {
    label: 'СИГНАЛ УТ // УЧЕБНАЯ ТРЕВОГА',
    style: 'border-[#F39C12]/50 bg-[#F39C12]/15 text-[#F39C12]',
    desc: 'Проверка боеготовности и отработка действий личного состава со сбором.',
  },
  БТ: {
    label: 'СИГНАЛ БТ // БОЕВАЯ ТРЕВОГА',
    style: 'border-[#E74C3C] bg-[#E74C3C]/20 text-[#E74C3C] animate-pulse',
    desc: 'Немедленное приведение войск в полную боевую готовность! Подтверждение ИГШ — 15 минут.',
  },
  КТО: {
    label: 'РЕЖИМ КТО // КОНТРТЕРРОРИСТИЧЕСКАЯ ОПЕРАЦИЯ',
    style: 'border-[#E74C3C]/60 bg-[#E74C3C]/15 text-[#E74C3C]',
    desc: 'Противодействие деятельности запрещённых Блоком организаций на серверах региона.',
  },
  ПИИ: {
    label: 'РЕЖИМ ПИИ // ПРЕСЕЧЕНИЕ ИНТЕРВЕНЦИИ',
    style: 'border-[#E74C3C]/60 bg-[#E74C3C]/15 text-[#E74C3C]',
    desc: 'Блокирование и подавление иностранных формирований на российских серверах (ОПС ИСБ).',
  },
};

export function StaffRegistry({
  currentUserProfile,
  profiles,
  ranks,
  initialAlertStatus = null,
  initialAssemblies = [],
  initialAttendance = [],
}: StaffRegistryProps) {
  const [hqView, setHqView] = useState<'roster' | 'units' | 'assemblies'>('roster');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyInRanksFilter, setOnlyInRanksFilter] = useState<boolean>(false);
  const [selectedSoldier, setSelectedSoldier] = useState<Record<string, any> | null>(null);

  const [assemblies, setAssemblies] = useState<Record<string, any>[]>(initialAssemblies);
  const [attendance, setAttendance] = useState<Record<string, any>[]>(initialAttendance);
  const [showNewAssembly, setShowNewAssembly] = useState(false);
  const [asmType, setAsmType] = useState('Ежемесячный сбор');
  const [asmTitle, setAsmTitle] = useState('');
  const [asmDate, setAsmDate] = useState('');
  const [asmDesc, setAsmDesc] = useState('');
  const [busy, setBusy] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(900);

  const alertCode =
    initialAlertStatus?.alert_level || initialAlertStatus?.status || 'ПОВСЕДНЕВНЫЙ';
  const alertMeta = ALERT_BADGES[alertCode] || ALERT_BADGES['ПОВСЕДНЕВНЫЙ'];

  useEffect(() => {
    if (alertCode !== 'БТ' && alertCode !== 'УТ') return;
    const baseTime = initialAlertStatus?.updated_at
      ? new Date(initialAlertStatus.updated_at).getTime()
      : Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - baseTime) / 1000);
      setSecondsLeft(Math.max(0, 900 - elapsed));
    }, 1000);
    return () => clearInterval(timer);
  }, [alertCode, initialAlertStatus]);

  const canSeeSecretIspk =
    Boolean(currentUserProfile.is_cms_admin) ||
    currentUserProfile.department_code === 'ИГШ' ||
    currentUserProfile.department_code === 'ИСпК' ||
    currentUserProfile.department_code === 'ИСБ' ||
    Number(currentUserProfile.rank_id ?? 0) >= 9;

  const canCreateAssembly =
    canSeeSecretIspk ||
    currentUserProfile.department_code === 'ИСИ' ||
    currentUserProfile.attached_service === 'ИСИ' ||
    Number(currentUserProfile.rank_id ?? 0) >= 8;

  const getRankTitle = (rankId: number | null | undefined) => {
    const num = Number(rankId ?? 0);
    const found = ranks.find((r) => Number(r.rank_order ?? r.id) === num);
    if (found) return found.name || found.title;
    if (num >= 10) return 'Генерал-майор';
    if (num === 9) return 'Полковник';
    if (num === 8) return 'Майор';
    if (num === 7) return 'Капитан';
    if (num === 6) return 'Лейтенант';
    if (num === 5) return 'Прапорщик';
    if (num === 4) return 'Старшина';
    if (num === 3) return 'Сержант';
    if (num === 2) return 'Ефрейтор';
    if (num === 1) return 'Рядовой';
    return 'Курсант';
  };

  const activeRoster = useMemo(() => {
    return profiles
      .filter((p) => {
        if (p.onboarding_status === 'blacklisted' || p.onboarding_status === 'dismissed') {
          return false;
        }
        if (!p.callsign && !p.department_code) return false;
        if (!p.callsign && p.onboarding_status === 'pending_screening') return false;
        return true;
      })
      .sort((a, b) => {
        const deptA = DEPT_PRIORITY[a.department_code] ?? 99;
        const deptB = DEPT_PRIORITY[b.department_code] ?? 99;
        if (deptA !== deptB) return deptA - deptB;
        return Number(b.rank_id ?? 0) - Number(a.rank_id ?? 0);
      });
  }, [profiles]);

  const subunitsSummary = useMemo(
    () => buildSubunitsSummary(activeRoster),
    [activeRoster]
  );

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeRoster.filter((soldier) => {
      const matchesDept =
        selectedDept === 'ALL' ||
        soldier.department_code === selectedDept ||
        soldier.attached_service === selectedDept;

      if (!matchesDept) return false;
      if (onlyInRanksFilter && soldier.onboarding_status !== 'active_duty') return false;
      if (!q) return true;

      const isMasked = soldier.department_code === 'ИСпК' && !canSeeSecretIspk;
      if (isMasked) return false;

      const callsign = String(soldier.callsign || '').toLowerCase();
      const fio = String(soldier.game_fio || '').toLowerCase();
      const serviceNum = String(
        soldier.service_number || soldier.personal_number || ''
      ).toLowerCase();
      return callsign.includes(q) || fio.includes(q) || serviceNum.includes(q);
    });
  }, [activeRoster, selectedDept, searchQuery, onlyInRanksFilter, canSeeSecretIspk]);

  const handleMarkAttendance = async (assemblyId: string, status: 'in_ranks' | 'inactive') => {
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('assembly_attendance')
      .upsert(
        {
          assembly_id: assemblyId,
          profile_id: currentUserProfile.id,
          status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'assembly_id,profile_id' }
      )
      .select()
      .single();

    if (!error && data) {
      setAttendance((prev) => [
        ...prev.filter(
          (a) => !(a.assembly_id === assemblyId && a.profile_id === currentUserProfile.id)
        ),
        data,
      ]);
    }
    setBusy(false);
  };

  const handleCreateAssembly = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asmTitle.trim() || !asmDate) return;
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('military_assemblies')
      .insert({
        assembly_type: asmType,
        title: asmTitle.trim(),
        scheduled_at: new Date(asmDate).toISOString(),
        description: asmDesc.trim() || null,
        created_by: currentUserProfile.id,
      })
      .select()
      .single();

    if (!error && data) {
      setAssemblies((prev) => [data, ...prev]);
      setAsmTitle('');
      setAsmDesc('');
      setShowNewAssembly(false);
    }
    setBusy(false);
  };

  const officersCount = activeRoster.filter((p) => Number(p.rank_id ?? 0) >= 6).length;
  const soldiersCount = activeRoster.filter((p) => Number(p.rank_id ?? 0) < 6).length;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <Users className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                РАЗДЕЛ 1 // ЕДИНЫЙ ЦЕНТР СОЕДИНЕНИЙ
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                Штаб и строй 8-го ОТО
              </h1>
            </div>
          </div>

          <div className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] font-bold ${alertMeta.style}`}>
            {alertMeta.label}
            {(alertCode === 'БТ' || alertCode === 'УТ') && (
              <span className="ml-2 inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {mins}:{secs}
              </span>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs text-[#8E929B]">
          {initialAlertStatus?.message || alertMeta.desc}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center font-mono">
          <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
            <div className="text-[10px] uppercase text-[#8E929B]">В СТРОЮ</div>
            <div className="mt-0.5 text-lg font-bold text-[#F2F2F2]">{activeRoster.length}</div>
          </div>
          <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
            <div className="text-[10px] uppercase text-[#8E929B]">ОФИЦЕРЫ</div>
            <div className="mt-0.5 text-lg font-bold text-[#DFC07A]">{officersCount}</div>
          </div>
          <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-2.5">
            <div className="text-[10px] uppercase text-[#8E929B]">РЯД./СЕРЖ.</div>
            <div className="mt-0.5 text-lg font-bold text-[#2ECC71]">{soldiersCount}</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setHqView('roster')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              hqView === 'roster'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>ЛИЧНЫЙ СОСТАВ</span>
          </button>

          <button
            type="button"
            onClick={() => setHqView('units')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              hqView === 'units'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>35 ЕДИНИЦ</span>
          </button>

          <button
            type="button"
            onClick={() => setHqView('assemblies')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              hqView === 'assemblies'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>СБОРЫ ({assemblies.length})</span>
          </button>
        </div>
      </TacticalCard>

      {hqView === 'roster' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E929B]"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по позывному, ФИО или личному номеру..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] pl-10 pr-4 py-2.5 text-sm text-[#F2F2F2]"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyInRanksFilter(!onlyInRanksFilter)}
              className={`shrink-0 rounded-[4px] border px-3.5 py-2.5 font-mono text-[11px] uppercase ${
                onlyInRanksFilter
                  ? 'border-[#2ECC71] bg-[#2ECC71]/15 text-[#2ECC71] font-bold'
                  : 'border-[#C5A059]/25 bg-[#181A1F] text-[#8E929B]'
              }`}
            >
              БОЕВОЙ РАСЧЁТ: КТО В СТРОЮ
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DEPARTMENTS.map((dept) => {
              const isActive = selectedDept === dept.code;
              return (
                <button
                  key={dept.code}
                  type="button"
                  onClick={() => setSelectedDept(dept.code)}
                  className={`shrink-0 rounded-[4px] border px-3.5 py-2 font-mono text-xs transition-all ${
                    isActive
                      ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-semibold'
                      : 'border-[#C5A059]/15 bg-[#181A1F] text-[#8E929B] hover:text-[#F2F2F2]'
                  }`}
                >
                  {dept.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {filteredRoster.map((soldier) => {
              const isMasked = soldier.department_code === 'ИСпК' && !canSeeSecretIspk;
              const rankTitle = getRankTitle(soldier.rank_id);
              const serviceNum =
                soldier.badge_number || soldier.service_number || soldier.personal_number || 'Б/Н';
              const mainRole = soldier.position || soldier.position_title || soldier.game_fio || 'В строю';
              const secRole = soldier.secondary_position;

              return (
                <button
                  key={soldier.id}
                  type="button"
                  onClick={() => !isMasked && setSelectedSoldier(soldier)}
                  className="w-full text-left block"
                >
                  <TacticalCard className="p-4 hover:border-[#C5A059]/50 transition-colors">
                    {isMasked ? (
                      <div className="flex items-center justify-between font-mono text-xs text-[#8E929B]">
                        <span className="flex items-center gap-2 text-[#C5A059]">
                          <Lock className="h-4 w-4" />
                          <span>[ЗАКРЫТЫЙ КОНТУР // ИСпК]</span>
                        </span>
                        <span>ДОСТУП ОГРАНИЧЕН</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs text-[#C5A059]">{serviceNum}</span>
                            <span className="font-bold text-base text-[#F2F2F2] uppercase">
                              {soldier.callsign || 'Без позывного'}
                            </span>
                            <span className="rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-2 py-0.5 font-mono text-[10px] text-[#DFC07A]">
                              {soldier.department_code || '—'}
                            </span>
                            {soldier.squad_unit && (
                              <span className="rounded-[4px] border border-white/15 bg-[#121316] px-1.5 py-0.5 font-mono text-[10px] text-[#8E929B]">
                                {soldier.squad_unit}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#8E929B] truncate">
                            {rankTitle} • {mainRole}
                            {secRole ? (
                              <span className="text-[#DFC07A]"> + [Доп.: {secRole}]</span>
                            ) : null}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5 font-mono text-[11px] text-[#2ECC71]">
                          <span className="h-2 w-2 rounded-full bg-[#2ECC71]" />
                          <span>В СТРОЮ</span>
                        </div>
                      </div>
                    )}
                  </TacticalCard>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hqView === 'units' && (
        <div className="space-y-3">
          {TACTICAL_SLOTS_CATALOG.map((unit) => {
            const isSecret = unit.dept === 'ИСпК';
            const isMasked = isSecret && !canSeeSecretIspk;
            const members = activeRoster.filter(
              (p) =>
                p.department_code === unit.dept &&
                (p.squad_unit === unit.code ||
                  String(p.squad_unit || '').startsWith(`${unit.code} `))
            );
            const subInfo = subunitsSummary.find((s) => s.unitCodes.includes(unit.code));
            const regName = subInfo?.name || unit.dept;
            const regStatus = subInfo?.status || 'Не сформирован';

            const readiness =
              members.length === 0
                ? { label: 'В РЕЗЕРВЕ', color: 'text-[#8E929B]' }
                : members.length < unit.cap
                ? { label: 'НЕПОЛНЫЙ', color: 'text-[#F39C12]' }
                : { label: 'БОЕГОТОВ', color: 'text-[#2ECC71]' };

            return (
              <TacticalCard key={unit.code} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#C5A059]">{unit.dept}</span>
                    <span className="mx-2 text-white/20">•</span>
                    <span className="text-xs font-semibold text-[#F2F2F2]">{regName}</span>
                    <span className="ml-2 font-mono text-[10px] text-[#DFC07A]">[{regStatus}]</span>
                  </div>
                  <span className={`font-mono text-[10px] font-bold ${readiness.color}`}>
                    {readiness.label} ({members.length}/{unit.cap})
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#F2F2F2]">{unit.label}</span>
                  <span className="font-mono text-[10px] text-[#8E929B]">
                    {UNIT_TECH_MAP[unit.code] || 'Штатное оснащение'}
                  </span>
                </div>

                <div className="text-xs text-[#8E929B]">
                  {isMasked ? (
                    <span className="font-mono text-[#C5A059]">[ЗАКРЫТЫЙ КОНТУР // ИСпК]</span>
                  ) : members.length === 0 ? (
                    'Слоты свободны'
                  ) : (
                    members
                      .map(
                        (m) =>
                          `${m.callsign} (${m.position || m.position_title || 'Штат'}${
                            m.secondary_position ? ` / ${m.secondary_position}` : ''
                          })`
                      )
                      .join(', ')
                  )}
                </div>
              </TacticalCard>
            );
          })}
        </div>
      )}

      {hqView === 'assemblies' && (
        <div className="space-y-4">
          {canCreateAssembly && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewAssembly(!showNewAssembly)}
                className="flex items-center gap-1.5 rounded-[4px] bg-imperial-gold-grad px-4 py-2 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Plus className="h-4 w-4" />
                <span>НАЗНАЧИТЬ ВОЕННЫЙ СБОР</span>
              </button>
            </div>
          )}

          {showNewAssembly && (
            <TacticalCard className="p-4 sm:p-5 border-[#C5A059]/40">
              <form onSubmit={handleCreateAssembly} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[#8E929B] mb-1">ВИД СБОРА</label>
                    <select
                      value={asmType}
                      onChange={(e) => setAsmType(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                    >
                      <option value="Ежемесячный сбор">Ежемесячный сбор (1-го числа)</option>
                      <option value="Учебный сбор ООЛС">Учебный сбор ООЛС</option>
                      <option value="Внеплановый сбор">Внеплановый сбор</option>
                      <option value="Экстренный сбор">Экстренный сбор</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[#8E929B] mb-1">ДАТА И ВРЕМЯ (МСК)</label>
                    <input
                      type="datetime-local"
                      required
                      value={asmDate}
                      onChange={(e) => setAsmDate(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={asmTitle}
                  onChange={(e) => setAsmTitle(e.target.value)}
                  placeholder="Название мероприятия / операции..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
                <input
                  type="text"
                  value={asmDesc}
                  onChange={(e) => setAsmDesc(e.target.value)}
                  placeholder="Повестка, форма КБО, сервер сбора..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ОПУБЛИКОВАТЬ ДИРЕКТИВУ СБОРА
                </button>
              </form>
            </TacticalCard>
          )}

          {assemblies.length === 0 ? (
            <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
              Назначенных военных сборов пока нет. Ежемесячный общий сбор проводится 1-го числа каждого месяца.
            </TacticalCard>
          ) : (
            assemblies.map((asm) => {
              const myMark = attendance.find(
                (a) => a.assembly_id === asm.id && a.profile_id === currentUserProfile.id
              );
              const inRanksCount = attendance.filter(
                (a) => a.assembly_id === asm.id && a.status === 'in_ranks'
              ).length;

              return (
                <TacticalCard key={asm.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-[#C5A059]">
                      {asm.assembly_type} • {new Date(asm.scheduled_at).toLocaleString('ru-RU')}
                    </span>
                    <span className="font-mono text-[10px] text-[#2ECC71]">
                      В СТРОЮ: {inRanksCount} ЧЕЛ.
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#F2F2F2]">{asm.title}</div>
                  {asm.description && <p className="text-xs text-[#8E929B]">{asm.description}</p>}

                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkAttendance(asm.id, 'in_ranks')}
                      className={`flex items-center justify-center gap-1 rounded-[4px] border py-2 uppercase ${
                        myMark?.status === 'in_ranks'
                          ? 'border-[#2ECC71] bg-[#2ECC71] text-[#121316] font-bold'
                          : 'border-[#2ECC71]/40 bg-[#121316] text-[#2ECC71]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>БУДУ В СТРОЮ</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkAttendance(asm.id, 'inactive')}
                      className={`flex items-center justify-center gap-1 rounded-[4px] border py-2 uppercase ${
                        myMark?.status === 'inactive'
                          ? 'border-[#E74C3C] bg-[#E74C3C] text-white font-bold'
                          : 'border-[#E74C3C]/40 bg-[#121316] text-[#E74C3C]'
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>НЕАКТИВ / РАПОРТ</span>
                    </button>
                  </div>
                </TacticalCard>
              );
            })
          )}
        </div>
      )}

      {selectedSoldier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <TacticalCard className="w-full max-w-md p-5 space-y-4 border-[#C5A059]/50">
            <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
              <div>
                <div className="font-mono text-[10px] text-[#C5A059]">
                  {selectedSoldier.badge_number || selectedSoldier.service_number || 'КАРТОЧКА УЧЁТА'}
                </div>
                <div className="text-base font-bold uppercase text-[#F2F2F2]">
                  {selectedSoldier.callsign || 'Без позывного'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSoldier(null)}
                className="rounded-[4px] border border-[#C5A059]/25 p-1.5 text-[#8E929B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8E929B]">Игровое ФИО:</span>
                <span className="font-semibold text-[#F2F2F2]">{selectedSoldier.game_fio || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8E929B]">Воинское звание:</span>
                <span className="font-semibold text-[#DFC07A]">
                  {getRankTitle(selectedSoldier.rank_id)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8E929B]">Соединение:</span>
                <span className="font-semibold text-[#F2F2F2]">
                  {selectedSoldier.department_code || '—'}
                  {selectedSoldier.squad_unit ? ` (${selectedSoldier.squad_unit})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8E929B]">Основная должность:</span>
                <span className="font-semibold text-[#F2F2F2]">
                  {selectedSoldier.position || selectedSoldier.position_title || 'В строю'}
                </span>
              </div>
              {selectedSoldier.secondary_position && (
                <div className="flex justify-between">
                  <span className="text-[#8E929B]">Дополнительная должность:</span>
                  <span className="font-semibold text-[#DFC07A]">
                    {selectedSoldier.secondary_position}
                  </span>
                </div>
              )}
              {selectedSoldier.attached_service && (
                <div className="flex justify-between">
                  <span className="text-[#8E929B]">Прикомандирован:</span>
                  <span className="font-semibold text-[#C5A059]">
                    {selectedSoldier.attached_service}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#8E929B]">Боевые выезды:</span>
                <span className="font-mono font-semibold text-[#2ECC71]">
                  {Number(selectedSoldier.combat_sorties ?? selectedSoldier.operations_count ?? 0)}
                </span>
              </div>
            </div>
          </TacticalCard>
        </div>
      )}
    </div>
  );
}
