'use client';

import React, { useEffect, useState } from 'react';
import {
  UserCheck,
  Calendar,
  Crosshair,
  AlertTriangle,
  FileCheck2,
  Medal,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

function TacticalShoulderBoard({ rankOrder, rankName }: { rankOrder: number; rankName: string }) {
  const isGeneral = rankOrder >= 10;
  const isSeniorOfficer = rankOrder >= 8 && rankOrder <= 9;
  const isJuniorOfficer = rankOrder >= 6 && rankOrder <= 7;
  const isWarrant = rankOrder === 5;

  return (
    <div className="flex flex-col items-center justify-center rounded-[4px] border border-[#C5A059]/30 bg-[#121316] p-4">
      <svg width="64" height="128" viewBox="0 0 64 128" className="drop-shadow-md">
        <polygon
          points="14,18 32,4 50,18 54,122 10,122"
          fill="#1B1E24"
          stroke="#C5A059"
          strokeWidth="2.2"
        />
        <polygon
          points="18,21 32,9 46,21 49,117 15,117"
          fill="none"
          stroke="#C5A059"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <circle cx="32" cy="18" r="3.5" fill="#DFC07A" />

        {isJuniorOfficer && (
          <line x1="32" y1="26" x2="32" y2="115" stroke="#A63A3A" strokeWidth="2.5" />
        )}
        {isSeniorOfficer && (
          <>
            <line x1="25" y1="26" x2="25" y2="115" stroke="#A63A3A" strokeWidth="2.5" />
            <line x1="39" y1="26" x2="39" y2="115" stroke="#A63A3A" strokeWidth="2.5" />
          </>
        )}
        {isGeneral && (
          <path
            d="M20,30 L44,44 L20,58 L44,72 L20,86 L44,100 L20,112"
            fill="none"
            stroke="#C5A059"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
        )}

        {rankOrder === 2 && (
          <rect x="17" y="92" width="30" height="5" fill="#DFC07A" />
        )}
        {rankOrder === 3 && (
          <>
            <rect x="17" y="84" width="30" height="4.5" fill="#DFC07A" />
            <rect x="17" y="92" width="30" height="4.5" fill="#DFC07A" />
            <rect x="17" y="100" width="30" height="4.5" fill="#DFC07A" />
          </>
        )}
        {rankOrder === 4 && (
          <rect x="17" y="88" width="30" height="12" fill="#DFC07A" />
        )}
        {isWarrant && (
          <>
            <polygon points="32,56 34,61 39,61 35,64 36,69 32,66 28,69 29,64 25,61 30,61" fill="#DFC07A" />
            <polygon points="32,82 34,87 39,87 35,90 36,95 32,92 28,95 29,90 25,87 30,87" fill="#DFC07A" />
          </>
        )}

        {rankOrder === 6 && (
          <>
            <polygon points="23,78 25,82 29,82 26,85 27,89 23,86 19,89 20,85 17,82 21,82" fill="#DFC07A" />
            <polygon points="41,78 43,82 47,82 44,85 45,89 41,86 37,89 38,85 35,82 39,82" fill="#DFC07A" />
          </>
        )}
        {rankOrder === 7 && (
          <>
            <polygon points="32,52 34,56 38,56 35,59 36,63 32,60 28,63 29,59 26,56 30,56" fill="#DFC07A" />
            <polygon points="32,68 34,72 38,72 35,75 36,79 32,76 28,79 29,75 26,72 30,72" fill="#DFC07A" />
            <polygon points="23,86 25,90 29,90 26,93 27,97 23,94 19,97 20,93 17,90 21,90" fill="#DFC07A" />
            <polygon points="41,86 43,90 47,90 44,93 45,97 41,94 37,97 38,93 35,90 39,90" fill="#DFC07A" />
          </>
        )}
        {rankOrder === 8 && (
          <polygon points="32,66 35,72 42,72 36,76 38,83 32,79 26,83 28,76 22,72 29,72" fill="#DFC07A" />
        )}
        {rankOrder === 9 && (
          <>
            <polygon points="32,48 35,54 42,54 36,58 38,65 32,61 26,65 28,58 22,54 29,54" fill="#DFC07A" />
            <polygon points="23,78 26,84 32,84 27,88 29,94 23,90 17,94 19,88 14,84 20,84" fill="#DFC07A" />
            <polygon points="41,78 44,84 50,84 45,88 47,94 41,90 35,94 37,88 32,84 38,84" fill="#DFC07A" />
          </>
        )}
        {isGeneral && (
          <>
            <circle cx="32" cy="72" r="13" fill="none" stroke="#DFC07A" strokeDasharray="3 2" strokeWidth="1.2" />
            <polygon
              points="32,61 35,68 43,68 37,73 39,81 32,76 25,81 27,73 21,68 29,68"
              fill="#DFC07A"
            />
          </>
        )}
      </svg>

      <div className="mt-3 font-mono text-[11px] uppercase tracking-widest text-[#DFC07A]">
        РАНГ {rankOrder} // {rankName}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [rankInfo, setRankInfo] = useState<Record<string, any> | null>(null);
  const [awards, setAwards] = useState<Record<string, any>[]>([]);
  const [certificates, setCertificates] = useState<Record<string, any>[]>([]);
  const [disciplinary, setDisciplinary] = useState<Record<string, any>[]>([]);

  useEffect(() => {
    let active = true;

    async function loadMilpac() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (!prof || !active) return;
      setProfile(prof);

      const currentOrder = Number(prof.rank_id ?? 1);

      const [rankRes, awardsRes, certsRes, discRes] = await Promise.all([
        supabase.from('ranks').select('*').eq('rank_order', currentOrder).maybeSingle(),
        supabase.from('soldier_awards').select('*').eq('profile_id', prof.id),
        supabase.from('soldier_certificates').select('*').eq('profile_id', prof.id),
        supabase
          .from('disciplinary_records')
          .select('*')
          .eq('profile_id', prof.id)
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      setRankInfo(rankRes.data || null);
      setAwards(awardsRes.data || []);
      setCertificates(certsRes.data || []);
      setDisciplinary(discRes.data || []);
      setLoading(false);
    }

    loadMilpac();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="p-8 text-center font-mono text-xs uppercase tracking-widest text-[#C5A059]">
        ЗАГРУЗКА ЛИЧНОГО ДЕЛА (MILPAC)...
      </div>
    );
  }

  const rankOrder = Number(profile.rank_id ?? 1);
  const rankName = rankInfo?.name || rankInfo?.title || (rankOrder === 10 ? 'Генерал-майор' : 'Рядовой');
  const serviceNum = profile.service_number || profile.personal_number || 'ИГШ-001';
  const positionLabel =
    profile.position_title ||
    profile.position ||
    profile.vus_code ||
    (rankOrder === 10 ? 'Главнокомандующий 8-го ОТО' : 'Стрелок');
  const opsCount = Number(profile.operations_count ?? profile.ops_count ?? 0);
  const activeReprimands = disciplinary.filter(
    (d) => d.record_type === 'reprimand' && d.is_active !== false
  ).length;

  const enlistedDate = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString('ru-RU')
    : '01.01.2027';

  const daysInService = profile.created_at
    ? Math.max(0, Math.floor((Date.now() - new Date(profile.created_at).getTime()) / 86400000))
    : 0;

  return (
    <div className="space-y-5">
      <TacticalCard className="p-5 sm:p-7">
        <TacticalShoulderBoard rankOrder={rankOrder} rankName={rankName} />

        <div className="mt-5 text-center space-y-2 border-b border-[#C5A059]/20 pb-5">
          <div className="flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-widest text-[#C5A059]">
            <span>ЛИЧНЫЙ №: {serviceNum}</span>
            <span className="text-[#2ECC71]">● В СТРОЮ</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-wider text-[#F2F2F2]">
            {profile.callsign || 'СЕВЕР'}
          </h1>

          <p className="text-sm text-[#8E929B]">
            {profile.game_fio || 'Войсковой Владимир Викторович'}
          </p>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-[4px] border border-[#C5A059]/40 bg-[#1E2128] px-3 py-1 font-mono text-xs font-semibold text-[#DFC07A]">
              {rankName}
            </span>
            <span className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-1 font-mono text-xs text-[#F2F2F2]">
              {profile.department_code || 'ИГШ'}
            </span>
            {profile.attached_service && (
              <span className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-1 font-mono text-xs text-[#C5A059]">
                ПРИКОМАНДИРОВАН: {profile.attached_service}
              </span>
            )}
          </div>

          <div className="pt-2 flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#2ECC71]/35 bg-[#2ECC71]/10 px-3.5 py-1.5 font-mono text-xs text-[#2ECC71]">
              <UserCheck className="h-3.5 w-3.5" />
              <span>DISCORD: {profile.discord_id}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E929B]">
              <Calendar className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>ЗАЧИСЛЕН: {enlistedDate}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ДОЛЖНОСТЬ / ВУС
            </div>
            <div className="mt-1 font-bold text-[#F2F2F2]">{positionLabel}</div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              ВЫСЛУГА В БЛОКЕ
            </div>
            <div className="mt-1 font-bold text-[#DFC07A]">{daysInService} ДН.</div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              БОЕВЫЕ ВЫЕЗДЫ
            </div>
            <div className="mt-1 flex items-center gap-1.5 font-bold text-[#F2F2F2]">
              <Crosshair className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>{opsCount}</span>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#C5A059]/15 bg-[#121316] p-3.5">
            <div className="font-mono text-[10px] uppercase text-[#8E929B]">
              АКТИВНЫЕ ВЗЫСКАНИЯ
            </div>
            <div
              className={`mt-1 font-bold ${
                activeReprimands > 0 ? 'text-[#E74C3C]' : 'text-[#2ECC71]'
              }`}
            >
              {activeReprimands > 0 ? `${activeReprimands} АКТ.` : 'ОТСУТСТВУЮТ'}
            </div>
          </div>
        </div>
      </TacticalCard>

      <TacticalCard className="p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
          <Medal className="h-4 w-4" />
          <span>Государственные и ведомственные награды ({awards.length})</span>
        </div>
        {awards.length === 0 ? (
          <p className="mt-3 text-xs text-[#8E929B]">Наградных записей пока не внесено.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {awards.map((a) => (
              <div
                key={a.id}
                className="rounded-[4px] border border-[#C5A059]/20 bg-[#121316] p-3 text-xs"
              >
                <div className="font-bold text-[#DFC07A]">{a.title}</div>
                {a.reason && <div className="mt-0.5 text-[#8E929B]">{a.reason}</div>}
              </div>
            ))}
          </div>
        )}
      </TacticalCard>

      <TacticalCard className="p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
          <FileCheck2 className="h-4 w-4" />
          <span>Квалификация и допуски ИСИ ({certificates.length})</span>
        </div>
        {certificates.length === 0 ? (
          <p className="mt-3 text-xs text-[#8E929B]">
            Допуски к управлению и специальные сертификаты не требуются или не внесены.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {certificates.map((c) => (
              <div
                key={c.id}
                className="rounded-[4px] border border-white/10 bg-[#121316] p-3 text-xs flex items-center justify-between"
              >
                <span className="font-semibold text-[#F2F2F2]">{c.title || c.course_name}</span>
                <span className="font-mono text-[10px] text-[#2ECC71]">ПОДТВЕРЖДЕНО</span>
              </div>
            ))}
          </div>
        )}
      </TacticalCard>

      <TacticalCard className="p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
          <AlertTriangle className="h-4 w-4" />
          <span>Служебная и дисциплинарная карточка ({disciplinary.length})</span>
        </div>
        {disciplinary.length === 0 ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#8E929B]">
            <CheckCircle2 className="h-4 w-4 text-[#2ECC71]" />
            <span>Дисциплинарных нарушений не зафиксировано.</span>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {disciplinary.map((d) => (
              <div
                key={d.id}
                className="rounded-[4px] border border-white/10 bg-[#121316] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-bold ${
                      d.record_type === 'reprimand' ? 'text-[#E74C3C]' : 'text-[#2ECC71]'
                    }`}
                  >
                    {d.title}
                  </span>
                  <span className="font-mono text-[10px] text-[#8E929B]">
                    {d.created_at ? new Date(d.created_at).toLocaleDateString('ru-RU') : ''}
                  </span>
                </div>
                {d.description && <p className="mt-1 text-[#8E929B]">{d.description}</p>}
              </div>
            ))}
          </div>
        )}
      </TacticalCard>
    </div>
  );
}
