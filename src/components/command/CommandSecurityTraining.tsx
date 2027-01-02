'use client';

import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Award,
  Save,
  Upload,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { CommandSecurityTraining } from '@/components/command/CommandSecurityTraining';
import { TicketChatBox } from '@/components/ui/TicketChatBox';

interface CommandCenterProps {
  currentProfile?: Record<string, any>;
  currentUserProfile?: Record<string, any>;
  initialProfiles: Record<string, any>[];
  initialApplications: Record<string, any>[];
  ranks?: Record<string, any>[];
  initialAlert?: Record<string, any> | null;
  initialAlertStatus?: Record<string, any> | null;
  initialDisciplinary?: Record<string, any>[];
  initialComplaints?: Record<string, any>[];
  initialReports?: Record<string, any>[];
}

const DEPT_ROLES_CATALOG: Record<string, string[]> = {
  ИГШ: [
    'Главнокомандующий',
    'Начальник ИГШ',
    'Командующий ИСК',
    'Командующий ИВК',
    'Командующий ИСпК',
    'Начальник ИСБ',
    'Начальник ИСИ',
    'Начальник ИСО',
  ],
  ИСК: [
    'Стрелок',
    'Снайпер',
    'Пулеметчик',
    'Наводчик орудия ОБТ',
    'Механик-водитель ОБТ',
    'Наводчик орудия САУ',
    'Механик-водитель САУ',
    'Медик',
    'Водитель',
    'Оператор дронов',
    'Корректировщик',
    'Зенитчик',
    'Командир 15-го ОМСП',
    'Командир 10-го ОТП',
    'Командир 20-го ОАП',
  ],
  ИВК: [
    'Пилот БС',
    'Штурман БС',
    'Пилот БВ',
    'Штурман БВ',
    'Пилот ТС',
    'Регулировщик',
    'Командир 7-го ОИП',
    'Командир 4-го ОВП ИВК',
    'Командир 10-го ОВТАП',
  ],
  ИСпК: [
    'Стрелок ОСО',
    'Снайпер ОСО',
    'Пулемётчик ОСО',
    'Агент ОАО',
    'Агент ОПО',
    'Медик',
    'Зенитчик',
    'Командир ОСО «Мгла»',
    'Командир ОАО «Тьма»',
    'Командир ОПО «Культ»',
  ],
  ИСБ: [
    'Общевойсковой инспектор',
    'Стрелок-пограничник',
    'Снайпер',
    'Пулемётчик',
    'Куратор ИСК',
    'Куратор ИВК',
    'Куратор ИСпК',
    'Общевойсковой куратор',
    'Командир ОВП',
    'Командир ОВК',
    'Командир ОПС',
  ],
  ИСИ: ['Инструктор ООКС', 'Инструктор ООЛС'],
  ИСО: ['Сотрудник ОКО', 'Сотрудник ОИО', 'Начальник ОКО', 'Начальник ОИО'],
};

const POSITIONAL_AUTO_TIER: Record<string, number> = {
  Главнокомандующий: 10,
  'Начальник ИГШ': 9,
  'Командующий ИСК': 9,
  'Командующий ИВК': 9,
  'Командующий ИСпК': 9,
  'Начальник ИСБ': 9,
  'Начальник ИСИ': 9,
  'Начальник ИСО': 9,
  'Командир 15-го ОМСП': 8,
  'Командир 10-го ОТП': 8,
  'Командир 20-го ОАП': 8,
  'Командир 7-го ОИП': 8,
  'Командир 4-го ОВП ИВК': 8,
  'Командир 10-го ОВТАП': 8,
  'Командир ОСО «Мгла»': 8,
  'Командир ОАО «Тьма»': 8,
  'Командир ОПО «Культ»': 8,
  'Командир ОВП': 8,
  'Командир ОВК': 8,
  'Командир ОПС': 8,
  'Начальник ОКО': 8,
  'Начальник ОИО': 8,
};

