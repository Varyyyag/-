'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  GraduationCap,
  Radio,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TicketChatBox } from '@/components/ui/TicketChatBox';
import { CommandSummariesPanel } from '@/components/command/CommandSummariesPanel';

interface CommandSecurityTrainingProps {
  terminal: 'asb' | 'asi' | 'alert';
  activeActor: Record<string, any>;
  activeRoster?: Record<string, any>[];
  profiles: Record<string, any>[];
  disciplinaryList: Record<string, any>[];
  complaintsList: Record<string, any>[];
  alertStatus: Record<string, any> | null;
  isHighCommand: boolean;
  canAccessAsb: boolean;
  canAccessAsi: boolean;
  refreshAll: () => Promise<void>;
}

const DU_ARTICLES_25 = [
  'Ст. 1 — Неподчинение / неисполнение приказа командира',
  'Ст. 2 — Нарушение субординации и правил обращения к старшим',
  'Ст. 3 — Оскорбление военнослужащего или унижение чести и достоинства',
  'Ст. 4 — Превышение должностных или служебных полномочий',
  'Ст. 5 — Попустительство, укрывательство нарушений или бездействие командира',
  'Ст. 6 — Нарушение дисциплины строя или опоздание без уважительной причины',
  'Ст. 7 — Неявка на обязательный военный сбор без рапорта на неактив',
  'Ст. 8 — Самовольный захват бронетехники или авиации без профильной ВУС',
  'Ст. 9 — Нарушение режима радиотишины и стандартов радиообмена',
  'Ст. 10 — Разглашение государственной или служебной тайны (вкл. ИСпК / ОВК)',
  'Ст. 11 — Нарушение правил ношения табельного обмундирования (КБО)',
  'Ст. 12 — Неуставной внешний вид игрового персонажа',
  'Ст. 13 — Самовольное оставление позиции или выход с операции без доклада',
  'Ст. 14 — Открытие огня без приказа / дружественный огонь по халатности',
  'Ст. 15 — Нарушение правил эксплуатации и сбережения военной техники',
  'Ст. 16 — Дезинформация командования или искажение рапорта/доклада',
  'Ст. 17 — Провокация конфликтов внутри Объединения или с союзниками',
  'Ст. 18 — Халатное отношение к службе / нанесение репутационного ущерба',
  'Ст. 19 — Несанкционированные контакты с запрещёнными организациями (ИНО/ИТО)',
  'Ст. 20 — Халатность при аттестации ИСИ или приёме в обход критериев ОКО',
  'Ст. 21 — Двойное кланство (членство в стороннем отряде Harekat 2)',
  'Ст. 22 — Несдача отчёта или просрочка регистрации данных в АСУ/АСБ/АСИ (>24 ч)',
  'Ст. 23 — Просрочка установленного 7-суточного срока дисциплинарной отработки',
  'Ст. 24 — Фальсификация доказательств или служебный подлог',
  'Ст. 25 — Систематическое нарушение уставного порядка Объединения',
];

