'use client';

import React, { useState } from 'react';
import {
  FileSignature,
  Scale,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TicketChatBox } from '@/components/ui/TicketChatBox';

interface ReportsAndComplaintsProps {
  profile: Record<string, any>;
  allProfiles?: Record<string, any>[];
  initialReports: Record<string, any>[];
  initialComplaints: Record<string, any>[];
  myActivePenalties?: Record<string, any>[];
}

const REPORT_TEMPLATES = [
  {
    type: 'РАПОРТ (ВСТУПЛЕНИЕ)',
    desc: 'Рапорт на зачисление в штат соединения при наличии требуемой военно-учётной специальности.',
    fields: ['Игровое ФИО', 'Игровой никнейм и позывной', 'Наличие необходимой ВУС', 'Желаемое соединение'],
  },
  {
    type: 'РАПОРТ (КОМАНДИРОВКА)',
    desc: 'Рапорт на прикомандирование к ИСИ или ИСО по совместительству.',
    fields: ['Игровое ФИО', 'Основное соединение и должность', 'Целевая служба (ИСИ / ИСО)', 'Причина прикомандирования'],
  },
  {
    type: 'РАПОРТ (ОБУЧЕНИЕ КПС)',
    desc: 'Рапорт на прохождение курсов для получения военно-учётных специальностей.',
    fields: ['Игровое ФИО', 'Игровой никнейм и позывной', 'Причина подачи рапорта на ВУС'],
  },
  {
    type: 'РАПОРТ (ОБУЧЕНИЕ КУС)',
    desc: 'Рапорт на обучение офицерского состава (от Прапорщика, при отсутствии взысканий ИСБ).',
    fields: ['Игровое ФИО', 'Игровой никнейм и позывной', 'Согласие командующего соединением'],
  },
  {
    type: 'РАПОРТ (ПЕРЕВОД)',
    desc: 'Рапорт на перевод между соединениями Объединения.',
    fields: ['Игровое ФИО', 'Текущее соединение', 'Целевое соединение', 'Согласие обоих командующих'],
  },
  {
    type: 'РАПОРТ (ДОЛЖНОСТЬ)',
    desc: 'Рапорт на назначение на вакантную штатную должность (для старших офицеров).',
    fields: ['Игровое ФИО', 'Предлагаемая должность', 'Обоснование кандидатуры'],
  },
  {
    type: 'РАПОРТ (ВЫХОД ИЗ БЛОКА)',
    desc: 'Рапорт на почётное увольнение или демобилизацию.',
    fields: ['Игровое ФИО', 'Позывной и жетон', 'Причина ухода из Объединения'],
  },
];

