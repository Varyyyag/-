'use client';

import React, { useState } from 'react';
import {
  FileSignature,
  Scale,
  Send,
  BookOpen,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TicketChatBox } from '@/components/ui/TicketChatBox';

interface ReportsAndComplaintsProps {
  profile: Record<string, any>;
  allProfiles: Record<string, any>[];
  initialReports: Record<string, any>[];
  initialComplaints: Record<string, any>[];
  myActivePenalties: Record<string, any>[];
}

const REPORT_TYPES = [
  {
    id: 'kps',
    title: 'РАПОРТ (ОБУЧЕНИЕ КПС)',
    subtitle: 'Рапорт на прохождение курсов для получения военно-учётных специальностей.',
  },
  {
    id: 'kus',
    title: 'РАПОРТ (ОБУЧЕНИЕ КУС)',
    subtitle: 'Рапорт на прохождение курсов для получения статуса офицера.',
  },
  {
    id: 'enlist',
    title: 'РАПОРТ (ВСТУПЛЕНИЕ)',
    subtitle: 'Рапорт на зачисление в штат соединения при наличии требуемой военно-учётной специальности.',
  },
  {
    id: 'transfer',
    title: 'РАПОРТ (ПЕРЕВОД)',
    subtitle: 'Рапорт на перевод в штат другого соединения при наличии требуемой военно-учётной специальности.',
  },
  {
    id: 'position',
    title: 'РАПОРТ (ДОЛЖНОСТЬ)',
    subtitle: 'Рапорт на рассмотрение кандидатуры на вакантную должность командующего или начальника соединением.',
  },
  {
    id: 'leave',
    title: 'РАПОРТ (ОТПУСК / НЕАКТИВ)',
    subtitle: 'Уведомление командования об отсутствии на ежемесячном сборе или плановых операциях.',
  },
  {
    id: 'workoff',
    title: 'РАПОРТ (СДАЧА ОТРАБОТКИ ИСБ)',
    subtitle: 'Отчёт о выполнении назначенной дисциплинарной отработки в течение 7 суток.',
  },
];

const KPS_9_VUS = [
  'Пехотное подразделение (ИСК)',
  'Танковое подразделение (ИСК)',
  'Артиллерийское подразделение (ИСК)',
  'Истребительное подразделение (ИВК)',
  'Вертолетное подразделение (ИВК)',
  'Транспортное подразделение (ИВК)',
  'Пограничная служба (ИСБ)',
  'Военная полиция (ИСБ)',
  'Военная контрразведка (ИСБ)',
];

const ENLIST_5_DEPTS = [
  'Имперский сухопутный корпус',
  'Имперский воздушный корпус',
  'Имперская служба безопасности',
  'Имперская служба инструктирования',
  'Имперская служба обеспечения',
];

const TRANSFER_4_DEPTS = [
  'Имперский сухопутный корпус',
  'Имперский воздушный корпус',
  'Имперский специальный корпус',
  'Имперская служба безопасности',
];

