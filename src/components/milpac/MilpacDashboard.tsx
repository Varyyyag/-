'use client';

import React, { useState } from 'react';
import {
  Shield,
  Award,
  Medal,
  GraduationCap,
  FileWarning,
  TrendingUp,
  CheckCircle2,
  Clock,
  UserCheck,
  Crosshair,
  Calendar,
} from 'lucide-react';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { RankInsigniaSvg } from './RankInsigniaSvg';

export interface RankInfo {
  id: number;
  title: string;
  min_days_in_rank?: number;
  min_ops_count?: number;
}

interface MilpacDashboardProps {
  profile: Record<string, any>;
  ranks: RankInfo[];
  awards: Record<string, any>[];
  certificates: Record<string, any>[];
  disciplinary: Record<string, any>[];
}

export function MilpacDashboard({
  profile,
  ranks,
  awards,
  certificates,
  disciplinary,
}: MilpacDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'awards' | 'history'>('overview');

  const currentRankId = Number(profile.rank_id ?? 1);
  const currentRank =
    ranks.find((r) => r.id === currentRankId) || {
      id: currentRankId,
      title: currentRankId >= 10 ? 'Главнокомандующий' : 'Военнослужащий',
      min_days_in_rank: 0,
      min_ops_count: 0,
    };

  const nextRank = ranks.find((r) => r.id === currentRankId + 1) || null;

  // Расчёт выслуги в строю и в текущем звании
  const joinedDate = profile.enlisted_at || profile.created_at;
  const rankAssignedDate = profile.rank_updated_at || joinedDate;

  const totalServiceDays = joinedDate
    ? Math.max(0, Math.floor((Date.now() - new Date(joinedDate).getTime()) / 86400000))
    : 0;

  const daysInCurrentRank = rankAssignedDate
    ? Math.max(0, Math.floor((Date.now() - new Date(rankAssignedDate).getTime()) / 86400000))
    : 0;

  const opsCount = Number(profile.operations_count ?? profile.ops_count ?? 0);
  const requiredDays = Number(nextRank?.min_days_in_rank ?? 14);
  const requiredOps = Number(nextRank?.min_ops_count ?? 3);

  const daysProgress =
    nextRank && requiredDays > 0
      ? Math.min(100, Math.round((daysInCurrentRank / requiredDays) * 100))
      : 100;

  const opsProgress =
    nextRank && requiredOps > 0
      ? Math.min(100, Math.round((opsCount / requiredOps) * 100))
      : 100;

  const activeReprimands = disciplinary.filter(
    (d) =>
      (d.record_type === 'reprimand' || d.type === 'reprimand' || d.severity === 'penalty') &&
      d.is_active !== false
  );

  const personalNumber =
    profile.service_number ||
    profile.personal_number ||
    profile.military_id ||
    `8OTO-${String(profile.id || '001').slice(0, 4).toUpperCase()}`;

  return (
    <div className="space-y-5">
      {/* ШАПКА ЛИЧНОГО ДЕЛА (MILPAC HEADER) */}
      <TacticalCard className="p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 border-b border-[#C5A059]/20 pb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="rounded-[4px] border border-[#C5A059]/35 bg-[#121316] p-3">
              <RankInsigniaSvg
                rankId={currentRankId}
                rankTitle={currentRank.title}
                className="w-16 h-28"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 font-mono text-xs uppercase tracking-widest text-[#C5A059]">
                <span>ЛИЧНЫЙ №: {personalNumber}</span>
                <span className="text-[#2ECC71]">● В СТРОЮ</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                {profile.callsign || profile.discord_username || 'БОЕЦ'}
              </h1>

              <p className="text-sm text-[#8E929B]">
                {profile.game_fio || 'ФИО не указано в карточке'}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="rounded-[4px] border border-[#C5A059]/40 bg-[#C5A059]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#DFC07A]">
                  {currentRank.title}
                </span>
                <span className="rounded-[4px] border border-white/10 bg-[#121316] px-2.5 py-1 font-mono text-xs text-[#F2F2F2]">
                  {profile.department_code || 'ИСК'}
                </span>
                {profile.attached_service && (
                  <span className="rounded-[4px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-2.5 py-1 font-mono text-xs text-[#2ECC71]">
                    ПРИКОМАНДИРОВАН: {profile.attached_service}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-end gap-2 shrink-0">
            <div className="rounded-[4px] border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3 py-1.5 font-mono text-[11px] text-[#2ECC71] flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>DISCORD: {profile.discord_id || 'ПРИВЯЗАН'}</span>
            </div>
            {joinedDate && (
              <div className="font-mono text-[11px] text-[#8E929B] flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={1.5} />
                <span>
                  ЗАЧИСЛЕН: {new Date(joinedDate).toLocaleDateString('ru-RU')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* КЛЮЧЕВЫЕ ПОКАЗАТЕЛИ СЛУЖБЫ */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ДОЛЖНОСТЬ / ВУС
            </div>
            <div className="mt-1 font-bold text-[#F2F2F2] truncate">
              {profile.position_title || profile.vus_code || 'Стрелок'}
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ВЫСЛУГА В БЛОКЕ
            </div>
            <div className="mt-1 font-mono font-bold text-[#DFC07A]">
              {totalServiceDays} ДН.
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              БОЕВЫЕ ВЫЕЗДЫ
            </div>
            <div className="mt-1 font-mono font-bold text-[#F2F2F2] flex items-center gap-1.5">
              <Crosshair className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={1.5} />
              <span>{opsCount}</span>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              АКТИВНЫЕ ВЗЫСКАНИЯ
            </div>
            <div
              className={`mt-1 font-mono font-bold ${
                activeReprimands.length > 0 ? 'text-[#E74C3C]' : 'text-[#2ECC71]'
              }`}
            >
              {activeReprimands.length === 0
                ? 'ОТСУТСТВУЮТ'
                : `${activeReprimands.length} ШТ.`}
            </div>
          </div>
        </div>

        {/* ПЕРЕКЛЮЧАТЕЛЬ ВКЛАДОК MILPAC */}
        <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#C5A059]/20 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase tracking-wider transition-colors ${
              activeTab === 'overview'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B] hover:text-[#F2F2F2]'
            }`}
          >
            КАРЬЕРА И ВЫСЛУГА
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('awards')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase tracking-wider transition-colors ${
              activeTab === 'awards'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B] hover:text-[#F2F2F2]'
            }`}
          >
            НАГРАДЫ ({awards.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-2.5 px-2 rounded-[4px] border font-mono text-[11px] uppercase tracking-wider transition-colors ${
              activeTab === 'history'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B] hover:text-[#F2F2F2]'
            }`}
          >
            ДИСЦИПЛИНА ({disciplinary.length})
          </button>
        </div>
      </TacticalCard>

      {/* ВКЛАДКА 1: ТРЕКЕР КАРЬЕРНОГО РОСТА И ДОПУСКОВ ИСИ */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <TacticalCard className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#C5A059]/20 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059]">
                <TrendingUp className="h-4 w-4" strokeWidth={1.5} />
                <span>Трекер выслуги и присвоения очередного звания</span>
              </div>
              <span className="font-mono text-[11px] text-[#8E929B]">
                СТУПЕНЬ {currentRankId} / 10
              </span>
            </div>

            {nextRank ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8E929B]">СЛЕДУЮЩЕЕ ЗВАНИЕ ПО ШТАТУ:</span>
                  <span className="font-mono font-bold text-[#DFC07A]">
                    {nextRank.title} (РАНГ {nextRank.id})
                  </span>
                </div>

                {/* Прогресс по сроку выслуги */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[#8E929B]">ВЫСЛУГА В ТЕКУЩЕМ ЗВАНИИ</span>
                    <span className="text-[#F2F2F2]">
                      {daysInCurrentRank} / {requiredDays} ДН. ({daysProgress}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[#121316] border border-[#C5A059]/20">
                    <div
                      className="h-full bg-imperial-gold-grad transition-all"
                      style={{ width: `${daysProgress}%` }}
                    />
                  </div>
                </div>

                {/* Прогресс по боевым операциям */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[#8E929B]">УЧАСТИЕ В ОПЕРАЦИЯХ / ВЫЕЗДАХ</span>
                    <span className="text-[#F2F2F2]">
                      {opsCount} / {requiredOps} ({opsProgress}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[#121316] border border-[#C5A059]/20">
                    <div
                      className="h-full bg-[#2ECC71] transition-all"
                      style={{ width: `${opsProgress}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3 text-xs flex items-center gap-2">
                  {daysProgress >= 100 &&
                  opsProgress >= 100 &&
                  activeReprimands.length === 0 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[#2ECC71] shrink-0" />
                      <span className="text-[#2ECC71]">
                        Нормативы выполнены. Кандидат представлен к присвоению звания «{nextRank.title}».
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-[#C5A059] shrink-0" />
                      <span className="text-[#8E929B]">
                        Для представления к званию «{nextRank.title}» необходимо выполнить нормативы выслуги и не иметь действующих взысканий.
                      </span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-[4px] border border-[#C5A059]/30 bg-[#121316] p-4 text-xs text-[#DFC07A] flex items-center gap-2.5">
                <Shield className="h-5 w-5 text-[#C5A059] shrink-0" />
                <span>
                  Достигнута высшая ступень воинской иерархии 8-го ОТО «Имперский блок» (Ранг 10).
                </span>
              </div>
            )}
          </TacticalCard>

          {/* СЕРТИФИКАТЫ И КВАЛИФИКАЦИИ ИСИ */}
          <TacticalCard className="p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
              <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
              <span>Квалификационные сертификаты и допуски ИСИ</span>
            </div>

            {certificates.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {certificates.map((cert, idx) => (
                  <div
                    key={cert.id || idx}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3.5 space-y-1"
                  >
                    <div className="font-mono text-[10px] uppercase text-[#2ECC71]">
                      ДОПУСК ПОДТВЕРЖДЁН
                    </div>
                    <div className="text-xs font-bold text-[#F2F2F2]">
                      {cert.title || cert.course_name || 'Квалификация ИСИ'}
                    </div>
                    {cert.issued_at && (
                      <div className="font-mono text-[10px] text-[#8E929B]">
                        Выдан: {new Date(cert.issued_at).toLocaleDateString('ru-RU')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[4px] border border-white/10 bg-[#121316] p-4 text-xs text-[#8E929B]">
                Базовый допуск: <span className="text-[#F2F2F2] font-mono">{profile.vus_code || 'Общевойсковой'}</span>. Дополнительные сертификаты инструкторского корпуса (ИСИ) пока не внесены в реестр.
              </div>
            )}
          </TacticalCard>
        </div>
      )}

      {/* ВКЛАДКА 2: ГОСУДАРСТВЕННЫЕ И ВЕДОМСТВЕННЫЕ НАГРАДЫ */}
      {activeTab === 'awards' && (
        <TacticalCard className="p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
            <Medal className="h-4 w-4" strokeWidth={1.5} />
            <span>Ордена, медали и нагрудные знаки отличия</span>
          </div>

          {awards.length > 0 ? (
            <div className="mt-4 space-y-3">
              {awards.map((award, idx) => (
                <div
                  key={award.id || idx}
                  className="flex items-start gap-3.5 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#1E2128]">
                    <Award className="h-5 w-5 text-[#C5A059]" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase text-[#DFC07A]">
                      {award.title || award.award_name || 'Награда 8-го ОТО'}
                    </div>
                    {award.reason && (
                      <p className="text-xs text-[#8E929B]">{award.reason}</p>
                    )}
                    {award.awarded_at && (
                      <div className="font-mono text-[10px] text-[#6E6C65]">
                        Приказ от {new Date(award.awarded_at).toLocaleDateString('ru-RU')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-[4px] border border-white/10 bg-[#121316] p-5 text-center text-xs text-[#8E929B]">
              В личном деле пока нет зарегистрированных наград. Награждения вносятся приказами ИГШ через Пульт управления.
            </div>
          )}
        </TacticalCard>
      )}

      {/* ВКЛАДКА 3: ДИСЦИПЛИНАРНЫЙ ЖУРНАЛ */}
      {activeTab === 'history' && (
        <TacticalCard className="p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
            <FileWarning className="h-4 w-4" strokeWidth={1.5} />
            <span>Дисциплинарный журнал и поощрения</span>
          </div>

          {disciplinary.length > 0 ? (
            <div className="mt-4 space-y-3">
              {disciplinary.map((rec, idx) => {
                const isPenalty =
                  rec.record_type === 'reprimand' ||
                  rec.type === 'reprimand' ||
                  rec.severity === 'penalty';

                return (
                  <div
                    key={rec.id || idx}
                    className={`rounded-[4px] border p-4 space-y-1.5 ${
                      isPenalty
                        ? 'border-[#E74C3C]/35 bg-[#E74C3C]/5'
                        : 'border-[#2ECC71]/35 bg-[#2ECC71]/5'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span
                        className={
                          isPenalty
                            ? 'text-[#E74C3C] font-bold'
                            : 'text-[#2ECC71] font-bold'
                        }
                      >
                        {isPenalty ? 'ВЗЫСКАНИЕ' : 'ПООЩРЕНИЕ'}
                      </span>
                      {rec.created_at && (
                        <span className="text-[#8E929B]">
                          {new Date(rec.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-[#F2F2F2]">
                      {rec.title || rec.reason || 'Запись в служебной карточке'}
                    </div>
                    {rec.description && (
                      <p className="text-xs text-[#8E929B]">{rec.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-[4px] border border-white/10 bg-[#121316] p-5 text-center text-xs text-[#8E929B]">
              Дисциплинарных взысканий и замечаний не зафиксировано. Безупречная служба.
            </div>
          )}
        </TacticalCard>
      )}
    </div>
  );
}
