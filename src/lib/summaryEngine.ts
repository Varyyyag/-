import { TACTICAL_SLOTS_CATALOG } from '@/lib/commandCatalogs';

export const VUS_12_WITH_DEPT: { title: string; dept: string }[] = [
  { title: 'Пехотное подразделение', dept: 'ИСК' },
  { title: 'Танковое подразделение', dept: 'ИСК' },
  { title: 'Артиллерийское подразделение', dept: 'ИСК' },
  { title: 'Истребительное подразделение', dept: 'ИВК' },
  { title: 'Вертолетное подразделение', dept: 'ИВК' },
  { title: 'Транспортное подразделение', dept: 'ИВК' },
  { title: 'Отдел силовых операций', dept: 'ИСпК' },
  { title: 'Отдел агентурных операций', dept: 'ИСпК' },
  { title: 'Отдел психологических операций', dept: 'ИСпК' },
  { title: 'Отдел военной контрразведки', dept: 'ИСБ' },
  { title: 'Отдел военной полиции', dept: 'ИСБ' },
  { title: 'Отдел пограничной службы', dept: 'ИСБ' },
];

export interface SubunitSummaryItem {
  name: string;
  dept: string;
  count: number;
  limit: number;
  status: string;
  unitCodes: string[];
}

export function getSubunitFormationStatus(
  name: string,
  count: number,
  limit: number
): string {
  if (count <= 0) {
    return name.includes('Отдел') ? 'Не укомплектован' : 'Не сформирован';
  }
  if (name.includes('15-й ОМСП')) {
    return count >= 16 ? 'Рота' : count >= 8 ? 'Взвод' : 'Отделение';
  }
  if (name.includes('10-й ОТП') || name.includes('20-й ОАП')) {
    return count >= 11 ? 'Рота' : count >= 5 ? 'Взвод' : 'Отделение';
  }
  if (name.includes('7-й ОИП') || name.includes('4-й ОВП ИВК')) {
    return count >= 9 ? 'Полк' : count >= 5 ? 'Эскадрилья' : 'Звено';
  }
  if (name.includes('10-й ОВТАП')) {
    return count >= 5 ? 'Полк' : count >= 3 ? 'Эскадрилья' : 'Звено';
  }
  if (count >= limit) return 'Укомплектован (100%)';
  return 'В строю';
}