const DU_25_ARTICLES = [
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

export function ReportsAndComplaints({
  profile,
  allProfiles,
  initialReports,
  initialComplaints,
  myActivePenalties,
}: ReportsAndComplaintsProps) {
  const [section, setSection] = useState<'reports' | 'isb'>('reports');
  const [reports, setReports] = useState(initialReports);
  const [complaints, setComplaints] = useState(initialComplaints);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const defaultNickCallsign = [profile.discord_username, profile.callsign]
    .filter(Boolean)
    .join(' / ');

  const [repType, setRepType] = useState('kps');
  const [gameFio, setGameFio] = useState(profile.game_fio || '');
  const [nickAndCallsign, setNickAndCallsign] = useState(defaultNickCallsign);
  const [reasonField, setReasonField] = useState('');
  const [selectedVus, setSelectedVus] = useState(KPS_9_VUS[0]);
  const [existingVusText, setExistingVusText] = useState(
    Array.isArray(profile.vus_list) ? profile.vus_list.join(', ') : ''
  );
  const [enlistDept, setEnlistDept] = useState(ENLIST_5_DEPTS[0]);
  const [transferFrom, setTransferFrom] = useState(TRANSFER_4_DEPTS[0]);
  const [transferTo, setTransferTo] = useState(TRANSFER_4_DEPTS[1]);
  const [qualitiesField, setQualitiesField] = useState('');
  const [officerRecField, setOfficerRecField] = useState('');
  const [realAgeField, setRealAgeField] = useState('');
  const [leaveDates, setLeaveDates] = useState('');
  const [evidenceLink, setEvidenceLink] = useState('');

  const [isbMode, setIsbMode] = useState<'complaint' | 'appeal'>('complaint');
  const [showReglament, setShowReglament] = useState<'none' | 'complaint' | 'appeal'>('none');
  const [targetSoldierId, setTargetSoldierId] = useState(allProfiles[0]?.id || '');
  const [duArticle, setDuArticle] = useState(DU_25_ARTICLES[0]);
  const [selectedPenaltyId, setSelectedPenaltyId] = useState(myActivePenalties[0]?.id || '');
  const [isbDesc, setIsbDesc] = useState('');
  const [isbEvidence, setIsbEvidence] = useState('');

  const isHighCommand =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    profile.department_code === 'ИСБ' ||
    Number(profile.rank_id ?? 0) >= 9;

  const currentRepMeta = REPORT_TYPES.find((r) => r.id === repType) || REPORT_TYPES[0];

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    if (
      repType === 'transfer' &&
      transferTo === 'Имперский специальный корпус' &&
      Number(profile.rank_id ?? 0) < 6
    ) {
      setFeedback({
        type: 'err',
        text: 'Перевод в Имперский специальный корпус (ИСПК) разрешён исключительно офицерам от звания Лейтенант (после окончания КУС).',
      });
      setBusy(false);
      return;
    }

    const payload: Record<string, any> = {
      'ИГРОВОЕ ФИО': gameFio.trim(),
      'ИГРОВОЙ НИКНЕЙМ И ПОЗЫВНОЙ': nickAndCallsign.trim(),
    };

    if (repType === 'kps') {
      payload['ПРИЧИНА ПОДАЧИ РАПОРТА НА ВУС'] = reasonField.trim();
      payload['ЖЕЛАЕМАЯ ВУС'] = selectedVus;
    } else if (repType === 'kus') {
      payload['ПРИЧИНА ПОДАЧИ РАПОРТА НА СТАТУС ОФИЦЕРА'] = reasonField.trim();
      payload['ЛИЧНЫЕ КАЧЕСТВА КАНДИДАТА ДЛЯ СТАТУСА ОФИЦЕРА'] = qualitiesField.trim();
      payload['НАЛИЧИЕ РЕКОМЕНДАЦИИ ОТ ДЕЙСТВУЮЩЕГО ОФИЦЕРА'] = officerRecField.trim();
    } else if (repType === 'enlist') {
      payload['НАЛИЧИЕ НЕОБХОДИМОЙ ВУС'] = existingVusText.trim();
      payload['ЖЕЛАЕМОЕ СОЕДИНЕНИЕ'] = enlistDept;
    } else if (repType === 'transfer') {
      payload['ПРИЧИНА ПЕРЕВОДА'] = reasonField.trim();
      payload['ПЕРЕВОД ИЗ КАКОГО СОЕДИНЕНИЯ'] = transferFrom;
      payload['ПЕРЕВОД В КАКОЕ СОЕДИНЕНИЕ'] = transferTo;
    } else if (repType === 'position') {
      payload['РЕАЛЬНЫЙ ВОЗРАСТ КАНДИДАТА'] = realAgeField.trim();
      payload['ПРИЧИНА ПОДАЧИ КАНДИДАТУРЫ НА ДОЛЖНОСТЬ'] = reasonField.trim();
      payload['ЛИЧНЫЕ КАЧЕСТВА КАНДИДАТА ДЛЯ ДОЛЖНОСТИ'] = qualitiesField.trim();
    } else if (repType === 'leave') {
      payload['ПЕРИОД ОТПУСКА / НЕАКТИВА'] = leaveDates.trim();
      payload['ПРИЧИНА ОТСУТСТВИЯ'] = reasonField.trim();
    } else if (repType === 'workoff') {
      payload['ДОКАЗАТЕЛЬСТВА ОТРАБОТКИ'] = evidenceLink.trim();
      payload['КОММЕНТАРИЙ ДЛЯ ОВП ИСБ'] = reasonField.trim();
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('reports')
      .insert({
        profile_id: profile.id,
        author_id: profile.id,
        report_type: currentRepMeta.title,
        payload,
        status: 'pending',
        messages: [],
      })
      .select()
      .single();

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка отправки рапорта: ${error.message}` });
    } else if (data) {
      setReports((prev) => [data, ...prev]);
      setReasonField('');
      setQualitiesField('');
      setOfficerRecField('');
      setEvidenceLink('');
      setFeedback({
        type: 'ok',
        text: `${currentRepMeta.title} зарегистрирован. В карточке ниже открыт служебный тикет-чат с командованием.`,
      });
    }
    setBusy(false);
  };

  const handleIsbSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    if (isbMode === 'appeal') {
      const pen = myActivePenalties.find((p) => p.id === selectedPenaltyId);
      if (!pen) {
        setFeedback({ type: 'err', text: 'Выберите активное взыскание для подачи апелляции.' });
        setBusy(false);
        return;
      }

      const hoursPassed = (Date.now() - new Date(pen.created_at).getTime()) / 3600000;
      if (hoursPassed > 48) {
        setFeedback({
          type: 'err',
          text: 'Истёк 48-часовой уставной срок подачи апелляции (Раздел 5 ИГШ-ДУ №001).',
        });
        setBusy(false);
        return;
      }

      const { data, error } = await supabase
        .from('isb_complaints')
        .insert({
          author_id: profile.id,
          complaint_type: 'appeal',
          related_record_id: pen.id,
          du_article: pen.title,
          description: isbDesc.trim(),
          evidence_url: isbEvidence.trim() || null,
          status: 'pending',
          messages: [],
        })
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setComplaints((prev) => [data, ...prev]);
        setIsbDesc('');
        setIsbEvidence('');
        setFeedback({
          type: 'ok',
          text: 'Апелляция принята ОВК ИСБ. Течение 7-суточного срока отработки заморожено. Открыт тикет-чат с инспектором.',
        });
      }
    } else {
      const { data, error } = await supabase
        .from('isb_complaints')
        .insert({
          author_id: profile.id,
          complaint_type: 'complaint',
          target_profile_id: targetSoldierId || null,
          du_article: duArticle,
          description: isbDesc.trim(),
          evidence_url: isbEvidence.trim() || null,
          status: 'pending',
          messages: [],
        })
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setComplaints((prev) => [data, ...prev]);
        setIsbDesc('');
        setIsbEvidence('');
        setFeedback({
          type: 'ok',
          text: 'Заявление (жалоба) зарегистрировано в контуре ОВП / ОВК ИСБ. В карточке ниже открыт тикет-чат.',
        });
      }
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

        <p className="mt-3 text-xs text-[#8E929B] leading-relaxed">
          Единый цифровой инструмент для централизованной подачи электронных рапортов и тикет-обращений личным составом 8-го ОТО «Имперский блок».
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setSection('reports');
              setFeedback(null);
            }}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              section === 'reports'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <FileSignature className="h-3.5 w-3.5" />
            <span>ПЕРЕЧЕНЬ РАПОРТОВ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('isb');
              setFeedback(null);
            }}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              section === 'isb'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>ЗАЯВЛЕНИЯ В ИСБ</span>
          </button>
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

      {section === 'reports' && (
        <div className="space-y-5">
          <TacticalCard className="p-5 sm:p-6">
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                  ПЕРЕЧЕНЬ РАПОРТОВ *
                </label>
                <select
                  value={repType}
                  onChange={(e) => setRepType(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
                >
                  {REPORT_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-[#8E929B]">{currentRepMeta.subtitle}</p>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ИГРОВОЕ ФИО *
                </label>
                <input
                  type="text"
                  required
                  value={gameFio}
                  onChange={(e) => setGameFio(e.target.value)}
                  placeholder="Укажите полное ФИО вашего игрового персонажа"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ИГРОВОЙ НИКНЕЙМ И ПОЗЫВНОЙ *
                </label>
                <input
                  type="text"
                  required
                  value={nickAndCallsign}
                  onChange={(e) => setNickAndCallsign(e.target.value)}
                  placeholder="Укажите игровой никнейм и позывной"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              {repType === 'kps' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИЧИНА ПОДАЧИ РАПОРТА НА ВУС *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЖЕЛАЕМАЯ ВУС *
                    </label>
                    <select
                      value={selectedVus}
                      onChange={(e) => setSelectedVus(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      {KPS_9_VUS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {repType === 'kus' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИЧИНА ПОДАЧИ РАПОРТА НА СТАТУС ОФИЦЕРА *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЛИЧНЫЕ КАЧЕСТВА КАНДИДАТА ДЛЯ СТАТУСА ОФИЦЕРА *
                    </label>
                    <input
                      type="text"
                      required
                      value={qualitiesField}
                      onChange={(e) => setQualitiesField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      НАЛИЧИЕ РЕКОМЕНДАЦИИ ОТ ДЕЙСТВУЮЩЕГО ОФИЦЕРА *
                    </label>
                    <input
                      type="text"
                      required
                      value={officerRecField}
                      onChange={(e) => setOfficerRecField(e.target.value)}
                      placeholder="Укажите звание и позывной офицера / ссылку на рекомендацию"
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </>
              )}

              {repType === 'enlist' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      НАЛИЧИЕ НЕОБХОДИМОЙ ВУС *
                    </label>
                    <input
                      type="text"
                      required
                      value={existingVusText}
                      onChange={(e) => setExistingVusText(e.target.value)}
                      placeholder="Укажите полученную ВУС (подтверждается сертификатом ИСИ в личном деле)"
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЖЕЛАЕМОЕ СОЕДИНЕНИЕ *
                    </label>
                    <select
                      value={enlistDept}
                      onChange={(e) => setEnlistDept(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      {ENLIST_5_DEPTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {repType === 'transfer' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИЧИНА ПЕРЕВОДА *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                        ПЕРЕВОД ИЗ КАКОГО СОЕДИНЕНИЯ *
                      </label>
                      <select
                        value={transferFrom}
                        onChange={(e) => setTransferFrom(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      >
                        {TRANSFER_4_DEPTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                        ПЕРЕВОД В КАКОЕ СОЕДИНЕНИЕ *
                      </label>
                      <select
                        value={transferTo}
                        onChange={(e) => setTransferTo(e.target.value)}
                        className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                      >
                        {TRANSFER_4_DEPTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {repType === 'position' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      РЕАЛЬНЫЙ ВОЗРАСТ КАНДИДАТА *
                    </label>
                    <input
                      type="text"
                      required
                      value={realAgeField}
                      onChange={(e) => setRealAgeField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИЧИНА ПОДАЧИ КАНДИДАТУРЫ НА ДОЛЖНОСТЬ *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЛИЧНЫЕ КАЧЕСТВА КАНДИДАТА ДЛЯ ДОЛЖНОСТИ *
                    </label>
                    <input
                      type="text"
                      required
                      value={qualitiesField}
                      onChange={(e) => setQualitiesField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </>
              )}

              {repType === 'leave' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПЕРИОД ОТСУТСТВИЯ *
                    </label>
                    <input
                      type="text"
                      required
                      value={leaveDates}
                      onChange={(e) => setLeaveDates(e.target.value)}
                      placeholder="Напр.: с 01.02.2027 по 07.02.2027"
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИЧИНА ОТПУСКА / НЕАКТИВА *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </>
              )}

              {repType === 'workoff' && (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ССЫЛКА НА ДОКАЗАТЕЛЬСТВА ВЫПОЛНЕНИЯ ОТРАБОТКИ *
                    </label>
                    <input
                      type="text"
                      required
                      value={evidenceLink}
                      onChange={(e) => setEvidenceLink(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПОЯСНЕНИЕ ДЛЯ ИНСПЕКТОРА ОВП ИСБ *
                    </label>
                    <input
                      type="text"
                      required
                      value={reasonField}
                      onChange={(e) => setReasonField(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Send className="h-4 w-4" />
                <span>ОТПРАВИТЬ РАПОРТ</span>
              </button>
            </form>
          </TacticalCard>

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              МОИ ПОСЛЕДНИЕ РАПОРТЫ ({reports.length})
            </div>
            {reports.length === 0 ? (
              <TacticalCard className="p-5 text-center text-xs text-[#8E929B]">
                Вы ещё не подавали электронных рапортов.
              </TacticalCard>
            ) : (
              reports.map((rep) => (
                <TacticalCard key={rep.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-[#F2F2F2]">{rep.report_type}</div>
                      <div className="font-mono text-[10px] text-[#8E929B]">
                        {new Date(rep.created_at).toLocaleString('ru-RU')}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 flex items-center gap-1 font-mono text-[10px] uppercase ${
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
                      {rep.status === 'approved'
                        ? 'УТВЕРЖДЁН'
                        : rep.status === 'rejected'
                        ? 'ОТКЛОНЁН'
                        : 'НА РАССМОТРЕНИИ'}
                    </span>
                  </div>

                  <TicketChatBox
                    table="reports"
                    recordId={rep.id}
                    initialMessages={rep.messages}
                    isClosed={rep.status !== 'pending'}
                    profile={profile}
                    roleLabel="ЗАЯВИТЕЛЬ"
                    title="ТИКЕТ-ЧАТ ПО РАПОРТУ"
                  />
                </TacticalCard>
              ))
            )}
          </div>
        </div>
      )}

      {section === 'isb' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setShowReglament(showReglament === 'complaint' ? 'none' : 'complaint')}
              className="flex items-center justify-center gap-1.5 rounded-[4px] border border-[#C5A059]/30 bg-[#181A1F] py-2 text-[#DFC07A] uppercase"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>РЕГЛАМЕНТ ЖАЛОБ</span>
            </button>
            <button
              type="button"
              onClick={() => setShowReglament(showReglament === 'appeal' ? 'none' : 'appeal')}
              className="flex items-center justify-center gap-1.5 rounded-[4px] border border-[#C5A059]/30 bg-[#181A1F] py-2 text-[#DFC07A] uppercase"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>РЕГЛАМЕНТ АПЕЛЛЯЦИЙ</span>
            </button>
          </div>

          {showReglament === 'complaint' && (
            <TacticalCard className="p-4 border-[#C5A059]/40 text-xs text-[#8E929B] space-y-1">
              <div className="font-mono text-[#C5A059] font-bold">
                РЕГЛАМЕНТ ПОДАЧИ ЖАЛОБ НА ВОЕННОСЛУЖАЩИХ ОБЪЕДИНЕНИЯ:
              </div>
              <p>
                • Жалоба подаётся в течение 7 суток с момента совершения проступка с обязательным приложением доказательств.
              </p>
              <p>• Фальсификация доказательств карается по ст. 22 и ст. 24 ДУ.</p>
            </TacticalCard>
          )}

          {showReglament === 'appeal' && (
            <TacticalCard className="p-4 border-[#C5A059]/40 text-xs text-[#8E929B] space-y-1">
              <div className="font-mono text-[#C5A059] font-bold">
                РЕГЛАМЕНТ ПОДАЧИ АПЕЛЛЯЦИЙ НА ДИСЦИПЛИНАРНЫЕ ВЗЫСКАНИЯ:
              </div>
              <p>• Апелляция подаётся строго в течение 48 часов с момента вынесения постановления.</p>
              <p>• На время рассмотрения (до 48 часов) течение 7-суточного срока отработки замораживается.</p>
            </TacticalCard>
          )}

          <TacticalCard className="p-5 sm:p-6">
            <form onSubmit={handleIsbSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setIsbMode('complaint')}
                  className={`py-2 rounded-[4px] border uppercase ${
                    isbMode === 'complaint'
                      ? 'border-[#E74C3C] bg-[#E74C3C]/15 text-[#E74C3C] font-bold'
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  ПОДАЧА ЖАЛОБЫ
                </button>
                <button
                  type="button"
                  onClick={() => setIsbMode('appeal')}
                  className={`py-2 rounded-[4px] border uppercase ${
                    isbMode === 'appeal'
                      ? 'border-[#F39C12] bg-[#F39C12]/15 text-[#F39C12] font-bold'
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  ПОДАЧА АПЕЛЛЯЦИИ
                </button>
              </div>

              {isbMode === 'complaint' ? (
                <>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      УКАЗАНИЕ НАРУШЕНИЯ *
                    </label>
                    <select
                      value={duArticle}
                      onChange={(e) => setDuArticle(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
                    >
                      {DU_25_ARTICLES.map((art) => (
                        <option key={art} value={art}>
                          {art}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      УКАЗАНИЕ НАРУШИТЕЛЯ *
                    </label>
                    <select
                      value={targetSoldierId}
                      onChange={(e) => setTargetSoldierId(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                    >
                      {allProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.department_code === 'ИСПК' && !isHighCommand
                            ? '[ЗАКРЫТЫЙ КОНТУР // ИСПК]'
                            : `${p.callsign || 'Боец'} (${p.department_code || '—'})`}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    АКТИВНОЕ ВЗЫСКАНИЕ ДЛЯ ОБЖАЛОВАНИЯ (СРОК 48 ЧАСОВ) *
                  </label>
                  {myActivePenalties.length === 0 ? (
                    <div className="rounded-[4px] border border-white/10 bg-[#121316] p-3 text-xs text-[#8E929B] flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-[#2ECC71]" />
                      <span>У вас нет активных дисциплинарных взысканий.</span>
                    </div>
                  ) : (
                    <select
                      value={selectedPenaltyId}
                      onChange={(e) => setSelectedPenaltyId(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                    >
                      {myActivePenalties.map((pen) => (
                        <option key={pen.id} value={pen.id}>
                          {pen.title} (от {new Date(pen.created_at).toLocaleString('ru-RU')})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ОБСТОЯТЕЛЬСТВА И ФАБУЛА ЗАЯВЛЕНИЯ *
                </label>
                <textarea
                  rows={3}
                  required
                  value={isbDesc}
                  onChange={(e) => setIsbDesc(e.target.value)}
                  placeholder="Подробно опишите ситуацию, время и участников..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ССЫЛКА НА ДОКАЗАТЕЛЬСТВА (СКРИНШОТ / ВИДЕО) *
                </label>
                <input
                  type="text"
                  required
                  value={isbEvidence}
                  onChange={(e) => setIsbEvidence(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <button
                type="submit"
                disabled={busy || (isbMode === 'appeal' && myActivePenalties.length === 0)}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Send className="h-4 w-4" />
                <span>
                  {isbMode === 'appeal' ? 'ОТПРАВИТЬ АПЕЛЛЯЦИЮ В ИСБ' : 'ОТПРАВИТЬ ЖАЛОБУ В ИСБ'}
                </span>
              </button>
            </form>
          </TacticalCard>

          {complaints.length > 0 && (
            <div className="space-y-2">
              <div className="font-mono text-xs uppercase text-[#C5A059]">
                МОИ ЗАЯВЛЕНИЯ В ИСБ ({complaints.length})
              </div>
              {complaints.map((c) => (
                <TacticalCard key={c.id} className="p-4 text-xs space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-[#DFC07A] uppercase">
                      {c.complaint_type === 'appeal' ? 'АПЕЛЛЯЦИЯ' : 'ЖАЛОБА'} • {c.du_article}
                    </span>
                    <span className="text-[#8E929B] uppercase">{c.status}</span>
                  </div>
                  <p className="text-[#8E929B]">{c.description}</p>
                  {c.resolution_note && (
                    <div className="rounded-[4px] border border-[#C5A059]/30 bg-[#121316] p-2 font-mono text-[10px] text-[#DFC07A]">
                      Решение ИСБ: {c.resolution_note}
                    </div>
                  )}

                  <TicketChatBox
                    table="isb_complaints"
                    recordId={c.id}
                    initialMessages={c.messages}
                    isClosed={c.status !== 'pending' && c.status !== 'open'}
                    profile={profile}
                    roleLabel="ЗАЯВИТЕЛЬ"
                    title="ТИКЕТ-ЧАТ ПО ЗАЯВЛЕНИЮ ИСБ"
                  />
                </TacticalCard>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
