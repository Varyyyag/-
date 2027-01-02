'use client';

import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Award,
  Radio,
  Save,
  Scale,
  GraduationCap,
  Upload,
  Lock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface CommandCenterProps {
  currentProfile?: Record<string, any>;
  currentUserProfile?: Record<string, any>;
  initialProfiles: Record<string, any>[];
  initialApplications: Record<string, any>[];
  ranks?: Record<string, any>[];
  initialAlert?: Record<string, any> | null;
  initialAlertStatus?: Record<string, any> | null;
  initialDisciplinary?: Record<string, any>[];
  initialComplaints?: Record<string, any>[];
  initialReports?: Record<string, any>[];
}

const DEPT_ROLES_CATALOG: Record<string, string[]> = {
  ИГШ: [
    'Главнокомандующий',
    'Начальник ИГШ',
    'Командующий ИСК',
    'Командующий ИВК',
    'Командующий ИСпК',
    'Начальник ИСБ',
    'Начальник ИСИ',
    'Начальник ИСО',
  ],
  ИСК: [
    'Стрелок',
    'Снайпер',
    'Пулеметчик',
    'Наводчик орудия ОБТ',
    'Механик-водитель ОБТ',
    'Наводчик орудия САУ',
    'Механик-водитель САУ',
    'Медик',
    'Водитель',
    'Оператор дронов',
    'Корректировщик',
    'Зенитчик',
    'Командир 15-го ОМСП',
    'Командир 10-го ОТП',
    'Командир 20-го ОАП',
  ],
  ИВК: [
    'Пилот БС',
    'Штурман БС',
    'Пилот БВ',
    'Штурман БВ',
    'Пилот ТС',
    'Регулировщик',
    'Командир 7-го ОИП',
    'Командир 4-го ОВП ИВК',
    'Командир 10-го ОВТАП',
  ],
  ИСпК: [
    'Стрелок ОСО',
    'Снайпер ОСО',
    'Пулемётчик ОСО',
    'Агент ОАО',
    'Агент ОПО',
    'Медик',
    'Зенитчик',
    'Командир ОСО «Мгла»',
    'Командир ОАО «Тьма»',
    'Командир ОПО «Культ»',
  ],
  ИСБ: [
    'Общевойсковой инспектор',
    'Стрелок-пограничник',
    'Снайпер',
    'Пулемётчик',
    'Куратор ИСК',
    'Куратор ИВК',
    'Куратор ИСпК',
    'Общевойсковой куратор',
    'Командир ОВП',
    'Командир ОВК',
    'Командир ОПС',
  ],
  ИСИ: ['Инструктор ООКС', 'Инструктор ООЛС'],
  ИСО: ['Сотрудник ОКО', 'Сотрудник ОИО', 'Начальник ОКО', 'Начальник ОИО'],
};

const POSITIONAL_AUTO_TIER: Record<string, number> = {
  Главнокомандующий: 10,
  'Начальник ИГШ': 9,
  'Командующий ИСК': 9,
  'Командующий ИВК': 9,
  'Командующий ИСпК': 9,
  'Начальник ИСБ': 9,
  'Начальник ИСИ': 9,
  'Начальник ИСО': 9,
  'Командир 15-го ОМСП': 8,
  'Командир 10-го ОТП': 8,
  'Командир 20-го ОАП': 8,
  'Командир 7-го ОИП': 8,
  'Командир 4-го ОВП ИВК': 8,
  'Командир 10-го ОВТАП': 8,
  'Командир ОСО «Мгла»': 8,
  'Командир ОАО «Тьма»': 8,
  'Командир ОПО «Культ»': 8,
  'Командир ОВП': 8,
  'Командир ОВК': 8,
  'Командир ОПС': 8,
  'Начальник ОКО': 8,
  'Начальник ОИО': 8,
};

