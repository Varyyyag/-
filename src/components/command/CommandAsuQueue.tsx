'use client';

import React, { useState } from 'react';
import { UserPlus, CheckCircle2, XCircle, FileSignature } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TicketChatBox } from '@/components/ui/TicketChatBox';

interface CommandAsuQueueProps {
  activeActor: Record<string, any>;
  profiles: Record<string, any>[];
  applications: Record<string, any>[];
  reports: Record<string, any>[];
  isHighCommand: boolean;
  canReviewApps: boolean;
  onApplicationsChange: (updater: (prev: Record<string, any>[]) => Record<string, any>[]) => void;
  onReportsChange: (updater: (prev: Record<string, any>[]) => Record<string, any>[]) => void;
  refreshAll: () => Promise<void>;
}

const OFFICER_ROLE_RANKS: Record<string, number> = {
  Главнокомандующий: 10,
  'Начальник ИГШ': 9,
  'Командующий ИСК': 9,
  'Командующий ИВК': 9,
  'Командующий ИСпК': 9,
  'Начальник ИСБ': 9,
  'Начальник ИСИ': 9,
  'Начальник ИСО': 9,
  Командир: 8,
  'Начальник отдела': 8,
};

function parseUnitCodeFromText(raw: string): string | null {
  const s = raw.toUpperCase();
  if (s.includes('ИСпК') || s.includes('СПЕЦИАЛЬН')) return 'ИСпК';
  if (s.includes('ИСК') || s.includes('СУХОПУТН')) return 'ИСК';
  if (s.includes('ИВК') || s.includes('ВОЗДУШН')) return 'ИВК';
  if (s.includes('ИСБ') || s.includes('БЕЗОПАСНОСТ')) return 'ИСБ';
  if (s.includes('ИСИ') || s.includes('ИНСТРУКТИР')) return 'ИСИ';
  if (s.includes('ИСО') || s.includes('ОБЕСПЕЧЕН')) return 'ИСО';
  return null;
}

