'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Users,
  FileSignature,
  BookOpen,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  ShieldAlert,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  Activity,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { SpecialUnitModules } from '@/components/unit/SpecialUnitModules';
import { IsiTicketsPanel } from '@/components/unit/IsiTicketsPanel';
import { TicketChatBox } from '@/components/ui/TicketChatBox';
import { buildUnitLiveStatus } from '@/lib/summaryEngine';

interface UnitPortalProps {
  profile: Record<string, any>;
  allProfiles: Record<string, any>[];
  initialReports: Record<string, any>[];
  initialDirectives: Record<string, any>[];
  initialIspkOps: Record<string, any>[];
  certificates: Record<string, any>[];
  initialUnitDocs?: Record<string, any>[];
}

const ALL_UNITS = [
  { code: 'ИГШ', name: 'Имперский Генеральный Штаб', subLabel: 'Отделение / Управление' },
  { code: 'ИСК', name: 'Имперский сухопутный корпус', subLabel: 'Отделение' },
  { code: 'ИВК', name: 'Имперский воздушный корпус', subLabel: 'Эскадрилья' },
  { code: 'ИСпК', name: 'Имперский специальный корпус [ЗАКРЫТО]', subLabel: 'Отдел' },
  { code: 'ИСБ', name: 'Имперская служба безопасности', subLabel: 'Отдел' },
  { code: 'ИСИ', name: 'Имперская служба инструктирования', subLabel: 'Отдел' },
  { code: 'ИСО', name: 'Имперская служба обеспечения', subLabel: 'Отдел' },
];

type UnitConfig = {
  subunits: { title: string; mainRoles: string; extraRoles: string; desc: string }[];
  docs: { title: string; code: string; desc: string }[];
  requiresVusOnReport: boolean;
};