export function ReportsAndComplaints({
  profile,
  initialReports,
  initialComplaints,
}: ReportsAndComplaintsProps) {
  const [subMode, setSubMode] = useState<'reports' | 'isb'>('reports');
  const [reports, setReports] = useState(initialReports);
  const [complaints, setComplaints] = useState(initialComplaints);

  const [selectedReportType, setSelectedReportType] = useState(REPORT_TEMPLATES[0].type);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({
    'Игровое ФИО': profile.game_fio || '',
    'Игровой никнейм и позывной': `${profile.discord_username || ''} / ${profile.callsign || ''}`.trim(),
  });

  const [complaintType, setComplaintType] = useState<'complaint' | 'appeal'>('complaint');
  const [targetCallsign, setTargetCallsign] = useState('');
  const [duArticle, setDuArticle] = useState('');
  const [complaintDetails, setComplaintDetails] = useState('');
  const [evidenceLink, setEvidenceLink] = useState('');

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeTemplate =
    REPORT_TEMPLATES.find((t) => t.type === selectedReportType) || REPORT_TEMPLATES[0];

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);

    const supabase = createClient();
    const formattedText = activeTemplate.fields
      .map((f) => `${f}: ${fieldValues[f] || '—'}`)
      .join('\n');

    const { data, error } = await supabase
      .from('reports')
      .insert({
        author_id: profile.id,
        profile_id: profile.id,
        report_type: activeTemplate.type,
        title: `${activeTemplate.type} — ${profile.callsign || profile.discord_username || 'Боец'}`,
        content: formattedText,
        payload: {
          ...fieldValues,
          Позывной: profile.callsign || profile.discord_username || 'Военнослужащий',
        },
        status: 'pending',
        messages: [],
      })
      .select()
      .single();

    if (error) {
      setStatusMsg({ type: 'err', text: `Ошибка отправки рапорта: ${error.message}` });
    } else if (data) {
      setReports((prev) => [data, ...prev]);
      setStatusMsg({
        type: 'ok',
        text: 'Рапорт зарегистрирован и передан в АСУ ИГШ. В карточке ниже открыт тикет-чат со штабом.',
      });
    }
    setBusy(false);
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintDetails.trim()) return;
    setBusy(true);
    setStatusMsg(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('isb_complaints')
      .insert({
        author_id: profile.id,
        complaint_type: complaintType,
        target_callsign: targetCallsign.trim() || null,
        du_article: duArticle.trim() || null,
        details: complaintDetails.trim(),
        evidence_url: evidenceLink.trim() || null,
        status: 'open',
        messages: [],
      })
      .select()
      .single();

    if (error) {
      setStatusMsg({ type: 'err', text: `Ошибка подачи заявления в ИСБ: ${error.message}` });
    } else if (data) {
      setComplaints((prev) => [data, ...prev]);
      setTargetCallsign('');
      setDuArticle('');
      setComplaintDetails('');
      setEvidenceLink('');
      setStatusMsg({
        type: 'ok',
        text:
          complaintType === 'appeal'
            ? 'Апелляция зарегистрирована (срок рассмотрения ИСБ — 48 часов). Тикет-чат открыт.'
            : 'Заявление зарегистрировано в производстве ИСБ. Тикет-чат открыт.',
      });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <FileSignature className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
              8-Е ОТО «ИМПЕРСКИЙ БЛОК» // ЕДИНЫЙ ЦИФРОВОЙ ИНСТРУМЕНТ
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
              Подача электронных рапортов
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#8E929B]">
          Единый цифровой инструмент для централизованной подачи электронных рапортов и
          тикет-обращений личным составом 8-го ОТО «Имперский блок».
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSubMode('reports')}
            className={`flex items-center justify-center gap-2 rounded-[4px] border py-3 uppercase transition-all ${
              subMode === 'reports'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/20 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <FileSignature className="h-4 w-4 text-[#C5A059]" />
            <span>ПЕРЕЧЕНЬ РАПОРТОВ</span>
          </button>

          <button
            type="button"
            onClick={() => setSubMode('isb')}
            className={`flex items-center justify-center gap-2 rounded-[4px] border py-3 uppercase transition-all ${
              subMode === 'isb'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/20 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Scale className="h-4 w-4 text-[#C5A059]" />
            <span>ПЕРЕЧЕНЬ ЗАЯВЛЕНИЙ</span>
          </button>
        </div>
      </TacticalCard>

      {statusMsg && (
        <div
          className={`rounded-[4px] border p-3.5 text-xs font-mono ${
            statusMsg.type === 'ok'
              ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
              : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {subMode === 'reports' && (
        <div className="space-y-5">
          <TacticalCard className="p-5 sm:p-6 space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                ПЕРЕЧЕНЬ РАПОРТОВ *
              </label>
              <select
                value={selectedReportType}
                onChange={(e) => setSelectedReportType(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3.5 py-2.5 text-sm font-semibold text-[#DFC07A]"
              >
                {REPORT_TEMPLATES.map((tpl) => (
                  <option key={tpl.type} value={tpl.type}>
                    {tpl.type}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#8E929B]">{activeTemplate.desc}</p>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-3">
              {activeTemplate.fields.map((field) => (
                <div key={field}>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    {field} *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldValues[field] || ''}
                    onChange={(e) =>
                      setFieldValues((prev) => ({ ...prev, [field]: e.target.value }))
                    }
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                  />
                </div>
              ))}

              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#121316] active:scale-[0.98]"
              >
                <Send className="h-4 w-4" />
                <span>{busy ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ РАПОРТ'}</span>
              </button>
            </form>
          </TacticalCard>

          <TacticalCard className="p-5 space-y-3">
            <div className="font-mono text-xs uppercase tracking-wider text-[#C5A059]">
              ВАШИ ПОДАННЫЕ РАПОРТЫ И ТИКЕТ-ЧАТЫ ({reports.length})
            </div>
            {reports.length === 0 ? (
              <p className="text-xs text-[#8E929B]">Поданных рапортов пока нет.</p>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F2F2F2]">
                      {rep.report_type || rep.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[10px] uppercase ${
                        rep.status === 'approved'
                          ? 'text-[#2ECC71]'
                          : rep.status === 'rejected'
                          ? 'text-[#E74C3C]'
                          : 'text-[#F39C12]'
                      }`}
                    >
                      {rep.status === 'approved' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {rep.status === 'rejected' && <XCircle className="h-3.5 w-3.5" />}
                      {rep.status === 'pending' && <Clock className="h-3.5 w-3.5" />}
                      <span>
                        {rep.status === 'approved'
                          ? 'УТВЕРЖДЁН'
                          : rep.status === 'rejected'
                          ? 'ОТКЛОНЁН'
                          : 'НА РАССМОТРЕНИИ'}
                      </span>
                    </span>
                  </div>
                  <p className="text-[#8E929B] whitespace-pre-line">{rep.content}</p>

                  <TicketChatBox
                    table="reports"
                    recordId={rep.id}
                    initialMessages={rep.messages}
                    isClosed={rep.status !== 'pending'}
                    profile={profile}
                    roleLabel="ЗАЯВИТЕЛЬ"
                    title="СВЯЗЬ СО ШТАБОМ ПО РАПОРТУ"
                  />
                </div>
              ))
            )}
          </TacticalCard>
        </div>
      )}

      {subMode === 'isb' && (
        <div className="space-y-5">
          <TacticalCard className="p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-xs text-[#8E929B]">
              <AlertTriangle className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" />
              <span>
                Подача жалоб на нарушения Устава / ДУ и обжалование дисциплинарных взысканий в
                течение 48 часов (Раздел 6 ДУ). Ложный донос наказуем по ст. 24 ДУ.
              </span>
            </div>

            <form onSubmit={handleSubmitComplaint} className="space-y-3">
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setComplaintType('complaint')}
                  className={`py-2.5 rounded-[4px] border uppercase ${
                    complaintType === 'complaint'
                      ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                      : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  ЖАЛОБА В ИСБ
                </button>
                <button
                  type="button"
                  onClick={() => setComplaintType('appeal')}
                  className={`py-2.5 rounded-[4px] border uppercase ${
                    complaintType === 'appeal'
                      ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                      : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  АПЕЛЛЯЦИЯ (48 ЧАСОВ)
                </button>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ПОЗЫВНОЙ ФИГУРАНТА / НОМЕР ДЕЛА
                </label>
                <input
                  type="text"
                  value={targetCallsign}
                  onChange={(e) => setTargetCallsign(e.target.value)}
                  placeholder="Напр.: Позывной нарушителя или № дела ОВП"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  СТАТЬЯ ДУ / УСТАВА (ЕСЛИ ИЗВЕСТНА)
                </label>
                <input
                  type="text"
                  value={duArticle}
                  onChange={(e) => setDuArticle(e.target.value)}
                  placeholder="Напр.: Ст. 4 ДУ или Ст. 14 ДУ"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  СУТЬ ЗАЯВЛЕНИЯ / АПЕЛЛЯЦИИ *
                </label>
                <textarea
                  rows={4}
                  required
                  value={complaintDetails}
                  onChange={(e) => setComplaintDetails(e.target.value)}
                  placeholder="Подробно изложите обстоятельства происшествия или основания для отмены взыскания..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3.5 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ССЫЛКА НА ДОКАЗАТЕЛЬСТВА (СКРИНШОТ / ВИДЕО)
                </label>
                <input
                  type="url"
                  value={evidenceLink}
                  onChange={(e) => setEvidenceLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3.5 py-2.5 text-sm text-[#F2F2F2]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#121316]"
              >
                <Send className="h-4 w-4" />
                <span>{busy ? 'ОТПРАВКА...' : 'ЗАРЕГИСТРИРОВАТЬ В ИСБ'}</span>
              </button>
            </form>
          </TacticalCard>

          <TacticalCard className="p-5 space-y-3">
            <div className="font-mono text-xs uppercase tracking-wider text-[#C5A059]">
              ВАШИ ЗАЯВЛЕНИЯ И АПЕЛЛЯЦИИ В ИСБ ({complaints.length})
            </div>
            {complaints.length === 0 ? (
              <p className="text-xs text-[#8E929B]">Обращений в ИСБ пока нет.</p>
            ) : (
              complaints.map((c) => {
                const isClosed = c.status === 'closed' || c.status === 'resolved';
                return (
                  <div
                    key={c.id}
                    className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-[#C5A059] uppercase">
                        {c.complaint_type === 'appeal' ? 'АПЕЛЛЯЦИЯ' : 'ЖАЛОБА'} •{' '}
                        {c.target_callsign || 'Без фигуранта'}
                      </span>
                      <span className={isClosed ? 'text-[#2ECC71]' : 'text-[#F39C12]'}>
                        {isClosed ? 'РАССМОТРЕНО' : 'В ПРОИЗВОДСТВЕ ИСБ'}
                      </span>
                    </div>
                    <p className="text-[#F2F2F2]">{c.details}</p>
                    {c.resolution_note && (
                      <div className="rounded-[4px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 p-2.5 text-[11px] text-[#2ECC71]">
                        <strong>Вердикт ИСБ:</strong> {c.resolution_note}
                      </div>
                    )}

                    <TicketChatBox
                      table="isb_complaints"
                      recordId={c.id}
                      initialMessages={c.messages}
                      isClosed={isClosed}
                      profile={profile}
                      roleLabel="ЗАЯВИТЕЛЬ"
                      title="ТИКЕТ-ЧАТ С ИНСПЕКТОРОМ ИСБ"
                    />
                  </div>
                );
              })
            )}
          </TacticalCard>
        </div>
      )}
    </div>
  );
}
