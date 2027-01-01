'use client';

import React, { useState } from 'react';
import {
  Sliders,
  UserPlus,
  Award,
  FileWarning,
  Radio,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Save,
  RefreshCw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface CommandCenterProps {
  currentUserProfile: Record<string, any>;
  initialProfiles: Record<string, any>[];
  initialApplications: Record<string, any>[];
  initialAlertStatus: Record<string, any> | null;
  ranks: Record<string, any>[];
}

const DEPT_OPTIONS = ['ИГШ', 'ИСБ', 'ИСИ', 'ИСО', 'ИСК', 'ИВК'];

const ALERT_MODES = [
  { code: 'ПОВСЕДНЕВНЫЙ', label: 'ПОВСЕДНЕВНЫЙ', color: 'text-[#2ECC71] border-[#2ECC71]/40 bg-[#2ECC71]/10' },
  { code: 'ПОВЫШЕННЫЙ', label: 'ПОВЫШЕННЫЙ', color: 'text-[#F39C12] border-[#F39C12]/40 bg-[#F39C12]/10' },
  { code: 'БОЕВОЙ', label: 'БОЕВАЯ ТРЕВОГА', color: 'text-[#E74C3C] border-[#E74C3C]/40 bg-[#E74C3C]/10' },
];

export function CommandCenter({
  currentUserProfile,
  initialProfiles,
  initialApplications,
  initialAlertStatus,
  ranks,
}: CommandCenterProps) {
  const [activeTab, setActiveTab] = useState<'apps' | 'personnel' | 'awards' | 'alert'>('apps');
  const [profiles, setProfiles] = useState<Record<string, any>[]>(initialProfiles);
  const [applications, setApplications] = useState<Record<string, any>[]>(initialApplications);
  const [alertStatus, setAlertStatus] = useState<Record<string, any> | null>(initialAlertStatus);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [selectedSoldierId, setSelectedSoldierId] = useState<string>(initialProfiles[0]?.id || '');
  const selectedSoldier = profiles.find((p) => p.id === selectedSoldierId) || null;

  const [editCallsign, setEditCallsign] = useState<string>(selectedSoldier?.callsign || '');
  const [editFio, setEditFio] = useState<string>(selectedSoldier?.game_fio || '');
  const [editServiceNum, setEditServiceNum] = useState<string>(
    selectedSoldier?.service_number || selectedSoldier?.personal_number || ''
  );
  const [editRankId, setEditRankId] = useState<number>(Number(selectedSoldier?.rank_id ?? 1));
  const [editDept, setEditDept] = useState<string>(selectedSoldier?.department_code || 'ИСК');
  const [editAttached, setEditAttached] = useState<string>(selectedSoldier?.attached_service || '');
  const [editPosition, setEditPosition] = useState<string>(
    selectedSoldier?.position_title || selectedSoldier?.position || selectedSoldier?.vus_code || ''
  );
  const [editOpsCount, setEditOpsCount] = useState<number>(
    Number(selectedSoldier?.operations_count ?? selectedSoldier?.ops_count ?? 0)
  );
  const [editStatus, setEditStatus] = useState<string>(
    selectedSoldier?.onboarding_status || 'active_duty'
  );

  const [actionTargetId, setActionTargetId] = useState<string>(initialProfiles[0]?.id || '');
  const [awardTitle, setAwardTitle] = useState('');
  const [awardReason, setAwardReason] = useState('');
  const [discType, setDiscType] = useState<'commendation' | 'reprimand'>('commendation');
  const [discTitle, setDiscTitle] = useState('');
  const [discDesc, setDiscDesc] = useState('');

  const [alertLevel, setAlertLevel] = useState<string>(
    initialAlertStatus?.alert_level || initialAlertStatus?.status || 'ПОВСЕДНЕВНЫЙ'
  );
  const [alertMessage, setAlertMessage] = useState<string>(
    initialAlertStatus?.message || initialAlertStatus?.announcement || ''
  );
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});

  const hasAccess =
    ['ИГШ', 'ИСБ', 'ИСИ', 'ИСО'].includes(currentUserProfile.department_code) ||
    ['ИСИ', 'ИСО'].includes(currentUserProfile.attached_service) ||
    Number(currentUserProfile.rank_id ?? 0) >= 8 ||
    Boolean(currentUserProfile.is_cms_admin);

  if (!hasAccess) {
    return (
      <TacticalCard className="p-6 border-[#E74C3C]/40 text-center space-y-3">
        <ShieldAlert className="h-10 w-10 text-[#E74C3C] mx-auto" strokeWidth={1.5} />
        <div className="font-mono text-xs uppercase tracking-widest text-[#E74C3C]">
          ДОСТУП ЗАПРЕЩЁН // КОНТУР КОМАНДОВАНИЯ
        </div>
        <p className="text-xs text-[#8E929B] max-w-md mx-auto">
          Пульт управления доступен только офицерскому составу (от ранга 8), органам ИГШ и ИСБ, а также инструкторам ИСИ и сотрудникам ИСО.
        </p>
      </TacticalCard>
    );
  }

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
      setEditPosition(s.position_title || s.position || s.vus_code || '');
      setEditOpsCount(Number(s.operations_count ?? s.ops_count ?? 0));
      setEditStatus(s.onboarding_status || 'active_duty');
    }
  };

  const refreshData = async () => {
    setBusy(true);
    const supabase = createClient();
    const [profRes, appRes] = await Promise.all([
      supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
      supabase.from('rookie_applications').select('*').order('created_at', { ascending: false }),
    ]);
    if (profRes.data) setProfiles(profRes.data);
    if (appRes.data) setApplications(appRes.data);
    setBusy(false);
  };

  const handleReviewApplication = async (
    app: Record<string, any>,
    decision: 'approved' | 'rejected'
  ) => {
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();
    const comment = reviewComments[app.id] || '';

    const { error: appErr } = await supabase
      .from('rookie_applications')
      .update({
        status: decision,
        review_comment: comment || null,
        reviewed_by: currentUserProfile.id,
      })
      .eq('id', app.id);

    if (appErr) {
      setFeedback({ type: 'err', text: `Ошибка заявки: ${appErr.message}` });
      setBusy(false);
      return;
    }

    let nextProfileStatus = 'pending_screening';
    const profilePatch: Record<string, any> = {};

    if (Number(app.step) === 1) {
      nextProfileStatus = decision === 'approved' ? 'approved_rookie' : 'rejected_screening';
    } else {
      nextProfileStatus = decision === 'approved' ? 'active_duty' : 'approved_rookie';
      if (decision === 'approved') {
        profilePatch.rank_id = 1;
        profilePatch.department_code = 'ИСК';
        if (app.desired_callsign) profilePatch.callsign = app.desired_callsign;
        if (app.game_fio) profilePatch.game_fio = app.game_fio;
      }
    }

    profilePatch.onboarding_status = nextProfileStatus;
    await supabase.from('profiles').update(profilePatch).eq('id', app.profile_id);

    setFeedback({
      type: 'ok',
      text:
        decision === 'approved'
          ? `Заявка одобрена. Статус: ${nextProfileStatus}.`
          : 'Заявка отклонена с комментарием.',
    });
    await refreshData();
  };

  const handleSavePersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId || !selectedSoldier) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const payload: Record<string, any> = {
      callsign: editCallsign.trim() || null,
      game_fio: editFio.trim() || null,
      rank_id: Number(editRankId),
      department_code: editDept,
      attached_service: editAttached || null,
      onboarding_status: editStatus,
    };

    if ('service_number' in selectedSoldier) payload.service_number = editServiceNum.trim() || null;
    if ('personal_number' in selectedSoldier) payload.personal_number = editServiceNum.trim() || null;
    if ('position_title' in selectedSoldier) payload.position_title = editPosition.trim() || null;
    if ('position' in selectedSoldier) payload.position = editPosition.trim() || null;
    if ('vus_code' in selectedSoldier) payload.vus_code = editPosition.trim() || null;
    if ('operations_count' in selectedSoldier) payload.operations_count = Number(editOpsCount);
    if ('ops_count' in selectedSoldier) payload.ops_count = Number(editOpsCount);

    const { error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', selectedSoldierId);

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка приказа: ${error.message}` });
    } else {
      setFeedback({ type: 'ok', text: 'Кадровый приказ ИГШ успешно сохранён.' });
      await refreshData();
    }
    setBusy(false);
  };

  const handleIssueAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTargetId || !awardTitle.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('soldier_awards').insert({
      profile_id: actionTargetId,
      title: awardTitle.trim(),
      reason: awardReason.trim() || null,
      issued_by: currentUserProfile.id,
      awarded_at: new Date().toISOString(),
    });

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка награды: ${error.message}` });
    } else {
      setAwardTitle('');
      setAwardReason('');
      setFeedback({ type: 'ok', text: 'Награда внесена в личное дело.' });
    }
    setBusy(false);
  };

  const handleIssueDisciplinary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTargetId || !discTitle.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('disciplinary_records').insert({
      profile_id: actionTargetId,
      record_type: discType,
      title: discTitle.trim(),
      description: discDesc.trim() || null,
      issued_by: currentUserProfile.id,
      is_active: true,
    });

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка записи: ${error.message}` });
    } else {
      setDiscTitle('');
      setDiscDesc('');
      setFeedback({
        type: 'ok',
        text: discType === 'reprimand' ? 'Взыскание зарегистрировано.' : 'Поощрение внесено.',
      });
    }
    setBusy(false);
  };

  const handleSaveAlertStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    if (alertStatus?.id) {
      const { error } = await supabase
        .from('public_alert_status')
        .update({
          alert_level: alertLevel,
          message: alertMessage.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', alertStatus.id);

      if (error) {
        setFeedback({ type: 'err', text: `Ошибка статуса: ${error.message}` });
      } else {
        setFeedback({ type: 'ok', text: `Режим готовности: ${alertLevel}.` });
      }
    } else {
      const { data, error } = await supabase
        .from('public_alert_status')
        .insert({ alert_level: alertLevel, message: alertMessage.trim() || null })
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'err', text: `Ошибка создания статуса: ${error.message}` });
      } else {
        setAlertStatus(data);
        setFeedback({ type: 'ok', text: `Режим готовности: ${alertLevel}.` });
      }
    }
    setBusy(false);
  };

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const validRanks = ranks.filter((r) => Number(r.rank_order ?? r.id) > 0);

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <Sliders className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                РАЗДЕЛ 3 // КОМАНДНЫЙ КОНТУР ИГШ
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                Пульт управления 8-го ОТО
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={refreshData}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3 py-2 font-mono text-[11px] uppercase text-[#DFC07A]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            <span>ОБНОВИТЬ</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('apps')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase flex items-center justify-center gap-1.5 ${
              activeTab === 'apps'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>ЗАЯВКИ ({pendingApps.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('personnel')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase flex items-center justify-center gap-1.5 ${
              activeTab === 'personnel'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>КАДРЫ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('awards')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase flex items-center justify-center gap-1.5 ${
              activeTab === 'awards'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>НАГРАДЫ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alert')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase flex items-center justify-center gap-1.5 ${
              activeTab === 'alert'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>ГОТОВНОСТЬ</span>
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-[4px] border p-3 font-mono text-xs ${
              feedback.type === 'ok'
                ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
                : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </TacticalCard>

      {activeTab === 'apps' && (
        <div className="space-y-4">
          {pendingApps.length === 0 ? (
            <TacticalCard className="p-8 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-[#2ECC71] mx-auto" strokeWidth={1.5} />
              <div className="font-mono text-xs uppercase text-[#F2F2F2]">
                НОВЫХ ЗАЯВОК НА РАССМОТРЕНИИ НЕТ
              </div>
            </TacticalCard>
          ) : (
            pendingApps.map((app) => {
              const applicant = profiles.find((p) => p.id === app.profile_id);
              return (
                <TacticalCard key={app.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A059]/20 pb-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#C5A059]">
                        СТУПЕНЬ {app.step || 1} //{' '}
                        {Number(app.step) === 2 ? 'РАПОРТ НА ОБУЧЕНИЕ' : 'АНКЕТА ФИЛЬТРАЦИИ'}
                      </span>
                      <h3 className="text-base font-bold text-[#F2F2F2] mt-0.5">
                        {app.desired_callsign || applicant?.discord_username || 'Кандидат'}
                      </h3>
                    </div>
                  </div>

                  <div className="rounded-[4px] border border-white/10 bg-[#121316] p-3.5 text-xs space-y-1.5 text-[#8E929B]">
                    {app.game_fio && <div><b className="text-[#F2F2F2]">ФИО:</b> {app.game_fio}</div>}
                    {app.age && <div><b className="text-[#F2F2F2]">Возраст:</b> {app.age}</div>}
                    {app.arma_experience && <div><b className="text-[#F2F2F2]">Опыт:</b> {app.arma_experience}</div>}
                    {app.motivation && <div><b className="text-[#F2F2F2]">Мотивация:</b> {app.motivation}</div>}
                    {app.answers && typeof app.answers === 'object' && (
                      <pre className="whitespace-pre-wrap font-sans text-xs">{JSON.stringify(app.answers, null, 2)}</pre>
                    )}
                  </div>

                  <input
                    type="text"
                    value={reviewComments[app.id] || ''}
                    onChange={(e) =>
                      setReviewComments((prev) => ({ ...prev, [app.id]: e.target.value }))
                    }
                    placeholder="Комментарий инструктора..."
                    className="w-full rounded-[4px] border border-[#C5A059]/20 bg-[#121316] px-3.5 py-2 text-xs text-[#F2F2F2]"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleReviewApplication(app, 'approved')}
                      className="flex items-center justify-center gap-1.5 rounded-[4px] bg-[#2ECC71] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>ОДОБРИТЬ</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleReviewApplication(app, 'rejected')}
                      className="flex items-center justify-center gap-1.5 rounded-[4px] border border-[#E74C3C]/50 bg-[#E74C3C]/15 px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>ОТКЛОНИТЬ</span>
                    </button>
                  </div>
                </TacticalCard>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'personnel' && (
        <TacticalCard className="p-5 sm:p-6">
          <form onSubmit={handleSavePersonnel} className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
              Кадровый приказ по личному составу
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                ВОЕННОСЛУЖАЩИЙ
              </label>
              <select
                value={selectedSoldierId}
                onChange={(e) => handleSelectSoldier(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.callsign || p.discord_username || 'Без позывного'} ({p.department_code || '—'} // Ранг {p.rank_id ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ПОЗЫВНОЙ</label>
                <input
                  type="text"
                  value={editCallsign}
                  onChange={(e) => setEditCallsign(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ЛИЧНЫЙ НОМЕР</label>
                <input
                  type="text"
                  value={editServiceNum}
                  onChange={(e) => setEditServiceNum(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ИГРОВОЕ ФИО</label>
                <input
                  type="text"
                  value={editFio}
                  onChange={(e) => setEditFio(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ВОИНСКОЕ ЗВАНИЕ</label>
                <select
                  value={editRankId}
                  onChange={(e) => setEditRankId(Number(e.target.value))}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                >
                  {validRanks.length > 0 ? (
                    validRanks.map((r) => {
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
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ОРГАН / КОРПУС</label>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  {DEPT_OPTIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ПРИКОМАНДИРОВАНИЕ</label>
                <select
                  value={editAttached}
                  onChange={(e) => setEditAttached(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  <option value="">Нет</option>
                  <option value="ИСИ">ИСИ</option>
                  <option value="ИСО">ИСО</option>
                  <option value="ИСБ">ИСБ</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">ДОЛЖНОСТЬ / ВУС</label>
                <input
                  type="text"
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">БОЕВЫЕ ВЫЕЗДЫ</label>
                <input
                  type="number"
                  min={0}
                  value={editOpsCount}
                  onChange={(e) => setEditOpsCount(Number(e.target.value))}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">СТАТУС</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  <option value="active_duty">В строю (active_duty)</option>
                  <option value="in_training_kmb">На КМБ (in_training_kmb)</option>
                  <option value="approved_rookie">Одобренный новичок</option>
                  <option value="pending_screening">На фильтрации</option>
                  <option value="blacklisted">Чёрный список</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Save className="h-4 w-4" />
              <span>УТВЕРДИТЬ ПРИКАЗ</span>
            </button>
          </form>
        </TacticalCard>
      )}

      {activeTab === 'awards' && (
        <div className="space-y-4">
          <TacticalCard className="p-5">
            <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
              ВОЕННОСЛУЖАЩИЙ
            </label>
            <select
              value={actionTargetId}
              onChange={(e) => setActionTargetId(e.target.value)}
              className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.callsign || p.discord_username} ({p.department_code || '—'})
                </option>
              ))}
            </select>
          </TacticalCard>

          <TacticalCard className="p-5">
            <form onSubmit={handleIssueAward} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#C5A059]">
                <Award className="h-4 w-4" />
                <span>Приказ о награждении</span>
              </div>
              <input
                type="text"
                required
                value={awardTitle}
                onChange={(e) => setAwardTitle(e.target.value)}
                placeholder="Название награды..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
              />
              <input
                type="text"
                value={awardReason}
                onChange={(e) => setAwardReason(e.target.value)}
                placeholder="Основание приказа..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-imperial-gold-grad px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                ВНЕСТИ НАГРАДУ
              </button>
            </form>
          </TacticalCard>

          <TacticalCard className="p-5">
            <form onSubmit={handleIssueDisciplinary} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#C5A059]">
                <FileWarning className="h-4 w-4" />
                <span>Дисциплинарная практика</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDiscType('commendation')}
                  className={`py-2 rounded-[4px] border font-mono text-xs uppercase ${
                    discType === 'commendation'
                      ? 'border-[#2ECC71] bg-[#2ECC71]/15 text-[#2ECC71] font-bold'
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  ПООЩРЕНИЕ
                </button>
                <button
                  type="button"
                  onClick={() => setDiscType('reprimand')}
                  className={`py-2 rounded-[4px] border font-mono text-xs uppercase ${
                    discType === 'reprimand'
                      ? 'border-[#E74C3C] bg-[#E74C3C]/15 text-[#E74C3C] font-bold'
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  ВЗЫСКАНИЕ
                </button>
              </div>
              <input
                type="text"
                required
                value={discTitle}
                onChange={(e) => setDiscTitle(e.target.value)}
                placeholder="Формулировка..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
              />
              <input
                type="text"
                value={discDesc}
                onChange={(e) => setDiscDesc(e.target.value)}
                placeholder="Подробности / пункт Устава..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2 text-sm text-[#F2F2F2]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] border border-[#C5A059]/40 bg-[#1E2128] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#DFC07A]"
              >
                ЗАРЕГИСТРИРОВАТЬ
              </button>
            </form>
          </TacticalCard>
        </div>
      )}

      {activeTab === 'alert' && (
        <TacticalCard className="p-5 sm:p-6">
          <form onSubmit={handleSaveAlertStatus} className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
              <Radio className="h-4 w-4" />
              <span>Режим боевой готовности 8-го ОТО</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ALERT_MODES.map((m) => (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => setAlertLevel(m.code)}
                  className={`p-3 rounded-[4px] border font-mono text-xs uppercase text-center ${
                    alertLevel === m.code
                      ? `${m.color} font-bold`
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Оперативное оповещение для личного состава..."
              className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              ПРИМЕНИТЬ РЕЖИМ
            </button>
          </form>
        </TacticalCard>
      )}
    </div>
  );
}