const UNIT_DETAILS: Record<string, UnitConfig> = {
  ИСК: {
    requiresVusOnReport: true,
    subunits: [
      {
        title: 'Пехотное подразделение «Петроград» (15-й ОМСП)',
        mainRoles: 'Стрелок, Снайпер, Пулемётчик',
        extraRoles: 'Оператор дронов, Водитель, Корректировщик, Медик, Командир',
        desc: 'Общевойсковой бой, штурмовые действия, удержание опорных пунктов и зачистка застройки.',
      },
      {
        title: 'Танковое подразделение «Славянка» (10-й ОТП)',
        mainRoles: 'Наводчик орудия, Механик-водитель',
        extraRoles: 'Корректировщик, Командир',
        desc: 'Бронетанковые прорывы, огневая поддержка пехоты и контрбатарейная борьба.',
      },
      {
        title: 'Артиллерийское подразделение «Орнамент» (20-й ОАП)',
        mainRoles: 'Номер расчёта, Наводчик САУ/РСЗО',
        extraRoles: 'Корректировщик, Командир',
        desc: 'Огневое поражение укреплённых районов и подавление бронетехники с закрытых позиций.',
      },
    ],
    docs: [
      { title: 'Табель ОШС Сухопутного корпуса', code: 'ИСК-Т №001', desc: 'Штатная структура 15-го ОМСП, 10-го ОТП и 20-й ОАП.' },
      { title: 'Табель МТО Сухопутного корпуса', code: 'ИСК-Т №002', desc: 'Стандарты обмундирования, вооружения и техники подразделений ИСК.' },
      { title: 'Учебные программы и пособия ИСК', code: '[СЕКРЕТНО]', desc: 'Закрытая методическая база тактики наземного боя для состава ИСК.' },
    ],
  },
  ИВК: {
    requiresVusOnReport: true,
    subunits: [
      {
        title: 'Истребительное подразделение «Архангел» (7-й ОИП)',
        mainRoles: 'Пилот истребительного экипажа, Штурман истребительного экипажа',
        extraRoles: 'Регулировщик, Командир',
        desc: 'Завоевание господства в воздухе, перехват авиации противника и прикрытие ударных групп.',
      },
      {
        title: 'Вертолётное подразделение «Фантом» (4-й ОВП)',
        mainRoles: 'Пилот вертолётного экипажа, Штурман вертолётного экипажа',
        extraRoles: 'Регулировщик, Командир',
        desc: 'Огневая поддержка с малых высот, уничтожение бронетехники и прикрытие десанта.',
      },
      {
        title: 'Транспортное подразделение «Витязь» (10-й ОВТАП)',
        mainRoles: 'Пилот авиационного судна',
        extraRoles: 'Регулировщик, Командир',
        desc: 'Воздушная переброска тактических групп, снабжение и эвакуация раненых.',
      },
    ],
    docs: [
      { title: 'Табель ОШС Воздушного корпуса', code: 'ИВК-Т №001', desc: 'Штатная структура 7-го ОИП, 4-го ОВП и 10-й ОВТАП.' },
      { title: 'Табель МТО Воздушного корпуса', code: 'ИВК-Т №002', desc: 'Стандарты лётного снаряжения и авиатехники ИВК.' },
      { title: 'Профильный регламент регулирования (УВД)', code: 'ИВК-Р №001', desc: '11 штатных визуальных сигналов наземного и палубного регулировщика.' },
    ],
  },
  ИСпК: {
    requiresVusOnReport: false,
    subunits: [
      {
        title: 'Отдел силовых операций «Мгла» (ОСО)',
        mainRoles: 'Стрелок ОСО, Снайпер ОСО, Пулемётчик ОСО',
        extraRoles: 'Зенитчик, Медик, Командир',
        desc: 'Глубинная разведка, диверсии в тылу противника, наведение авиации и спецоперации.',
      },
      {
        title: 'Отдел агентурных операций «Тьма» (ОАО)',
        mainRoles: 'Агент ОАО',
        extraRoles: 'Командир',
        desc: 'Внешняя и внунняя агентурная разведка, вербовка и выявление угроз Блоку.',
      },
      {
        title: 'Отдел психологических операций «Культ» (ОПО)',
        mainRoles: 'Агент ОПО',
        extraRoles: 'Командир',
        desc: 'Информационно-психологическое воздействие и контрпропаганда.',
      },
    ],
    docs: [
      { title: 'Положение Имперского специального корпуса', code: 'ИСпК-П №001', desc: 'Закрытый правовой статус и режим секретности корпуса.' },
      { title: 'Табели ОШС и МТО Специального корпуса', code: 'ИСпК-Т №001 / №002', desc: 'Закрытые нормативы штата и маскировочного оснащения.' },
      { title: 'Профильные регламенты ОАО и ОПО', code: '[СОВ. СЕКРЕТНО]', desc: 'Регламенты агентурной работы, конспирации и проведения ИПсО.' },
    ],
  },
  ИСБ: {
    requiresVusOnReport: true,
    subunits: [
      {
        title: 'Отдел военной полиции (ОВП)',
        mainRoles: 'Общевойсковой инспектор',
        extraRoles: 'Командир',
        desc: 'Надзор за соблюдением уставов, строевые смотры МТО и поддержание правопорядка.',
      },
      {
        title: 'Отдел военной контрразведки (ОВК)',
        mainRoles: 'Прикреплённый куратор, Общевойсковой куратор',
        extraRoles: 'Командир',
        desc: 'Защита государственной тайны, контрразведка и проверка кандидатов в закрытые контуры.',
      },
      {
        title: 'Отдел пограничной службы (ОПС)',
        mainRoles: 'Стрелок-пограничник, Пулемётчик-пограничник, Снайпер-пограничник',
        extraRoles: 'Медик, Командир',
        desc: 'Охрана рубежей и обеспечение Режима пресечения иностранной интервенции (РПИИ).',
      },
    ],
    docs: [
      { title: 'Регламент АСБ (Терминал безопасности)', code: 'ИСБ-Р №001', desc: 'Порядок работы ОВП/ОВК в терминале АСБ (сотрудникам ОПС доступ запрещён).' },
      { title: 'Сводный список ведомостей МТО', code: 'ИСБ-МТО', desc: 'Ведомости МТО ИСК, ИВК и ИСИ (экипировка ИСпК и ОВК надзору ОВП не подлежит).' },
      { title: 'Протокол режима РПИИ (ОПС)', code: 'ИСБ-РПИИ', desc: 'Порядок действий и шаблоны оповещений на российских серверах.' },
    ],
  },
  ИСИ: {
    requiresVusOnReport: false,
    subunits: [
      {
        title: 'Отдел обучения курсантского состава (ООКС)',
        mainRoles: 'Инструктор ООКС',
        extraRoles: 'Начальник отдела / Командир',
        desc: 'Индивидуальная подготовка по программам КМБ, КПС и КУС (срок принятия тикета — до 48 часов).',
      },
      {
        title: 'Отдел обучения личного состава (ООЛС)',
        mainRoles: 'Инструктор ООЛС',
        extraRoles: 'Начальник отдела / Командир',
        desc: 'Плановые полевые учения, слаживание экипажей и аттестация на звание Сержант.',
      },
    ],
    docs: [
      { title: 'Факультет «КМБ» (3 этапа)', code: 'ИСИ-КМБ', desc: 'Адаптация (3–4 пальца), профильная ВУС и экзамен (порог 80% + поединок).' },
      { title: 'Факультет «КУС» (3 этапа)', code: 'ИСИ-КУС', desc: 'Блиц-опрос 20 вопросов (порог 90%), командный практикум (>50% л/с) и стресс-тест.' },
      { title: 'Факультет «КПС» (2 этапа)', code: 'ИСИ-КПС', desc: 'Блиц-опрос 10 вопросов (порог 80%) и полигонный зачёт на новую ВУС.' },
    ],
  },
  ИСО: {
    requiresVusOnReport: false,
    subunits: [
      {
        title: 'Отдел кадрового обеспечения (ОКО)',
        mainRoles: 'Сотрудник ОКО / Вербовщик',
        extraRoles: 'Начальник отдела / Командир',
        desc: 'Рекрутинг игроков (РФ/РБ, от 16 лет) по 6-этапному алгоритму и адаптация новобранцев.',
      },
      {
        title: 'Отдел информационного обеспечения (ОИО)',
        mainRoles: 'Военный корреспондент / Модератор',
        extraRoles: 'Начальник отдела / Командир',
        desc: 'Фото/видеорепортажи с операций, ведение Telegram/TikTok ресурсов и инфобезопасность.',
      },
    ],
    docs: [
      { title: 'Табель ОШС Службы обеспечения', code: 'ИСО-Т №001', desc: 'Лимиты отделов ОКО и ОИО и порядок прикомандированного учёта в АСУ.' },
      { title: 'Регламент вербовки и критерии отбора ОКО', code: 'ИСО-ОКО', desc: '6 шагов поиска кандидатов на PVE/PVP серверах и правила первичного допуска.' },
    ],
  },
  ИГШ: {
    requiresVusOnReport: false,
    subunits: [
      {
        title: 'Командный центр ИГШ',
        mainRoles: 'Главнокомандующий, Начальник ИГШ, Командующие корпусами, Начальники служб',
        extraRoles: 'Офицер штаба',
        desc: 'Стратегическое руководство 8-м ОТО, утверждение месячных планов и координация командировок.',
      },
    ],
    docs: [
      { title: 'Статус Командующего / Начальника', code: 'ИГШ-У №001', desc: 'Исключение из линейного штата и право использования формы/техники любого подразделения своего соединения.' },
      { title: 'Система командировок между соединениями', code: 'ИГШ-К №001', desc: 'Порядок согласования служебной записки и временного перевода группы или бойца.' },
    ],
  },
};