const TACTICAL_SLOT_CODES = [
  'П-1', 'П-2', 'П-3',
  'Т-1', 'Т-2', 'Т-3', 'Т-4', 'Т-5', 'Т-6',
  'А-1', 'А-2', 'А-3', 'А-4', 'А-5', 'А-6',
  'И-1', 'И-2', 'И-3', 'И-4', 'И-5',
  'В-1', 'В-2', 'В-3', 'В-4', 'В-5',
  'ТБ-1', 'ТБ-2', 'ТБ-3', 'ТБ-4', 'ТБ-5',
  'ОСО-1', 'ОСО-2', 'ОАО-1', 'ОАО-2', 'ОПО-1',
];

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

const AWARDS_CATALOG = [
  'Медаль «Золотая звезда»',
  'Орден Мужества',
  'Знак отличия – Георгиевский крест I степени',
  'Знак отличия – Георгиевский крест II степени',
  'Знак отличия – Георгиевский крест III степени',
  'Знак отличия – Георгиевский крест IV степени',
  'Медаль «За спортивные достижения»',
  'Медаль «За противодействие шпионажу»',
  'Медаль «За поддержание правопорядка»',
  'Медаль «За противодействие интервенции»',
  'Медаль «За информационное противодействие»',
  'Медаль «За кадровое обеспечение»',
  'Медаль «За учебное обеспечение»',
];

