'use client';

import React, { useState } from 'react';
import {
  Scale,
  GraduationCap,
  Radio,
  Lock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TicketChatBox } from '@/components/ui/TicketChatBox';

const DU_ARTICLES = [
  'Ст. 1 — Нарушение субординации и игнор уставных маркеров',
  'Ст. 2 — Неисполнение или оспаривание приказа',
  'Ст. 3 — Оскорбление, хамство и нарушение этикета',
  'Ст. 4 — Превышение должностных полномочий',
  'Ст. 5 — Попустительство и сокрытие проступков',
  'Ст. 6 — Нарушение регламента формы одежды (КБО/КПО)',
  'Ст. 7 — Ношение неуставных знаков отличия и флагов',
  'Ст. 8 — Самовольное занятие техники без допуска',
  'Ст. 9 — Шпионаж, диверсии и слив закрытой информации',
  'Ст. 10 — Нарушение режима секретности',
  'Ст. 11 — Несанкционированное приглашение посторонних',
  'Ст. 12 — Скрытое двойное кланство в Harekat 2',
  'Ст. 13 — Флуд в радиоэфире и нарушение строя',
  'Ст. 14 — Самовольный выход из игры или операции',
  'Ст. 15 — Огонь по союзникам (Friendly Fire)',
  'Ст. 16 — Систематическое уклонение от учений и сборов',
  'Ст. 17 — Применение читов, макросов и уязвимостей',
  'Ст. 18 — Нанесение репутационного урона в медиа',
  'Ст. 19 — Разжигание конфликтов и попытки раскола',
  'Ст. 20 — Халатность ИСО / ИСИ при отборе и аттестации',
  'Ст. 21 — Игнорирование сигнала боевой тревоги (БТ)',
  'Ст. 22 — Предоставление ложных сведений в личном деле',
  'Ст. 23 — Уклонение от выполнения отработки в срок',
  'Ст. 24 — Фальсификация доказательств в рапортах и жалобах',
  'Ст. 25 — Нарушение 24-часового регламента ведения учёта',
];

const WORKOFF_OPTIONS = [
  '[Не назначена]',
  'Дежурство на КПП (2 часа)',
  'Строевая подготовка (1 час)',
  'Участие в хоз. работах / обеспечении',
  'Повторная сдача устава ИСБ',
];

const VUS_12_CATALOG = [
  'Пехотное подразделение',
  'Танковое подразделение',
  'Артиллерийское подразделение',
  'Истребительное подразделение',
  'Вертолетное подразделение',
  'Транспортное подразделение',
  'Отдел силовых операций',
  'Отдел агентурных операций',
  'Отдел психологических операций',
  'Отдел военной контрразведки',
  'Отдел военной полиции',
  'Отдел пограничной службы',
];

interface CommandSecurityTrainingProps {
  terminal: 'asb' | 'asi' | 'alert';
  activeActor: Record<string, any>;
  activeRoster?: Record<string, any>[];
  profiles: Record<string, any>[];
  disciplinaryList: Record<string, any>[];
  complaintsList: Record<string, any>[];
  activeAlertObj: Record<string, any> | null;
  isHighCommand: boolean;
  canAccessAsb: boolean;
  canAccessAsi: boolean;
  busy: boolean;
  setBusy: (v: boolean) => void;
  setFeedback: (f: { type: 'ok' | 'err'; text: string } | null) => void;
  refreshAll: () => Promise<void>;
}

