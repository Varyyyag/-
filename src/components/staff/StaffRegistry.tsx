'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Shield,
  Search,
  Radio,
  Calendar,
  CheckCircle2,
  XCircle,
  Lock,
  Plus,
  Layers,
  Clock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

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

const TACTICAL_UNITS_35 = [
  // ИСК: 15-й ОМСП «Петроград» (3)
  { dept: 'ИСК', reg: '15-й ОМСП «Петроград»', code: 'П-1', name: '1-й пехотный отряд', tech: 'G TIGER / BRT-80A', limit: 10, secret: false },
  { dept: 'ИСК', reg: '15-й ОМСП «Петроград»', code: 'П-2', name: '2-й пехотный отряд', tech: 'I-LMV / BPM-2', limit: 10, secret: false },
  { dept: 'ИСК', reg: '15-й ОМСП «Петроград»', code: 'П-3', name: '3-й пехотный отряд', tech: 'TAYFUN / KAMAZ', limit: 10, secret: false },
  // ИСК: 10-й ОТП «Славянка» (6)
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-1', name: '1-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-2', name: '2-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-3', name: '3-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-4', name: '4-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-5', name: '5-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  { dept: 'ИСК', reg: '10-й ОТП «Славянка»', code: 'Т-6', name: '6-й танковый экипаж', tech: 'ОБТ T-84', limit: 2, secret: false },
  // ИСК: 20-й ОАП «Орнамент» (6)
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-1', name: '1-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-2', name: '2-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-3', name: '3-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-4', name: '4-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-5', name: '5-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  { dept: 'ИСК', reg: '20-й ОАП «Орнамент»', code: 'А-6', name: '6-й арт. расчёт (резерв)', tech: 'САУ T-155F', limit: 2, secret: false },
  // ИВК: 7-й ОИП «Архангел» (5)
  { dept: 'ИВК', reg: '7-й ОИП «Архангел»', code: 'И-1', name: '1-й истребительный экипаж', tech: 'Истребитель БС', limit: 2, secret: false },
  { dept: 'ИВК', reg: '7-й ОИП «Архангел»', code: 'И-2', name: '2-й истребительный экипаж', tech: 'Истребитель БС', limit: 2, secret: false },
  { dept: 'ИВК', reg: '7-й ОИП «Архангел»', code: 'И-3', name: '3-й истребительный экипаж', tech: 'Истребитель БС', limit: 2, secret: false },
  { dept: 'ИВК', reg: '7-й ОИП «Архангел»', code: 'И-4', name: '4-й истребительный экипаж', tech: 'Истребитель БС', limit: 2, secret: false },
  { dept: 'ИВК', reg: '7-й ОИП «Архангел»', code: 'И-5', name: '5-й истребительный экипаж', tech: 'Истребитель БС', limit: 2, secret: false },
  // ИВК: 4-й ОВП ИВК «Фантом» (5)
  { dept: 'ИВК', reg: '4-й ОВП ИВК «Фантом»', code: 'В-1', name: '1-й вертолётный экипаж', tech: 'Ударный К-52', limit: 2, secret: false },
  { dept: 'ИВК', reg: '4-й ОВП ИВК «Фантом»', code: 'В-2', name: '2-й вертолётный экипаж', tech: 'Ударный К-52', limit: 2, secret: false },
  { dept: 'ИВК', reg: '4-й ОВП ИВК «Фантом»', code: 'В-3', name: '3-й вертолётный экипаж', tech: 'Ударный К-52', limit: 2, secret: false },
  { dept: 'ИВК', reg: '4-й ОВП ИВК «Фантом»', code: 'В-4', name: '4-й вертолётный экипаж', tech: 'Ударный К-52', limit: 2, secret: false },
  { dept: 'ИВК', reg: '4-й ОВП ИВК «Фантом»', code: 'В-5', name: '5-й вертолётный экипаж', tech: 'Ударный К-52', limit: 2, secret: false },
  // ИВК: 10-й ОВТАП «Витязь» (5)
  { dept: 'ИВК', reg: '10-й ОВТАП «Витязь»', code: 'ТБ-1', name: '1-й транспортный борт', tech: 'М-17 / CRG-130', limit: 1, secret: false },
  { dept: 'ИВК', reg: '10-й ОВТАП «Витязь»', code: 'ТБ-2', name: '2-й транспортный борт', tech: 'М-17 / CRG-130', limit: 1, secret: false },
  { dept: 'ИВК', reg: '10-й ОВТАП «Витязь»', code: 'ТБ-3', name: '3-й транспортный борт', tech: 'М-17 / CRG-130', limit: 1, secret: false },
  { dept: 'ИВК', reg: '10-й ОВТАП «Витязь»', code: 'ТБ-4', name: '4-й транспортный борт', tech: 'М-17 / CRG-130', limit: 1, secret: false },
  { dept: 'ИВК', reg: '10-й ОВТАП «Витязь»', code: 'ТБ-5', name: '5-й транспортный борт', tech: 'М-17 / CRG-130', limit: 1, secret: false },
  // ИСпК: Закрытый контур (5)
  { dept: 'ИСпК', reg: 'ОСО «Мгла»', code: 'ОСО-1', name: '1-й отряд СпН', tech: 'Спецтранспорт ОСО', limit: 5, secret: true },
  { dept: 'ИСпК', reg: 'ОСО «Мгла»', code: 'ОСО-2', name: '2-й отряд СпН', tech: 'Спецтранспорт ОСО', limit: 5, secret: true },
  { dept: 'ИСпК', reg: 'ОАО «Тьма»', code: 'ОАО-1', name: '1-я агентурная сеть', tech: 'Закрытый контур', limit: 2, secret: true },
  { dept: 'ИСпК', reg: 'ОАО «Тьма»', code: 'ОАО-2', name: '2-я агентурная сеть', tech: 'Закрытый контур', limit: 2, secret: true },
  { dept: 'ИСпК', reg: 'ОПО «Культ»', code: 'ОПО-1', name: '1-я группа ПсО', tech: 'Закрытый контур', limit: 2, secret: true },
];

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