const TACTICAL_SLOT_CODES = [
  'П-1', 'П-2', 'П-3',
  'Т-1', 'Т-2', 'Т-3', 'Т-4', 'Т-5', 'Т-6',
  'А-1', 'А-2', 'А-3', 'А-4', 'А-5', 'А-6',
  'И-1', 'И-2', 'И-3', 'И-4', 'И-5',
  'В-1', 'В-2', 'В-3', 'В-4', 'В-5',
  'ТБ-1', 'ТБ-2', 'ТБ-3', 'ТБ-4', 'ТБ-5',
  'ОСО-1', 'ОСО-2', 'ОАО-1', 'ОАО-2', 'ОПО-1',
];

const AWARDS_CATALOG = [
  'Медаль «Золотая звезда»',
  'Орден Мужества',
  'Знак отличия – Георгиевский крест I степени',
  'Знак отличия – Георгиевский крест II степени',
  'Знак отличия – Георгиевский крест III степени',
  'Знак отличия – Георгиевский крест IV степени',
  'Медаль «За спортивные достижения»',
  'Медаль «За противодействие шпионажу»',
  'Медаль «За поддержание правопорядка»',
  'Медаль «За противодействие интервенции»',
  'Медаль «За информационное противодействие»',
  'Медаль «За кадровое обеспечение»',
  'Медаль «За учебное обеспечение»',
];

