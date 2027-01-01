'use client';

import React, { useState } from 'react';
import {
  Compass,
  Award,
  Crown,
  Radio,
  Shield,
  Calendar,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface OverviewHandbookProps {
  profile: Record<string, any>;
  allProfiles: Record<string, any>[];
  initialRecruitment: Record<string, any>[];
}

const DEFAULT_RECRUITMENT = [
  { unit_key: 'isk_main', dept_code: 'ИСК', unit_title: 'Имперский сухопутный корпус', status: 'ОТКРЫТО' },
  { unit_key: 'isk_petrograd', dept_code: 'ИСК', unit_title: '• Пехотное подразделение «Петроград»', status: 'ОТКРЫТО' },
  { unit_key: 'isk_slavyanka', dept_code: 'ИСК', unit_title: '• Танковое подразделение «Славянка»', status: 'ОТКРЫТО' },
  { unit_key: 'isk_ornament', dept_code: 'ИСК', unit_title: '• Артиллерийское подразделение «Орнамент»', status: 'ЗАКРЫТО' },
  { unit_key: 'ivk_main', dept_code: 'ИВК', unit_title: 'Имперский воздушный корпус', status: 'ЗАКРЫТО' },
  { unit_key: 'ivk_oip', dept_code: 'ИВК', unit_title: '• Истребительное подразделение', status: 'ЗАКРЫТО' },
  { unit_key: 'ivk_ovp', dept_code: 'ИВК', unit_title: '• Вертолётное подразделение «Фантом»', status: 'ЗАКРЫТО' },
  { unit_key: 'ivk_ovtap', dept_code: 'ИВК', unit_title: '• Транспортное подразделение', status: 'ЗАКРЫТО' },
  { unit_key: 'ispk_main', dept_code: 'ИСпК', unit_title: 'Имперский специальный корпус [Закрытый контур]', status: 'ОТКРЫТО' },
  { unit_key: 'isb_main', dept_code: 'ИСБ', unit_title: 'Имперская служба безопасности', status: 'ЗАКРЫТО' },
  { unit_key: 'isb_ovp', dept_code: 'ИСБ', unit_title: '• Отдел военной полиции', status: 'ЗАКРЫТО' },
  { unit_key: 'isb_ovk', dept_code: 'ИСБ', unit_title: '• Отдел военной контрразведки', status: 'ЗАКРЫТО' },
  { unit_key: 'isb_ops', dept_code: 'ИСБ', unit_title: '• Отдел пограничной службы', status: 'ЗАКРЫТО' },
  { unit_key: 'isi_main', dept_code: 'ИСИ', unit_title: 'Имперская служба инструктирования', status: 'ОТКРЫТО' },
  { unit_key: 'isi_ooks', dept_code: 'ИСИ', unit_title: '• Отдел обучения курсантского состава', status: 'ОТКРЫТО' },
  { unit_key: 'isi_ools', dept_code: 'ИСИ', unit_title: '• Отдел обучения личного состава', status: 'ОТКРЫТО' },
  { unit_key: 'iso_main', dept_code: 'ИСО', unit_title: 'Имперская служба обеспечения', status: 'ОТКРЫТО' },
  { unit_key: 'iso_oko', dept_code: 'ИСО', unit_title: '• Отдел кадрового обеспечения', status: 'ОТКРЫТО' },
  { unit_key: 'iso_oio', dept_code: 'ИСО', unit_title: '• Отдел информационного обеспечения', status: 'ОТКРЫТО' },
];

const HIGH_COMMAND_POSTS = [
  { role: 'Главнокомандующий', displayRole: 'Главнокомандующий объединения', dept: 'ИГШ', matchRoles: ['главнокомандующий', 'главнокомандующий объединения'] },
  { role: 'Начальник ИГШ', displayRole: 'Начальник Генерального Штаба', dept: 'ИГШ', matchRoles: ['начальник игш', 'начальник генерального штаба'] },
  { role: 'Командующий ИСК', displayRole: 'Командующий сухопутного корпуса', dept: 'ИСК', matchRoles: ['командующий иск', 'командующий сухопутного корпуса'] },
  { role: 'Командующий ИВК', displayRole: 'Командующий воздушного корпуса', dept: 'ИВК', matchRoles: ['командующий ивк', 'командующий воздушного корпуса'] },
  { role: 'Командующий ИСпК', displayRole: 'Командующий специального корпуса', dept: 'ИСпК', matchRoles: ['командующий испк', 'командующий специального корпуса'] },
  { role: 'Начальник ИСБ', displayRole: 'Начальник службы безопасности', dept: 'ИСБ', matchRoles: ['начальник исб', 'начальник службы безопасности'] },
  { role: 'Начальник ИСИ', displayRole: 'Начальник службы инструктирования', dept: 'ИСИ', matchRoles: ['начальник иси', 'начальник службы инструктирования'] },
  { role: 'Начальник ИСО', displayRole: 'Начальник службы обеспечения', dept: 'ИСО', matchRoles: ['начальник исо', 'начальник службы обеспечения'] },
];

const FORMATIONS_INFO = [
  {
    code: 'ИГШ',
    title: 'Имперский Генеральный Штаб',
    desc: 'Центральный орган военного управления Блока. Непрерывное стратегическое управление, координация и планирование применения войск.',
    access: 'Назначение приказом Главнокомандующего (полковники и высший командный состав).',
  },
  {
    code: 'ИСК',
    title: 'Имперский сухопутный корпус',
    desc: 'Наземные боевые действия, общевойсковой бой силами пехоты («Петроград»), танков («Славянка») и артиллерии («Орнамент»).',
    access: 'Доступно со звания Рядовой при наличии профильной ВУС (КМБ или КПС ИСИ).',
  },
  {
    code: 'ИВК',
    title: 'Имперский воздушный корпус',
    desc: 'Воздушное господство, точечные удары ударными вертолётами («Фантом»), переброска десанта и поисково-спасательные операции.',
    access: 'Доступно со звания Рядовой при наличии профильной авиационной ВУС (КМБ или КПС ИСИ).',
  },
  {
    code: 'ИСпК',
    title: 'Имперский специальный корпус [Закрытый контур]',
    desc: 'Разведывательные, диверсионные, агентурные и психологические операции в тылу противника.',
    access: 'Закрытый набор без требования ВУС строго со звания Лейтенант (после КУС и проверки ОВК ИСБ).',
  },
  {
    code: 'ИСБ',
    title: 'Имперская служба безопасности',
    desc: 'Контрразведка (ОВК), поддержание правопорядка и дисциплины (ОВП) и охрана рубежей на российских серверах в режиме ПИИ (ОПС).',
    access: 'ОВП и ОПС — от Рядового + ВУС; ОВК — строго от Лейтенанта + ВУС ОВК.',
  },
  {
    code: 'ИСИ',
    title: 'Имперская служба инструктирования',
    desc: 'Подготовка курсантов в ООКС (КМБ, КПС, КУС) и проведение полевых учений личного состава в ООЛС.',
    access: 'Комплектуется добровольцами со звания Рядовой по совмещению без исключения из основного корпуса.',
  },
  {
    code: 'ИСО',
    title: 'Имперская служба обеспечения',
    desc: 'Вербовка и адаптация новобранцев в ОКО, военная корреспонденция и медийное сопровождение в ОИО.',
    access: 'Комплектуется добровольцами со звания Рядовой по совмещению без исключения из основного корпуса.',
  },
];

const AWARDS_STATUTES = [
  { group: 'Высшая награда Блока', title: 'Медаль «Золотая звезда»', desc: 'Вручается Главнокомандующим за выдающиеся героические подвиги перед Объединением (либо при наличии трёх орденов Мужества за новый подвиг).' },
  { group: 'Высшая награда Блока', title: 'Орден Мужества', desc: 'Вручается за смелые и решительные действия при исполнении воинского долга в условиях, сопряжённых с риском для жизни. Допускается неоднократное награждение.' },
  { group: 'Турнирная награда', title: 'Медаль «За спортивные достижения»', desc: 'Вручается участникам Военно-тактических соревнований «Защитник нации», проявившим высокое мастерство.' },
  { group: 'Корпусная награда', title: 'Георгиевский крест (IV → III → II → I степени)', desc: 'Внутренний знак отличия корпуса за воинскую доблесть в боях. Вручается строго последовательно от IV степени к I степени.' },
  { group: 'Ведомственная (ОВК ИСБ)', title: 'Медаль «За противодействие шпионажу»', desc: 'Наградной знак Отдела военной контрразведки за отличия в защите гостайны и контрразведывательной деятельности.' },
  { group: 'Ведомственная (ОВП ИСБ)', title: 'Медаль «За поддержание правопорядка»', desc: 'Наградной знак Отдела военной полиции за образцовое поддержание дисциплины и законности.' },
  { group: 'Ведомственная (ОПС ИСБ)', title: 'Медаль «За противодействие интервенции»', desc: 'Наградной знак Отдела пограничной службы за успешное блокирование иностранных формирований на российских серверах.' },
  { group: 'Ведомственная (ОИО ИСО)', title: 'Медаль «За информационное обеспечение»', desc: 'Наградной знак Отдела информационного обеспечения за развитие медиаресурсов и военную корреспонденцию.' },
  { group: 'Ведомственная (ОКО ИСО)', title: 'Медаль «За кадровое обеспечение»', desc: 'Наградной знак Отдела кадрового обеспечения за вербовку и сопровождение новобранцев.' },
  { group: 'Ведомственная (ИСИ)', title: 'Медаль «За учебное обеспечение»', desc: 'Наградной знак Имперской службы инструктирования за подготовку кадров и проведение учений.' },
];

const MEMORIAL_DATES = [
  { date: '01.07.2025', event: 'Формирование 8-го ОТО «Имперский блок»' },
  { date: '03.07.2025', event: 'Формирование Имперского сухопутного корпуса (ИСК)' },
  { date: '05.07.2025', event: 'Формирование Имперского воздушного корпуса (ИВК)' },
  { date: '08.07.2025', event: 'Формирование Имперского специального корпуса (ИСпК)' },
  { date: '20.10.2025', event: 'Формирование Имперской службы безопасности (ИСБ)' },
  { date: '25.10.2025', event: 'Формирование Имперской службы инструктирования (ИСИ)' },
  { date: '01.12.2025', event: 'Формирование Имперского Генерального Штаба (ИГШ)' },
  { date: '15.11.2026', event: 'Формирование Имперской службы обеспечения (ИСО)' },
];

const MEDIA_RESOURCES = [
  { name: 'ИМПЕРСКИЙ БЛОК | ГЛАВНЫЙ', tag: 'Telegram-канал', desc: 'Главный первоисточник официальных заявлений, ключевых директив и важнейших оповещений Блока.' },
  { name: 'ИМПЕРСКИЙ БЛОК | ИНФОРМАЦИОННЫЙ', tag: 'Telegram-канал', desc: 'Регулярное освещение текущих событий, репортажей и оперативных сводок.' },
  { name: 'ИМПЕРСКИЙ БЛОК | РАЗВЛЕКАТЕЛЬНЫЙ', tag: 'Telegram-канал', desc: 'Атмосферный медиаконтент, внутренняя культура и популяризация ценностей Блока.' },
  { name: 'ИСС «ДЕРЖАВА»', tag: 'Штабной AI-ассистент', desc: 'Круглосуточный информационный ассистент на сервере Discord для навигации по уставам и ОШС.' },
  { name: 'ИМПЕРСКИЙ БЛОК | OSINT (@IB_OSINTbot)', tag: 'Аналитический бот', desc: 'Приватный инструмент верификации и проверки кандидатов по открытым источникам.' },
  { name: 'ВТС «ЗАЩИТНИК НАЦИИ»', tag: 'Турнирная платформа', desc: 'Автономная площадка межведомственных и межклановых соревнований в Harekat 2.' },
  { name: 'TIKTOK (@imperial_block_official)', tag: 'Видеоплощадка', desc: 'Официальный канал видеоконтента и расширение внешнего охвата аудитории.' },
];

export function OverviewHandbook({
  profile,
  allProfiles,
  initialRecruitment,
}: OverviewHandbookProps) {
  const [subTab, setSubTab] = useState<'status' | 'command' | 'structure' | 'awards' | 'history'>('status');
  const [recruitment, setRecruitment] = useState<Record<string, any>[]>(
    initialRecruitment.length > 0 ? initialRecruitment : DEFAULT_RECRUITMENT
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const isIgshAdmin =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    Number(profile.rank_id ?? 0) >= 9;

  const handleToggleStatus = async (item: Record<string, any>) => {
    if (!isIgshAdmin) return;
    const cycle = ['ОТКРЫТО', 'ЗАКРЫТО', 'РЕЗЕРВ'];
    const nextStatus = cycle[(cycle.indexOf(item.status) + 1) % cycle.length];
    setBusyKey(item.unit_key);

    const supabase = createClient();
    await supabase.from('recruitment_status').upsert({
      unit_key: item.unit_key,
      dept_code: item.dept_code,
      unit_title: item.unit_title,
      status: nextStatus,
      updated_at: new Date().toISOString(),
    });

    setRecruitment((prev) =>
      prev.map((row) => (row.unit_key === item.unit_key ? { ...row, status: nextStatus } : row))
    );
    setBusyKey(null);
  };

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <Compass className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
              ОБЩИЙ КОНТУР 8-ГО ОТО // ЦЕНТР СВЕДЕНИЙ И НАВИГАЦИИ
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
              Справочник и статус соединений
            </h1>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
          {[
            { id: 'status', label: 'СТАТУС НАБОРА' },
            { id: 'command', label: 'ВЫСШЕЕ РУКОВОДСТВО' },
            { id: 'structure', label: 'СТРУКТУРА И ДОПУСК' },
            { id: 'awards', label: 'СТАТУТ НАГРАД' },
            { id: 'history', label: 'ДАТЫ И РЕСУРСЫ' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as any)}
              className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                subTab === t.id
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </TacticalCard>

      {subTab === 'status' && (
        <div className="space-y-3">
          <TacticalCard className="p-4 border-[#C5A059]/30 text-xs text-[#8E929B]">
            Подача рапортов на вступление и перевод допускается исключительно в подразделения со статусом{' '}
            <span className="font-mono font-bold text-[#2ECC71]">[ОТКРЫТО]</span>. Приём в формирования{' '}
            <span className="font-mono font-bold text-[#E74C3C]">[ЗАКРЫТО]</span> и{' '}
            <span className="font-mono font-bold text-[#F39C12]">[РЕЗЕРВ]</span> осуществляется по особому распоряжению ИГШ.
            {isIgshAdmin && (
              <div className="mt-1.5 font-mono text-[10px] text-[#C5A059]">
                РЕЖИМ ИГШ: Нажмите на бейдж статуса справа от подразделения, чтобы переключить режим комплектования.
              </div>
            )}
          </TacticalCard>

          <TacticalCard className="p-4 sm:p-5 space-y-2">
            {recruitment.map((row) => {
              const isHeader = !row.unit_title.startsWith('•');
              const badgeColor =
                row.status === 'ОТКРЫТО'
                  ? 'border-[#2ECC71]/40 bg-[#2ECC71]/15 text-[#2ECC71]'
                  : row.status === 'РЕЗЕРВ'
                  ? 'border-[#F39C12]/40 bg-[#F39C12]/15 text-[#F39C12]'
                  : 'border-[#E74C3C]/40 bg-[#E74C3C]/15 text-[#E74C3C]';

              return (
                <div
                  key={row.unit_key}
                  className={`flex items-center justify-between gap-3 rounded-[4px] px-3 py-2 ${
                    isHeader
                      ? 'bg-[#121316] border border-[#C5A059]/20 mt-2 font-bold text-[#F2F2F2] text-xs'
                      : 'text-xs text-[#8E929B] pl-5'
                  }`}
                >
                  <span>{row.unit_title}</span>
                  <button
                    type="button"
                    disabled={!isIgshAdmin || busyKey === row.unit_key}
                    onClick={() => handleToggleStatus(row)}
                    className={`shrink-0 rounded-[4px] border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${badgeColor} ${
                      isIgshAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                    }`}
                  >
                    [{row.status}]
                  </button>
                </div>
              );
            })}
          </TacticalCard>
        </div>
      )}

      {subTab === 'command' && (
        <div className="space-y-3">
          <TacticalCard className="p-3.5 border-[#C5A059]/25 font-mono text-[11px] text-[#8E929B]">
            Список формируется автоматически на основании назначений в «Пульте управления» ([АСУ] Кадры).
          </TacticalCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {HIGH_COMMAND_POSTS.map((post) => {
              const liveOfficer = allProfiles.find((p) => {
                if (p.is_archived || p.department_code === 'Архив') return false;
                const pos = [p.position, p.position_title, p.role, p.duty_title, p.staff_position]
                  .filter(Boolean)
                  .join(' ')
                  .toLowerCase();
                return post.matchRoles.some((r) => pos.includes(r));
              });

              const isVacant = !liveOfficer;
              const appointedDate = liveOfficer?.rank_assigned_at || liveOfficer?.created_at;
              const formattedDate = appointedDate
                ? new Date(appointedDate).toLocaleDateString('ru-RU')
                : '—';

              return (
                <TacticalCard key={post.role} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#C5A059] font-bold flex items-center gap-1.5">
                      <Crown className="h-3.5 w-3.5" />
                      {post.dept}
                    </span>
                    <span className="text-[#8E929B]">ПОСТАНОВКА: {formattedDate}</span>
                  </div>
                  <div className="text-xs font-bold uppercase text-[#DFC07A]">{post.displayRole}</div>
                  <div className={`text-sm font-bold ${isVacant ? 'text-[#8E929B]' : 'text-[#F2F2F2]'}`}>
                    {isVacant ? 'Вакантно' : `Позывной: ${liveOfficer.callsign}`}
                  </div>
                  {!isVacant && (
                    <div className="text-xs text-[#8E929B]">
                      ФИО: {liveOfficer.game_fio || '—'} • Ник: {liveOfficer.discord_username || '—'}
                    </div>
                  )}
                </TacticalCard>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'structure' && (
        <div className="space-y-3">
          {FORMATIONS_INFO.map((f) => (
            <TacticalCard key={f.code} className="p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#C5A059]">
                {f.code === 'ИСпК' ? <Lock className="h-4 w-4 text-[#E74C3C]" /> : <Shield className="h-4 w-4" />}
                <span>
                  {f.code} — {f.title}
                </span>
              </div>
              <p className="text-xs text-[#F2F2F2] leading-relaxed">{f.desc}</p>
              <div className="rounded-[4px] bg-[#121316] px-3 py-2 text-[11px] text-[#8E929B]">
                <span className="font-mono text-[#DFC07A]">ПОРЯДОК ДОПУСКА: </span>
                {f.access}
              </div>
            </TacticalCard>
          ))}
        </div>
      )}

      {subTab === 'awards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {AWARDS_STATUTES.map((aw) => (
            <TacticalCard key={aw.title} className="p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#C5A059]">
                <Award className="h-3.5 w-3.5" />
                <span>{aw.group}</span>
              </div>
              <div className="text-sm font-bold text-[#DFC07A]">{aw.title}</div>
              <p className="text-xs text-[#8E929B] leading-relaxed">{aw.desc}</p>
            </TacticalCard>
          ))}
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-4">
          <TacticalCard className="p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059] border-b border-[#C5A059]/20 pb-2.5">
              <Calendar className="h-4 w-4" />
              <span>Памятные даты формирования 8-го ОТО</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {MEMORIAL_DATES.map((m) => (
                <div
                  key={m.event}
                  className="flex items-center gap-2.5 rounded-[4px] bg-[#121316] p-2.5 border border-white/5"
                >
                  <span className="font-mono font-bold text-[#DFC07A] shrink-0">{m.date}</span>
                  <span className="text-[#F2F2F2]">{m.event}</span>
                </div>
              ))}
            </div>
          </TacticalCard>

          <TacticalCard className="p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059] border-b border-[#C5A059]/20 pb-2.5">
              <Radio className="h-4 w-4" />
              <span>Официальные информационные и медийные ресурсы</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {MEDIA_RESOURCES.map((res) => (
                <div
                  key={res.name}
                  className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#C5A059]">
                    <span>{res.tag}</span>
                    <ExternalLink className="h-3 w-3" />
                  </div>
                  <div className="text-xs font-bold text-[#F2F2F2]">{res.name}</div>
                  <p className="text-[11px] text-[#8E929B]">{res.desc}</p>
                </div>
              ))}
            </div>
          </TacticalCard>
        </div>
      )}
    </div>
  );
}