export function CommandSecurityTraining({
  terminal,
  activeActor,
  activeRoster,
  profiles,
  disciplinaryList,
  complaintsList,
  activeAlertObj,
  isHighCommand,
  canAccessAsb,
  canAccessAsi,
  busy,
  setBusy,
  setFeedback,
  refreshAll,
}: CommandSecurityTrainingProps) {
  const roster = activeRoster || profiles;

  const [asbSubTab, setAsbSubTab] = useState<'issue' | 'cases' | 'complaints'>('issue');
  const [asiSubTab, setAsiSubTab] = useState<'exam' | 'drill'>('exam');

  const [asbTargetId, setAsbTargetId] = useState<string>(roster[0]?.id || '');
  const [asbArticle, setAsbArticle] = useState(DU_ARTICLES[0]);
  const [asbPenalty, setAsbPenalty] = useState<'warning' | 'reprimand' | 'demote'>('warning');
  const [asbWorkoff, setAsbWorkoff] = useState(WORKOFF_OPTIONS[0]);
  const [asbNarrative, setAsbNarrative] = useState('');
  const [complaintNotes, setComplaintNotes] = useState<Record<string, string>>({});

  const [asiCadetId, setAsiCadetId] = useState<string>(roster[0]?.id || '');
  const [asiProgram, setAsiProgram] = useState<'КМБ' | 'КПС' | 'КУС'>('КМБ');
  const [asiTheoryScore, setAsiTheoryScore] = useState<number>(90);
  const [asiPracticeOk, setAsiPracticeOk] = useState<boolean>(true);
  const [asiAssignedVus, setAsiAssignedVus] = useState<string>(VUS_12_CATALOG[0]);
  const [asiVerdict, setAsiVerdict] = useState<'ЗАЧТЕНО' | 'ПЕРЕСДАЧА' | 'ОТЧИСЛЕН'>('ЗАЧТЕНО');

  const [drillTopic, setDrillTopic] = useState('');
  const [drillForces, setDrillForces] = useState('15-й ОМСП «Петроград»');
  const [drillRating, setDrillRating] = useState('ОТЛИЧНО');
  const [drillNotes, setDrillNotes] = useState('');

  const [alertLevel, setAlertLevel] = useState(
    activeAlertObj?.alert_level || activeAlertObj?.status || 'ПОВСЕДНЕВНЫЙ'
  );
  const [alertMessage, setAlertMessage] = useState(activeAlertObj?.message || '');

  const handleIssuePenalty = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = roster.find((p) => p.id === asbTargetId);
    if (!target) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const penaltyLabel =
      asbPenalty === 'warning'
        ? 'Предупреждение'
        : asbPenalty === 'reprimand'
        ? 'Официальный выговор'
        : 'Понижение в воинском звании';

    const { error } = await supabase.from('disciplinary_records').insert({
      profile_id: target.id,
      record_type: asbPenalty === 'demote' ? 'reprimand' : asbPenalty,
      title: `${penaltyLabel} (${asbArticle.split('—')[0].trim()})`,
      description: `${asbArticle}. ${asbNarrative.trim()}${
        asbWorkoff !== '[Не назначена]' ? ` | Отработка (7 сут.): ${asbWorkoff}` : ''
      }`,
      issued_by: activeActor.id,
      is_active: true,
    });

    if (error) {
      setFeedback({ type: 'err', text: error.message });
      setBusy(false);
      return;
    }

    const profPatch: Record<string, any> = {};
    if (asbPenalty === 'warning') {
      profPatch.warns_count = Number(target.warns_count ?? 0) + 1;
    } else if (asbPenalty === 'reprimand') {
      profPatch.rebukes_count = Number(target.rebukes_count ?? 0) + 1;
      if (asbWorkoff !== '[Не назначена]') {
        profPatch.workoff_deadline = new Date(Date.now() + 7 * 86400000).toISOString();
      }
    } else if (asbPenalty === 'demote') {
      const curR = Number(target.rank_id ?? 1);
      if (curR > 1) profPatch.rank_id = curR - 1;
    }

    if (Object.keys(profPatch).length > 0) {
      await supabase.from('profiles').update(profPatch).eq('id', target.id);
    }

    setFeedback({
      type: 'ok',
      text: `Постановление ИСБ в отношении (${target.callsign}) зарегистрировано.`,
    });
    setAsbNarrative('');
    await refreshAll();
    setBusy(false);
  };

  const handleClosePenalty = async (rec: Record<string, any>, newLabel: string) => {
    setBusy(true);
    const supabase = createClient();
    await supabase
      .from('disciplinary_records')
      .update({ is_active: false, title: `${rec.title} [${newLabel}]` })
      .eq('id', rec.id);
    setFeedback({ type: 'ok', text: `Статус взыскания изменён на «${newLabel}».` });
    await refreshAll();
    setBusy(false);
  };

  const handleResolveComplaint = async (
    c: Record<string, any>,
    verdictStatus: 'approved' | 'rejected'
  ) => {
    setBusy(true);
    const supabase = createClient();
    const note =
      (complaintNotes[c.id] || '').trim() ||
      (verdictStatus === 'approved' ? 'Удовлетворено ИСБ' : 'Отклонено ИСБ');

    await supabase
      .from('isb_complaints')
      .update({
        status: verdictStatus,
        resolution_note: note,
      })
      .eq('id', c.id);

    setFeedback({
      type: 'ok',
      text:
        verdictStatus === 'approved'
          ? 'Заявление/апелляция ИСБ удовлетворены, тикет закрыт.'
          : 'Заявление/апелляция ИСБ отклонены, тикет закрыт.',
    });
    await refreshAll();
    setBusy(false);
  };

  const handleProcessExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const cadet = roster.find((p) => p.id === asiCadetId);
    if (!cadet) return;
    setBusy(true);
    setFeedback(null);

    const minTheory = asiProgram === 'КУС' ? 90 : 80;
    if (asiVerdict === 'ЗАЧТЕНО' && (asiTheoryScore < minTheory || !asiPracticeOk)) {
      setFeedback({
        type: 'err',
        text: `Нарушение порога ИСИ: для программы ${asiProgram} требуется теория ≥${minTheory}% и зачёт практики.`,
      });
      setBusy(false);
      return;
    }

    const supabase = createClient();
    if (asiVerdict === 'ЗАЧТЕНО') {
      await supabase.from('soldier_certificates').insert({
        profile_id: cadet.id,
        title: `Сертификат ${asiProgram} (${asiTheoryScore}%) — ${asiAssignedVus}`,
        issued_by: activeActor.id,
      });

      const curVus: string[] = Array.isArray(cadet.vus_list) ? cadet.vus_list : [];
      const updatedVus =
        asiAssignedVus && !curVus.includes(asiAssignedVus)
          ? [...curVus, asiAssignedVus]
          : curVus;

      const patch: Record<string, any> = { vus_list: updatedVus };
      if (asiProgram === 'КМБ' && Number(cadet.rank_id ?? 0) < 1) {
        patch.rank_id = 1;
        patch.onboarding_status = 'active_duty';
      }
      await supabase.from('profiles').update(patch).eq('id', cadet.id);
    }

    setFeedback({
      type: 'ok',
      text: `Протокол ИСИ (${asiProgram} • ${cadet.callsign}): ${asiVerdict}.`,
    });
    await refreshAll();
    setBusy(false);
  };

  const handlePublishDrill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drillTopic.trim()) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from('audit_logs').insert({
      actor_id: activeActor.id,
      action_type: 'ASI_OOLS_DRILL',
      details: `Учение ООЛС (${drillForces}): ${drillTopic} — Оценка: ${drillRating}. ${drillNotes}`,
    });
    setFeedback({ type: 'ok', text: 'Отчёт ООЛС о полевой подготовке зафиксирован.' });
    setDrillTopic('');
    setDrillNotes('');
    setBusy(false);
  };

  const handleSaveAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const supabase = createClient();
    const { data: existing } = await supabase
      .from('public_alert_status')
      .select('id')
      .limit(1)
      .maybeSingle();

    const payload = {
      alert_level: alertLevel,
      message: alertMessage.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = existing?.id
      ? await supabase.from('public_alert_status').update(payload).eq('id', existing.id)
      : await supabase.from('public_alert_status').insert(payload);

    if (error) {
      setFeedback({ type: 'err', text: error.message });
    } else {
      setFeedback({ type: 'ok', text: `Сигнал боевой готовности «${alertLevel}» активирован.` });
    }
    setBusy(false);
  };

  if (terminal === 'asb' && canAccessAsb) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
          {[
            { id: 'issue', label: 'ПОСТАНОВЛЕНИЕ ОВП/ОВК' },
            { id: 'cases', label: `ДЕЛА И ОТРАБОТКИ (${disciplinaryList.length})` },
            { id: 'complaints', label: `ЖАЛОБЫ И АПЕЛЛЯЦИИ (${complaintsList.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setAsbSubTab(t.id as any)}
              className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                asbSubTab === t.id
                  ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                  : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {asbSubTab === 'issue' && (
          <TacticalCard className="p-5 sm:p-6">
            <form onSubmit={handleIssuePenalty} className="space-y-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#E74C3C]">
                <Scale className="h-4 w-4" />
                <span>Постановление ИСБ по Табелю проступков (ИГШ-ДУ №001)</span>
              </div>

              <select
                value={asbTargetId}
                onChange={(e) => setAsbTargetId(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
              >
                {roster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.department_code === 'ИСпК' && !isHighCommand
                      ? '[ЗАКРЫТЫЙ КОНТУР // ИСПК]'
                      : `${p.callsign || 'Боец'} (${p.department_code || '—'})`}
                  </option>
                ))}
              </select>

              <select
                value={asbArticle}
                onChange={(e) => setAsbArticle(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
              >
                {DU_ARTICLES.map((art) => (
                  <option key={art} value={art}>
                    {art}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={asbPenalty}
                  onChange={(e) => setAsbPenalty(e.target.value as any)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  <option value="warning">Предупреждение (срок 14 сут.)</option>
                  <option value="reprimand">Официальный выговор (отработка 7 сут.)</option>
                  <option value="demote">Понижение в воинском звании (-1)</option>
                </select>

                <select
                  value={asbWorkoff}
                  onChange={(e) => setAsbWorkoff(e.target.value)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  {WORKOFF_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                required
                value={asbNarrative}
                onChange={(e) => setAsbNarrative(e.target.value)}
                placeholder="Фабула нарушения и ссылки на доказательства..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
              />

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-[#E74C3C] py-3 font-mono text-xs font-bold uppercase text-[#F2F2F2]"
              >
                ВЫНЕСТИ ПОСТАНОВЛЕНИЕ ОВП / ОВК
              </button>
            </form>
          </TacticalCard>
        )}

        {asbSubTab === 'cases' && (
          <div className="space-y-2.5">
            {disciplinaryList.map((rec) => (
              <TacticalCard key={rec.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#C5A059] font-bold">
                    {rec.profiles?.department_code === 'ИСпК' && !isHighCommand ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" /> [ЗАКРЫТЫЙ КОНТУР]
                      </span>
                    ) : (
                      `${rec.profiles?.callsign || 'Боец'} (${rec.profiles?.department_code || '—'})`
                    )}
                  </span>
                  <span className={rec.is_active !== false ? 'text-[#E74C3C]' : 'text-[#2ECC71]'}>
                    {rec.is_active !== false ? 'АКТИВНО' : 'ПОГАШЕНО'}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#F2F2F2]">{rec.title}</div>
                {rec.description && <div className="text-xs text-[#8E929B]">{rec.description}</div>}
                {rec.is_active !== false && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleClosePenalty(rec, 'ОТРАБОТАНО')}
                      className="rounded-[4px] bg-[#2ECC71]/20 border border-[#2ECC71]/40 px-3 py-1 font-mono text-[10px] text-[#2ECC71]"
                    >
                      ОТМЕТИТЬ ОТРАБОТКУ
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleClosePenalty(rec, 'ОТМЕНЕНО')}
                      className="rounded-[4px] bg-white/5 border border-white/15 px-3 py-1 font-mono text-[10px] text-[#8E929B]"
                    >
                      ОТМЕНИТЬ
                    </button>
                  </div>
                )}
              </TacticalCard>
            ))}
          </div>
        )}

        {asbSubTab === 'complaints' && (
          <div className="space-y-3">
            {complaintsList.length === 0 ? (
              <TacticalCard className="p-6 text-center font-mono text-xs text-[#8E929B]">
                ПОСТУПИВШИХ ЖАЛОБ И АПЕЛЛЯЦИЙ НЕТ
              </TacticalCard>
            ) : (
              complaintsList.map((c) => {
                const isOpen = c.status === 'pending' || c.status === 'open';
                return (
                  <TacticalCard key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#F39C12] uppercase">
                      <span>
                        {c.complaint_type === 'appeal' ? 'АПЕЛЛЯЦИЯ (48 Ч)' : 'ЖАЛОБА В ИСБ'} •{' '}
                        {c.du_article || ''}
                      </span>
                      <span className="text-[#8E929B]">{c.status}</span>
                    </div>
                    <p className="text-xs text-[#F2F2F2]">{c.description}</p>
                    {c.evidence_url && (
                      <div className="font-mono text-[10px] text-[#C5A059] break-all">
                        Доказательства: {c.evidence_url}
                      </div>
                    )}

                    <TicketChatBox
                      table="isb_complaints"
                      recordId={c.id}
                      initialMessages={c.messages}
                      isClosed={!isOpen}
                      profile={activeActor}
                      roleLabel="ИНСПЕКТОР ИСБ"
                      title="ТИКЕТ-ЧАТ ИСБ (ПРОВЕРКА / ОПРОС)"
                    />

                    {isOpen && (
                      <div className="space-y-2 pt-1 border-t border-white/10">
                        <input
                          type="text"
                          value={complaintNotes[c.id] || ''}
                          onChange={(e) =>
                            setComplaintNotes((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          placeholder="Резолюция инспектора ИСБ (причина решения)..."
                          className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-1.5 text-xs text-[#F2F2F2]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleResolveComplaint(c, 'approved')}
                            className="flex items-center justify-center gap-1 rounded-[4px] bg-[#2ECC71] py-1.5 font-mono text-[10px] font-bold uppercase text-[#121316]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            УДОВЛЕТВОРИТЬ
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleResolveComplaint(c, 'rejected')}
                            className="flex items-center justify-center gap-1 rounded-[4px] border border-[#E74C3C]/50 py-1.5 font-mono text-[10px] font-bold uppercase text-[#E74C3C]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            ОТКЛОНИТЬ
                          </button>
                        </div>
                      </div>
                    )}
                  </TacticalCard>
                );
              })
            )}
          </div>
        )}
      </div>
    );
  }

  if (terminal === 'asi' && canAccessAsi) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setAsiSubTab('exam')}
            className={`rounded-[4px] border px-3 py-2 uppercase ${
              asiSubTab === 'exam'
                ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
            }`}
          >
            ПРИЁМ ЭКЗАМЕНОВ (КМБ / КПС / КУС)
          </button>
          <button
            type="button"
            onClick={() => setAsiSubTab('drill')}
            className={`rounded-[4px] border px-3 py-2 uppercase ${
              asiSubTab === 'drill'
                ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
            }`}
          >
            ЖУРНАЛ УЧЕНИЙ ООЛС
          </button>
        </div>

        {asiSubTab === 'exam' && (
          <TacticalCard className="p-5 sm:p-6">
            <form onSubmit={handleProcessExam} className="space-y-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
                <GraduationCap className="h-4 w-4" />
                <span>Аттестационный протокол ООКС ИСИ</span>
              </div>

              <select
                value={asiCadetId}
                onChange={(e) => setAsiCadetId(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
              >
                {roster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.callsign || p.discord_username || 'Курсант'} (ранг {p.rank_id ?? 0})
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={asiProgram}
                  onChange={(e) => setAsiProgram(e.target.value as any)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                >
                  <option value="КМБ">КМБ (порог 80% → Рядовой)</option>
                  <option value="КПС">КПС (порог 80% → ВУС)</option>
                  <option value="КУС">КУС (порог 90% → Офицер)</option>
                </select>

                <input
                  type="number"
                  min={0}
                  max={100}
                  value={asiTheoryScore}
                  onChange={(e) => setAsiTheoryScore(Number(e.target.value))}
                  placeholder="Теория %"
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />

                <select
                  value={asiVerdict}
                  onChange={(e) => setAsiVerdict(e.target.value as any)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  <option value="ЗАЧТЕНО">ЗАЧТЕНО</option>
                  <option value="ПЕРЕСДАЧА">ПЕРЕСДАЧА</option>
                  <option value="ОТЧИСЛЕН">ОТЧИСЛЕН</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ПРИСВАИВАЕМАЯ ВУС (12 СПЕЦИАЛЬНОСТЕЙ ИСИ)
                </label>
                <select
                  value={asiAssignedVus}
                  onChange={(e) => setAsiAssignedVus(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  {VUS_12_CATALOG.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#8E929B]">
                <input
                  type="checkbox"
                  checked={asiPracticeOk}
                  onChange={(e) => setAsiPracticeOk(e.target.checked)}
                  className="accent-[#C5A059]"
                />
                <span>Практический зачёт / поединок / командный практикум сдан</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                ВЫДАТЬ СЕРТИФИКАТ И ОБНОВИТЬ ВУС
              </button>
            </form>
          </TacticalCard>
        )}

        {asiSubTab === 'drill' && (
          <TacticalCard className="p-5 sm:p-6">
            <form onSubmit={handlePublishDrill} className="space-y-3.5">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                Отчёт о полевой подготовке (ООЛС ИСИ)
              </div>
              <input
                type="text"
                required
                value={drillTopic}
                onChange={(e) => setDrillTopic(e.target.value)}
                placeholder="Тема тактического занятия..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={drillForces}
                  onChange={(e) => setDrillForces(e.target.value)}
                  placeholder="Привлекаемые силы"
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <select
                  value={drillRating}
                  onChange={(e) => setDrillRating(e.target.value)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                >
                  <option value="ОТЛИЧНО">ОТЛИЧНО</option>
                  <option value="ХОРОШО">ХОРОШО</option>
                  <option value="УДОВЛЕТВОРИТЕЛЬНО">УДОВЛЕТВОРИТЕЛЬНО</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={drillNotes}
                onChange={(e) => setDrillNotes(e.target.value)}
                placeholder="Заключение инструктора..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                ОПУБЛИКОВАТЬ ОТЧЁТ ООЛС
              </button>
            </form>
          </TacticalCard>
        )}
      </div>
    );
  }

  if (terminal === 'alert' && isHighCommand) {
    return (
      <TacticalCard className="p-5 sm:p-6">
        <form onSubmit={handleSaveAlert} className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#C5A059]">
            <Radio className="h-4 w-4 text-[#E74C3C]" />
            <span>Управление сигналами боевой готовности 8-го ОТО</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {['ПОВСЕДНЕВНЫЙ', 'УТ', 'БТ', 'КТО', 'ПИИ'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setAlertLevel(lvl)}
                className={`rounded-[4px] border py-2.5 font-mono text-xs uppercase ${
                  alertLevel === lvl
                    ? 'border-[#C5A059] bg-[#C5A059]/20 text-[#DFC07A] font-bold'
                    : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={alertMessage}
            onChange={(e) => setAlertMessage(e.target.value)}
            placeholder="Оперативная сводка для всех подразделений..."
            className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
          >
            ПРИМЕНИТЬ РЕЖИМ ГОТОВНОСТИ
          </button>
        </form>
      </TacticalCard>
    );
  }

  return null;
}