const RPII_TEMPLATES = [
  'ОТДЕЛ ПОГРАНИЧНОЙ СЛУЖБЫ ИМПЕРСКОГО БЛОКА ПРЕДУПРЕЖДАЕТ! НА СЕРВЕРЕ ВВЕДЁН РЕЖИМ ПРОТИВОДЕЙСТВИЯ ИНОСТРАННОЙ ИНТЕРВЕНЦИИ.',
  'В ЦЕЛЯХ ОБЕСПЕЧЕНИЯ СОБСТВЕННОЙ БЕЗОПАСНОСТИ ЗАПРИТЕ ДВЕРИ ТРАНСПОРТНЫХ СРЕДСТВ И ВКЛЮЧИТЕ ФАРЫ. В СЛУЧАЕ ПОРАЖЕНИЯ ВАШЕЙ ТЕХНИКИ ЗАПРОСИТЕ ЭВАКУАЦИОННОЕ СУДНО ОПС.',
  'ВНИМАНИЕ! ПОСОБНИЧЕСТВО ИНОСТРАННЫМ НЕЖЕЛАТЕЛЬНЫМ ЭЛЕМЕНТАМ (ПЕРЕВОЗКА В ТРАНСПОРТЕ) БУДЕТ РАСЦЕНИВАТЬСЯ КАК ПОКРЫВАТЕЛЬСТВО И ЖЁСТКО ПРЕСЕКАТЬСЯ.',
  'ВНИМАНИЕ! ВЫ НАХОДИТЕСЬ НА РУССКОМ СЕРВЕРЕ, ДОСТУП К КОТОРОМУ ОТКРЫТ ИСКЛЮЧИТЕЛЬНО ДЛЯ ЕВРОПЕЙЦЕВ. НЕМЕДЛЕННО ПОКИНЬТЕ СЕРВЕР!',
];

