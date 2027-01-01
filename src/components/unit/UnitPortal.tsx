'use client';
import React, { useState } from 'react';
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
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { SpecialUnitModules } from '@/components/unit/SpecialUnitModules';
interface UnitPortalProps {
profile: Record<string, any>;
allProfiles: Record<string, any>[];
initialReports: Record<string, any>[];
initialDirectives: Record<string, any>[];
initialIspkOps: Record<string, any>[];
certificates: Record<string, any>[];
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
{ title: 'Табель ОШС Сухопутного корпуса', code: 'ИСК-Т №001', desc: 'Штатная структура 15-го ОМСП, 10-го ОТП и 20-го ОАП.' },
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
{ title: 'Табель ОШС Воздушного корпуса', code: 'ИВК-Т №001', desc: 'Штатная структура 7-го ОИП, 4-го ОВП и 10-го ОВТАП.' },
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
desc: 'Внешняя и внутренняя агентурная разведка, вербовка и выявление угроз Блоку.',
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
[profile.department_code, profile.attached_service].filter(
(c): c is string => Boolean(c && ALL_UNITS.some((u) => u.code === c))
)
)
);
const [selectedUnit, setSelectedUnit] = useState(allowedCodes [0] || 'ИСК');
const [innerTab, setInnerTab] = useState<'roster' | 'reports' | 'handbook'>('roster');
const [reports, setReports] = useState(initialReports);
const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
const [busy, setBusy] = useState(false);
const [msg, setMsg] = useState<string | null>(null);
const unitMeta = ALL_UNITS.find((u) => u.code === selectedUnit) || ALL_UNITS [1];
const unitData = UNIT_DETAILS[selectedUnit] || UNIT_DETAILS['ИСК'];
const [repKind, setRepKind] = useState<'join' | 'transfer' | 'role'>('join');
const [targetSubunit, setTargetSubunit] = useState(unitData.subunits [0]?.title || '');
const [fromSubunit, setFromSubunit] = useState(unitData.subunits [0]?.title || '');
const [qualitiesOrReason, setQualitiesOrReason] = useState('');
const [hasVusAnswer, setHasVusAnswer] = useState('Да, подтверждено сертификатом ИСИ');
const isUnitCommander =
isGlobalObserver ||
(profile.department_code === selectedUnit && Number(profile.rank_id ?? 0) >= 6);
const unitMembers = allProfiles.filter(
(p) =>
p.department_code !== 'Архив' &&
(p.department_code === selectedUnit || p.attached_service === selectedUnit)
);
const currentUnitReports = reports.filter((r) => r.dept_code === selectedUnit);
const handleUnitChange = (code: string) => {
setSelectedUnit(code);
setMsg(null);
const nextDetails = UNIT_DETAILS[code];
setTargetSubunit(nextDetails?.subunits [0]?.title || '');
setFromSubunit(nextDetails?.subunits [0]?.title || '');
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
})
.select()
.single();
if (!error && data) {
setReports((prev) => [data, ...prev]);
setQualitiesOrReason('');
setMsg(kindTitle + ' отправлен командованию ' + selectedUnit + '.');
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
);};
const copyTemplate = (text: string, idx: number) => {
navigator.clipboard.writeText(text);
setCopiedIdx(idx);
setTimeout(() => setCopiedIdx(null), 2000);
};
if (allowedCodes.length === 0) {
return (
Вы ещё не зачислены в штат соединения
Подайте рапорт на вступление в разделе «Документы ➔ Рапорты и ИСБ» после получения ВУС.
);
}
return (
{allowedCodes.length > 1 && (
{ALL_UNITS.filter((u) => allowedCodes.includes(u.code)).map((u) => (
handleUnitChange(u.code)}
className={
selectedUnit === u.code
? 'shrink-0 rounded-[4px] border px-3.5 py-2 uppercase transition-colors border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
: 'shrink-0 rounded-[4px] border px-3.5 py-2 uppercase transition-colors border-[#C5A059]/25 bg-[#181A1F] text-[#DFC07A] hover:border-[#C5A059]/60'
}
>
{u.code}
))}
)}
{selectedUnit === 'ИСпК' ? (
) : (
)}
ПРИВАТНЫЙ КОНТУР // {selectedUnit}
{unitMeta.name}
ШТАТ: {unitMembers.length} ЧЕЛ.
setInnerTab('roster')}
className={
innerTab === 'roster'
? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
: 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
}
>
ШТАТ И ОТДЕЛЫ
setInnerTab('reports')}
className={
innerTab === 'reports'
? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
: 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
}
>
РАПОРТЫ ({currentUnitReports.filter((r) => r.status === 'pending').length})
setInnerTab('handbook')}
className={
innerTab === 'handbook'
? 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
: 'py-2.5 px-2 rounded-[4px] border uppercase flex items-center justify-center gap-1.5 border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
}
>
БАЗА ЗНАНИЙ
{msg && (
{msg}
)}
{innerTab === 'roster' && (
ВНУТРЕННЯЯ СТРУКТУРА И ДОЛЖНОСТИ ({selectedUnit})
{unitData.subunits.map((sub) => (
{sub.title}
{sub.desc}
ОСНОВНЫЕ ДОЛЖНОСТИ:
{sub.mainRoles}
ДОПОЛНИТЕЛЬНЫЕ РОЛИ:
{sub.extraRoles}
))}
ЛИЧНЫЙ СОСТАВ СОЕДИНЕНИЯ ({unitMembers.length})
{unitMembers.length === 0 ? (
В штате соединения {selectedUnit} пока нет зачисленных военнослужащих.
) : (
{unitMembers.map((m) => (
{m.callsign || 'Без позывного'}
{m.position || m.position_title || 'В штате'} • {m.game_fio || '—'}
{m.service_number || selectedUnit}
))}
)}
)}
{innerTab === 'reports' && (
setRepKind('join')}
className={
repKind === 'join'
? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
: 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
}
>
ВСТУПЛЕНИЕ
setRepKind('transfer')}
className={
repKind === 'transfer'
? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
: 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
}
>
ПЕРЕВОД
setRepKind('role')}
className={
repKind === 'role'
? 'py-2 rounded-[4px] border uppercase border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
: 'py-2 rounded-[4px] border uppercase border-white/10 bg-[#121316] text-[#8E929B]'
}
>
ДОЛЖНОСТЬ
{repKind === 'transfer' && (
ИЗ КАКОГО ПОДРАЗДЕЛЕНИЯ ({unitMeta.subLabel.toUpperCase()}) *
setFromSubunit(e.target.value)}
className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
>
{unitData.subunits.map((s) => (
{s.title}
))}
)}
{repKind === 'role'
? 'ЖЕЛАЕМАЯ ДОЛЖНОСТЬ (ОСНОВНАЯ / 1 ДОПОЛНИТЕЛЬНАЯ) *'
: 'ЖЕЛАЕМОЕ ПОДРАЗДЕЛЕНИЕ (' + unitMeta.subLabel.toUpperCase() + ') *'}
{repKind === 'role' ? (
setTargetSubunit(e.target.value)}
placeholder="Напр.: Медик, Оператор дронов, Командир..."
className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
/>
) : (
setTargetSubunit(e.target.value)}
className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
>
{unitData.subunits.map((s) => (
{s.title}
))}
)}
{repKind === 'transfer' ? 'ПРИЧИНА ПЕРЕВОДА *' : 'ЛИЧНОСТНЫЕ КАЧЕСТВА КАНДИДАТА *'}
setQualitiesOrReason(e.target.value)}
className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
/>
{unitData.requiresVusOnReport && repKind !== 'role' && (
ИМЕЕТСЯ ЛИ ВУС К ДАННОМУ ПОДРАЗДЕЛЕНИЮ *
setHasVusAnswer(e.target.value)}
className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
/>
)}
ОТПРАВИТЬ ВНУТРЕННИЙ РАПОРТ
ЖУРНАЛ РАПОРТОВ СОЕДИНЕНИЯ ({currentUnitReports.length})
{currentUnitReports.length === 0 ? (
Внутренних рапортов в {selectedUnit} пока нет.
) : (
currentUnitReports.map((r) => (
{r.report_kind}
{r.status === 'approved' && }
{r.status === 'rejected' && }
{r.status === 'pending' && }
{r.status === 'approved' ? 'ПРИНЯТ' : r.status === 'rejected' ? 'ОТКЛОНЁН' : 'ОЖИДАЕТ'}
{Object.entries(r.payload || {}).map(([k, v]) => (
{k}:
{String(v)}
))}
{isUnitCommander && r.status === 'pending' && (
handleReviewUnitReport(r.id, 'approved')}
className="rounded-[4px] bg-[#2ECC71] py-2 font-bold text-[#121316] uppercase"
>
ПРИНЯТЬ РАПОРТ
handleReviewUnitReport(r.id, 'rejected')}
className="rounded-[4px] border border-[#E74C3C] py-2 font-bold text-[#E74C3C] uppercase"
>
ОТКЛОНИТЬ
)}
))
)}
)}
{innerTab === 'handbook' && (
ВНУТРЕННИЕ ТАБЕЛИ И УЧЕБНЫЕ МАТЕРИАЛЫ ({selectedUnit})
{unitData.docs.map((d) => (
{d.code}
ДСП // {selectedUnit}
{d.title}
{d.desc}
))}
{selectedUnit === 'ИСБ' && (
ШАБЛОНЫ ОПОВЕЩЕНИЙ ОПС ПРИ РЕЖИМЕ РПИИ (НАЖМИТЕ ДЛЯ КОПИРОВАНИЯ)
{RPII_TEMPLATES.map((tpl, idx) => (
{tpl}
copyTemplate(tpl, idx)}
className="shrink-0 rounded-[4px] border border-[#C5A059]/40 p-1.5 text-[#DFC07A]"
>
{copiedIdx === idx ?  : }
))}
)}
{selectedUnit === 'ИСИ' && (
ЕДИНЫЙ АРХИВ УЧЕБНЫХ СЕРТИФИКАТОВ АСИ ({certificates.length})
{certificates.length === 0 ? (
Выпущенных сертификатов АСИ пока нет.
) : (
certificates.slice(0, 15).map((c) => {
const student = allProfiles.find((p) => p.id === c.profile_id);
return (
{student?.callsign || 'Курсант'} — {c.title}
АСИ-АРХИВ
);})
)}
)}
{selectedUnit === 'ИСО' && (
КРИТЕРИИ ПЕРВИЧНОГО ОТБОРА КАНДИДАТОВ (ОКО ИСО)
• Возраст от 16 лет; гражданство России / Беларуси; отсутствие в сторонних кланах Harekat 2.
• Вербовка проводится на PVE/PVP серверах по 6-этапному регламенту ОКО (запрещено принимать кандидатов, которые сами вышли на связь без рекрутинга).
)}
)}
{(selectedUnit === 'ИСпК' || selectedUnit === 'ИГШ') && (
)}
);
}
