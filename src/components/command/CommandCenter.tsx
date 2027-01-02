'use client';

import React, { useMemo, useState } from 'react';
import { ShieldAlert, Award, Save, Upload, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { CommandSecurityTraining } from '@/components/command/CommandSecurityTraining';
import { TicketChatBox } from '@/components/ui/TicketChatBox';
import {
  DEPT_NAME_TO_CODE,
  DEPT_ROLES_CATALOG,
  POSITIONAL_AUTO_TIER,
  TACTICAL_SLOTS_CATALOG,
  AWARDS_CATALOG,
  computeNextBadgeNumber,
} from '@/lib/commandCatalogs';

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
    () =>
      profiles.filter(
        (p) => p.onboarding_status !== 'blacklisted' && p.onboarding_status !== 'dismissed'
      ),
    [profiles]
  );

  const initialSoldier = activeRoster[0] || initialProfiles[0] || null;
  const initialDeptVal = initialSoldier?.department_code || 'ИСК';
  const initialExistingBadge =
    initialSoldier?.service_number ||
    initialSoldier?.personal_number ||
    initialSoldier?.badge_number ||
    '';

  const [selectedSoldierId, setSelectedSoldierId] = useState<string>(initialSoldier?.id || '');
  const selectedSoldier = useMemo(
    () => profiles.find((p) => p.id === selectedSoldierId) || null,
    [profiles, selectedSoldierId]
  );

  const [editCallsign, setEditCallsign] = useState(initialSoldier?.callsign || '');
  const [editFio, setEditFio] = useState(initialSoldier?.game_fio || '');
  const [editServiceNum, setEditServiceNum] = useState(
    initialExistingBadge || computeNextBadgeNumber(initialDeptVal, profiles, initialSoldier?.id)
  );
  const [editRankId, setEditRankId] = useState<number>(Number(initialSoldier?.rank_id ?? 1));
  const [editDept, setEditDept] = useState(initialDeptVal);
  const [editAttached, setEditAttached] = useState(initialSoldier?.attached_service || '');
  const [editPosition, setEditPosition] = useState(
    initialSoldier?.position ||
      initialSoldier?.position_title ||
      (DEPT_ROLES_CATALOG[initialDeptVal]?.[0] ?? 'Стрелок')
  );
  const [editSquadUnit, setEditSquadUnit] = useState(initialSoldier?.squad_unit || '');
  const [editOpsCount, setEditOpsCount] = useState<number>(
    Number(initialSoldier?.operations_count ?? initialSoldier?.ops_count ?? 0)
  );
  const [editStatus, setEditStatus] = useState(initialSoldier?.onboarding_status || 'active_duty');
  const [editIsVrio, setEditIsVrio] = useState(Boolean(initialSoldier?.is_vrio));

  const [importDiscordId, setImportDiscordId] = useState('');
  const [importCallsign, setImportCallsign] = useState('');
  const [importFio, setImportFio] = useState('');
  const [importDept, setImportDept] = useState('ИСК');
  const [importServiceNum, setImportServiceNum] = useState(computeNextBadgeNumber('ИСК', profiles));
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
      const nextDept = s.department_code || 'ИСК';
      const existingBadge = s.service_number || s.personal_number || s.badge_number || '';
      const roles = DEPT_ROLES_CATALOG[nextDept] || DEPT_ROLES_CATALOG['ИСК'];
      const currentPos = s.position || s.position_title || '';

      setEditCallsign(s.callsign || '');
      setEditFio(s.game_fio || '');
      setEditDept(nextDept);
      setEditServiceNum(existingBadge || computeNextBadgeNumber(nextDept, profiles, s.id));
      setEditRankId(Number(s.rank_id ?? 1));
      setEditAttached(s.attached_service || '');
      setEditPosition(currentPos || roles[0] || '');
      setEditSquadUnit(s.squad_unit || '');
      setEditOpsCount(Number(s.operations_count ?? s.ops_count ?? 0));
      setEditStatus(s.onboarding_status || 'active_duty');
      setEditIsVrio(Boolean(s.is_vrio));
    }
  };

  const handleDeptChange = (nextDept: string) => {
    setEditDept(nextDept);
    const roles = DEPT_ROLES_CATALOG[nextDept] || [];
    if (roles.length > 0 && !roles.includes(editPosition)) {
      setEditPosition(roles[0]);
      if (POSITIONAL_AUTO_TIER[roles[0]] && editRankId < POSITIONAL_AUTO_TIER[roles[0]]) {
        setEditRankId(POSITIONAL_AUTO_TIER[roles[0]]);
      }
    }

    if (!editServiceNum || !editServiceNum.startsWith(`${nextDept}-`)) {
      setEditServiceNum(computeNextBadgeNumber(nextDept, profiles, selectedSoldierId));
    }

    if (editSquadUnit) {
      const slotObj = TACTICAL_SLOTS_CATALOG.find((sl) => sl.code === editSquadUnit);
      if (slotObj && slotObj.dept !== nextDept) {
        setEditSquadUnit('');
      }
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
      supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(25),
    ]);

    const pList = profRes.data || profiles;
    if (profRes.data) setProfiles(profRes.data);
    if (appRes.data) {
      setApplications(
        appRes.data.map((a: any) => ({
          ...a,
          profiles: pList.find((p: any) => p.id === (a.applicant_id || a.profile_id)) || null,
        }))
      );
    }
    if (discRes.data) setDisciplinaryList(discRes.data);
    if (compRes.data) setComplaintsList(compRes.data);
    if (repRes.data) {
      setReportsList(
        repRes.data.map((r: any) => ({
          ...r,
          profiles: pList.find((p: any) => p.id === (r.author_id || r.profile_id)) || null,
        }))
      );
    }
  };

  const handleApplicationDecision = async (app: Record<string, any>, decision: 'approved' | 'rejected') => {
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
      await supabase.from('profiles').update({ onboarding_status: 'rejected_screening' }).eq('id', app.profile_id);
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
    setFeedback(null);
    const supabase = createClient();

    await supabase
      .from('reports')
      .update({ status: decision, reviewed_by: activeActor.id })
      .eq('id', rep.id);

    let autoNote = '';

    if (decision === 'approved') {
      const targetSoldierIdVal = rep.author_id || rep.profile_id;
      const soldier = profiles.find((p) => p.id === targetSoldierIdVal);
      const rType = String(rep.report_type || '').toUpperCase();
      const payload = rep.payload || {};

      if (soldier) {
        const patch: Record<string, any> = {};

        if (rType.includes('ВСТУПЛЕНИЕ')) {
          const desiredDeptName = String(payload['ЖЕЛАЕМОЕ СОЕДИНЕНИЕ'] || '').trim();
          const mappedCode = DEPT_NAME_TO_CODE[desiredDeptName] || desiredDeptName;
          if (mappedCode) {
            const autoBadge = computeNextBadgeNumber(mappedCode, profiles, soldier.id);
            patch.department_code = mappedCode;
            patch.onboarding_status = 'active_duty';
            if ('service_number' in soldier) patch.service_number = autoBadge;
            if ('personal_number' in soldier) patch.personal_number = autoBadge;
            if ('badge_number' in soldier) patch.badge_number = autoBadge;
            if (Number(soldier.rank_id ?? 0) < 1) {
              patch.rank_id = 1;
              patch.rank_assigned_at = new Date().toISOString();
            }
            autoNote = ` Зачислен в ${mappedCode} с автоматическим номером ${autoBadge}.`;
          }
        }

        if (rType.includes('ПЕРЕВОД')) {
          const toDeptName = String(payload['ПЕРЕВОД В КАКОЕ СОЕДИНЕНИЕ'] || '').trim();
          const mappedCode = DEPT_NAME_TO_CODE[toDeptName] || toDeptName;
          if (mappedCode) {
            const autoBadge = computeNextBadgeNumber(mappedCode, profiles, soldier.id);
            patch.department_code = mappedCode;
            if ('service_number' in soldier) patch.service_number = autoBadge;
            if ('personal_number' in soldier) patch.personal_number = autoBadge;
            if ('badge_number' in soldier) patch.badge_number = autoBadge;
            patch.squad_unit = null;
            autoNote = ` Переведён в ${mappedCode} с новым жетоном ${autoBadge}.`;
          }
        }

        if (rType.includes('ДОЛЖНОСТЬ')) {
          const desiredRole = String(
            payload['ЖЕЛАЕМАЯ ДОЛЖНОСТЬ'] || payload['ДОЛЖНОСТЬ'] || ''
          ).trim();
          if (desiredRole) {
            if ('position' in soldier) patch.position = desiredRole;
            if ('position_title' in soldier) patch.position_title = desiredRole;
            if (
              POSITIONAL_AUTO_TIER[desiredRole] &&
              Number(soldier.rank_id ?? 1) < POSITIONAL_AUTO_TIER[desiredRole]
            ) {
              patch.rank_id = POSITIONAL_AUTO_TIER[desiredRole];
              patch.rank_assigned_at = new Date().toISOString();
            }
            autoNote = ` Должность «${desiredRole}» внесена в личное дело.`;
          }
        }

        if (Object.keys(patch).length > 0) {
          await supabase.from('profiles').update(patch).eq('id', soldier.id);
        }
      }
    }

    setReportsList((prev) =>
      prev.map((item) => (item.id === rep.id ? { ...item, status: decision } : item))
    );
    setFeedback({
      type: 'ok',
      text:
        decision === 'approved'
          ? `Рапорт утверждён и тикет закрыт.${autoNote}`
          : 'Рапорт отклонён и тикет закрыт.',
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
    const isDismissed = editStatus === 'dismissed';
    const isRemoved = isBan || isDismissed;

    if (!isRemoved) {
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
    const finalServiceNum = isRemoved
      ? null
      : editServiceNum.trim() || computeNextBadgeNumber(editDept, profiles, selectedSoldierId);

    const supabase = createClient();
    const payload: Record<string, any> = {
      callsign: editCallsign.trim() || null,
      game_fio: editFio.trim() || null,
      rank_id: isRemoved ? 0 : Number(editRankId),
      department_code: isRemoved ? null : editDept,
      attached_service: isRemoved ? null : editAttached || null,
      onboarding_status: editStatus,
      is_vrio: isRemoved ? false : editIsVrio,
      squad_unit: isRemoved ? null : editSquadUnit.trim() || null,
    };

    if (!isRemoved && editRankId !== oldRank) {
      payload.rank_assigned_at = new Date().toISOString();
    }
    if ('service_number' in selectedSoldier) payload.service_number = finalServiceNum;
    if ('personal_number' in selectedSoldier) payload.personal_number = finalServiceNum;
    if ('badge_number' in selectedSoldier) payload.badge_number = finalServiceNum;
    if ('position' in selectedSoldier) payload.position = isRemoved ? null : editPosition.trim() || null;
    if ('position_title' in selectedSoldier) {
      payload.position_title = isRemoved ? null : editPosition.trim() || null;
    }
    if ('operations_count' in selectedSoldier) payload.operations_count = Number(editOpsCount);
    if ('ops_count' in selectedSoldier) payload.ops_count = Number(editOpsCount);

    const { error } = await supabase.from('profiles').update(payload).eq('id', selectedSoldierId);
    if (error) {
      setFeedback({ type: 'err', text: `Ошибка приказа: ${error.message}` });
    } else {
      if (finalServiceNum) setEditServiceNum(finalServiceNum);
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
          ? 'Пользователь занесён в Чёрный список (ЧС Блока) и исключён из штата.'
          : isDismissed
          ? 'Военнослужащий уволен из штата 8-го ОТО.'
          : `Кадровый приказ ИГШ утверждён (личный номер: ${finalServiceNum || '—'}).`,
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

    const finalImportBadge =
      importServiceNum.trim() || computeNextBadgeNumber(importDept, profiles);

    const { error } = await supabase.from('profiles').upsert(
      {
        discord_id: importDiscordId.trim(),
        callsign: importCallsign.trim(),
        game_fio: importFio.trim() || null,
        service_number: finalImportBadge,
        badge_number: finalImportBadge,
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
        text: `Личное дело (${importCallsign} • жетон ${finalImportBadge}) импортировано и привязано к Discord ID ${importDiscordId}.`,
      });
      setImportDiscordId('');
      setImportCallsign('');
      setImportFio('');
      setImportServiceNum(computeNextBadgeNumber(importDept, profiles));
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
  const openComplaintsCount = complaintsList.filter(
    (c) => c.status === 'pending' || c.status === 'open'
  ).length;
  const asuQueueTotal = pendingApps.length + pendingReports.length;

  const availableRoles = DEPT_ROLES_CATALOG[editDept] || DEPT_ROLES_CATALOG['ИСК'];
  const filteredSlots = useMemo(() => {
    const byDept = TACTICAL_SLOTS_CATALOG.filter((s) => s.dept === editDept);
    return byDept.length > 0 ? byDept : TACTICAL_SLOTS_CATALOG;
  }, [editDept]);

  const slotOccupancy = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of activeRoster) {
      if (p.squad_unit) {
        counts[p.squad_unit] = (counts[p.squad_unit] || 0) + 1;
      }
    }
    return counts;
  }, [activeRoster]);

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

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setTerminal('asu')}
            className={`relative py-2.5 px-2 rounded-[4px] border uppercase transition-colors flex items-center justify-center gap-1.5 ${
              terminal === 'asu'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <span>[АСУ] КАДРЫ</span>
            {asuQueueTotal > 0 && (
              <span className="inline-flex min-w-[16px] h-[16px] items-center justify-center rounded-full bg-[#E74C3C] px-1 text-[9px] font-bold text-[#F2F2F2] animate-pulse">
                {asuQueueTotal}
              </span>
            )}
          </button>

          {canAccessAsb && (
            <button
              type="button"
              onClick={() => setTerminal('asb')}
              className={`relative py-2.5 px-2 rounded-[4px] border uppercase transition-colors flex items-center justify-center gap-1.5 ${
                terminal === 'asb'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              <span>[АСБ] ИСБ</span>
              {openComplaintsCount > 0 && (
                <span className="inline-flex min-w-[16px] h-[16px] items-center justify-center rounded-full bg-[#E74C3C] px-1 text-[9px] font-bold text-[#F2F2F2] animate-pulse">
                  {openComplaintsCount}
                </span>
              )}
            </button>
          )}

          {canAccessAsi && (
            <button
              type="button"
              onClick={() => setTerminal('asi')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase transition-colors ${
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
              onClick={() => setTerminal('alert')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase transition-colors ${
                terminal === 'alert'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/15 text-[#E74C3C] font-bold'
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
              { id: 'apps', label: `ОЧЕРЕДЬ (${asuQueueTotal})`, hasDot: asuQueueTotal > 0 },
              { id: 'import', label: 'ИМПОРТ ПО DISCORD ID' },
              { id: 'awards', label: 'НАГРАЖДЕНИЕ' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setAsuSubTab(st.id as any)}
                className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase flex items-center gap-1.5 ${
                  asuSubTab === st.id
                    ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                    : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
                }`}
              >
                <span>{st.label}</span>
                {st.hasDot && <span className="h-2 w-2 rounded-full bg-[#E74C3C] animate-pulse" />}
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
                    className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                  >
                    {activeRoster.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callsign || p.discord_username || 'Без позывного'} (
                        {p.department_code || 'Резерв'} • ранг {p.rank_id ?? 0})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ПОЗЫВНОЙ
                    </label>
                    <input
                      type="text"
                      value={editCallsign}
                      onChange={(e) => setEditCallsign(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ЛИЧНЫЙ НОМЕР / ЖЕТОН (АВТОРАСЧЁТ)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={editServiceNum}
                        className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#181A1F] px-3.5 py-2 text-sm font-mono font-bold text-[#DFC07A]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditServiceNum(
                            computeNextBadgeNumber(editDept, profiles, selectedSoldierId)
                          )
                        }
                        title="Пересчитать номер по численности соединения"
                        className="shrink-0 rounded-[4px] border border-[#C5A059]/30 bg-[#121316] p-2.5 text-[#C5A059] hover:border-[#C5A059]"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                    ИГРОВОЕ ФИО
                  </label>
                  <input
                    type="text"
                    value={editFio}
                    onChange={(e) => setEditFio(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ВОИНСКОЕ ЗВАНИЕ
                    </label>
                    <select
                      value={editRankId}
                      onChange={(e) => setEditRankId(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#DFC07A]"
                    >
                      {ranks.length > 0
                        ? ranks.map((r) => (
                            <option key={r.id ?? r.rank_order} value={r.rank_order}>
                              {r.name || r.title} ({r.rank_order})
                            </option>
                          ))
                        : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                            <option key={num} value={num}>
                              Ступень звания {num}
                            </option>
                          ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      СОЕДИНЕНИЕ
                    </label>
                    <select
                      value={editDept}
                      onChange={(e) => handleDeptChange(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
                    >
                      {['ИГШ', 'ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ШТАТНАЯ ДОЛЖНОСТЬ ({editDept})
                    </label>
                    <select
                      value={editPosition}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPosition(val);
                        if (POSITIONAL_AUTO_TIER[val] && editRankId < POSITIONAL_AUTO_TIER[val]) {
                          setEditRankId(POSITIONAL_AUTO_TIER[val]);
                        }
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#DFC07A]"
                    >
                      {!availableRoles.includes(editPosition) && editPosition && (
                        <option value={editPosition}>{editPosition}</option>
                      )}
                      {availableRoles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ТАКТИЧЕСКАЯ ЕДИНИЦА (35 СЛОТОВ)
                    </label>
                    <select
                      value={editSquadUnit}
                      onChange={(e) => setEditSquadUnit(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                    >
                      <option value="">[Без тактической единицы / Вне линейного штата]</option>
                      {filteredSlots.map((slot) => {
                        const used = slotOccupancy[slot.code] || 0;
                        return (
                          <option key={slot.code} value={slot.code}>
                            {slot.label} [{used}/{slot.cap} чел.]
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      ПРИКОМАНДИРОВАНИЕ
                    </label>
                    <select
                      value={editAttached}
                      onChange={(e) => setEditAttached(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                    >
                      <option value="">[Не прикомандирован]</option>
                      <option value="ИСИ">ИСИ (Инструктор)</option>
                      <option value="ИСО">ИСО (Сотрудник)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      БОЕВЫЕ ВЫЕЗДЫ
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editOpsCount}
                      onChange={(e) => setEditOpsCount(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs font-mono text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                      СТАТУС / КАДРОВОЕ РЕШЕНИЕ
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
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

                <label className="flex items-center gap-2 text-xs text-[#8E929B] cursor-pointer">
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
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#121316]"
                >
                  <Save className="h-4 w-4" />
                  <span>УТВЕРДИТЬ КАДРОВЫЙ ПРИКАЗ</span>
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'apps' && (
            <div className="space-y-4">
              {pendingApps.length === 0 && pendingReports.length === 0 ? (
                <TacticalCard className="p-8 text-center text-xs text-[#8E929B]">
                  Входящих анкет и рапортов на рассмотрении нет.
                </TacticalCard>
              ) : (
                <>
                  {pendingApps.map((app) => (
                    <TacticalCard key={app.id} className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#C5A059]">
                          АНКЕТА НОВОБРАНЦА • СТУПЕНЬ {app.step || 1}
                        </span>
                        <span className="font-mono text-[10px] text-[#8E929B]">
                          {new Date(app.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                      <div className="rounded-[4px] bg-[#121316] p-3.5 text-xs space-y-1 text-[#8E929B]">
                        {Object.entries(app.answers || {}).map(([k, v]) => (
                          <div key={k}>
                            <span className="text-[#F2F2F2] font-semibold">{k}:</span> {String(v)}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'approved')}
                          className="rounded-[4px] bg-[#2ECC71] py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          ОДОБРИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C] bg-[#E74C3C]/10 py-2.5 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                        >
                          ОТКЛОНИТЬ
                        </button>
                      </div>
                    </TacticalCard>
                  ))}

                  {pendingReports.map((rep) => (
                    <TacticalCard key={rep.id} className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#DFC07A]">
                          {rep.report_type || 'ЭЛЕКТРОННЫЙ РАПОРТ'} ({rep.profiles?.callsign || 'Боец'})
                        </span>
                        <span className="font-mono text-[10px] text-[#8E929B]">
                          {new Date(rep.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                      <div className="rounded-[4px] bg-[#121316] p-3.5 text-xs space-y-1 text-[#8E929B]">
                        {Object.entries(rep.payload || {}).map(([k, v]) => (
                          <div key={k}>
                            <span className="text-[#F2F2F2] font-semibold">{k}:</span> {String(v)}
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
                          className="rounded-[4px] bg-[#2ECC71] py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          УТВЕРДИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReportDecision(rep, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C] bg-[#E74C3C]/10 py-2.5 font-mono text-xs font-bold uppercase text-[#E74C3C]"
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
              <form onSubmit={handleImportSoldier} className="space-y-4">
                <div className="font-mono text-xs uppercase text-[#C5A059]">
                  МАСТЕР ИМПОРТА ДЕЙСТВУЮЩЕГО СОСТАВА ПО DISCORD ID
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      DISCORD ID (17–19 ЦИФР) *
                    </label>
                    <input
                      type="text"
                      required
                      value={importDiscordId}
                      onChange={(e) => setImportDiscordId(e.target.value)}
                      placeholder="123456789012345678"
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm font-mono text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПОЗЫВНОЙ *
                    </label>
                    <input
                      type="text"
                      required
                      value={importCallsign}
                      onChange={(e) => setImportCallsign(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ИГРОВОЕ ФИО
                    </label>
                    <input
                      type="text"
                      value={importFio}
                      onChange={(e) => setImportFio(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЛИЧНЫЙ № / ЖЕТОН (АВТОРАСЧЁТ)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={importServiceNum}
                      className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#181A1F] px-3 py-2 text-sm font-mono font-bold text-[#DFC07A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      СОЕДИНЕНИЕ
                    </label>
                    <select
                      value={importDept}
                      onChange={(e) => {
                        const nextD = e.target.value;
                        setImportDept(nextD);
                        setImportServiceNum(computeNextBadgeNumber(nextD, profiles));
                        const rList = DEPT_ROLES_CATALOG[nextD];
                        if (rList?.length) setImportPosition(rList[0]);
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                    >
                      {['ИГШ', 'ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЗВАНИЕ (1–10)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={importRankId}
                      onChange={(e) => setImportRankId(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs font-mono text-[#DFC07A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ДОЛЖНОСТЬ
                    </label>
                    <select
                      value={importPosition}
                      onChange={(e) => setImportPosition(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                    >
                      {(DEPT_ROLES_CATALOG[importDept] || ['Стрелок']).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Upload className="h-4 w-4" />
                  <span>ИМПОРТИРОВАТЬ ЛИЧНОЕ ДЕЛО</span>
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'awards' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleIssueAward} className="space-y-4">
                <div className="font-mono text-xs uppercase text-[#C5A059]">
                  НАГРАЖДЕНИЕ ВОЕННОСЛУЖАЩЕГО (13 ГОСНАГРАД 8-ГО ОТО)
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    НАГРАЖДАЕМЫЙ БОЕЦ
                  </label>
                  <select
                    value={selectedSoldierId}
                    onChange={(e) => setSelectedSoldierId(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                  >
                    {activeRoster.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callsign || 'Боец'} ({p.department_code || 'Резерв'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ГОСУДАРСТВЕННАЯ ИЛИ ВЕДОМСТВЕННАЯ НАГРАДА
                  </label>
                  <select
                    value={awardTitle}
                    onChange={(e) => setAwardTitle(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
                  >
                    {AWARDS_CATALOG.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ОСНОВАНИЕ / НОМЕР ПРИКАЗА ИГШ
                  </label>
                  <input
                    type="text"
                    value={awardReason}
                    onChange={(e) => setAwardReason(e.target.value)}
                    placeholder="Напр.: Приказ ИГШ №014 за проявленное мужество"
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Award className="h-4 w-4" />
                  <span>ВРУЧИТЬ НАГРАДУ В ЛИЧНОЕ ДЕЛО</span>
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
          activeRoster={activeRoster}
          profiles={profiles}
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