function calcRegimentStatus(regName: string, count: number): string {
  if (count <= 0) return 'Не сформирован';
  if (regName.includes('15-й ОМСП')) {
    return count >= 16 ? 'Рота' : count >= 8 ? 'Взвод' : 'Отделение';
  }
  if (regName.includes('10-й ОТП') || regName.includes('20-й ОАП')) {
    return count >= 11 ? 'Рота' : count >= 5 ? 'Взвод' : 'Отделение';
  }
  if (regName.includes('7-й ОИП') || regName.includes('4-й ОВП ИВК')) {
    return count >= 9 ? 'Полк' : count >= 5 ? 'Эскадрилья' : 'Звено';
  }
  if (regName.includes('10-й ОВТАП')) {
    return count >= 5 ? 'Полк' : count >= 3 ? 'Эскадрилья' : 'Звено';
  }
  return 'В строю';
}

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
        if (p.onboarding_status === 'blacklisted') return false;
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
      {/* ОПЕРАТИВНЫЙ ДАШБОРД И СИГНАЛ ГОТОВНОСТИ */}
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

        {/* СЧЁТЧИКИ СОСТАВА */}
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

        {/* ПЕРЕКЛЮЧАТЕЛЬ РЕЖИМОВ ШТАБА */}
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

      {/* РЕЖИМ 1: ЛИЧНЫЙ СОСТАВ И ФИЛЬТРЫ */}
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
              const serviceNum = soldier.service_number || soldier.personal_number || 'Б/Н';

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
                          </div>
                          <div className="text-xs text-[#8E929B] truncate">
                            {rankTitle} • {soldier.position || soldier.position_title || soldier.game_fio || 'В строю'}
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

      {/* РЕЖИМ 2: СЕТКА 35 ТАКТИЧЕСКИХ ЕДИНИЦ (ШТАТНЫЙ СТРОЙ) */}
      {hqView === 'units' && (
        <div className="space-y-3">
          {TACTICAL_UNITS_35.map((unit) => {
            const isMasked = unit.secret && !canSeeSecretIspk;
            const members = activeRoster.filter(
              (p) =>
                p.department_code === unit.dept &&
                (p.squad_unit === unit.code ||
                  String(p.squad_unit || '').startsWith(unit.code + ' '))
            );
            const regTotal = activeRoster.filter(
              (p) => p.department_code === unit.dept && p.sub_unit === unit.reg
            ).length;
            const regStatus = calcRegimentStatus(unit.reg, regTotal);

            const readiness =
              members.length === 0
                ? { label: 'В РЕЗЕРВЕ', color: 'text-[#8E929B]' }
                : members.length < unit.limit
                ? { label: 'НЕПОЛНЫЙ', color: 'text-[#F39C12]' }
                : { label: 'БОЕГОТОВ', color: 'text-[#2ECC71]' };

            return (
              <TacticalCard key={unit.code} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-[#C5A059] font-bold">
                    {unit.dept} • {unit.reg} [{regStatus}]
                  </span>
                  <span className={`font-bold ${readiness.color}`}>
                    {readiness.label} ({members.length}/{unit.limit})
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#F2F2F2]">
                    {unit.code} — {unit.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#8E929B]">{unit.tech}</span>
                </div>

                {isMasked ? (
                  <div className="rounded-[4px] bg-[#121316] p-2 font-mono text-[11px] text-[#C5A059] flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    <span>[ЗАКРЫТЫЙ КОНТУР] • Личный состав зашифрован</span>
                  </div>
                ) : members.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {members.map((m) => (
                      <span
                        key={m.id}
                        className="rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-2.5 py-1 font-mono text-[11px] text-[#DFC07A]"
                      >
                        {m.callsign} ({m.position || 'Боец'})
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-[#8E929B]">Слоты свободны</div>
                )}
              </TacticalCard>
            );
          })}
        </div>
      )}

      {/* РЕЖИМ 3: ЛЕНТА ВОЕННЫХ СБОРОВ (4 РЕГЛАМЕНТА) */}
      {hqView === 'assemblies' && (
        <div className="space-y-4">
          {canCreateAssembly && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewAssembly(!showNewAssembly)}
                className="flex items-center gap-1.5 rounded-[4px] bg-imperial-gold-grad px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Plus className="h-4 w-4" />
                <span>НАЗНАЧИТЬ СБОР</span>
              </button>
            </div>
          )}

          {showNewAssembly && canCreateAssembly && (
            <TacticalCard className="p-5 border-[#C5A059]/40">
              <form onSubmit={handleCreateAssembly} className="space-y-3 text-xs">
                <div className="font-mono font-bold uppercase text-[#C5A059]">
                  ДИРЕКТИВА О ПРОВЕДЕНИИ ВОЕННОГО СБОРА
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={asmType}
                    onChange={(e) => setAsmType(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    <option value="Ежемесячный сбор">1. Ежемесячный сбор (1-е число)</option>
                    <option value="Внеплановый сбор">2. Внеплановый сбор</option>
                    <option value="Экстренный сбор">3. Экстренный сбор</option>
                    <option value="Учебный сбор ООЛС">4. Учебный сбор ООЛС</option>
                  </select>
                  <input
                    type="datetime-local"
                    required
                    value={asmDate}
                    onChange={(e) => setAsmDate(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={asmTitle}
                  onChange={(e) => setAsmTitle(e.target.value)}
                  placeholder="Тема построения / манёвров..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <textarea
                  rows={2}
                  value={asmDesc}
                  onChange={(e) => setAsmDesc(e.target.value)}
                  placeholder="Форма одежды (КБО/КПО «Парадный»), место сбора, задачи..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ОПУБЛИКОВАТЬ СБОР
                </button>
              </form>
            </TacticalCard>
          )}

          {assemblies.length === 0 ? (
            <TacticalCard className="p-8 text-center space-y-2">
              <Radio className="h-8 w-8 text-[#C5A059] mx-auto" strokeWidth={1.5} />
              <div className="font-mono text-xs uppercase text-[#F2F2F2]">
                АКТИВНЫХ ВОЕННЫХ СБОРОВ НЕ НАЗНАЧЕНО
              </div>
            </TacticalCard>
          ) : (
            assemblies.map((asm) => {
              const myAtt = attendance.find(
                (a) => a.assembly_id === asm.id && a.profile_id === currentUserProfile.id
              );
              const inRanksCount = attendance.filter(
                (a) => a.assembly_id === asm.id && a.status === 'in_ranks'
              ).length;

              return (
                <TacticalCard key={asm.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-[#C5A059] font-bold uppercase">{asm.assembly_type}</span>
                    <span className="text-[#8E929B]">
                      {new Date(asm.scheduled_at).toLocaleString('ru-RU')} • Явка: {inRanksCount} чел.
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#F2F2F2]">{asm.title}</h3>
                  {asm.description && <p className="text-xs text-[#8E929B]">{asm.description}</p>}

                  {asm.assembly_type === 'Ежемесячный сбор' && (
                    <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3 text-[11px] text-[#8E929B] space-y-1">
                      <div className="font-mono text-[#DFC07A] uppercase">
                        ЧЕК-ЛИСТ СТРОЕВОГО СМОТРА (1-Е ЧИСЛО):
                      </div>
                      <div>• КПО «Парадный» (берет по роду войск) и стоковый АКА-12</div>
                      <div>• Светлый оттенок кожи, отсутствие растительности на лице/голове</div>
                      <div>• Готовность к проверке 8 уставных фраз и 18 строевых команд</div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkAttendance(asm.id, 'in_ranks')}
                      className={`flex items-center justify-center gap-1.5 rounded-[4px] border py-2 font-mono text-xs uppercase ${
                        myAtt?.status === 'in_ranks'
                          ? 'border-[#2ECC71] bg-[#2ECC71] text-[#121316] font-bold'
                          : 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>В СТРОЮ</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkAttendance(asm.id, 'inactive')}
                      className={`flex items-center justify-center gap-1.5 rounded-[4px] border py-2 font-mono text-xs uppercase ${
                        myAtt?.status === 'inactive'
                          ? 'border-[#E74C3C] bg-[#E74C3C] text-[#F2F2F2] font-bold'
                          : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
                      }`}
                    >
                      <XCircle className="h-4 w-4" />
                      <span>НЕАКТИВ</span>
                    </button>
                  </div>
                </TacticalCard>
              );
            })
          )}
        </div>
      )}

      {/* МОДАЛЬНАЯ КАРТОЧКА ЛИЧНОГО ДЕЛА В ШТАБЕ */}
      {selectedSoldier && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedSoldier(null)}
        >
          <div
            className="w-full max-w-md rounded-[4px] border border-[#C5A059] bg-[#181A1F] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#C5A059]">
                <Shield className="h-4 w-4" />
                <span>ЛИЧНОЕ ДЕЛО // {selectedSoldier.service_number || 'ИГШ'}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSoldier(null)}
                className="font-mono text-xs text-[#8E929B] hover:text-[#F2F2F2]"
              >
                [ЗАКРЫТЬ]
              </button>
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold uppercase text-[#F2F2F2]">
                {selectedSoldier.callsign || 'Без позывного'}
              </h2>
              <p className="text-xs text-[#8E929B]">
                {selectedSoldier.game_fio || 'ФИО не указано'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-[4px] bg-[#121316] p-3">
                <div className="font-mono text-[10px] text-[#8E929B]">ЗВАНИЕ</div>
                <div className="mt-0.5 font-semibold text-[#DFC07A]">
                  {getRankTitle(selectedSoldier.rank_id)}
                </div>
              </div>
              <div className="rounded-[4px] bg-[#121316] p-3">
                <div className="font-mono text-[10px] text-[#8E929B]">ОРГАН / КОРПУС</div>
                <div className="mt-0.5 font-semibold text-[#F2F2F2]">
                  {selectedSoldier.department_code || '—'}
                </div>
              </div>
              <div className="rounded-[4px] bg-[#121316] p-3 col-span-2">
                <div className="font-mono text-[10px] text-[#8E929B]">ШТАТНАЯ ДОЛЖНОСТЬ</div>
                <div className="mt-0.5 font-semibold text-[#F2F2F2]">
                  {selectedSoldier.position || selectedSoldier.position_title || 'Не назначена'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