export function CommandSecurityTraining({
  terminal,
  activeActor,
  activeRoster = [],
  profiles,
  disciplinaryList,
  complaintsList,
  alertStatus,
  isHighCommand,
  canAccessAsb,
  canAccessAsi,
  refreshAll,
}: CommandSecurityTrainingProps) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Поля АСБ
  const [discTargetId, setDiscTargetId] = useState('');
  const [discType, setDiscType] = useState<'warning' | 'reprimand'>('warning');
  const [discArticle, setDiscArticle] = useState(DU_ARTICLES_25[0]);
  const [discWorkoffType, setDiscWorkoffType] = useState('Патрулирование / строевой наряд');
  const [discReason, setDiscReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  // Поля АСИ
  const [examTargetId, setExamTargetId] = useState('');
  const [examProgram, setExamProgram] = useState<'КМБ' | 'КПС' | 'КУС'>('КМБ');
  const [examScore, setExamScore] = useState('90');
  const [examVus, setExamVus] = useState('Пехотное подразделение');
  const [examPassed, setExamPassed] = useState(true);

  const [oolTopic, setOolTopic] = useState('');
  const [oolForces, setOolForces] = useState('15-й ОМСП «Петроград» (ИСК)');
  const [oolGrade, setOolGrade] = useState('ОТЛИЧНО');
  const [oolNotes, setOolNotes] = useState('');

  // Поля тревоги
  const [alertLevel, setAlertLevel] = useState(
    alertStatus?.alert_mode || alertStatus?.alert_level || 'ПОВСЕДНЕВНЫЙ'
  );
  const [alertMessage, setAlertMessage] = useState(alertStatus?.message || '');

  const rosterForSelect = activeRoster.length > 0 ? activeRoster : profiles;

  const handleIssueDisciplinary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discTargetId || !discReason.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const target = profiles.find((p) => p.id === discTargetId);
    const deadlineIso = new Date(Date.now() + 7 * 86400000).toISOString();
    const titleStr = `${discType === 'reprimand' ? 'Выговор' : 'Предупреждение'} (${discArticle.split('—')[0].trim()})`;

    const { error } = await supabase.from('disciplinary_records').insert({
      profile_id: discTargetId,
      record_type: discType,
      title: titleStr,
      description: `${discArticle}. Фабула: ${discReason.trim()}. Вид отработки: ${discWorkoffType}.`,
      issued_by: activeActor.id,
      is_active: true,
    });

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка АСБ: ${error.message}` });
    } else {
      await supabase
        .from('profiles')
        .update({ workoff_deadline: deadlineIso })
        .eq('id', discTargetId);

      setDiscReason('');
      setFeedback({
        type: 'ok',
        text: `Постановление ОВП зарегистрировано (${
          target?.department_code === 'ИСпК' ? '[ЗАКРЫТЫЙ КОНТУР]' : target?.callsign || 'Боец'
        }). Срок отработки: +7 суток.`,
      });
      await refreshAll();
    }
    setBusy(false);
  };

  const handleClearDisciplinary = async (recId: string) => {
    setBusy(true);
    const supabase = createClient();
    await supabase.from('disciplinary_records').update({ is_active: false }).eq('id', recId);
    setFeedback({ type: 'ok', text: 'Взыскание снято / отработано и переведено в архив АСБ.' });
    await refreshAll();
    setBusy(false);
  };

  const handleCloseComplaint = async (
    compId: string,
    decision: 'approved' | 'rejected'
  ) => {
    setBusy(true);
    const supabase = createClient();
    const note =
      resolutionNotes[compId]?.trim() ||
      (decision === 'approved'
        ? 'Апелляция / жалоба удовлетворена решением ИСБ.'
        : 'В удовлетворении жалобы / апелляции отказано.');

    await supabase
      .from('isb_complaints')
      .update({
        status: decision,
        resolution_note: note,
      })
      .eq('id', compId);

    setFeedback({
      type: 'ok',
      text: `Дело ИСБ закрыто с вердиктом: ${decision === 'approved' ? 'УДОВЛЕТВОРЕНО' : 'ОТКЛОНЕНО'}.`,
    });
    await refreshAll();
    setBusy(false);
  };

  const handleRecordExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTargetId) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const target = profiles.find((p) => p.id === examTargetId);

    if (!examPassed) {
      setFeedback({
        type: 'ok',
        text: `Протокол АСИ: ${target?.callsign || 'Курсант'} направлен на пересдачу (${examProgram}, теория ${examScore}%).`,
      });
      setBusy(false);
      return;
    }

    const certTitle = `Сертификат ${examProgram} (${examScore}%) — ${examVus}`;
    const { error } = await supabase.from('soldier_certificates').insert({
      profile_id: examTargetId,
      title: certTitle,
      issued_by: activeActor.id,
    });

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка АСИ: ${error.message}` });
    } else {
      const currentVus: string[] = Array.isArray(target?.vus_list) ? target.vus_list : [];
      const nextVus = Array.from(new Set([...currentVus, examVus]));
      const profUpdates: Record<string, any> = { vus_list: nextVus };

      if (examProgram === 'КМБ' && Number(target?.rank_id ?? 0) === 0) {
        profUpdates.rank_id = 1;
        profUpdates.onboarding_status = 'active_duty';
      }

      await supabase.from('profiles').update(profUpdates).eq('id', examTargetId);

      setFeedback({
        type: 'ok',
        text: `Экзамен ${examProgram} ЗАЧТЁН! Сертификат и ВУС «${examVus}» внесены в личное дело.`,
      });
      await refreshAll();
    }
    setBusy(false);
  };

  const handleRecordOols = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oolTopic.trim()) return;
    setBusy(true);
    const supabase = createClient();

    await supabase.from('training_sessions').insert({
      topic: oolTopic.trim(),
      forces: oolForces.trim(),
      grade: oolGrade,
      notes: oolNotes.trim() || null,
      instructor_id: activeActor.id,
    });

    setOolTopic('');
    setOolNotes('');
    setFeedback({ type: 'ok', text: 'Отчёт полевой подготовки ООЛС зарегистрирован в АСИ.' });
    setBusy(false);
  };

  const handleUpdateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const supabase = createClient();

    const { data: existing } = await supabase
      .from('public_alert_status')
      .select('id')
      .limit(1)
      .maybeSingle();

    const payload = {
      alert_mode: alertLevel,
      alert_level: alertLevel,
      message: alertMessage.trim() || null,
      updated_at: new Date().toISOString(),
    };

    if (existing?.id) {
      await supabase.from('public_alert_status').update(payload).eq('id', existing.id);
    } else {
      await supabase.from('public_alert_status').insert(payload);
    }

    setFeedback({ type: 'ok', text: `Режим боевой готовности 8-го ОТО переключён: ${alertLevel}.` });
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

      {/* ==================== ТЕРМИНАЛ [АСБ] ИСБ ==================== */}
      {terminal === 'asb' && canAccessAsb && (
        <div className="space-y-4">
          <TacticalCard className="p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
              <ShieldAlert className="h-4 w-4" />
              <span>АСБ // ВЫНЕСЕНИЕ ПОСТАНОВЛЕНИЯ ОВП (25 СТАТЕЙ ДУ)</span>
            </div>

            <form onSubmit={handleIssueDisciplinary} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ВОЕННОСЛУЖАЩИЙ *
                  </label>
                  <select
                    required
                    value={discTargetId}
                    onChange={(e) => setDiscTargetId(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  >
                    <option value="">— Выберите из строя —</option>
                    {rosterForSelect.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.department_code === 'ИСпК' && !isHighCommand
                          ? '[ЗАКРЫТЫЙ КОНТУР]'
                          : `${p.callsign || 'Боец'} (${p.department_code || '—'})`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    МЕРА ВОЗДЕЙСТВИЯ *
                  </label>
                  <select
                    value={discType}
                    onChange={(e) => setDiscType(e.target.value as 'warning' | 'reprimand')}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#E74C3C]"
                  >
                    <option value="warning">Предупреждение (до 3-х)</option>
                    <option value="reprimand">Выговор (+7 сут. отработки, до 2-х)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  СТАТЬЯ ТАБЕЛЯ ПРОСТУПКОВ (ИГШ-ДУ №001) *
                </label>
                <select
                  value={discArticle}
                  onChange={(e) => setDiscArticle(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                >
                  {DU_ARTICLES_25.map((art) => (
                    <option key={art} value={art}>
                      {art}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ВИД ОТРАБОТКИ *
                  </label>
                  <input
                    type="text"
                    required
                    value={discWorkoffType}
                    onChange={(e) => setDiscWorkoffType(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ФАБУЛА НАРУШЕНИЯ *
                  </label>
                  <input
                    type="text"
                    required
                    value={discReason}
                    onChange={(e) => setDiscReason(e.target.value)}
                    placeholder="Краткое описание проступка и доказательств..."
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-[#E74C3C] py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                УТВЕРДИТЬ ПОСТАНОВЛЕНИЕ АСБ
              </button>
            </form>
          </TacticalCard>

          {/* АКТИВНЫЕ ВЗЫСКАНИЯ */}
          <TacticalCard className="p-5 space-y-2.5">
            <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
              АКТИВНЫЕ ВЗЫСКАНИЯ ({disciplinaryList.filter((d) => d.is_active !== false).length})
            </div>
            {disciplinaryList.filter((d) => d.is_active !== false).length === 0 ? (
              <p className="text-xs text-[#8E929B]">Активных взысканий в реестре АСБ нет.</p>
            ) : (
              disciplinaryList
                .filter((d) => d.is_active !== false)
                .map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-white/10 bg-[#121316] p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#E74C3C]">
                        {d.profiles?.department_code === 'ИСпК' && !isHighCommand
                          ? '[ЗАКРЫТЫЙ КОНТУР]'
                          : d.profiles?.callsign || 'Боец'}{' '}
                        — {d.title}
                      </div>
                      <div className="text-[#8E929B] mt-0.5">{d.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleClearDisciplinary(d.id)}
                      className="rounded-[4px] border border-[#2ECC71]/40 px-2.5 py-1 font-mono text-[10px] text-[#2ECC71] hover:bg-[#2ECC71]/15"
                    >
                      СНЯТЬ / ОТРАБОТАНО
                    </button>
                  </div>
                ))
            )}
          </TacticalCard>

          {/* ЖАЛОБЫ И АПЕЛЛЯЦИИ ИСБ С ТИКЕТ-ЧАТОМ */}
          <TacticalCard className="p-5 space-y-3">
            <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
              ЖАЛОБЫ И АПЕЛЛЯЦИИ В ИСБ ({complaintsList.length})
            </div>
            {complaintsList.length === 0 ? (
              <p className="text-xs text-[#8E929B]">Поданных жалоб и апелляций нет.</p>
            ) : (
              complaintsList.map((c) => {
                const isClosed = c.status === 'approved' || c.status === 'rejected';
                return (
                  <div
                    key={c.id}
                    className="rounded-[4px] border border-white/10 bg-[#121316] p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#DFC07A]">{c.subject}</span>
                      <span
                        className={`font-mono text-[10px] uppercase ${
                          c.status === 'approved'
                            ? 'text-[#2ECC71]'
                            : c.status === 'rejected'
                            ? 'text-[#E74C3C]'
                            : 'text-[#F39C12]'
                        }`}
                      >
                        {c.status === 'approved'
                          ? 'УДОВЛЕТВОРЕНО'
                          : c.status === 'rejected'
                          ? 'ОТКЛОНЕНО'
                          : 'НА РАССМОТРЕНИИ (48 Ч)'}
                      </span>
                    </div>

                    <p className="text-[#8E929B]">{c.details}</p>

                    <TicketChatBox
                      table="isb_complaints"
                      recordId={c.id}
                      initialMessages={c.messages}
                      isClosed={isClosed}
                      profile={activeActor}
                      roleLabel="ИНСПЕКТОР ИСБ"
                      title="ТИКЕТ-ЧАТ РАЗБИРАТЕЛЬСТВА ИСБ"
                    />

                    {!isClosed && (
                      <div className="space-y-2 pt-2 border-t border-white/10">
                        <input
                          type="text"
                          value={resolutionNotes[c.id] || ''}
                          onChange={(e) =>
                            setResolutionNotes((prev) => ({
                              ...prev,
                              [c.id]: e.target.value,
                            }))
                          }
                          placeholder="Итоговая резолюция ИСБ по делу..."
                          className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] px-3 py-1.5 text-xs text-[#F2F2F2]"
                        />
                        <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleCloseComplaint(c.id, 'approved')}
                            className="flex items-center justify-center gap-1 rounded-[4px] bg-[#2ECC71] py-2 font-bold uppercase text-[#121316]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>УДОВЛЕТВОРИТЬ И ЗАКРЫТЬ</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleCloseComplaint(c.id, 'rejected')}
                            className="flex items-center justify-center gap-1 rounded-[4px] border border-[#E74C3C] py-2 font-bold uppercase text-[#E74C3C]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>ОТКЛОНИТЬ И ЗАКРЫТЬ</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </TacticalCard>

          {/* СВОДКА АСБ И ЗАКРЫТЫЙ УЧЁТ ОВК */}
          <CommandSummariesPanel
            mode="asb"
            activeActor={activeActor}
            activeRoster={rosterForSelect}
            disciplinaryList={disciplinaryList}
            complaintsList={complaintsList}
          />
        </div>
      )}

      {/* ==================== ТЕРМИНАЛ [АСИ] ИСИ ==================== */}
      {terminal === 'asi' && canAccessAsi && (
        <div className="space-y-4">
          <TacticalCard className="p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
              <GraduationCap className="h-4 w-4" />
              <span>АСИ // ПРОТОКОЛ ЭКЗАМЕНА ООКС (КМБ / КПС / КУС)</span>
            </div>

            <form onSubmit={handleRecordExam} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    АТТЕСТУЕМЫЙ КУРСАНТ *
                  </label>
                  <select
                    required
                    value={examTargetId}
                    onChange={(e) => setExamTargetId(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  >
                    <option value="">— Выберите курсанта —</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callsign || p.discord_username || 'Кандидат'} (ранг {p.rank_id ?? 0})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ПРОГРАММА ОБУЧЕНИЯ *
                  </label>
                  <select
                    value={examProgram}
                    onChange={(e) => setExamProgram(e.target.value as 'КМБ' | 'КПС' | 'КУС')}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                  >
                    <option value="КМБ">КМБ (порог 80% + поединок)</option>
                    <option value="КПС">КПС (порог 80% + полигон)</option>
                    <option value="КУС">КУС (офицерский, порог 90%)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ТЕОРИЯ (%) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={examScore}
                    onChange={(e) => setExamScore(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ПРИСВАИВАЕМАЯ ВУС *
                  </label>
                  <input
                    type="text"
                    required
                    value={examVus}
                    onChange={(e) => setExamVus(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    ВЕРДИКТ ООКС *
                  </label>
                  <select
                    value={examPassed ? 'pass' : 'retake'}
                    onChange={(e) => setExamPassed(e.target.value === 'pass')}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#2ECC71]"
                  >
                    <option value="pass">ЗАЧТЕНО (выдать сертификат)</option>
                    <option value="retake">ПЕРЕСДАЧА</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                ОФОРМИТЬ ПРОТОКОЛ АСИ
              </button>
            </form>
          </TacticalCard>

          <TacticalCard className="p-5 space-y-3">
            <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
              ЖУРНАЛ ПОЛЕВОЙ ПОДГОТОВКИ И УЧЕНИЙ (ООЛС ИСИ)
            </div>
            <form onSubmit={handleRecordOols} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={oolTopic}
                  onChange={(e) => setOolTopic(e.target.value)}
                  placeholder="Тема тактического занятия *"
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
                <input
                  type="text"
                  required
                  value={oolForces}
                  onChange={(e) => setOolForces(e.target.value)}
                  placeholder="Привлекаемые силы *"
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
                <select
                  value={oolGrade}
                  onChange={(e) => setOolGrade(e.target.value)}
                  className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                >
                  <option value="ОТЛИЧНО">Оценка: ОТЛИЧНО</option>
                  <option value="ХОРОШО">Оценка: ХОРОШО</option>
                  <option value="УДОВЛЕТВОРИТЕЛЬНО">Оценка: УДОВЛЕТВОРИТЕЛЬНО</option>
                </select>
              </div>
              <input
                type="text"
                value={oolNotes}
                onChange={(e) => setOolNotes(e.target.value)}
                placeholder="Итоги и замечания старшего инструктора ООЛС..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-[4px] border border-[#C5A059] py-2 font-mono text-xs font-bold uppercase text-[#DFC07A]"
              >
                ЗАФИКСИРОВАТЬ УЧЕНИЕ ООЛС
              </button>
            </form>
          </TacticalCard>

          {/* СВОДКА АСИ ПО ВЫПУСКНИКАМ И 12 ПРОФИЛЯМ ВУС */}
          <CommandSummariesPanel
            mode="asi"
            activeActor={activeActor}
            activeRoster={rosterForSelect}
            disciplinaryList={disciplinaryList}
            complaintsList={complaintsList}
          />
        </div>
      )}

      {/* ==================== РЕЖИМ ТРЕВОГИ ==================== */}
      {terminal === 'alert' && isHighCommand && (
        <TacticalCard className="p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#E74C3C]">
            <Radio className="h-4 w-4" />
            <span>УПРАВЛЕНИЕ РЕЖИМОМ БОЕВОЙ ГОТОВНОСТИ 8-ГО ОТО</span>
          </div>

          <form onSubmit={handleUpdateAlert} className="space-y-3">
            <div>
              <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                РЕЖИМ ТРЕВОГИ *
              </label>
              <select
                value={alertLevel}
                onChange={(e) => setAlertLevel(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm font-bold text-[#F2F2F2]"
              >
                <option value="ПОВСЕДНЕВНЫЙ">ПОВСЕДНЕВНЫЙ (Штатный режим)</option>
                <option value="УТ">СИГНАЛ УТ (Учебная тревога)</option>
                <option value="БТ">СИГНАЛ БТ (Боевая тревога — 15 мин.)</option>
                <option value="КТО">РЕЖИМ КТО (Контртеррористическая операция)</option>
                <option value="ПИИ">РЕЖИМ ПИИ (Противодействие иностранной интервенции)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                ОПЕРАТИВНОЕ СООБЩЕНИЕ ДЛЯ ЛИЧНОГО СОСТАВА
              </label>
              <input
                type="text"
                value={alertMessage}
                onChange={(e) => setAlertMessage(e.target.value)}
                placeholder="Укажите сервер, квадрат сбора или распоряжение штаба..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-[4px] bg-[#E74C3C] py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              ПЕРЕКЛЮЧИТЬ РЕЖИМ ГОТОВНОСТИ 8-ГО ОТО
            </button>
          </form>
        </TacticalCard>
      )}
    </div>
  );
}