export function CommandCenter({
  currentProfile: propCurrentProfile,
  currentUserProfile,
  initialProfiles,
  initialApplications,
  ranks = [],
  initialAlert = null,
  initialAlertStatus = null,
  initialDisciplinary = [],
  initialComplaints = [],
  initialReports = [],
}: CommandCenterProps) {
  const activeActor = propCurrentProfile || currentUserProfile || {};
  const activeAlertObj = initialAlert || initialAlertStatus || null;

  const [terminal, setTerminal] = useState<'asu' | 'asb' | 'asi' | 'alert'>('asu');
  const [asuSubTab, setAsuSubTab] = useState<'apps' | 'personnel' | 'import' | 'awards'>('personnel');

  const [profiles, setProfiles] = useState(initialProfiles);
  const [applications, setApplications] = useState(initialApplications);
  const [disciplinaryList, setDisciplinaryList] = useState(initialDisciplinary);
  const [complaintsList, setComplaintsList] = useState(initialComplaints);
  const [reportsList, setReportsList] = useState(initialReports);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeRoster = useMemo(
    () => profiles.filter((p) => p.onboarding_status !== 'blacklisted'),
    [profiles]
  );

  const [selectedSoldierId, setSelectedSoldierId] = useState<string>(
    activeRoster[0]?.id || initialProfiles[0]?.id || ''
  );
  const selectedSoldier = useMemo(
    () => profiles.find((p) => p.id === selectedSoldierId) || null,
    [profiles, selectedSoldierId]
  );

  const [editCallsign, setEditCallsign] = useState(selectedSoldier?.callsign || '');
  const [editFio, setEditFio] = useState(selectedSoldier?.game_fio || '');
  const [editServiceNum, setEditServiceNum] = useState(
    selectedSoldier?.service_number || selectedSoldier?.personal_number || ''
  );
  const [editRankId, setEditRankId] = useState<number>(Number(selectedSoldier?.rank_id ?? 1));
  const [editDept, setEditDept] = useState(selectedSoldier?.department_code || 'ИСК');
  const [editAttached, setEditAttached] = useState(selectedSoldier?.attached_service || '');
  const [editPosition, setEditPosition] = useState(
    selectedSoldier?.position || selectedSoldier?.position_title || ''
  );
  const [editSquadUnit, setEditSquadUnit] = useState(selectedSoldier?.squad_unit || '');
  const [editOpsCount, setEditOpsCount] = useState<number>(
    Number(selectedSoldier?.operations_count ?? selectedSoldier?.ops_count ?? 0)
  );
  const [editStatus, setEditStatus] = useState(selectedSoldier?.onboarding_status || 'active_duty');
  const [editIsVrio, setEditIsVrio] = useState(Boolean(selectedSoldier?.is_vrio));

  const [importDiscordId, setImportDiscordId] = useState('');
  const [importCallsign, setImportCallsign] = useState('');
  const [importFio, setImportFio] = useState('');
  const [importServiceNum, setImportServiceNum] = useState('');
  const [importDept, setImportDept] = useState('ИСК');
  const [importRankId, setImportRankId] = useState<number>(1);
  const [importPosition, setImportPosition] = useState('Стрелок');

  const [awardTitle, setAwardTitle] = useState(AWARDS_CATALOG[0]);
  const [awardReason, setAwardReason] = useState('');

  const isHighCommand =
    Boolean(activeActor.is_cms_admin) ||
    activeActor.department_code === 'ИГШ' ||
    Number(activeActor.rank_id ?? 0) >= 9;

  const canAccessAsb = isHighCommand || activeActor.department_code === 'ИСБ';
  const canAccessAsi =
    isHighCommand ||
    activeActor.department_code === 'ИСИ' ||
    activeActor.attached_service === 'ИСИ';

  const handleSelectSoldier = (id: string) => {
    setSelectedSoldierId(id);
    const s = profiles.find((p) => p.id === id);
    if (s) {
      setEditCallsign(s.callsign || '');
      setEditFio(s.game_fio || '');
      setEditServiceNum(s.service_number || s.personal_number || '');
      setEditRankId(Number(s.rank_id ?? 1));
      setEditDept(s.department_code || 'ИСК');
      setEditAttached(s.attached_service || '');
      setEditPosition(s.position || s.position_title || '');
      setEditSquadUnit(s.squad_unit || '');
      setEditOpsCount(Number(s.operations_count ?? s.ops_count ?? 0));
      setEditStatus(s.onboarding_status || 'active_duty');
      setEditIsVrio(Boolean(s.is_vrio));
    }
  };

  const refreshAll = async () => {
    const supabase = createClient();
    const [profRes, appRes, discRes, compRes, repRes] = await Promise.all([
      supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
      supabase.from('rookie_applications').select('*').order('created_at', { ascending: false }),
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

    const profList = profRes.data || profiles;
    if (profRes.data) setProfiles(profRes.data);
    if (appRes.data) {
      setApplications(
        appRes.data.map((a: any) => ({
          ...a,
          profiles: profList.find((p: any) => p.id === (a.applicant_id || a.profile_id)) || null,
        }))
      );
    }
    if (discRes.data) setDisciplinaryList(discRes.data);
    if (compRes.data) setComplaintsList(compRes.data);
    if (repRes.data) setReportsList(repRes.data);
  };

  const handleApplicationDecision = async (
    app: Record<string, any>,
    decision: 'approved' | 'rejected'
  ) => {
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    await supabase
      .from('rookie_applications')
      .update({ status: decision, reviewed_by: activeActor.id })
      .eq('id', app.id);

    if (decision === 'approved') {
      const isStep1 = Number(app.step) === 1;
      const isExemptKmb = String(app.answers?.['Уровень в Harekat 2'] || '').includes('≥ 30');
      const nextStatus = isStep1
        ? 'approved_rookie'
        : isExemptKmb
        ? 'active_duty'
        : 'in_training_kmb';

      const profUpdate: Record<string, any> = { onboarding_status: nextStatus };
      if (!isStep1) {
        if (app.callsign) profUpdate.callsign = app.callsign;
        if (app.game_fio) profUpdate.game_fio = app.game_fio;
        profUpdate.department_code = null;
        profUpdate.rank_id = isExemptKmb ? 1 : 0;
      }
      await supabase.from('profiles').update(profUpdate).eq('id', app.profile_id);
    } else if (Number(app.step) === 1) {
      await supabase
        .from('profiles')
        .update({ onboarding_status: 'rejected_screening' })
        .eq('id', app.profile_id);
    }

    setApplications((prev) =>
      prev.map((item) => (item.id === app.id ? { ...item, status: decision } : item))
    );

    setFeedback({
      type: 'ok',
      text: decision === 'approved' ? 'Заявка кандидата одобрена.' : 'Заявка отклонена.',
    });
    await refreshAll();
    setBusy(false);
  };

  const handleReportDecision = async (rep: Record<string, any>, decision: 'approved' | 'rejected') => {
    setBusy(true);
    const supabase = createClient();
    await supabase
      .from('reports')
      .update({ status: decision, reviewed_by: activeActor.id })
      .eq('id', rep.id);
    setReportsList((prev) =>
      prev.map((item) => (item.id === rep.id ? { ...item, status: decision } : item))
    );
    setFeedback({
      type: 'ok',
      text: decision === 'approved' ? 'Рапорт утверждён и тикет закрыт.' : 'Рапорт отклонён и тикет закрыт.',
    });
    await refreshAll();
    setBusy(false);
  };

  const handleSavePersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId || !selectedSoldier) return;
    setBusy(true);
    setFeedback(null);

    const isBan = editStatus === 'blacklisted';

    if (!isBan) {
      const isCmdPost =
        editDept === 'ИГШ' ||
        editPosition.includes('Командир') ||
        editPosition.includes('Начальник');
      if (isCmdPost && editAttached === 'ИСИ') {
        setFeedback({
          type: 'err',
          text: 'Конфликт интересов (п. 4.1 ИСИ-Т №001): инструктор ИСИ не может занимать командную должность или входить в ИГШ.',
        });
        setBusy(false);
        return;
      }

      const oldRank = Number(selectedSoldier.rank_id ?? 1);
      const hasActivePenalties =
        Number(selectedSoldier.warns_count ?? 0) > 0 ||
        Number(selectedSoldier.rebukes_count ?? 0) > 0;
      if (editRankId > oldRank && hasActivePenalties && !POSITIONAL_AUTO_TIER[editPosition]) {
        setFeedback({
          type: 'err',
          text: 'Повышение звания заблокировано: у военнослужащего имеются активные взыскания ИСБ.',
        });
        setBusy(false);
        return;
      }
    }

    const oldRank = Number(selectedSoldier.rank_id ?? 1);
    const supabase = createClient();
    const payload: Record<string, any> = isBan
      ? {
          onboarding_status: 'blacklisted',
          department_code: null,
          attached_service: null,
          rank_id: 0,
          is_vrio: false,
        }
      : {
          callsign: editCallsign.trim() || null,
          game_fio: editFio.trim() || null,
          rank_id: Number(editRankId),
          department_code: editDept,
          attached_service: editAttached || null,
          onboarding_status: editStatus,
          is_vrio: editIsVrio,
        };

    if (!isBan) {
      if (editRankId !== oldRank) payload.rank_assigned_at = new Date().toISOString();
      if ('service_number' in selectedSoldier) payload.service_number = editServiceNum.trim() || null;
      if ('personal_number' in selectedSoldier) payload.personal_number = editServiceNum.trim() || null;
      if ('position' in selectedSoldier) payload.position = editPosition.trim() || null;
      if ('position_title' in selectedSoldier) payload.position_title = editPosition.trim() || null;
      if ('squad_unit' in selectedSoldier) payload.squad_unit = editSquadUnit.trim() || null;
      if ('operations_count' in selectedSoldier) payload.operations_count = Number(editOpsCount);
      if ('ops_count' in selectedSoldier) payload.ops_count = Number(editOpsCount);
    }

    const { error } = await supabase.from('profiles').update(payload).eq('id', selectedSoldierId);
    if (error) {
      setFeedback({ type: 'err', text: `Ошибка приказа: ${error.message}` });
    } else {
      if (isBan) {
        const targetDisId = selectedSoldier.discord_id || selectedSoldier.id;
        await supabase.from('blacklist_registry').delete().eq('discord_id', targetDisId);
        await supabase.from('blacklist_registry').insert({
          discord_id: targetDisId,
          ban_type: 'ЧС Блока',
          target_name: editCallsign.trim() || selectedSoldier.discord_username || 'Нарушитель',
          reason: 'Внесён в ЧС приказом АСУ ИГШ',
        });
      }

      setFeedback({
        type: 'ok',
        text: isBan
          ? 'Нарушитель переведён в Чёрный список (отображается в «Документы → Реестр ЧС»).'
          : 'Кадровый приказ ИГШ успешно утверждён.',
      });
      await refreshAll();
    }
    setBusy(false);
  };

  const handleImportSoldier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importDiscordId.trim() || !importCallsign.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('profiles').upsert(
      {
        discord_id: importDiscordId.trim(),
        callsign: importCallsign.trim(),
        game_fio: importFio.trim() || null,
        service_number: importServiceNum.trim() || null,
        department_code: importDept,
        rank_id: Number(importRankId),
        position: importPosition,
        onboarding_status: 'active_duty',
      },
      { onConflict: 'discord_id' }
    );

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка импорта: ${error.message}` });
    } else {
      setFeedback({
        type: 'ok',
        text: `Личное дело (${importCallsign}) импортировано и привязано к Discord ID ${importDiscordId}.`,
      });
      setImportDiscordId('');
      setImportCallsign('');
      setImportFio('');
      setImportServiceNum('');
      await refreshAll();
    }
    setBusy(false);
  };

  const handleIssueAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from('soldier_awards').insert({
      profile_id: selectedSoldierId,
      title: awardTitle,
      reason: awardReason.trim() || null,
      awarded_by: activeActor.id,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
    } else {
      setFeedback({ type: 'ok', text: `Награда «${awardTitle}» внесена в личное дело.` });
      setAwardReason('');
    }
    setBusy(false);
  };

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const pendingReports = reportsList.filter((r) => r.status === 'pending');
  const currentDeptRoles = DEPT_ROLES_CATALOG[editDept] || ['Стрелок'];

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <ShieldAlert className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
              РАЗДЕЛ 3 // ТЕРМИНАЛ УПРАВЛЕНИЯ ИГШ
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
              Пульт управления (АСУ • АСБ • АСИ)
            </h1>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setTerminal('asu');
              setFeedback(null);
            }}
            className={`py-2.5 px-2 rounded-[4px] border uppercase ${
              terminal === 'asu'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            [АСУ] КАДРЫ
          </button>

          {canAccessAsb && (
            <button
              type="button"
              onClick={() => {
                setTerminal('asb');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'asb'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              [АСБ] ИСБ
            </button>
          )}

          {canAccessAsi && (
            <button
              type="button"
              onClick={() => {
                setTerminal('asi');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'asi'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              [АСИ] ИСИ
            </button>
          )}

          {isHighCommand && (
            <button
              type="button"
              onClick={() => {
                setTerminal('alert');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'alert'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/20 text-[#E74C3C] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              ТРЕВОГИ
            </button>
          )}
        </div>
      </TacticalCard>

      {feedback && (
        <div
          className={`rounded-[4px] border p-3.5 font-mono text-xs ${
            feedback.type === 'ok'
              ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
              : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {terminal === 'asu' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
            {[
              { id: 'personnel', label: 'КАДРОВЫЙ ПРИКАЗ' },
              { id: 'apps', label: `ОЧЕРЕДЬ (${pendingApps.length + pendingReports.length})` },
              { id: 'import', label: 'ИМПОРТ ПО DISCORD ID' },
              { id: 'awards', label: 'НАГРАДЫ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAsuSubTab(t.id as any)}
                className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                  asuSubTab === t.id
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                    : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {asuSubTab === 'personnel' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleSavePersonnel} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                    ВОЕННОСЛУЖАЩИЙ
                  </label>
                  <select
                    value={selectedSoldierId}
                    onChange={(e) => handleSelectSoldier(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                  >
                    {activeRoster.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callsign || p.discord_username || 'Без позывного'} ({p.department_code || '—'} • ранг {p.rank_id ?? 0})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПОЗЫВНОЙ
                    </label>
                    <input
                      type="text"
                      value={editCallsign}
                      onChange={(e) => setEditCallsign(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЛИЧНЫЙ НОМЕР / ЖЕТОН
                    </label>
                    <input
                      type="text"
                      value={editServiceNum}
                      onChange={(e) => setEditServiceNum(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ИГРОВОЕ ФИО
                  </label>
                  <input
                    type="text"
                    value={editFio}
                    onChange={(e) => setEditFio(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ВОИНСКОЕ ЗВАНИЕ
                    </label>
                    <select
                      value={editRankId}
                      onChange={(e) => setEditRankId(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                    >
                      {ranks.filter((r) => Number(r.rank_order ?? r.id) > 0).length > 0 ? (
                        ranks
                          .filter((r) => Number(r.rank_order ?? r.id) > 0)
                          .map((r) => {
                            const orderVal = Number(r.rank_order ?? r.id);
                            return (
                              <option key={r.id} value={orderVal}>
                                {r.name || r.title} ({orderVal})
                              </option>
                            );
                          })
                      ) : (
                        <option value={editRankId}>Ранг: {editRankId}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ОРГАН / КОРПУС
                    </label>
                    <select
                      value={editDept}
                      onChange={(e) => {
                        const nextDept = e.target.value;
                        setEditDept(nextDept);
                        const rolesForDept = DEPT_ROLES_CATALOG[nextDept];
                        if (rolesForDept?.length) {
                          setEditPosition(rolesForDept[0]);
                          if (POSITIONAL_AUTO_TIER[rolesForDept[0]]) {
                            setEditRankId(POSITIONAL_AUTO_TIER[rolesForDept[0]]);
                          }
                        }
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      {['ИГШ', 'ИСпК', 'ИСК', 'ИВК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ШТАТНАЯ ДОЛЖНОСТЬ (АСУ)
                    </label>
                    <select
                      value={editPosition}
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        setEditPosition(nextRole);
                        if (POSITIONAL_AUTO_TIER[nextRole]) {
                          setEditRankId(POSITIONAL_AUTO_TIER[nextRole]);
                        }
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                    >
                      {!currentDeptRoles.includes(editPosition) && editPosition && (
                        <option value={editPosition}>{editPosition}</option>
                      )}
                      {currentDeptRoles.map((roleName) => (
                        <option key={roleName} value={roleName}>
                          {roleName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ТАКТИЧЕСКАЯ ЕДИНИЦА (35 СЛОТОВ)
                    </label>
                    <select
                      value={editSquadUnit}
                      onChange={(e) => setEditSquadUnit(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="">[Не закреплена]</option>
                      {TACTICAL_SLOT_CODES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИКОМАНДИРОВАНИЕ
                    </label>
                    <select
                      value={editAttached}
                      onChange={(e) => setEditAttached(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="">Нет</option>
                      <option value="ИСИ">ИСИ</option>
                      <option value="ИСО">ИСО</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      БОЕВЫЕ ВЫЕЗДЫ
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editOpsCount}
                      onChange={(e) => setEditOpsCount(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      СТАТУС СЛУЖБЫ
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="active_duty">В строю (active_duty)</option>
                      <option value="in_training_kmb">Курсант КМБ</option>
                      <option value="approved_rookie">Одобрен (Ступень 2)</option>
                      <option value="pending_screening">На фильтрации</option>
                      <option value="blacklisted">Архив / ЧС</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#8E929B]">
                  <input
                    type="checkbox"
                    checked={editIsVrio}
                    onChange={(e) => setEditIsVrio(e.target.checked)}
                    className="accent-[#C5A059]"
                  />
                  <span>Временно исполняющий обязанности (ВрИО)</span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Save className="h-4 w-4" />
                  <span>УТВЕРДИТЬ КАДРОВЫЙ ПРИКАЗ</span>
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'apps' && (
            <div className="space-y-3">
              {pendingApps.length === 0 && pendingReports.length === 0 ? (
                <TacticalCard className="p-6 text-center font-mono text-xs text-[#8E929B]">
                  НОВЫХ ЗАЯВОК И РАПОРТОВ НЕТ
                </TacticalCard>
              ) : (
                <>
                  {pendingApps.map((app) => (
                    <TacticalCard key={app.id} className="p-5 space-y-3">
                      <div className="font-mono text-[11px] text-[#C5A059]">
                        АНКЕТА СТУПЕНИ {app.step} • {app.profiles?.discord_username || 'Кандидат'}
                      </div>
                      <div className="text-xs text-[#F2F2F2] space-y-1">
                        {app.answers &&
                          Object.entries(app.answers).map(([k, v]) => (
                            <div key={k}>
                              <span className="text-[#8E929B]">{k}:</span> {String(v)}
                            </div>
                          ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'approved')}
                          className="rounded-[4px] bg-[#2ECC71] py-2 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          ОДОБРИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C]/50 py-2 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                        >
                          ОТКЛОНИТЬ
                        </button>
                      </div>
                    </TacticalCard>
                  ))}

                  {pendingReports.map((rep) => (
                    <TacticalCard key={rep.id} className="p-5 space-y-3">
                      <div className="font-mono text-[11px] text-[#DFC07A]">
                        РАПОРТ: {rep.report_type} • ОТ: {rep.profiles?.callsign || 'Боец'}
                      </div>
                      <div className="text-xs text-[#F2F2F2] space-y-1">
                        {rep.payload &&
                          Object.entries(rep.payload).map(([k, v]) => (
                            <div key={k}>
                              <span className="text-[#8E929B]">{k}:</span> {String(v)}
                            </div>
                          ))}
                      </div>

                      <TicketChatBox
                        table="reports"
                        recordId={rep.id}
                        initialMessages={rep.messages}
                        isClosed={rep.status !== 'pending'}
                        profile={activeActor}
                        roleLabel="ШТАБ ИГШ"
                        title="ТИКЕТ-ЧАТ ПО РАПОРТУ"
                      />

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReportDecision(rep, 'approved')}
                          className="rounded-[4px] bg-[#2ECC71] py-2 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          УТВЕРДИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReportDecision(rep, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C]/50 py-2 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                        >
                          ОТКЛОНИТЬ
                        </button>
                      </div>
                    </TacticalCard>
                  ))}
                </>
              )}
            </div>
          )}

          {asuSubTab === 'import' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleImportSoldier} className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
                  <Upload className="h-4 w-4" />
                  <span>Мастер импорта действующего состава по Discord ID</span>
                </div>
                <p className="text-xs text-[#8E929B]">
                  При первом входе через Discord OAuth2 аккаунт бойца автоматически привяжется к этой карточке без прохождения анкет.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={importDiscordId}
                    onChange={(e) => setImportDiscordId(e.target.value)}
                    placeholder="Discord ID (18 цифр) *"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    required
                    value={importCallsign}
                    onChange={(e) => setImportCallsign(e.target.value)}
                    placeholder="Позывной *"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={importFio}
                    onChange={(e) => setImportFio(e.target.value)}
                    placeholder="Игровое ФИО"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    value={importServiceNum}
                    onChange={(e) => setImportServiceNum(e.target.value)}
                    placeholder="Личный номер (напр. ИСК-001)"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={importDept}
                    onChange={(e) => setImportDept(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {['ИГШ', 'ИСпК', 'ИСК', 'ИВК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    value={importRankId}
                    onChange={(e) => setImportRankId(Number(e.target.value))}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                  >
                    {ranks
                      .filter((r) => Number(r.rank_order ?? r.id) > 0)
                      .map((r) => {
                        const orderVal = Number(r.rank_order ?? r.id);
                        return (
                          <option key={r.id} value={orderVal}>
                            {r.name || r.title} ({orderVal})
                          </option>
                        );
                      })}
                  </select>
                  <input
                    type="text"
                    value={importPosition}
                    onChange={(e) => setImportPosition(e.target.value)}
                    placeholder="Должность"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ИМПОРТИРОВАТЬ КАРТОЧКУ В АСУ
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'awards' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleIssueAward} className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
                  <Award className="h-4 w-4" />
                  <span>Приказ о награждении (13 госнаград 8-го ОТО)</span>
                </div>
                <select
                  value={selectedSoldierId}
                  onChange={(e) => handleSelectSoldier(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                >
                  {activeRoster.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.callsign || 'Боец'}
                    </option>
                  ))}
                </select>
                <select
                  value={awardTitle}
                  onChange={(e) => setAwardTitle(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
                >
                  {AWARDS_CATALOG.map((aw) => (
                    <option key={aw} value={aw}>
                      {aw}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={awardReason}
                  onChange={(e) => setAwardReason(e.target.value)}
                  placeholder="Основание награждения..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ОФОРМИТЬ ПРИКАЗ О НАГРАЖДЕНИИ
                </button>
              </form>
            </TacticalCard>
          )}
        </div>
      )}

      {(terminal === 'asb' || terminal === 'asi' || terminal === 'alert') && (
        <CommandSecurityTraining
          terminal={terminal}
          activeActor={activeActor}
          profiles={activeRoster}
          disciplinaryList={disciplinaryList}
          complaintsList={complaintsList}
          activeAlertObj={activeAlertObj}
          isHighCommand={isHighCommand}
          canAccessAsb={canAccessAsb}
          canAccessAsi={canAccessAsi}
          busy={busy}
          setBusy={setBusy}
          setFeedback={setFeedback}
          refreshAll={refreshAll}
        />
      )}
    </div>
  );
}
