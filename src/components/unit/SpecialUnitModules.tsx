'use client';

import React, { useState } from 'react';
import {
  EyeOff,
  FilePlus2,
  ClipboardList,
  Mail,
  Megaphone,
  Copy,
  Check,
  CheckSquare,
  Square,
  Send,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface SpecialUnitModulesProps {
  selectedUnit: string;
  profile: Record<string, any>;
  initialDirectives: Record<string, any>[];
  initialIspkOps: Record<string, any>[];
}

const OAO_PHASES = [
  'АКТИВНОЕ ВНЕДРЕНИЕ',
  'СБОР ДАННЫХ',
  'ЛИКВИДАЦИЯ ОБЪЕКТА',
  'РЕЖИМ ТИШИНЫ',
];

const OPO_PHASES = [
  'ПСИХОЛОГИЧЕСКИЙ АНАЛИЗ',
  'ИНФОРМАЦИОННЫЙ ВБРОС',
  'ИНФОРМАЦИОННОЕ ПРИКРЫТИЕ',
  'ОЦЕНКА ЭФФЕКТИВНОСТИ',
];

const GATHERING_TEMPLATES = [
  {
    type: 'ЕЖЕМЕСЯЧНЫЙ СБОР',
    text: `ЕЖЕМЕСЯЧНЫЙ СБОР\nПодразделение: [Наименование подразделения]\n\nОбъявляется плановый ежемесячный сбор личного состава с целью проверки внешнего вида (соответствия табельному КБО), строевой выучки, дисциплины и знания положений воинских уставов.\n\n• Время и дата: 20:00 (GMT+3) | [Дата]\n• Место сбора: ДОНОВСК (PVE) | РОССИЯ\n• Ответственный: [Должность и позывной]\n\nПри невозможности присутствовать необходимо заранее оформить рапорт на отпуск/неактив (ст. 16 ДУ).`,
  },
  {
    type: 'ВНЕПЛАНОВЫЙ СБОР',
    text: `ВНЕПЛАНОВЫЙ СБОР\nПодразделение: [Наименование подразделения]\n\nОбъявляется внеплановый сбор личного состава в связи с доведением директив командования / проведением строевого смотра.\n\n• Время и дата: 20:00 (GMT+3) | [Дата]\n• Место сбора: ДОНОВСК (PVE) | РОССИЯ\n• Ответственный: [Должность и позывной]\n\nЯвка личного состава, находящегося в сети, обязательна.`,
  },
  {
    type: 'ЭКСТРЕННЫЙ СБОР (БОЕВАЯ ТРЕВОГА)',
    text: `ЭКСТРЕННЫЙ СБОР (БОЕВАЯ ТРЕВОГА)\nПривлекаемые силы: Весь личный состав объединения\n\nОбъявляется экстренный сбор личного состава. Сбор в голосовом канале и на сервере — в течение 15 минут.\n\n• Оснащение: Полная боевая выкладка по табельному КБО\n• Район действий: ДОНОВСК (PVE) | РОССИЯ\n• Командующий операцией: [Должность и позывной]\n\nИгнорирование экстренного сбора при нахождении онлайн влечёт ответственность по ст. 21 ДУ.`,
  },
  {
    type: 'УЧЕБНЫЙ СБОР',
    text: `УЧЕБНЫЙ СБОР\nПодразделение: [Наименование подразделения]\n\nОбъявляется учебный сбор личного состава с целью проведения тактического занятия и боевого слаживания.\n\n• Время и дата: 20:00 (GMT+3) | [Дата]\n• Место сбора: ДОНОВСК (PVE) | РОССИЯ\n• Руководитель занятия: [Инструктор ООЛС / Командир]\n\nСистематическое уклонение от плановых тренировок без рапорта на отпуск влечёт ответственность по ст. 16 ДУ.`,
  },
];

export function SpecialUnitModules({
  selectedUnit,
  profile,
  initialDirectives,
  initialIspkOps,
}: SpecialUnitModulesProps) {
  const [directives, setDirectives] = useState(initialDirectives);
  const [ispkOps, setIspkOps] = useState(initialIspkOps);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const [centerType, setCenterType] = useState<'ОАО «Тьма»' | 'ОПО «Культ»'>('ОАО «Тьма»');
  const [protocolCode, setProtocolCode] = useState('#001');
  const [targetObject, setTargetObject] = useState('');
  const [phase, setPhase] = useState(OAO_PHASES[0]);
  const [networkStatus] = useState<'АКТИВНО' | 'НЕАКТИВНО'>('АКТИВНО');
  const [reportBody, setReportBody] = useState('');

  const [igshSection, setIgshSection] = useState<'plans' | 'memos' | 'templates'>('plans');
  const [dirTitle, setDirTitle] = useState('');
  const [dirRecipient, setDirRecipient] = useState('Все командующие корпусами и начальники служб');
  const [dirBody, setDirBody] = useState('');

  const isTopCommand =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    Number(profile.rank_id ?? 0) >= 8;

  if (selectedUnit === 'ИСпК') {
    const phasesList = centerType === 'ОАО «Тьма»' ? OAO_PHASES : OPO_PHASES;

    const handleCreateProtocol = async (e: React.FormEvent) => {
      e.preventDefault();
      setBusy(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from('ispk_operations')
        .insert({
          center_type: centerType,
          protocol_code: protocolCode.trim(),
          target_object: targetObject.trim(),
          phase,
          network_status: networkStatus,
          report_body: reportBody.trim(),
          author_callsign: profile.callsign || 'Оперативник ИСпК',
        })
        .select()
        .single();

      if (!error && data) {
        setIspkOps((prev) => [data, ...prev]);
        setTargetObject('');
        setReportBody('');
      }
      setBusy(false);
    };

    const handleToggleNetwork = async (opId: string, current: string) => {
      const next = current === 'АКТИВНО' ? 'НЕАКТИВНО' : 'АКТИВНО';
      const supabase = createClient();
      await supabase.from('ispk_operations').update({ network_status: next }).eq('id', opId);
      setIspkOps((prev) =>
        prev.map((item) => (item.id === opId ? { ...item, network_status: next } : item))
      );
    };

    return (
      <div className="space-y-4">
        <TacticalCard className="p-5 border-[#E74C3C]/35 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#E74C3C] border-b border-[#E74C3C]/20 pb-3">
            <EyeOff className="h-4 w-4" />
            <span>ОПЕРАТИВНЫЙ ЦЕНТР ОАО «ТЬМА» И ОПО «КУЛЬТ» [СОВ. СЕКРЕТНО]</span>
          </div>

          <form onSubmit={handleCreateProtocol} className="space-y-3">
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setCenterType('ОАО «Тьма»');
                  setPhase(OAO_PHASES[0]);
                }}
                className={`py-2 rounded-[4px] border uppercase ${
                  centerType === 'ОАО «Тьма»'
                    ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                    : 'border-white/10 bg-[#121316] text-[#8E929B]'
                }`}
              >
                АГЕНТУРНЫЙ ЦЕНТР (ОАО)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCenterType('ОПО «Культ»');
                  setPhase(OPO_PHASES[0]);
                }}
                className={`py-2 rounded-[4px] border uppercase ${
                  centerType === 'ОПО «Культ»'
                    ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                    : 'border-white/10 bg-[#121316] text-[#8E929B]'
                }`}
              >
                ПСИХОЛОГИЧЕСКИЙ ЦЕНТР (ОПО)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  НОМЕР ПРОТОКОЛА *
                </label>
                <input
                  type="text"
                  required
                  value={protocolCode}
                  onChange={(e) => setProtocolCode(e.target.value)}
                  placeholder="#001"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  ОБЪЕКТ РАЗРАБОТКИ *
                </label>
                <input
                  type="text"
                  required
                  value={targetObject}
                  onChange={(e) => setTargetObject(e.target.value)}
                  placeholder="Код / шифр объекта"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                  ТАКТИЧЕСКАЯ ФАЗА *
                </label>
                <select
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                >
                  {phasesList.map((ph) => (
                    <option key={ph} value={ph}>{ph}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                ОТЧЁТ ПО ПРОТОКОЛУ (ТЕМА И СОДЕРЖАНИЕ) *
              </label>
              <textarea
                rows={3}
                required
                value={reportBody}
                onChange={(e) => setReportBody(e.target.value)}
                placeholder="ОТЧЕТ #001: ..."
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-xs text-[#F2F2F2]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>ЗАРЕГИСТРИРОВАТЬ ПРОТОКОЛ В ЦЕНТРЕ ИСпК</span>
            </button>
          </form>
        </TacticalCard>

        {ispkOps.length > 0 && (
          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              РЕЕСТР ПРОТОКОЛОВ И СЕТЕЙ ИСпК ({ispkOps.length})
            </div>
            {ispkOps.map((op) => (
              <TacticalCard key={op.id} className="p-4 space-y-2 border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-[#DFC07A] font-bold">
                    {op.center_type} • [ПРОТОКОЛ: {op.protocol_code}] • [ОБЪЕКТ: {op.target_object}]
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleNetwork(op.id, op.network_status)}
                    className={`rounded-[4px] border px-2 py-0.5 font-bold ${
                      op.network_status === 'АКТИВНО'
                        ? 'border-[#2ECC71]/40 bg-[#2ECC71]/15 text-[#2ECC71]'
                        : 'border-[#E74C3C]/40 bg-[#E74C3C]/15 text-[#E74C3C]'
                    }`}
                  >
                    [СТАТУС: {op.network_status}]
                  </button>
                </div>
                <div className="font-mono text-[10px] text-[#C5A059]">
                  [ФАЗА: {op.phase}] • СОСТАВИТЕЛЬ: {op.author_callsign} •{' '}
                  {new Date(op.created_at).toLocaleDateString('ru-RU')}
                </div>
                <p className="text-xs text-[#F2F2F2] whitespace-pre-line">{op.report_body}</p>
              </TacticalCard>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (selectedUnit === 'ИГШ') {
    const plansList = directives.filter((d) => d.dept_code === 'ИГШ' && d.category === 'plan');
    const memosList = directives.filter((d) => d.dept_code === 'ИГШ' && d.category === 'memo');

    const handlePublishDirective = async (e: React.FormEvent) => {
      e.preventDefault();
      setBusy(true);
      const supabase = createClient();
      const authorLabel = `${profile.position || 'Офицер ИГШ'} (${profile.callsign || '—'}) ${profile.game_fio || ''}`.trim();

      const { data, error } = await supabase
        .from('unit_directives')
        .insert({
          dept_code: 'ИГШ',
          category: igshSection === 'plans' ? 'plan' : 'memo',
          title: dirTitle.trim(),
          recipient: dirRecipient.trim(),
          body: dirBody.trim(),
          author_label: authorLabel,
          is_done: false,
        })
        .select()
        .single();

      if (!error && data) {
        setDirectives((prev) => [data, ...prev]);
        setDirTitle('');
        setDirBody('');
      }
      setBusy(false);
    };

    const togglePlanDone = async (id: string, current: boolean) => {
      const supabase = createClient();
      await supabase.from('unit_directives').update({ is_done: !current }).eq('id', id);
      setDirectives((prev) =>
        prev.map((item) => (item.id === id ? { ...item, is_done: !current } : item))
      );
    };

    const copyGathering = (text: string, idx: number) => {
      navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px] sm:text-xs">
          <button
            type="button"
            onClick={() => setIgshSection('plans')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              igshSection === 'plans'
                ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                : 'border-[#C5A059]/25 bg-[#181A1F] text-[#DFC07A]'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>МЕСЯЧНЫЕ ПЛАНЫ</span>
          </button>

          <button
            type="button"
            onClick={() => setIgshSection('memos')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              igshSection === 'memos'
                ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                : 'border-[#C5A059]/25 bg-[#181A1F] text-[#DFC07A]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>СЛУЖ. ЗАПИСКИ</span>
          </button>

          <button
            type="button"
            onClick={() => setIgshSection('templates')}
            className={`py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 ${
              igshSection === 'templates'
                ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                : 'border-[#C5A059]/25 bg-[#181A1F] text-[#DFC07A]'
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>ШАБЛОНЫ СБОРОВ</span>
          </button>
        </div>

        {(igshSection === 'plans' || igshSection === 'memos') && (
          <div className="space-y-4">
            <TacticalCard className="p-5 space-y-3">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                {igshSection === 'plans'
                  ? 'ПУБЛИКАЦИЯ ОБЯЗАТЕЛЬНОГО МЕСЯЧНОГО ПЛАНА РАБОТ'
                  : 'ОФОРМЛЕНИЕ СЛУЖЕБНОЙ ЗАПИСКИ / ДОГОВОРА О КОМАНДИРОВКЕ'}
              </div>

              <form onSubmit={handlePublishDirective} className="space-y-3">
                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    КОМУ (СОЕДИНЕНИЕ / ДОЛЖНОСТЬ, ФИО) *
                  </label>
                  <input
                    type="text"
                    required
                    value={dirRecipient}
                    onChange={(e) => setDirRecipient(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    {igshSection === 'plans' ? 'ПЕРИОД И ТЕМА ПЛАНА *' : 'ТЕМА СЛУЖЕБНОЙ ЗАПИСКИ *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={dirTitle}
                    onChange={(e) => setDirTitle(e.target.value)}
                    placeholder={
                      igshSection === 'plans'
                        ? 'Напр.: План боевой и кадровой работы на Январь 2027'
                        : 'Напр.: Запрос на командировку группы ИСК в распоряжение ИСБ'
                    }
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#8E929B] mb-1">
                    СОДЕРЖАНИЕ ДОКУМЕНТА *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={dirBody}
                    onChange={(e) => setDirBody(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-xs text-[#F2F2F2]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad py-2.5 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {igshSection === 'plans' ? 'УТВЕРДИТЬ МЕСЯЧНЫЙ ПЛАН' : 'ОТПРАВИТЬ СЛУЖЕБНУЮ ЗАПИСКУ'}
                  </span>
                </button>
              </form>
            </TacticalCard>

            <div className="space-y-2.5">
              {(igshSection === 'plans' ? plansList : memosList).map((item) => (
                <TacticalCard key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] text-[#C5A059]">
                        КОМУ: {item.recipient} • {new Date(item.created_at).toLocaleDateString('ru-RU')}
                      </div>
                      <div className="text-sm font-bold text-[#DFC07A]">{item.title}</div>
                    </div>
                    {igshSection === 'plans' && isTopCommand && (
                      <button
                        type="button"
                        onClick={() => togglePlanDone(item.id, Boolean(item.is_done))}
                        className="flex items-center gap-1 font-mono text-[10px] text-[#2ECC71]"
                      >
                        {item.is_done ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4 text-[#8E929B]" />}
                        <span>{item.is_done ? 'ВЫПОЛНЕНО' : 'В РАБОТЕ'}</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#F2F2F2] whitespace-pre-line">{item.body}</p>
                  <div className="font-mono text-[10px] text-[#8E929B] border-t border-white/5 pt-2">
                    ОТ КОГО: {item.author_label}
                  </div>
                </TacticalCard>
              ))}
            </div>
          </div>
        )}

        {igshSection === 'templates' && (
          <div className="space-y-3">
            {GATHERING_TEMPLATES.map((tpl, idx) => (
              <TacticalCard key={tpl.type} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#C5A059]">{tpl.type}</span>
                  <button
                    type="button"
                    onClick={() => copyGathering(tpl.text, idx)}
                    className="flex items-center gap-1.5 rounded-[4px] border border-[#C5A059]/40 bg-[#121316] px-2.5 py-1 font-mono text-[10px] text-[#DFC07A]"
                  >
                    {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-[#2ECC71]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedIdx === idx ? 'СКОПИРОВАНО' : 'КОПИРОВАТЬ БЛАНК'}</span>
                  </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-[4px] bg-[#121316] p-3 font-sans text-xs text-[#F2F2F2] border border-white/5">
                  {tpl.text}
                </pre>
              </TacticalCard>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}