export function CommandAsuQueue({
  activeActor,
  profiles,
  applications,
  reports,
  isHighCommand,
  canReviewApps,
  onApplicationsChange,
  onReportsChange,
  refreshAll,
}: CommandAsuQueueProps) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const pendingReports = reports.filter((r) => r.status === 'pending');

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

    onApplicationsChange((prev) =>
      prev.map((item) => (item.id === app.id ? { ...item, status: decision } : item))
    );
    setFeedback({
      type: 'ok',
      text: `Анкета кандидата ${decision === 'approved' ? 'ОДОБРЕНА' : 'ОТКЛОНЕНА'}.`,
    });
    await refreshAll();
    setBusy(false);
  };

  const handleReportDecision = async (
    rep: Record<string, any>,
    decision: 'approved' | 'rejected'
  ) => {
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    await supabase
      .from('reports')
      .update({ status: decision, reviewed_by: activeActor.id })
      .eq('id', rep.id);

    if (decision === 'approved') {
      const targetUserId = rep.author_id || rep.profile_id;
      const soldier = profiles.find((p) => p.id === targetUserId);
      const rType = String(rep.report_type || rep.title || '').toUpperCase();
      const payload = rep.payload || {};

      if (soldier && (rType.includes('ВСТУПЛЕНИЕ') || rType.includes('ПЕРЕВОД'))) {
        const rawUnit = String(
          payload['Целевое соединение'] ||
            payload['Желаемое соединение'] ||
            rep.content ||
            ''
        );
        const unitCode = parseUnitCodeFromText(rawUnit);
        const updates: Record<string, any> = { onboarding_status: 'active_duty' };
        if (unitCode) updates.department_code = unitCode;
        if (Number(soldier.rank_id ?? 0) === 0) updates.rank_id = 1;
        await supabase.from('profiles').update(updates).eq('id', soldier.id);
      } else if (soldier && rType.includes('ДОЛЖНОСТЬ')) {
        const desiredPos = String(payload['Предлагаемая должность'] || '').trim();
        if (desiredPos) {
          const updates: Record<string, any> = {
            position: desiredPos,
            position_title: desiredPos,
          };
          const minRank = OFFICER_ROLE_RANKS[desiredPos];
          if (minRank && Number(soldier.rank_id ?? 0) < minRank) {
            updates.rank_id = minRank;
          }
          await supabase.from('profiles').update(updates).eq('id', soldier.id);
        }
      }
    }

    onReportsChange((prev) =>
      prev.map((item) => (item.id === rep.id ? { ...item, status: decision } : item))
    );
    setFeedback({
      type: 'ok',
      text: `Рапорт ${decision === 'approved' ? 'УТВЕРЖДЁН (профиль бойца обновлён)' : 'ОТКЛОНЁН'}.`,
    });
    await refreshAll();
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`rounded-[4px] border p-3 font-mono text-xs ${
            feedback.type === 'ok'
              ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
              : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {canReviewApps && (
        <TacticalCard className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
            <UserPlus className="h-4 w-4" />
            <span>АНКЕТЫ И РАПОРТЫ НОВОБРАНЦЕВ ОКО ({pendingApps.length})</span>
          </div>

          {pendingApps.length === 0 ? (
            <p className="text-xs text-[#8E929B]">Очередь кандидатов пуста.</p>
          ) : (
            pendingApps.map((app) => {
              const applicant =
                app.profiles ||
                profiles.find((p) => p.id === (app.applicant_id || app.profile_id)) ||
                null;
              const discordNick =
                applicant?.discord_username ||
                app.discord_username ||
                app.answers?.['Discord ник'] ||
                'Не указан';
              const discordId = applicant?.discord_id || app.discord_id || '—';

              return (
                <div
                  key={app.id}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#C5A059]">
                    <span>СТУПЕНЬ {app.step} // КАНДИДАТ</span>
                    <span>
                      {app.created_at ? new Date(app.created_at).toLocaleDateString('ru-RU') : ''}
                    </span>
                  </div>

                  <div className="rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] px-3 py-2 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="text-[#8E929B]">DISCORD НИК: </span>
                      <strong className="text-[#DFC07A]">{discordNick}</strong>
                    </span>
                    <span className="text-[10px] text-[#8E929B]">ID: {discordId}</span>
                  </div>

                  <div className="space-y-1 text-[#8E929B]">
                    {Object.entries(app.answers || {}).map(([k, v]) => (
                      <div key={k}>
                        <strong className="text-[#F2F2F2]">{k}:</strong> {String(v)}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleApplicationDecision(app, 'approved')}
                      className="flex items-center justify-center gap-1 rounded-[4px] bg-[#2ECC71] py-2 font-bold uppercase text-[#121316]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>ОДОБРИТЬ</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleApplicationDecision(app, 'rejected')}
                      className="flex items-center justify-center gap-1 rounded-[4px] border border-[#E74C3C] py-2 font-bold uppercase text-[#E74C3C]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>ОТКЛОНИТЬ</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </TacticalCard>
      )}

      {isHighCommand && (
        <TacticalCard className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
            <FileSignature className="h-4 w-4" />
            <span>РАПОРТЫ ЛИЧНОГО СОСТАВА В ШТАБ ({pendingReports.length})</span>
          </div>

          {pendingReports.length === 0 ? (
            <p className="text-xs text-[#8E929B]">Входящих рапортов на рассмотрении нет.</p>
          ) : (
            pendingReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-4 space-y-2.5 text-xs"
              >
                <div className="font-bold text-[#DFC07A]">
                  {rep.report_type || rep.title} —{' '}
                  {rep.profiles?.callsign || rep.payload?.['Позывной'] || 'Военнослужащий'}
                </div>
                <p className="text-[#8E929B] whitespace-pre-line">{rep.content}</p>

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
                    className="rounded-[4px] bg-[#2ECC71] py-2 font-mono text-[10px] font-bold uppercase text-[#121316]"
                  >
                    УТВЕРДИТЬ
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReportDecision(rep, 'rejected')}
                    className="rounded-[4px] border border-[#E74C3C] py-2 font-mono text-[10px] font-bold uppercase text-[#E74C3C]"
                  >
                    ОТКЛОНИТЬ
                  </button>
                </div>
              </div>
            ))
          )}
        </TacticalCard>
      )}
    </div>
  );
}