export function CommandCenter({
  currentProfile: propCurrentProfile,
  currentUserProfile,
  initialProfiles,
  initialApplications,
  ranks = [],
  initialAlert = null,
  initialAlertStatus = null,
  initialDisciplinary = [],
  initialComplaints = [],
  initialReports = [],
}: CommandCenterProps) {
  const activeActor = propCurrentProfile || currentUserProfile || {};
  const activeAlertObj = initialAlert || initialAlertStatus || null;

  const [terminal, setTerminal] = useState<'asu' | 'asb' | 'asi' | 'alert'>('asu');
  const [asuSubTab, setAsuSubTab] = useState<'apps' | 'personnel' | 'import' | 'awards'>('personnel');
  const [asbSubTab, setAsbSubTab] = useState<'issue' | 'cases' | 'complaints'>('issue');
  const [asiSubTab, setAsiSubTab] = useState<'exam' | 'drill'>('exam');

  const [profiles, setProfiles] = useState(initialProfiles);
  const [applications, setApplications] = useState(initialApplications);
  const [disciplinaryList, setDisciplinaryList] = useState(initialDisciplinary);
  const [complaintsList, setComplaintsList] = useState(initialComplaints);
  const [reportsList, setReportsList] = useState(initialReports);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // АСУ: Кадровый приказ
  const [selectedSoldierId, setSelectedSoldierId] = useState<string>(initialProfiles[0]?.id || '');
  const selectedSoldier = useMemo(
    () => profiles.find((p) => p.id === selectedSoldierId) || null,
    [profiles, selectedSoldierId]
  );

  const [editCallsign, setEditCallsign] = useState(selectedSoldier?.callsign || '');
  const [editFio, setEditFio] = useState(selectedSoldier?.game_fio || '');
  const [editServiceNum, setEditServiceNum] = useState(
    selectedSoldier?.service_number || selectedSoldier?.personal_number || ''
  );
  const [editRankId, setEditRankId] = useState<number>(Number(selectedSoldier?.rank_id ?? 1));
  const [editDept, setEditDept] = useState(selectedSoldier?.department_code || 'ИСК');
  const [editAttached, setEditAttached] = useState(selectedSoldier?.attached_service || '');
  const [editPosition, setEditPosition] = useState(
    selectedSoldier?.position || selectedSoldier?.position_title || ''
  );
  const [editSquadUnit, setEditSquadUnit] = useState(selectedSoldier?.squad_unit || '');
  const [editOpsCount, setEditOpsCount] = useState<number>(
    Number(selectedSoldier?.operations_count ?? selectedSoldier?.ops_count ?? 0)
  );
  const [editStatus, setEditStatus] = useState(selectedSoldier?.onboarding_status || 'active_duty');
  const [editIsVrio, setEditIsVrio] = useState(Boolean(selectedSoldier?.is_vrio));

  // АСУ: Импорт из таблиц по Discord ID
  const [importDiscordId, setImportDiscordId] = useState('');
  const [importCallsign, setImportCallsign] = useState('');
  const [importFio, setImportFio] = useState('');
  const [importServiceNum, setImportServiceNum] = useState('');
  const [importDept, setImportDept] = useState('ИСК');
  const [importRankId, setImportRankId] = useState<number>(1);
  const [importPosition, setImportPosition] = useState('Стрелок');

  // АСУ: Награждение
  const [awardTitle, setAwardTitle] = useState(AWARDS_CATALOG[0]);
  const [awardReason, setAwardReason] = useState('');

  // АСБ: Выписка постановления
  const [asbTargetId, setAsbTargetId] = useState<string>(initialProfiles[0]?.id || '');
  const [asbArticle, setAsbArticle] = useState(DU_ARTICLES[0]);
  const [asbPenalty, setAsbPenalty] = useState<'warning' | 'reprimand' | 'demote'>('warning');
  const [asbWorkoff, setAsbWorkoff] = useState(WORKOFF_OPTIONS[0]);
  const [asbNarrative, setAsbNarrative] = useState('');

  // АСИ: Экзамен (КМБ / КПС / КУС) и ООЛС
  const [asiCadetId, setAsiCadetId] = useState<string>(initialProfiles[0]?.id || '');
  const [asiProgram, setAsiProgram] = useState<'КМБ' | 'КПС' | 'КУС'>('КМБ');
  const [asiTheoryScore, setAsiTheoryScore] = useState<number>(90);
  const [asiPracticeOk, setAsiPracticeOk] = useState<boolean>(true);
  const [asiAssignedVus, setAsiAssignedVus] = useState<string>(VUS_12_CATALOG[0]);
  const [asiVerdict, setAsiVerdict] = useState<'ЗАЧТЕНО' | 'ПЕРЕСДАЧА' | 'ОТЧИСЛЕН'>('ЗАЧТЕНО');

  const [drillTopic, setDrillTopic] = useState('');
  const [drillForces, setDrillForces] = useState('15-й ОМСП «Петроград»');
  const [drillRating, setDrillRating] = useState('ОТЛИЧНО');
  const [drillNotes, setDrillNotes] = useState('');

  // Режим готовности
  const [alertLevel, setAlertLevel] = useState(
    activeAlertObj?.alert_level || activeAlertObj?.status || 'ПОВСЕДНЕВНЫЙ'
  );
  const [alertMessage, setAlertMessage] = useState(activeAlertObj?.message || '');

  const isHighCommand =
    Boolean(activeActor.is_cms_admin) ||
    activeActor.department_code === 'ИГШ' ||
    Number(activeActor.rank_id ?? 0) >= 9;

  const canAccessAsb = isHighCommand || activeActor.department_code === 'ИСБ';
  const canAccessAsi =
    isHighCommand ||
    activeActor.department_code === 'ИСИ' ||
    activeActor.attached_service === 'ИСИ';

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
      setEditPosition(s.position || s.position_title || '');
      setEditSquadUnit(s.squad_unit || '');
      setEditOpsCount(Number(s.operations_count ?? s.ops_count ?? 0));
      setEditStatus(s.onboarding_status || 'active_duty');
      setEditIsVrio(Boolean(s.is_vrio));
    }
  };

  const refreshAll = async () => {
    const supabase = createClient();
    const [profRes, appRes, discRes, compRes, repRes] = await Promise.all([
      supabase.from('profiles').select('*').order('rank_id', { ascending: false }),
      supabase
        .from('rookie_applications')
        .select('*, profiles(callsign, discord_username, discord_id)')
        .order('created_at', { ascending: false }),
      supabase
        .from('disciplinary_records')
        .select('*, profiles(callsign, department_code)')
        .order('created_at', { ascending: false })
        .limit(25),
      supabase.from('isb_complaints').select('*').order('created_at', { ascending: false }).limit(25),
      supabase
        .from('reports')
        .select('*, profiles(callsign, department_code)')
        .order('created_at', { ascending: false })
        .limit(25),
    ]);
    if (profRes.data) setProfiles(profRes.data);
    if (appRes.data) setApplications(appRes.data);
    if (discRes.data) setDisciplinaryList(discRes.data);
    if (compRes.data) setComplaintsList(compRes.data);
    if (repRes.data) setReportsList(repRes.data);
  };

  // 1. АСУ: Заявки кандидатов и рапорты
  const handleApplicationDecision = async (app: Record<string, any>, decision: 'approved' | 'rejected') => {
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
      await supabase.from('profiles').update({ onboarding_status: 'rejected_screening' }).eq('id', app.profile_id);
    }

    setApplications((prev) =>
      prev.map((item) => (item.id === app.id ? { ...item, status: decision } : item))
    );


    setFeedback({
      type: 'ok',
      text: decision === 'approved' ? 'Заявка кандидата одобрена.' : 'Заявка отклонена.',
    });
    await refreshAll();
    setBusy(false);
  };

  const handleReportDecision = async (rep: Record<string, any>, decision: 'approved' | 'rejected') => {
    setBusy(true);
    const supabase = createClient();
    await supabase
      .from('reports')
      .update({ status: decision, reviewed_by: activeActor.id })
      .eq('id', rep.id);
    setFeedback({
      type: 'ok',
      text: decision === 'approved' ? 'Рапорт утверждён.' : 'Рапорт отклонён.',
    });
    await refreshAll();
    setBusy(false);
  };

  // 2. АСУ: Кадровый приказ
  const handleSavePersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId || !selectedSoldier) return;
    setBusy(true);
    setFeedback(null);

    const isCmdPost =
      editDept === 'ИГШ' ||
      editPosition.includes('Командир') ||
      editPosition.includes('Начальник');
    if (isCmdPost && editAttached === 'ИСИ') {
      setFeedback({
        type: 'err',
        text: 'Конфликт интересов (п. 4.1 ИСИ-Т №001): инструктор ИСИ не может занимать командную должность или входить в ИГШ.',
      });
      setBusy(false);
      return;
    }

    const oldRank = Number(selectedSoldier.rank_id ?? 1);
    const hasActivePenalties =
      Number(selectedSoldier.warns_count ?? 0) > 0 ||
      Number(selectedSoldier.rebukes_count ?? 0) > 0;
    if (editRankId > oldRank && hasActivePenalties && !POSITIONAL_AUTO_TIER[editPosition]) {
      setFeedback({
        type: 'err',
        text: 'Повышение звания заблокировано: у военнослужащего имеются активные взыскания ИСБ.',
      });
      setBusy(false);
      return;
    }

    const supabase = createClient();
    const payload: Record<string, any> = {
      callsign: editCallsign.trim() || null,
      game_fio: editFio.trim() || null,
      rank_id: Number(editRankId),
      department_code: editDept,
      attached_service: editAttached || null,
      onboarding_status: editStatus,
      is_vrio: editIsVrio,
    };

    if (editRankId !== oldRank) payload.rank_assigned_at = new Date().toISOString();
    if ('service_number' in selectedSoldier) payload.service_number = editServiceNum.trim() || null;
    if ('personal_number' in selectedSoldier) payload.personal_number = editServiceNum.trim() || null;
    if ('position' in selectedSoldier) payload.position = editPosition.trim() || null;
    if ('position_title' in selectedSoldier) payload.position_title = editPosition.trim() || null;
    if ('squad_unit' in selectedSoldier) payload.squad_unit = editSquadUnit.trim() || null;
    if ('operations_count' in selectedSoldier) payload.operations_count = Number(editOpsCount);
    if ('ops_count' in selectedSoldier) payload.ops_count = Number(editOpsCount);

    const { error } = await supabase.from('profiles').update(payload).eq('id', selectedSoldierId);
    if (error) {
      setFeedback({ type: 'err', text: `Ошибка приказа: ${error.message}` });
    } else {
      setFeedback({ type: 'ok', text: 'Кадровый приказ ИГШ успешно утверждён.' });
      await refreshAll();
    }
    setBusy(false);
  };

  // 3. АСУ: Мастер импорта бойца по Discord ID
  const handleImportSoldier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importDiscordId.trim() || !importCallsign.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('profiles').upsert(
      {
        discord_id: importDiscordId.trim(),
        callsign: importCallsign.trim(),
        game_fio: importFio.trim() || null,
        service_number: importServiceNum.trim() || null,
        department_code: importDept,
        rank_id: Number(importRankId),
        position: importPosition,
        onboarding_status: 'active_duty',
      },
      { onConflict: 'discord_id' }
    );

    if (error) {
      setFeedback({ type: 'err', text: `Ошибка импорта: ${error.message}` });
    } else {
      setFeedback({
        type: 'ok',
        text: `Личное дело (${importCallsign}) импортировано и привязано к Discord ID ${importDiscordId}.`,
      });
      setImportDiscordId('');
      setImportCallsign('');
      setImportFio('');
      setImportServiceNum('');
      await refreshAll();
    }
    setBusy(false);
  };

  // 4. АСУ: Награждение
  const handleIssueAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from('soldier_awards').insert({
      profile_id: selectedSoldierId,
      title: awardTitle,
      reason: awardReason.trim() || null,
      awarded_by: activeActor.id,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
    } else {
      setFeedback({ type: 'ok', text: `Награда «${awardTitle}» внесена в личное дело.` });
      setAwardReason('');
    }
    setBusy(false);
  };

  // 5. АСБ: Оформление постановления ОВП/ОВК по 25 статьям ДУ
  const handleIssuePenalty = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = profiles.find((p) => p.id === asbTargetId);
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

    setFeedback({ type: 'ok', text: `Постановление ИСБ в отношении (${target.callsign}) зарегистрировано.` });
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

  // 6. АСИ: Приём экзамена (КМБ / КПС / КУС)
  const handleProcessExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const cadet = profiles.find((p) => p.id === asiCadetId);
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

  // 7. АСИ: Отчёт ООЛС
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

  // 8. Режим боевой готовности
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

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const pendingReports = reportsList.filter((r) => r.status === 'pending');
  const currentDeptRoles = DEPT_ROLES_CATALOG[editDept] || ['Стрелок'];

  return (
    <div className="space-y-5">
      {/* ШАПКА ПУЛЬТА УПРАВЛЕНИЯ */}
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <ShieldAlert className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
              РАЗДЕЛ 3 // ТЕРМИНАЛ УПРАВЛЕНИЯ ИГШ
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
              Пульт управления (АСУ • АСБ • АСИ)
            </h1>
          </div>
        </div>

        {/* ГЛАВНЫЕ КОНТУРЫ ПУЛЬТА */}
        <div className="mt-4 grid grid-cols-4 gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setTerminal('asu');
              setFeedback(null);
            }}
            className={`py-2.5 px-2 rounded-[4px] border uppercase ${
              terminal === 'asu'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            [АСУ] КАДРЫ
          </button>

          {canAccessAsb && (
            <button
              type="button"
              onClick={() => {
                setTerminal('asb');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'asb'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              [АСБ] ИСБ
            </button>
          )}

          {canAccessAsi && (
            <button
              type="button"
              onClick={() => {
                setTerminal('asi');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'asi'
                  ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              [АСИ] ИСИ
            </button>
          )}

          {isHighCommand && (
            <button
              type="button"
              onClick={() => {
                setTerminal('alert');
                setFeedback(null);
              }}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                terminal === 'alert'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/20 text-[#E74C3C] font-bold'
                  : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
              }`}
            >
              ТРЕВОГИ
            </button>
          )}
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

      {/* ==================== КОНТУР [АСУ] ==================== */}
      {terminal === 'asu' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
            {[
              { id: 'personnel', label: 'КАДРОВЫЙ ПРИКАЗ' },
              { id: 'apps', label: `ОЧЕРЕДЬ (${pendingApps.length + pendingReports.length})` },
              { id: 'import', label: 'ИМПОРТ ПО DISCORD ID' },
              { id: 'awards', label: 'НАГРАДЫ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAsuSubTab(t.id as any)}
                className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                  asuSubTab === t.id
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                    : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {asuSubTab === 'personnel' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleSavePersonnel} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1.5">
                    ВОЕННОСЛУЖАЩИЙ
                  </label>
                  <select
                    value={selectedSoldierId}
                    onChange={(e) => handleSelectSoldier(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/30 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                  >
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callsign || 'Без позывного'} ({p.department_code || '—'} • ранг {p.rank_id ?? 0})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПОЗЫВНОЙ
                    </label>
                    <input
                      type="text"
                      value={editCallsign}
                      onChange={(e) => setEditCallsign(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ЛИЧНЫЙ НОМЕР / ЖЕТОН
                    </label>
                    <input
                      type="text"
                      value={editServiceNum}
                      onChange={(e) => setEditServiceNum(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    ИГРОВОЕ ФИО
                  </label>
                  <input
                    type="text"
                    value={editFio}
                    onChange={(e) => setEditFio(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ВОИНСКОЕ ЗВАНИЕ
                    </label>
                    <select
                      value={editRankId}
                      onChange={(e) => setEditRankId(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                    >
                      {ranks.filter((r) => Number(r.rank_order ?? r.id) > 0).length > 0 ? (
                        ranks
                          .filter((r) => Number(r.rank_order ?? r.id) > 0)
                          .map((r) => {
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
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ОРГАН / КОРПУС
                    </label>
                    <select
                      value={editDept}
                      onChange={(e) => {
                        const nextDept = e.target.value;
                        setEditDept(nextDept);
                        const rolesForDept = DEPT_ROLES_CATALOG[nextDept];
                        if (rolesForDept?.length) {
                          setEditPosition(rolesForDept[0]);
                          if (POSITIONAL_AUTO_TIER[rolesForDept[0]]) {
                            setEditRankId(POSITIONAL_AUTO_TIER[rolesForDept[0]]);
                          }
                        }
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      {['ИГШ', 'ИСпК', 'ИСК', 'ИВК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ШТАТНАЯ ДОЛЖНОСТЬ (АСУ)
                    </label>
                    <select
                      value={editPosition}
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        setEditPosition(nextRole);
                        if (POSITIONAL_AUTO_TIER[nextRole]) {
                          setEditRankId(POSITIONAL_AUTO_TIER[nextRole]);
                        }
                      }}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                    >
                      {!currentDeptRoles.includes(editPosition) && editPosition && (
                        <option value={editPosition}>{editPosition}</option>
                      )}
                      {currentDeptRoles.map((roleName) => (
                        <option key={roleName} value={roleName}>{roleName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ТАКТИЧЕСКАЯ ЕДИНИЦА (35 СЛОТОВ)
                    </label>
                    <select
                      value={editSquadUnit}
                      onChange={(e) => setEditSquadUnit(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="">[Не закреплена]</option>
                      {TACTICAL_SLOT_CODES.map((code) => (
                        <option key={code} value={code}>{code}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      ПРИКОМАНДИРОВАНИЕ
                    </label>
                    <select
                      value={editAttached}
                      onChange={(e) => setEditAttached(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="">Нет</option>
                      <option value="ИСИ">ИСИ</option>
                      <option value="ИСО">ИСО</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      БОЕВЫЕ ВЫЕЗДЫ
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editOpsCount}
                      onChange={(e) => setEditOpsCount(Number(e.target.value))}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                      СТАТУС СЛУЖБЫ
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                    >
                      <option value="active_duty">В строю (active_duty)</option>
                      <option value="in_training_kmb">Курсант КМБ</option>
                      <option value="approved_rookie">Одобрен (Ступень 2)</option>
                      <option value="pending_screening">На фильтрации</option>
                      <option value="blacklisted">Архив / ЧС</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#8E929B]">
                  <input
                    type="checkbox"
                    checked={editIsVrio}
                    onChange={(e) => setEditIsVrio(e.target.checked)}
                    className="accent-[#C5A059]"
                  />
                  <span>Временно исполняющий обязанности (ВрИО)</span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  <Save className="h-4 w-4" />
                  <span>УТВЕРДИТЬ КАДРОВЫЙ ПРИКАЗ</span>
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'apps' && (
            <div className="space-y-3">
              {pendingApps.length === 0 && pendingReports.length === 0 ? (
                <TacticalCard className="p-6 text-center font-mono text-xs text-[#8E929B]">
                  НОВЫХ ЗАЯВОК И РАПОРТОВ НЕТ
                </TacticalCard>
              ) : (
                <>
                  {pendingApps.map((app) => (
                    <TacticalCard key={app.id} className="p-5 space-y-3">
                      <div className="font-mono text-[11px] text-[#C5A059]">
                        АНКЕТА СТУПЕНИ {app.step} • {app.profiles?.discord_username || 'Кандидат'}
                      </div>
                      <div className="text-xs text-[#F2F2F2] space-y-1">
                        {app.answers &&
                          Object.entries(app.answers).map(([k, v]) => (
                            <div key={k}>
                              <span className="text-[#8E929B]">{k}:</span> {String(v)}
                            </div>
                          ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'approved')}
                          className="rounded-[4px] bg-[#2ECC71] py-2 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          ОДОБРИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApplicationDecision(app, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C]/50 py-2 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                        >
                          ОТКЛОНИТЬ
                        </button>
                      </div>
                    </TacticalCard>
                  ))}

                  {pendingReports.map((rep) => (
                    <TacticalCard key={rep.id} className="p-5 space-y-3">
                      <div className="font-mono text-[11px] text-[#DFC07A]">
                        РАПОРТ: {rep.report_type} • ОТ: {rep.profiles?.callsign || 'Боец'}
                      </div>
                      <pre className="whitespace-pre-wrap text-xs text-[#8E929B] font-sans">
                        {JSON.stringify(rep.payload, null, 2)}
                      </pre>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReportDecision(rep, 'approved')}
                          className="rounded-[4px] bg-[#2ECC71] py-2 font-mono text-xs font-bold uppercase text-[#121316]"
                        >
                          УТВЕРДИТЬ
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReportDecision(rep, 'rejected')}
                          className="rounded-[4px] border border-[#E74C3C]/50 py-2 font-mono text-xs font-bold uppercase text-[#E74C3C]"
                        >
                          ОТКЛОНИТЬ
                        </button>
                      </div>
                    </TacticalCard>
                  ))}
                </>
              )}
            </div>
          )}

          {asuSubTab === 'import' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleImportSoldier} className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
                  <Upload className="h-4 w-4" />
                  <span>Мастер импорта действующего состава по Discord ID</span>
                </div>
                <p className="text-xs text-[#8E929B]">
                  При первом входе через Discord OAuth2 аккаунт бойца автоматически привяжется к этой карточке без прохождения анкет.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={importDiscordId}
                    onChange={(e) => setImportDiscordId(e.target.value)}
                    placeholder="Discord ID (18 цифр) *"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    required
                    value={importCallsign}
                    onChange={(e) => setImportCallsign(e.target.value)}
                    placeholder="Позывной *"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={importFio}
                    onChange={(e) => setImportFio(e.target.value)}
                    placeholder="Игровое ФИО"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    value={importServiceNum}
                    onChange={(e) => setImportServiceNum(e.target.value)}
                    placeholder="Личный номер (напр. ИСК-001)"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={importDept}
                    onChange={(e) => setImportDept(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {['ИГШ', 'ИСпК', 'ИСК', 'ИВК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <select
                    value={importRankId}
                    onChange={(e) => setImportRankId(Number(e.target.value))}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                  >
                    {ranks
                      .filter((r) => Number(r.rank_order ?? r.id) > 0)
                      .map((r) => {
                        const orderVal = Number(r.rank_order ?? r.id);
                        return (
                          <option key={r.id} value={orderVal}>
                            {r.name || r.title} ({orderVal})
                          </option>
                        );
                      })}
                  </select>
                  <input
                    type="text"
                    value={importPosition}
                    onChange={(e) => setImportPosition(e.target.value)}
                    placeholder="Должность"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ИМПОРТИРОВАТЬ КАРТОЧКУ В АСУ
                </button>
              </form>
            </TacticalCard>
          )}

          {asuSubTab === 'awards' && (
            <TacticalCard className="p-5 sm:p-6">
              <form onSubmit={handleIssueAward} className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
                  <Award className="h-4 w-4" />
                  <span>Приказ о награждении (13 госнаград 8-го ОТО)</span>
                </div>
                <select
                  value={selectedSoldierId}
                  onChange={(e) => handleSelectSoldier(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.callsign || 'Боец'}</option>
                  ))}
                </select>
                <select
                  value={awardTitle}
                  onChange={(e) => setAwardTitle(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
                >
                  {AWARDS_CATALOG.map((aw) => (
                    <option key={aw} value={aw}>{aw}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={awardReason}
                  onChange={(e) => setAwardReason(e.target.value)}
                  placeholder="Основание награждения..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[4px] bg-imperial-gold-grad py-3 font-mono text-xs font-bold uppercase text-[#121316]"
                >
                  ОФОРМИТЬ ПРИКАЗ О НАГРАЖДЕНИИ
                </button>
              </form>
            </TacticalCard>
          )}
        </div>
      )}

      {/* ==================== КОНТУР [АСБ] (ИСБ) ==================== */}
      {terminal === 'asb' && canAccessAsb && (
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
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.department_code === 'ИСпК' && !isHighCommand
                        ? '[ЗАКРЫТЫЙ КОНТУР // ИСпК]'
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
                    <option key={art} value={art}>{art}</option>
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
                      <option key={w} value={w}>{w}</option>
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
            <div className="space-y-2.5">
              {complaintsList.length === 0 ? (
                <TacticalCard className="p-6 text-center font-mono text-xs text-[#8E929B]">
                  ПОСТУПИВШИХ ЖАЛОБ И АПЕЛЛЯЦИЙ НЕТ
                </TacticalCard>
              ) : (
                complaintsList.map((c) => (
                  <TacticalCard key={c.id} className="p-4 space-y-2">
                    <div className="font-mono text-[10px] text-[#F39C12] uppercase">
                      {c.complaint_type === 'appeal' ? 'АПЕЛЛЯЦИЯ (48 Ч)' : 'ЖАЛОБА В ИСБ'} • {c.du_article || ''}
                    </div>
                    <p className="text-xs text-[#F2F2F2]">{c.description}</p>
                    {c.evidence_url && (
                      <div className="font-mono text-[10px] text-[#C5A059] break-all">
                        Доказательства: {c.evidence_url}
                      </div>
                    )}
                  </TacticalCard>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== КОНТУР [АСИ] (ИСИ) ==================== */}
      {terminal === 'asi' && canAccessAsi && (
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
                  {profiles.map((p) => (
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
                      <option key={v} value={v}>{v}</option>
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
      )}

      {/* ==================== РЕЖИМ ТРЕВОГ (5 СИГНАЛОВ) ==================== */}
      {terminal === 'alert' && isHighCommand && (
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
      )}
    </div>
  );
}