export function UnitPortal({
  profile,
  allProfiles,
  initialReports,
  initialDirectives,
  initialIspkOps,
  certificates,
  initialUnitDocs = [],
}: UnitPortalProps) {
  const isGlobalObserver =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    profile.department_code === 'ИСБ' ||
    Number(profile.rank_id ?? 0) >= 9;

  const allowedCodes = isGlobalObserver
    ? ALL_UNITS.map((u) => u.code)
    : Array.from(
        new Set(
          [
            profile.department_code,
            profile.attached_service,
            profile.onboarding_status === 'in_training_kmb' ? 'ИСИ' : null,
          ].filter((c): c is string => Boolean(c && ALL_UNITS.some((u) => u.code === c)))
        )
      );

  const [selectedUnit, setSelectedUnit] = useState<string>(allowedCodes[0] || 'ИСК');
  const [innerTab, setInnerTab] = useState<'roster' | 'reports' | 'handbook'>('roster');
  const [reports, setReports] = useState(initialReports);
  const [unitDocs, setUnitDocs] = useState(initialUnitDocs);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [newDocCode, setNewDocCode] = useState('');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');
  const [newDocDesc, setNewDocDesc] = useState('');

  const unitMeta = ALL_UNITS.find((u) => u.code === selectedUnit) || ALL_UNITS[1];
  const unitData = UNIT_DETAILS[selectedUnit] || UNIT_DETAILS['ИСК'];

  const liveStatus = useMemo(
    () => buildUnitLiveStatus(selectedUnit, allProfiles),
    [selectedUnit, allProfiles]
  );

  const [repKind, setRepKind] = useState<'join' | 'transfer' | 'role'>('join');
  const [targetSubunit, setTargetSubunit] = useState(unitData.subunits[0]?.title || '');
  const [fromSubunit, setFromSubunit] = useState(unitData.subunits[0]?.title || '');
  const [qualitiesOrReason, setQualitiesOrReason] = useState('');
  const [hasVusAnswer, setHasVusAnswer] = useState('Да, подтверждено сертификатом ИСИ');

  const isUnitCommander =
    isGlobalObserver ||
    (profile.department_code === selectedUnit && Number(profile.rank_id ?? 0) >= 6);

  const unitMembers = allProfiles.filter(
    (p) =>
      p.onboarding_status !== 'blacklisted' &&
      p.onboarding_status !== 'dismissed' &&
      (p.department_code === selectedUnit || p.attached_service === selectedUnit)
  );

  const currentUnitReports = reports.filter((r) => r.dept_code === selectedUnit);
  const currentUnitCustomDocs = unitDocs.filter((d) => d.dept_code === selectedUnit);

  const handleUnitChange = (code: string) => {
    setSelectedUnit(code);
    setMsg(null);
    const nextDetails = UNIT_DETAILS[code];
    setTargetSubunit(nextDetails?.subunits[0]?.title || '');
    setFromSubunit(nextDetails?.subunits[0]?.title || '');
  };

  const handleAddUnitDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('unit_docs')
      .insert({
        dept_code: selectedUnit,
        code: newDocCode.trim() || selectedUnit + '-Д',
        title: newDocTitle.trim(),
        doc_url: newDocUrl.trim() || null,
        description: newDocDesc.trim() || null,
      })
      .select()
      .single();

    if (!error && data) {
      setUnitDocs((prev) => [data, ...prev]);
      setNewDocCode('');
      setNewDocTitle('');
      setNewDocUrl('');
      setNewDocDesc('');
      setMsg('Документ / ссылка добавлены в базу знаний соединения.');
    }
    setBusy(false);
  };

  const handleDeleteUnitDoc = async (docId: string) => {
    const supabase = createClient();
    await supabase.from('unit_docs').delete().eq('id', docId);
    setUnitDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleSendUnitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);

    const kindTitle =
      repKind === 'join'
        ? 'РАПОРТ НА ВСТУПЛЕНИЕ В ' + unitMeta.subLabel.toUpperCase()
        : repKind === 'transfer'
        ? 'РАПОРТ НА ПЕРЕВОД МЕЖДУ ' + unitMeta.subLabel.toUpperCase() + 'АМИ'
        : 'РАПОРТ НА ПОЛУЧЕНИЕ ДОЛЖНОСТИ';

    const roleKey =
      repKind === 'role'
        ? 'Желаемая должность'
        : 'Подразделение (' + unitMeta.subLabel + ')';

    const reasonKey =
      repKind === 'transfer' ? 'Причина перевода' : 'Личностные качества';

    const payload: Record<string, any> = {
      Ник: profile.discord_username || '—',
      Позывной: profile.callsign || '—',
      ...(repKind === 'transfer' ? { Откуда: fromSubunit } : {}),
      [roleKey]: targetSubunit,
      [reasonKey]: qualitiesOrReason.trim(),
      ...(unitData.requiresVusOnReport && repKind !== 'role'
        ? { 'Наличие ВУС': hasVusAnswer }
        : {}),
    };

    const supabase = createClient();
    const { data, error } = await supabase
      .from('unit_reports')
      .insert({
        dept_code: selectedUnit,
        author_id: profile.id,
        report_kind: kindTitle,
        payload,
        status: 'pending',
        messages: [],
      })
      .select()
      .single();

    if (!error && data) {
      setReports((prev) => [data, ...prev]);
      setQualitiesOrReason('');
      setMsg(kindTitle + ' отправлен командованию ' + selectedUnit + '. В карточке ниже открыт тикет-чат.');
    }
    setBusy(false);
  };

  const handleReviewUnitReport = async (repId: string, decision: 'approved' | 'rejected') => {
    const supabase = createClient();
    await supabase
      .from('unit_reports')
      .update({ status: decision, reviewed_by: profile.callsign || 'Командир' })
      .eq('id', repId);

    setReports((prev) =>
      prev.map((r) => (r.id === repId ? { ...r, status: decision } : r))
    );
  };

  const copyTemplate = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  if (allowedCodes.length === 0) {
    return (
      <TacticalCard className="p-6 text-center space-y-2">
        <ShieldAlert className="h-8 w-8 text-[#C5A059] mx-auto" />
        <div className="text-sm font-bold uppercase text-[#F2F2F2]">
          Вы ещё не зачислены в штат соединения
        </div>
        <p className="text-xs text-[#8E929B]">
          Подайте рапорт на вступление в разделе «Документы ➔ Рапорты и ИСБ» после получения ВУС.
        </p>
      </TacticalCard>
    );
  }

  const fillPct = Math.min(100, Math.round((liveStatus.totalCount / liveStatus.limit) * 100));

  return (
    <div className="space-y-5">
      {allowedCodes.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[11px]">
          {ALL_UNITS.filter((u) => allowedCodes.includes(u.code)).map((u) => (
            <button
              key={u.code}
              type="button"
              onClick={() => handleUnitChange(u.code)}
              className={
                selectedUnit === u.code
                  ? 'shrink-0 rounded-[4px] border px-3.5 py-2 uppercase transition-colors border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                  : 'shrink-0 rounded-[4px] border px-3.5 py-2 uppercase transition-colors border-[#C5A059]/25 bg-[#181A1F] text-[#DFC07A] hover:border-[#C5A059]/60'
              }
            >
              {u.code}
            </button>
          ))}
        </div>
      )}

      {/* ШАПКА КОНТУРА И ОПЕРАТИВНЫЙ СТАТУС СОЕДИНЕНИЯ */}
      <TacticalCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              {selectedUnit === 'ИСпК' ? (
                <Lock className="h-6 w-6 text-[#E74C3C]" strokeWidth={1.5} />
              ) : (
                <Building2 className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
              )}
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                ПРИВАТНЫЙ КОНТУР // {selectedUnit}
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                {unitMeta.name}
              </h1>
            </div>
          </div>
          <span className="shrink-0 rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-2.5 py-1 font-mono text-[10px] text-[#DFC07A]">
            ШТАТ: {liveStatus.totalCount}/{liveStatus.limit}
          </span>
        </div>

        {/* ЖИВАЯ СВОДКА СОЕДИНЕНИЯ */}
        <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3.5 space-y-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase">
            <span className="flex items-center gap-1.5 text-[#C5A059] font-bold">
              <Activity className="h-3.5 w-3.5" />
              <span>ОПЕРАТИВНОЕ СОСТОЯНИЕ СОЕДИНЕНИЯ ({selectedUnit})</span>
            </span>
            <span className="text-[#8E929B]">
              УКОМПЛЕКТОВАНО: <strong className="text-[#F2F2F2]">{fillPct}%</strong> • ОФИЦЕРОВ:{' '}
              <strong className="text-[#DFC07A]">{liveStatus.officersCount}</strong>
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-imperial-gold-grad transition-all"
              style={{ width: `${fillPct}%` }}
            />
          </div>

          {liveStatus.subunits.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {liveStatus.subunits.map((sub) => {
                const isReady = sub.count > 0;
                return (
                  <div
                    key={sub.name}
                    className="rounded-[4px] border border-white/10 bg-[#181A1F] p-2.5 flex flex-col justify-between gap-1"
                  >
                    <div className="text-[11px] font-bold text-[#F2F2F2] leading-snug">
                      {sub.name}
                    </div>
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className={isReady ? 'text-[#2ECC71] font-bold' : 'text-[#8E929B]'}>
                        {sub.status}
                      </span>
                      <span className="text-[#DFC07A]">
                        {sub.count}/{sub.limit} чел.
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px] sm:text-xs">
          <button
            type="button"
            onClick={() => setInnerTab('roster')}
            className={
              innerTab === 'roster'
                ? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }
          >
            <Users className="h-3.5 w-3.5" />
            <span>ШТАТ И ЕДИНИЦЫ</span>
          </button>

          <button
            type="button"
            onClick={() => setInnerTab('reports')}
            className={
              innerTab === 'reports'
                ? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }
          >
            <FileSignature className="h-3.5 w-3.5" />
            <span>РАПОРТЫ ({currentUnitReports.filter((r) => r.status === 'pending').length})</span>
          </button>

          <button
            type="button"
            onClick={() => setInnerTab('handbook')}
            className={
              innerTab === 'handbook'
                ? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>БАЗА ЗНАНИЙ</span>
          </button>
        </div>
      </TacticalCard>

      {msg && (
        <div className="rounded-[4px] border border-[#2ECC71]/40 bg-[#2ECC71]/10 p-3 font-mono text-xs text-[#2ECC71]">
          {msg}
        </div>
      )}

      {innerTab === 'roster' && (
        <div className="space-y-4">
          {/* ТАКТИЧЕСКИЕ ЕДИНИЦЫ СОЕДИНЕНИЯ (ДЛЯ ИСК / ИВК / ИСПК) */}
          {liveStatus.slots.length > 0 && (
            <div className="space-y-2.5">
              <div className="font-mono text-xs uppercase text-[#C5A059]">
                ТАКТИЧЕСКИЕ ЕДИНИЦЫ И ЭКИПАЖИ ({selectedUnit} • {liveStatus.slots.length} ЕД.)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {liveStatus.slots.map((sl) => {
                  const statusColor =
                    sl.readiness === 'БОЕГОТОВ'
                      ? 'text-[#2ECC71]'
                      : sl.readiness === 'НЕПОЛНЫЙ'
                      ? 'text-[#F39C12]'
                      : 'text-[#8E929B]';

                  return (
                    <TacticalCard key={sl.code} className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className={`font-bold ${statusColor}`}>
                          {sl.readiness} ({sl.members.length}/{sl.cap})
                        </span>
                        <span className="text-[#C5A059]">{sl.code}</span>
                      </div>
                      <div className="text-xs font-bold text-[#F2F2F2]">{sl.label}</div>
                      {sl.members.length === 0 ? (
                        <div className="text-[11px] text-[#8E929B]">Слоты свободны</div>
                      ) : (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {sl.members.map((m) => (
                            <span
                              key={m.id}
                              className="rounded-[2px] border border-[#C5A059]/30 bg-[#121316] px-2 py-0.5 font-mono text-[10px] text-[#DFC07A]"
                            >
                              {m.callsign || 'Боец'} ({m.position || m.position_title || 'Штат'})
                            </span>
                          ))}
                        </div>
                      )}
                    </TacticalCard>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              ВНУТРЕННЯЯ СТРУКТУРА И ДОЛЖНОСТИ ({selectedUnit})
            </div>
            {unitData.subunits.map((sub) => (
              <TacticalCard key={sub.title} className="p-4 space-y-2">
                <div className="text-sm font-bold text-[#DFC07A]">{sub.title}</div>
                <p className="text-xs text-[#8E929B]">{sub.desc}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-[4px] bg-[#121316] p-2.5">
                    <span className="font-mono text-[#C5A059]">ОСНОВНЫЕ ДОЛЖНОСТИ: </span>
                    <span className="text-[#F2F2F2]">{sub.mainRoles}</span>
                  </div>
                  <div className="rounded-[4px] bg-[#121316] p-2.5">
                    <span className="font-mono text-[#C5A059]">ДОПОЛНИТЕЛЬНЫЕ РОЛИ: </span>
                    <span className="text-[#F2F2F2]">{sub.extraRoles}</span>
                  </div>
                </div>
              </TacticalCard>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              ЛИЧНЫЙ СОСТАВ СОЕДИНЕНИЯ ({unitMembers.length})
            </div>
            {unitMembers.length === 0 ? (
              <TacticalCard className="p-5 text-center text-xs text-[#8E929B]">
                В штате соединения {selectedUnit} пока нет зачисленных военнослужащих.
              </TacticalCard>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {unitMembers.map((m) => (
                  <TacticalCard key={m.id} className="p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase text-[#F2F2F2]">
                        {m.callsign || 'Без позывного'}
                        {m.squad_unit ? ` • [${m.squad_unit}]` : ''}
                      </div>
                      <div className="text-[11px] text-[#8E929B]">
                        {m.position || m.position_title || 'В штате'} • {m.game_fio || '—'}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[#C5A059]">
                      {m.service_number || selectedUnit}
                    </span>
                  </TacticalCard>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {innerTab === 'reports' && (
        <div className="space-y-5">
          <TacticalCard className="p-5">
            <form onSubmit={handleSendUnitReport} className="space-y-4">
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setRepKind('join')}
                  className={
                    repKind === 'join'
                      ? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                      : 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
                  }
                >
                  ВСТУПЛЕНИЕ
                </button>
                <button
                  type="button"
                  onClick={() => setRepKind('transfer')}
                  className={
                    repKind === 'transfer'
                      ? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                      : 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
                  }
                >
                  ПЕРЕВОД
                </button>
                <button
                  type="button"
                  onClick={() => setRepKind('role')}
                  className={
                    repKind === 'role'
                      ? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                      : 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
                  }
                >
                  ДОЛЖНОСТЬ
                </button>
              </div>

              {repKind === 'transfer' && (
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ИЗ КАКОГО ПОДРАЗДЕЛЕНИЯ ({unitMeta.subLabel.toUpperCase()}) *
                  </label>
                  <select
                    value={fromSubunit}
                    onChange={(e) => setFromSubunit(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {unitData.subunits.map((s) => (
                      <option key={s.title} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  {repKind === 'role'
                    ? 'ЖЕЛАЕМАЯ ДОЛЖНОСТЬ (ОСНОВНАЯ / 1 ДОПОЛНИТЕЛЬНАЯ) *'
                    : 'ЖЕЛАЕМОЕ ПОДРАЗДЕЛЕНИЕ (' + unitMeta.subLabel.toUpperCase() + ') *'}
                </label>
                {repKind === 'role' ? (
                  <input
                    type="text"
                    required
                    value={targetSubunit}
                    onChange={(e) => setTargetSubunit(e.target.value)}
                    placeholder="Напр.: Медик, Оператор дронов, Командир..."
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                ) : (
                  <select
                    value={targetSubunit}
                    onChange={(e) => setTargetSubunit(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {unitData.subunits.map((s) => (
                      <option key={s.title} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  {repKind === 'transfer' ? 'ПРИЧИНА ПЕРЕВОДА *' : 'ЛИЧНОСТНЫЕ КАЧЕСТВА КАНДИДАТА *'}
                </label>
                <input
                  type="text"
                  required
                  value={qualitiesOrReason}
                  onChange={(e) => setQualitiesOrReason(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              {unitData.requiresVusOnReport && repKind !== 'role' && (
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ИМЕЕТСЯ ЛИ ВУС К ДАННОМУ ПОДРАЗДЕЛЕНИЮ *
                  </label>
                  <input
                    type="text"
                    required
                    value={hasVusAnswer}
                    onChange={(e) => setHasVusAnswer(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Send className="h-4 w-4" />
                <span>ОТПРАВИТЬ ВНУТРЕННИЙ РАПОРТ</span>
              </button>
            </form>
          </TacticalCard>

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              ЖУРНАЛ РАПОРТОВ СОЕДИНЕНИЯ ({currentUnitReports.length})
            </div>
            {currentUnitReports.length === 0 ? (
              <TacticalCard className="p-5 text-center text-xs text-[#8E929B]">
                Внутренних рапортов в {selectedUnit} пока нет.
              </TacticalCard>
            ) : (
              currentUnitReports.map((r) => (
                <TacticalCard key={r.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F2F2F2]">{r.report_kind}</span>
                    <span
                      className={
                        r.status === 'approved'
                          ? 'font-mono text-[10px] uppercase flex items-center gap-1 text-[#2ECC71]'
                          : r.status === 'rejected'
                          ? 'font-mono text-[10px] uppercase flex items-center gap-1 text-[#E74C3C]'
                          : 'font-mono text-[10px] uppercase flex items-center gap-1 text-[#F39C12]'
                      }
                    >
                      {r.status === 'approved' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {r.status === 'rejected' && <XCircle className="h-3.5 w-3.5" />}
                      {r.status === 'pending' && <Clock className="h-3.5 w-3.5" />}
                      {r.status === 'approved' ? 'ПРИНЯТ' : r.status === 'rejected' ? 'ОТКЛОНЁН' : 'ОЖИДАЕТ'}
                    </span>
                  </div>

                  <div className="rounded-[4px] bg-[#121316] p-2.5 text-[11px] text-[#8E929B] space-y-0.5">
                    {Object.entries(r.payload || {}).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-[#C5A059]">{k}:</span> {String(v)}
                      </div>
                    ))}
                  </div>

                  <TicketChatBox
                    table="unit_reports"
                    recordId={r.id}
                    initialMessages={r.messages}
                    isClosed={r.status !== 'pending'}
                    profile={profile}
                    roleLabel={isUnitCommander ? `КОМАНДОВАНИЕ ${selectedUnit}` : 'БОЕЦ'}
                    title={`ТИКЕТ-ЧАТ СОЕДИНЕНИЯ (${selectedUnit})`}
                  />

                  {isUnitCommander && r.status === 'pending' && (
                    <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleReviewUnitReport(r.id, 'approved')}
                        className="rounded-[4px] bg-[#2ECC71] py-2 font-bold text-[#121316] uppercase"
                      >
                        ПРИНЯТЬ РАПОРТ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewUnitReport(r.id, 'rejected')}
                        className="rounded-[4px] border border-[#E74C3C] py-2 font-bold text-[#E74C3C] uppercase"
                      >
                        ОТКЛОНИТЬ
                      </button>
                    </div>
                  )}
                </TacticalCard>
              ))
            )}
          </div>
        </div>
      )}

      {innerTab === 'handbook' && (
        <div className="space-y-4">
          {isUnitCommander && (
            <TacticalCard className="p-4 sm:p-5 border-[#C5A059]/40 space-y-3">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                ПРИКРЕПИТЬ ДОКУМЕНТ / ССЫЛКУ В БАЗУ ЗНАНИЙ ({selectedUnit})
              </div>
              <form onSubmit={handleAddUnitDoc} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newDocCode}
                    onChange={(e) => setNewDocCode(e.target.value)}
                    placeholder={'Шифр (напр. ' + selectedUnit + '-Т №001 или [СЕКРЕТНО])'}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    required
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder="Название файла / табеля *"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                  />
                </div>
                <input
                  type="url"
                  value={newDocUrl}
                  onChange={(e) => setNewDocUrl(e.target.value)}
                  placeholder="Прямая ссылка (https://google.com...)"
                  className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
                />
                <input
                  type="text"
                  value={newDocDesc}
                  onChange={(e) => setNewDocDesc(e.target.value)}
                  placeholder="Краткое пояснение (необязательно)"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-1.5 rounded-[4px] bg-imperial-gold-grad py-2 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>ДОБАВИТЬ ССЫЛКУ В {selectedUnit}</span>
                </button>
              </form>
            </TacticalCard>
          )}

          {currentUnitCustomDocs.length > 0 && (
            <div className="space-y-2.5">
              <div className="font-mono text-xs uppercase text-[#DFC07A]">
                ПРИКРЕПЛЁННЫЕ ФАЙЛЫ И ДОКУМЕНТЫ ({selectedUnit})
              </div>
              {currentUnitCustomDocs.map((d) => (
                <TacticalCard key={d.id} className="p-4 space-y-2 border-[#C5A059]/30">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] text-[#C5A059]">
                        {d.code} • ДСП // {selectedUnit}
                      </div>
                      <div className="text-sm font-bold text-[#F2F2F2]">{d.title}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {d.doc_url && (
                        <a
                          href={d.doc_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 rounded-[4px] border border-[#C5A059] bg-[#C5A059]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#DFC07A]"
                        >
                          <span>ОТКРЫТЬ ФАЙЛ</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {isUnitCommander && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUnitDoc(d.id)}
                          className="rounded-[4px] border border-[#E74C3C]/30 p-1 text-[#E74C3C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {d.description && <p className="text-xs text-[#8E929B]">{d.description}</p>}
                </TacticalCard>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              ВНУТРЕННИЕ ТАБЕЛИ И УЧЕБНЫЕ МАТЕРИАЛЫ ({selectedUnit})
            </div>
            {unitData.docs.map((d) => (
              <TacticalCard key={d.title} className="p-4 space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#C5A059]">
                  <span>{d.code}</span>
                  <span>ДСП // {selectedUnit}</span>
                </div>
                <div className="text-sm font-bold text-[#F2F2F2]">{d.title}</div>
                <p className="text-xs text-[#8E929B]">{d.desc}</p>
              </TacticalCard>
            ))}
          </div>

          {selectedUnit === 'ИСБ' && (
            <TacticalCard className="p-4 sm:p-5 space-y-3 border-[#C5A059]/35">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                ШАБЛОНЫ ОПОВЕЩЕНИЙ ОПС ПРИ РЕЖИМЕ РПИИ (НАЖМИТЕ ДЛЯ КОПИРОВАНИЯ)
              </div>
              <div className="space-y-2">
                {RPII_TEMPLATES.map((tpl, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-[4px] bg-[#121316] p-3 border border-white/10 text-xs text-[#F2F2F2]"
                  >
                    <span>{tpl}</span>
                    <button
                      type="button"
                      onClick={() => copyTemplate(tpl, idx)}
                      className="shrink-0 rounded-[4px] border border-[#C5A059]/40 p-1.5 text-[#DFC07A]"
                    >
                      {copiedIdx === idx ? (
                        <Check className="h-3.5 w-3.5 text-[#2ECC71]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </TacticalCard>
          )}

          {selectedUnit === 'ИСИ' && (
            <TacticalCard className="p-4 sm:p-5 space-y-2.5 border-[#C5A059]/35">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                ЕДИНЫЙ АРХИВ УЧЕБНЫХ СЕРТИФИКАТОВ АСИ ({certificates.length})
              </div>
              {certificates.length === 0 ? (
                <p className="text-xs text-[#8E929B]">Выпущенных сертификатов АСИ пока нет.</p>
              ) : (
                certificates.slice(0, 15).map((c) => {
                  const student = allProfiles.find((p) => p.id === c.profile_id);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-[4px] bg-[#121316] px-3 py-2 text-xs"
                    >
                      <span className="text-[#F2F2F2]">
                        {student?.callsign || 'Курсант'} —{' '}
                        <strong className="text-[#DFC07A]">{c.title}</strong>
                      </span>
                      <span className="font-mono text-[10px] text-[#2ECC71]">АСИ-АРХИВ</span>
                    </div>
                  );
                })
              )}
            </TacticalCard>
          )}

          {selectedUnit === 'ИСО' && (
            <TacticalCard className="p-4 sm:p-5 space-y-2 border-[#C5A059]/35 text-xs text-[#8E929B]">
              <div className="font-mono text-xs font-bold uppercase text-[#C5A059]">
                КРИТЕРИИ ПЕРВИЧНОГО ОТБОРА КАНДИДАТОВ (ОКО ИСО)
              </div>
              <p>• Возраст от 16 лет; гражданство России / Беларуси; отсутствие в сторонних кланах Harekat 2.</p>
              <p>
                • Вербовка проводится на PVE/PVP серверах по 6-этапному регламенту ОКО (запрещено принимать кандидатов, которые сами вышли на связь без рекрутинга).
              </p>
            </TacticalCard>
          )}
        </div>
      )}

      {(selectedUnit === 'ИСпК' || selectedUnit === 'ИГШ') && (
        <SpecialUnitModules
          selectedUnit={selectedUnit}
          profile={profile}
          initialDirectives={initialDirectives}
          initialIspkOps={initialIspkOps}
        />
      )}

      {selectedUnit === 'ИСИ' && <IsiTicketsPanel profile={profile} />}
    </div>
  );
}
