'use client';

import React, { useMemo, useState } from 'react';
import {
  Users,
  Search,
  Shield,
  Award,
  Crosshair,
  X,
  UserCheck,
  Filter,
  Building2,
} from 'lucide-react';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { RankInsigniaSvg } from '@/components/milpac/RankInsigniaSvg';

export interface RankItem {
  id: number;
  title: string;
}

interface StaffRegistryProps {
  profiles: Record<string, any>[];
  ranks: RankItem[];
}

const DEPARTMENTS = [
  { code: 'ALL', label: 'ВЕСЬ СТРОЙ' },
  { code: 'ИГШ', label: 'ИГШ (Штаб)' },
  { code: 'ИСБ', label: 'ИСБ (Безопасность)' },
  { code: 'ИСИ', label: 'ИСИ (Инструкторы)' },
  { code: 'ИСО', label: 'ИСО (Обеспечение)' },
  { code: 'ИСК', label: 'ИСК (Сухопутный)' },
  { code: 'ИВК', label: 'ИВК (Воздушный)' },
];

export function StaffRegistry({ profiles, ranks }: StaffRegistryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedSoldier, setSelectedSoldier] = useState<Record<string, any> | null>(null);

  const getRankTitle = (rankId: number) => {
    const found = ranks.find((r) => r.id === Number(rankId));
    if (found) return found.title;
    if (Number(rankId) >= 10) return 'Главнокомандующий';
    if (Number(rankId) === 0) return 'Курсант';
    return 'Военнослужащий';
  };

  const activeProfiles = useMemo(() => {
    return profiles
      .filter((p) => p.onboarding_status !== 'blacklisted')
      .sort((a, b) => Number(b.rank_id ?? 0) - Number(a.rank_id ?? 0));
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeProfiles.filter((p) => {
      const deptMatch =
        selectedDept === 'ALL' ||
        p.department_code === selectedDept ||
        p.attached_service === selectedDept;

      if (!deptMatch) return false;
      if (!q) return true;

      const haystack = [
        p.callsign,
        p.game_fio,
        p.discord_username,
        p.service_number,
        p.personal_number,
        p.vus_code,
        p.position_title,
        p.department_code,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [activeProfiles, searchQuery, selectedDept]);

  const activeDutyCount = activeProfiles.filter(
    (p) => p.onboarding_status === 'active_duty' || p.onboarding_status === 'active'
  ).length;

  const cadetsCount = activeProfiles.filter(
    (p) =>
      p.onboarding_status === 'in_training_kmb' ||
      p.onboarding_status === 'approved_rookie' ||
      Number(p.rank_id ?? 0) === 0
  ).length;

  return (
    <div className="space-y-5">
      {/* ШАПКА ШТАБНОГО РЕЕСТРА */}
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <Users className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                РАЗДЕЛ 1 // СТРОЕВОЙ УЧЁТ 8-ГО ОТО
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                Штаб и строевой реестр
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] px-3 py-1.5">
              <div className="text-[10px] text-[#8E929B]">ВСЕГО</div>
              <div className="text-sm font-bold text-[#F2F2F2]">{activeProfiles.length}</div>
            </div>
            <div className="rounded-[4px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3 py-1.5">
              <div className="text-[10px] text-[#2ECC71]">В СТРОЮ</div>
              <div className="text-sm font-bold text-[#2ECC71]">{activeDutyCount}</div>
            </div>
            <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] px-3 py-1.5">
              <div className="text-[10px] text-[#8E929B]">КУРСАНТЫ</div>
              <div className="text-sm font-bold text-[#DFC07A]">{cadetsCount}</div>
            </div>
          </div>
        </div>

        {/* ПОИСК И ФИЛЬТРЫ ПО ПОДРАЗДЕЛЕНИЯМ */}
        <div className="mt-4 space-y-3">
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E929B]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по позывному, ФИО, личному номеру или ВУС..."
              className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] pl-10 pr-4 py-2.5 text-sm text-[#F2F2F2] placeholder-[#8E929B]/60 focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <Filter className="h-3.5 w-3.5 text-[#C5A059] shrink-0 mr-1" strokeWidth={1.5} />
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.code}
                type="button"
                onClick={() => setSelectedDept(dept.code)}
                className={`shrink-0 rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  selectedDept === dept.code
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                    : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B] hover:text-[#F2F2F2]'
                }`}
              >
                {dept.label}
              </button>
            ))}
          </div>
        </div>
      </TacticalCard>

      {/* СПИСОК ЛИЧНОГО СОСТАВА */}
      {filteredProfiles.length === 0 ? (
        <TacticalCard className="p-8 text-center">
          <p className="font-mono text-xs uppercase text-[#8E929B]">
            ПО ЗАДАННЫМ ПАРАМЕТРАМ ВОЕННОСЛУЖАЩИЕ НЕ НАЙДЕНЫ
          </p>
        </TacticalCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredProfiles.map((soldier) => {
            const rankId = Number(soldier.rank_id ?? 1);
            const rankTitle = getRankTitle(rankId);
            const isActiveDuty =
              soldier.onboarding_status === 'active_duty' ||
              soldier.onboarding_status === 'active';
            const personalNumber =
              soldier.service_number ||
              soldier.personal_number ||
              soldier.military_id ||
              `8OTO-${String(soldier.id || '001').slice(0, 4).toUpperCase()}`;

            return (
              <button
                key={soldier.id}
                type="button"
                onClick={() => setSelectedSoldier(soldier)}
                className="text-left transition-transform active:scale-[0.99]"
              >
                <TacticalCard className="p-4 h-full hover:border-[#C5A059]/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-2">
                      <RankInsigniaSvg
                        rankId={rankId}
                        rankTitle={rankTitle}
                        className="w-10 h-16"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="text-[#C5A059] truncate">{personalNumber}</span>
                        <span
                          className={
                            isActiveDuty ? 'text-[#2ECC71]' : 'text-[#F39C12]'
                          }
                        >
                          {isActiveDuty ? '● В СТРОЮ' : '● КАНДИДАТ / КМБ'}
                        </span>
                      </div>

                      <div className="text-base font-bold uppercase tracking-wide text-[#F2F2F2] truncate">
                        {soldier.callsign || soldier.discord_username || 'БОЕЦ'}
                      </div>

                      <div className="text-xs text-[#8E929B] truncate">
                        {soldier.game_fio || 'ФИО не заполнено'}
                      </div>

                      <div className="pt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="rounded-[2px] border border-[#C5A059]/30 bg-[#C5A059]/10 px-2 py-0.5 text-[#DFC07A]">
                          {rankTitle}
                        </span>
                        <span className="rounded-[2px] border border-white/10 bg-[#121316] px-2 py-0.5 text-[#F2F2F2]">
                          {soldier.department_code || 'РЕЗЕРВ'}
                        </span>
                        {soldier.attached_service && (
                          <span className="rounded-[2px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-2 py-0.5 text-[#2ECC71]">
                            +{soldier.attached_service}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </TacticalCard>
              </button>
            );
          })}
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО ПРОСМОТРА КАРТОЧКИ БОЙЦА */}
      {selectedSoldier && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedSoldier(null)}
        >
          <div
            className="w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <TacticalCard className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-[4px] border border-[#C5A059]/35 bg-[#121316] p-2.5">
                    <RankInsigniaSvg
                      rankId={Number(selectedSoldier.rank_id ?? 1)}
                      rankTitle={getRankTitle(Number(selectedSoldier.rank_id ?? 1))}
                      className="w-12 h-20"
                    />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase text-[#C5A059]">
                      ЛИЧНОЕ ДЕЛО //{' '}
                      {selectedSoldier.service_number ||
                        selectedSoldier.personal_number ||
                        `8OTO-${String(selectedSoldier.id || '001').slice(0, 4).toUpperCase()}`}
                    </div>
                    <h2 className="text-xl font-bold uppercase text-[#F2F2F2]">
                      {selectedSoldier.callsign || selectedSoldier.discord_username}
                    </h2>
                    <p className="text-xs text-[#8E929B]">
                      {selectedSoldier.game_fio || 'ФИО не указано'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSoldier(null)}
                  className="rounded-[4px] border border-white/15 bg-[#121316] p-1.5 text-[#8E929B] hover:text-[#F2F2F2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
                  <div className="font-mono text-[10px] text-[#8E929B]">ЗВАНИЕ</div>
                  <div className="mt-1 font-bold text-[#DFC07A] flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>{getRankTitle(Number(selectedSoldier.rank_id ?? 1))}</span>
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
                  <div className="font-mono text-[10px] text-[#8E929B]">ПОДРАЗДЕЛЕНИЕ</div>
                  <div className="mt-1 font-bold text-[#F2F2F2] flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>{selectedSoldier.department_code || 'Не назначено'}</span>
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
                  <div className="font-mono text-[10px] text-[#8E929B]">ДОЛЖНОСТЬ / ВУС</div>
                  <div className="mt-1 font-bold text-[#F2F2F2]">
                    {selectedSoldier.position_title || selectedSoldier.vus_code || 'Стрелок'}
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
                  <div className="font-mono text-[10px] text-[#8E929B]">БОЕВЫЕ ВЫЕЗДЫ</div>
                  <div className="mt-1 font-mono font-bold text-[#F2F2F2] flex items-center gap-1.5">
                    <Crosshair className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>{Number(selectedSoldier.operations_count ?? selectedSoldier.ops_count ?? 0)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[4px] border border-[#2ECC71]/25 bg-[#121316] px-3.5 py-2.5 font-mono text-[11px] text-[#8E929B]">
                <span className="flex items-center gap-1.5 text-[#2ECC71]">
                  <UserCheck className="h-3.5 w-3.5" />
                  DISCORD ID: {selectedSoldier.discord_id || '—'}
                </span>
                <span className="flex items-center gap-1 text-[#C5A059]">
                  <Shield className="h-3.5 w-3.5" />
                  8-Й ОТО
                </span>
              </div>
            </TacticalCard>
          </div>
        </div>
      )}
    </div>
  );
}