export function buildSubunitsSummary(activeProfiles: Record<string, any>[]): SubunitSummaryItem[] {
  const countByCodes = (dept: string, codes: string[]) =>
    activeProfiles.filter(
      (p) =>
        p.department_code === dept &&
        codes.some(
          (c) =>
            p.squad_unit === c ||
            String(p.squad_unit || '').startsWith(`${c} `)
        )
    ).length;

  const countByRoleOrSub = (dept: string, keywords: string[]) =>
    activeProfiles.filter((p) => {
      const inDept = p.department_code === dept || p.attached_service === dept;
      if (!inDept) return false;
      const pos = `${p.position || ''} ${p.position_title || ''} ${p.sub_unit || ''}`.toLowerCase();
      return keywords.some((kw) => pos.includes(kw.toLowerCase()));
    }).length;

  const defs: { name: string; dept: string; limit: number; codes: string[]; keywords?: string[] }[] = [
    { name: '15-й ОМСП «Петроград»', dept: 'ИСК', limit: 30, codes: ['П-1', 'П-2', 'П-3'] },
    { name: '10-й ОТП «Славянка»', dept: 'ИСК', limit: 12, codes: ['Т-1', 'Т-2', 'Т-3', 'Т-4', 'Т-5', 'Т-6'] },
    { name: '20-й ОАП «Орнамент»', dept: 'ИСК', limit: 12, codes: ['А-1', 'А-2', 'А-3', 'А-4', 'А-5', 'А-6'] },
    { name: '7-й ОИП «Архангел»', dept: 'ИВК', limit: 10, codes: ['И-1', 'И-2', 'И-3', 'И-4', 'И-5'] },
    { name: '4-й ОВП ИВК «Фантом»', dept: 'ИВК', limit: 10, codes: ['В-1', 'В-2', 'В-3', 'В-4', 'В-5'] },
    { name: '10-й ОВТАП «Витязь»', dept: 'ИВК', limit: 5, codes: ['ТБ-1', 'ТБ-2', 'ТБ-3', 'ТБ-4', 'ТБ-5'] },
    { name: 'ОСО «Мгла»', dept: 'ИСпК', limit: 10, codes: ['ОСО-1', 'ОСО-2'] },
    { name: 'ОАО «Тьма»', dept: 'ИСпК', limit: 4, codes: ['ОАО-1', 'ОАО-2'] },
    { name: 'ОПО «Культ»', dept: 'ИСпК', limit: 2, codes: ['ОПО-1'] },
    { name: 'Отдел военной контрразведки (ОВК)', dept: 'ИСБ', limit: 5, codes: [], keywords: ['ОВК', 'куратор'] },
    { name: 'Отдел военной полиции (ОВП)', dept: 'ИСБ', limit: 6, codes: [], keywords: ['ОВП', 'инспектор'] },
    { name: 'Отдел пограничной службы (ОПС)', dept: 'ИСБ', limit: 8, codes: [], keywords: ['ОПС', 'пограничник'] },
    { name: 'Отдел обучения личного состава (ООЛС)', dept: 'ИСИ', limit: 3, codes: [], keywords: ['ООЛС'] },
    { name: 'Отдел обучения курсантского состава (ООКС)', dept: 'ИСИ', limit: 3, codes: [], keywords: ['ООКС'] },
    { name: 'Отдел кадрового обеспечения (ОКО)', dept: 'ИСО', limit: 5, codes: [], keywords: ['ОКО'] },
    { name: 'Отдел информационного обеспечения (ОИО)', dept: 'ИСО', limit: 3, codes: [], keywords: ['ОИО'] },
  ];

  return defs.map((d) => {
    const count =
      d.codes.length > 0
        ? countByCodes(d.dept, d.codes)
        : countByRoleOrSub(d.dept, d.keywords || []);
    return {
      name: d.name,
      dept: d.dept,
      count,
      limit: d.limit,
      status: getSubunitFormationStatus(d.name, count, d.limit),
      unitCodes: d.codes,
    };
  });
}

export function buildUnitLiveStatus(
  deptCode: string,
  allProfiles: Record<string, any>[]
) {
  const active = allProfiles.filter(
    (p) =>
      p.onboarding_status !== 'blacklisted' &&
      p.onboarding_status !== 'dismissed'
  );

  const primaryMembers = active.filter((p) => p.department_code === deptCode);
  const attachedMembers = active.filter((p) => p.attached_service === deptCode);
  const totalCount =
    deptCode === 'ИСИ' || deptCode === 'ИСО'
      ? attachedMembers.length + primaryMembers.length
      : primaryMembers.length;

  const deptLimits: Record<string, number> = {
    ИГШ: 8,
    ИСК: 54,
    ИВК: 25,
    ИСпК: 16,
    ИСБ: 19,
    ИСИ: 6,
    ИСО: 8,
  };

  const subunits = buildSubunitsSummary(active).filter((s) => s.dept === deptCode);
  const slots = TACTICAL_SLOTS_CATALOG.filter((sl) => sl.dept === deptCode).map((sl) => {
    const members = primaryMembers.filter(
      (p) =>
        p.squad_unit === sl.code ||
        String(p.squad_unit || '').startsWith(`${sl.code} `)
    );
    const readiness =
      members.length === 0
        ? 'В РЕЗЕРВЕ'
        : members.length >= sl.cap
        ? 'БОЕГОТОВ'
        : 'НЕПОЛНЫЙ';

    return {
      ...sl,
      members,
      readiness,
    };
  });

  return {
    deptCode,
    totalCount,
    limit: deptLimits[deptCode] || 30,
    officersCount: primaryMembers.filter((p) => Number(p.rank_id ?? 0) >= 6).length,
    subunits,
    slots,
  };
}
