'use client';

import React, { useMemo, useState } from 'react';
import {
  Sliders,
  Users,
  ShieldAlert,
  GraduationCap,
  Radio,
  Save,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { CommandSecurityTraining } from '@/components/command/CommandSecurityTraining';
import { CommandSummariesPanel } from '@/components/command/CommandSummariesPanel';
import { CommandAsuQueue } from '@/components/command/CommandAsuQueue';
import { CommandAsuExtras } from '@/components/command/CommandAsuExtras';
import {
  DEPT_ROLES_CATALOG,
  DEPT_SECONDARY_ROLES_CATALOG,
  POSITIONAL_AUTO_TIER,
  TACTICAL_SLOTS_CATALOG,
  computeNextBadgeNumber,
} from '@/lib/commandCatalogs';

interface CommandCenterProps {
  currentUserProfile?: Record<string, any>;
  currentProfile?: Record<string, any>;
  initialProfiles: Record<string, any>[];
  initialApplications: Record<string, any>[];
  initialReports?: Record<string, any>[];
  initialDisciplinary?: Record<string, any>[];
  initialComplaints?: Record<string, any>[];
  initialAlertStatus?: Record<string, any> | null;
  initialAlert?: Record<string, any> | null;
  ranks?: Record<string, any>[];
}

const DEPARTMENTS = ['ИГШ', 'ИСпК', 'ИСК', 'ИВК', 'ИСБ', 'ИСИ', 'ИСО'];

export function CommandCenter({
  currentUserProfile,
  currentProfile,
  initialProfiles,
  initialApplications,
  initialReports = [],
  initialDisciplinary = [],
  initialComplaints = [],
  initialAlertStatus = null,
  initialAlert = null,
}: CommandCenterProps) {
  const baseUser = currentUserProfile || currentProfile || {};
  const [terminal, setTerminal] = useState<'asu' | 'asb' | 'asi' | 'alert'>('asu');
  const [asuSubTab, setAsuSubTab] = useState<'apps' | 'personnel' | 'import' | 'awards' | 'summary'>('personnel');

  const [profiles, setProfiles] = useState<Record<string, any>[]>(initialProfiles);
  const [applications, setApplications] = useState<Record<string, any>[]>(initialApplications);
  const [reports, setReports] = useState<Record<string, any>[]>(initialReports);
  const [disciplinaryList, setDisciplinaryList] = useState<Record<string, any>[]>(initialDisciplinary);
  const [complaintsList, setComplaintsList] = useState<Record<string, any>[]>(initialComplaints);
  const [activeAlertObj, setActiveAlertObj] = useState<Record<string, any> | null>(
    initialAlertStatus || initialAlert
  );

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeActor = useMemo(() => {
    const found = profiles.find((p) => p.id === baseUser.id);
    return found ? { ...baseUser, ...found } : baseUser;
  }, [profiles, baseUser]);

  const isHighCommand =
    Boolean(activeActor.is_cms_admin) ||
    activeActor.department_code === 'ИГШ' ||
    Number(activeActor.rank_id ?? 0) >= 9;

  const canReviewApps =
    isHighCommand ||
    activeActor.department_code === 'ИСО' ||
    activeActor.attached_service === 'ИСО';

  const canAccessAsb =
    isHighCommand ||
    activeActor.department_code === 'ИСБ' ||
    activeActor.attached_service === 'ИСБ';

  const canAccessAsi =
    isHighCommand ||
    activeActor.department_code === 'ИСИ' ||
    activeActor.attached_service === 'ИСИ';

  // Исключаем уволенных (dismissed) и заблокированных (blacklisted) из всех списков сайта
  const assignableRoster = useMemo(() => {
    return profiles.filter(
      (p) => p.onboarding_status !== 'blacklisted' && p.onboarding_status !== 'dismissed'
    );
  }, [profiles]);

  const activeRoster = useMemo(() => {
    return profiles.filter(
      (p) =>
        p.onboarding_status === 'active_duty' &&
        Boolean(p.department_code) &&
        DEPARTMENTS.includes(p.department_code)
    );
  }, [profiles]);

  const [selectedSoldierId, setSelectedSoldierId] = useState<string>(assignableRoster[0]?.id || '');
  const selectedSoldier =
    assignableRoster.find((p) => p.id === selectedSoldierId) || assignableRoster[0] || null;

  const [editCallsign, setEditCallsign] = useState(selectedSoldier?.callsign || '');
  const [editFio, setEditFio] = useState(selectedSoldier?.game_fio || '');
  const [editRankId, setEditRankId] = useState<number>(Number(selectedSoldier?.rank_id ?? 1));
  const [editDept, setEditDept] = useState(selectedSoldier?.department_code || 'ИСК');
  const [editAttachedService, setEditAttachedService] = useState(selectedSoldier?.attached_service || '');
  const [editPosition, setEditPosition] = useState(
    selectedSoldier?.position ||
      selectedSoldier?.position_title ||
      DEPT_ROLES_CATALOG[selectedSoldier?.department_code || 'ИСК']?.[0] ||
      'Стрелок'
  );
  const [editSecondaryPosition, setEditSecondaryPosition] = useState(
    selectedSoldier?.secondary_position || ''
  );
  const [editSquadUnit, setEditSquadUnit] = useState(selectedSoldier?.squad_unit || '');
  const [editBadge, setEditBadge] = useState(
    selectedSoldier?.badge_number ||
      selectedSoldier?.service_number ||
      computeNextBadgeNumber(selectedSoldier?.department_code || 'ИСК', activeRoster, selectedSoldier?.id)
  );
  const [editSorties, setEditSorties] = useState<number>(Number(selectedSoldier?.combat_sorties ?? 0));
  const [editStatus, setEditStatus] = useState(selectedSoldier?.onboarding_status || 'active_duty');
  const [editIsVrio, setEditIsVrio] = useState<boolean>(Boolean(selectedSoldier?.is_vrio));

  const handleSelectSoldier = (id: string, sourceList: Record<string, any>[] = assignableRoster) => {
    setSelectedSoldierId(id);
    const s = sourceList.find((p) => p.id === id);
    if (!s) return;
    const dept = s.department_code || 'ИСК';
    const roles = DEPT_ROLES_CATALOG[dept] || ['Военнослужащий'];
    const currentPos = s.position || s.position_title || '';
    const existingBadge = s.badge_number || s.service_number || '';

    setEditCallsign(s.callsign || '');
    setEditFio(s.game_fio || '');
    setEditRankId(Number(s.rank_id ?? 1));
    setEditDept(dept);
    setEditAttachedService(s.attached_service || '');
    setEditPosition(roles.includes(currentPos) ? currentPos : roles[0]);
    setEditSecondaryPosition(s.secondary_position || '');
    setEditSquadUnit(s.squad_unit || '');
    setEditBadge(existingBadge || computeNextBadgeNumber(dept, activeRoster, s.id));
    setEditSorties(Number(s.combat_sorties ?? 0));
    setEditStatus(s.onboarding_status || 'active_duty');
    setEditIsVrio(Boolean(s.is_vrio));
  };

  const handleChangeEditDept = (newDept: string) => {
    setEditDept(newDept);
    const roles = DEPT_ROLES_CATALOG[newDept] || ['Военнослужащий'];
    setEditPosition(roles[0]);
    setEditSecondaryPosition('');
    setEditSquadUnit('');
    const currentExisting = selectedSoldier?.badge_number || selectedSoldier?.service_number || '';
    if (!currentExisting || !currentExisting.startsWith(`${newDept}-`)) {
      setEditBadge(computeNextBadgeNumber(newDept, activeRoster, selectedSoldier?.id));
    }
  };

  const handleChangeSecondaryRole = (secRole: string) => {
    setEditSecondaryPosition(secRole);
    const autoTier = POSITIONAL_AUTO_TIER[secRole];
    if (autoTier && editRankId < autoTier) {
      setEditRankId(autoTier);
    }
  };

  const refreshAll = async () => {
    const supabase = createClient();
    const [profRes, appRes, repRes, discRes, compRes, alertRes] = await Promise.all([
      supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
      supabase.from('rookie_applications').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('disciplinary_records').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('isb_complaints').select('*').order('created_at', { ascending: false }).limit(25),
      supabase.from('public_alert_status').select('*').maybeSingle(),
    ]);
    const profList = profRes.data || profiles;
    if (profRes.data) setProfiles(profRes.data);
    if (appRes.data) {
      setApplications(
        appRes.data.map((a: any) => ({
          ...a,
          profiles: profList.find((p: any) => p.id === a.profile_id) || null,
        }))
      );
    }
    if (repRes.data) {
      setReports(
        repRes.data.map((r: any) => ({
          ...r,
          profiles: profList.find((p: any) => p.id === (r.author_id || r.profile_id)) || null,
        }))
      );
    }
    if (discRes.data) setDisciplinaryList(discRes.data);
    if (compRes.data) setComplaintsList(compRes.data);
    if (alertRes.data) setActiveAlertObj(alertRes.data);
    return profList;
  };

  const handleSavePersonnelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldier) return;

    const hasActivePenalty = disciplinaryList.some(
      (d) =>
        (d.profile_id === selectedSoldier.id || d.violator_id === selectedSoldier.id) &&
        ['active', 'overdue', 'АКТИВНО', 'ПРОСРОЧЕНО'].includes(String(d.status || ''))
    );

    if (editRankId > Number(selectedSoldier.rank_id ?? 0) && hasActivePenalty) {
      setFeedback({
        type: 'err',
        text: 'ЗАПРЕТ (п. 4.2 ИГШ-ОУ №001): У военнослужащего имеется активное взыскание ИСБ. Повышение в звании невозможно до снятия взыскания.',
      });
      return;
    }

    const isIgshMember = editDept === 'ИГШ' || editRankId >= 9;
    const isDismissed = editStatus === 'dismissed';
    const isBan = editStatus === 'blacklisted';
    const isSeparated = isDismissed || isBan;

    const finalDept = isSeparated ? null : editDept;
    const finalAttached = isSeparated || isIgshMember ? null : editAttachedService || null;
    const finalSquad = isSeparated || isIgshMember ? null : editSquadUnit || null;
    const finalRank = isSeparated ? 0 : editRankId;
    const finalPos = isSeparated
      ? isBan
        ? 'Исключён (ЧС Блока)'
        : 'Уволен из рядов 8-го ОТО'
      : editPosition.trim();
    const finalSecPos = isSeparated || isIgshMember ? null : editSecondaryPosition.trim() || null;

    const finalBadge = isSeparated
      ? null
      : editBadge.trim() || computeNextBadgeNumber(editDept, activeRoster, selectedSoldier.id);

    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const updatePayload: Record<string, any> = {
      callsign: editCallsign.trim() || selectedSoldier.callsign,
      game_fio: editFio.trim() || selectedSoldier.game_fio,
      rank_id: finalRank,
      department_code: finalDept,
      attached_service: finalAttached,
      position: finalPos,
      position_title: finalPos,
      secondary_position: finalSecPos,
      badge_number: finalBadge,
      service_number: finalBadge,
      combat_sorties: Number(editSorties) || 0,
      onboarding_status: editStatus,
      is_vrio: isSeparated ? false : editIsVrio,
      squad_unit: finalSquad,
    };

    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', selectedSoldier.id);

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка приказа АСУ: ${error.message}` });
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

      const freshProfiles = await refreshAll();
      if (isSeparated) {
        const nextRemaining = freshProfiles.filter(
          (p: any) =>
            p.id !== selectedSoldier.id &&
            p.onboarding_status !== 'blacklisted' &&
            p.onboarding_status !== 'dismissed'
        );
        if (nextRemaining[0]) {
          handleSelectSoldier(nextRemaining[0].id, nextRemaining);
        }
      }

      setFeedback({
        type: 'ok',
        text: isBan
          ? `Военнослужащий ${editCallsign} исключён и занесён в Реестр ЧС Блока.`
          : isDismissed
          ? `Военнослужащий ${editCallsign} уволен и удалён из списков сайта.`
          : `Кадровый приказ утверждён: ${editCallsign} (${finalBadge}) • ${finalDept} • ${finalPos}${
              finalSecPos ? ` + [Доп.: ${finalSecPos}]` : ''
            }.`,
      });
    }
    setBusy(false);
  };

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const pendingReports = reports.filter((r) => r.status === 'pending');
  const asuQueueTotal = pendingApps.length + pendingReports.length;
  const openComplaintsCount = complaintsList.filter(
    (c) => c.status !== 'closed' && c.status !== 'resolved'
  ).length;

  const availableRoles = DEPT_ROLES_CATALOG[editDept] || ['Военнослужащий'];
  const availableSecondaryRoles = DEPT_SECONDARY_ROLES_CATALOG[editDept] || [];
  const availableSlots = TACTICAL_SLOTS_CATALOG.filter((s) => s.dept === editDept);

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <Sliders className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
              ЕДИНЫЙ КОМАНДНЫЙ КОНТУР // C4ISR
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
              Пульт управления 8-го ОТО
            </h1>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setTerminal('asu')}
            className={`relative py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              terminal === 'asu'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>[АСУ] КАДРЫ</span>
            {asuQueueTotal > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C5A059] px-1 text-[9px] font-bold text-[#121316]">
                {asuQueueTotal}
              </span>
            )}
          </button>

          {canAccessAsb && (
            <button
              type="button"
              onClick={() => setTerminal('asb')}
              className={`relative py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
                terminal === 'asb'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>[АСБ] ИСБ</span>
              {openComplaintsCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E74C3C] px-1 text-[9px] font-bold text-white">
                  {openComplaintsCount}
                </span>
              )}
            </button>
          )}

          {canAccessAsi && (
            <button
              type="button"
              onClick={() => setTerminal('asi')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
                terminal === 'asi'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>[АСИ] ИСИ</span>
            </button>
          )}

          {isHighCommand && (
            <button
              type="button"
              onClick={() => setTerminal('alert')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
                terminal === 'alert'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/15 text-[#E74C3C] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              <span>ТРЕВОГИ</span>
            </button>
          )}
        </div>
      </TacticalCard>

      {feedback && (
        <div
          className={`rounded-[4px] border p-3.5 text-xs font-mono ${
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
              { id: 'apps', label: `ОЧЕРЕДЬ (${asuQueueTotal})`, hasDot: asuQueueTotal > 0 },
              { id: 'summary', label: 'СВОДКА АСУ' },
              { id: 'import', label: 'ИМПОРТ ПО DISCORD ID' },
              { id: 'awards', label: 'НАГРАЖДЕНИЕ' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setAsuSubTab(st.id as any)}
                className={`shrink-0 flex items-center gap-1.5 rounded-[4px] border px-3 py-2 uppercase ${
                  asuSubTab === st.id
                    ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                    : 'border-[#C5A059]/15 bg-[#181A1F] text-[#8E929B]'
                }`}
              >
                <span>{st.label}</span>
                {st.hasDot && (
                  <span className="h-2 w-2 rounded-full bg-[#C5A059] animate-ping" />
                )}
              </button>
            ))}
          </div>

          {asuSubTab === 'personnel' && (
            <TacticalCard className="p-5 sm:p-6 space-y-4">
              <div className="font-mono text-xs uppercase text-[#C5A059]">
                ПРИКАЗ ПО ЛИЧНОМУ СОСТАВУ (НАЗНАЧЕНИЕ / ПЕРЕВОД / УВОЛЬНЕНИЕ / ЧС)
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ВЫБЕРИТЕ ВОЕННОСЛУЖАЩЕГО ИЛИ КАНДИДАТА *
                </label>
                <select
                  value={selectedSoldier?.id || ''}
                  onChange={(e) => handleSelectSoldier(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3.5 py-2.5 text-sm font-bold text-[#DFC07A]"
                >
                  {assignableRoster.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.callsign || s.discord_username || 'Без позывного'} (
                      {s.department_code || 'НЕ ЗАЧИСЛЕН'} • Ранг {s.rank_id ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSoldier && (
                <form onSubmit={handleSavePersonnelOrder} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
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
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-mono text-[10px] text-[#8E929B]">
                          ЛИЧНЫЙ НОМЕР / ЖЕТОН (АВТО)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setEditBadge(
                              computeNextBadgeNumber(editDept, activeRoster, selectedSoldier.id)
                            )
                          }
                          className="font-mono text-[9px] text-[#C5A059] underline"
                        >
                          ПЕРЕСЧИТАТЬ
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editBadge}
                        onChange={(e) => setEditBadge(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 font-mono text-sm text-[#C5A059]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                      ИГРОВОЕ ФИО
                    </label>
                    <input
                      type="text"
                      value={editFio}
                      onChange={(e) => setEditFio(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        ВОИНСКОЕ ЗВАНИЕ
                      </label>
                      <select
                        value={editRankId}
                        onChange={(e) => setEditRankId(Number(e.target.value))}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      >
                        <option value={0}>Курсант (0)</option>
                        <option value={1}>Рядовой (1)</option>
                        <option value={2}>Ефрейтор (2)</option>
                        <option value={3}>Сержант (3)</option>
                        <option value={4}>Старшина (4)</option>
                        <option value={5}>Прапорщик (5)</option>
                        <option value={6}>Лейтенант (6)</option>
                        <option value={7}>Капитан (7)</option>
                        <option value={8}>Майор (8)</option>
                        <option value={9}>Полковник (9)</option>
                        <option value={10}>Генерал-майор (10)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        СОЕДИНЕНИЕ
                      </label>
                      <select
                        value={editDept}
                        onChange={(e) => handleChangeEditDept(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        ОСНОВНАЯ ШТАТНАЯ ДОЛЖНОСТЬ ({editDept})
                      </label>
                      <select
                        value={editPosition}
                        onChange={(e) => setEditPosition(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                      >
                        {availableRoles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        ДОПОЛНИТЕЛЬНАЯ ДОЛЖНОСТЬ (СОВМЕЩЕНИЕ)
                      </label>
                      <select
                        value={editSecondaryPosition}
                        onChange={(e) => handleChangeSecondaryRole(e.target.value)}
                        disabled={availableSecondaryRoles.length === 0}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2] disabled:opacity-50"
                      >
                        <option value="">
                          {availableSecondaryRoles.length === 0
                            ? '[Не предусмотрено в ' + editDept + ']'
                            : '[Без дополнительной должности]'}
                        </option>
                        {availableSecondaryRoles.map((secRole) => (
                          <option key={secRole} value={secRole}>
                            {secRole}
                            {POSITIONAL_AUTO_TIER[secRole] ? ' (должностное звание Майор)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                      ТАКТИЧЕСКАЯ ЕДИНИЦА (35 СЛОТОВ)
                    </label>
                    <select
                      value={editSquadUnit}
                      onChange={(e) => setEditSquadUnit(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="">[Не закреплён за слотом / Управление]</option>
                      {availableSlots.map((slot) => {
                        const currentCount = activeRoster.filter(
                          (p) =>
                            p.department_code === slot.dept &&
                            (p.squad_unit === slot.code ||
                              String(p.squad_unit || '').startsWith(slot.code + ' '))
                        ).length;
                        return (
                          <option key={slot.code} value={slot.code}>
                            {slot.label} [{currentCount}/{slot.cap}]
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        ПРИКОМАНДИРОВАН (ИСИ/ИСО)
                      </label>
                      <select
                        value={editAttachedService}
                        onChange={(e) => setEditAttachedService(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      >
                        <option value="">[Не прикомандирован]</option>
                        <option value="ИСИ">ИСИ (Инструктор)</option>
                        <option value="ИСО">ИСО (Сотрудник)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        БОЕВЫЕ ВЫЕЗДЫ
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editSorties}
                        onChange={(e) => setEditSorties(Number(e.target.value))}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                        СТАТУС
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      >
                        <option value="active_duty">В строю</option>
                        <option value="approved_rookie">Одобрен (Ступень 2)</option>
                        <option value="in_training_kmb">На КМБ (Курсант ИСИ)</option>
                        <option value="pending_screening">На фильтрации</option>
                        <option value="dismissed">Уволен</option>
                        <option value="blacklisted">ЧС Блока</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#F2F2F2] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editIsVrio}
                      onChange={(e) => setEditIsVrio(e.target.checked)}
                    />
                    <span>Временно исполняющий обязанности (ВрИО)</span>
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                  >
                    <Save className="h-4 w-4" />
                    <span>{busy ? 'СОХРАНЕНИЕ...' : 'УТВЕРДИТЬ КАДРОВЫЙ ПРИКАЗ'}</span>
                  </button>
                </form>
              )}
            </TacticalCard>
          )}

          {asuSubTab === 'apps' && (
            <CommandAsuQueue
              activeActor={activeActor}
              profiles={profiles}
              applications={applications}
              reports={reports}
              isHighCommand={isHighCommand}
              canReviewApps={canReviewApps}
              onApplicationsChange={setApplications}
              onReportsChange={setReports}
              refreshAll={refreshAll}
            />
          )}

          {asuSubTab === 'summary' && (
            <CommandSummariesPanel
              mode="asu"
              activeActor={activeActor}
              activeRoster={activeRoster}
              disciplinaryList={disciplinaryList}
              complaintsList={complaintsList}
            />
          )}

          {(asuSubTab === 'import' || asuSubTab === 'awards') && (
            <CommandAsuExtras
              mode={asuSubTab}
              activeActor={activeActor}
              profiles={profiles}
              activeRoster={activeRoster}
              defaultSelectedSoldierId={selectedSoldierId}
              refreshAll={refreshAll}
            />
          )}
        </div>
      )}

      {(terminal === 'asb' || terminal === 'asi' || terminal === 'alert') && (
        <CommandSecurityTraining
          terminal={terminal}
          activeActor={activeActor}
          activeRoster={activeRoster}
          profiles={profiles}
          disciplinaryList={disciplinaryList}
          complaintsList={complaintsList}
          alertStatus={activeAlertObj}
          isHighCommand={isHighCommand}
          canAccessAsb={canAccessAsb}
          canAccessAsi={canAccessAsi}
          refreshAll={refreshAll}
        />
      )}
    </div>
  );
}
