'use client';

import React, { useState } from 'react';
import { Award, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import {
  DEPT_ROLES_CATALOG,
  AWARDS_CATALOG,
  computeNextBadgeNumber,
} from '@/lib/commandCatalogs';

interface CommandAsuExtrasProps {
  mode: 'import' | 'awards';
  activeActor: Record<string, any>;
  profiles: Record<string, any>[];
  activeRoster: Record<string, any>[];
  defaultSelectedSoldierId: string;
  refreshAll: () => Promise<void>;
}

export function CommandAsuExtras({
  mode,
  activeActor,
  profiles,
  activeRoster,
  defaultSelectedSoldierId,
  refreshAll,
}: CommandAsuExtrasProps) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [importDiscordId, setImportDiscordId] = useState('');
  const [importCallsign, setImportCallsign] = useState('');
  const [importFio, setImportFio] = useState('');
  const [importDept, setImportDept] = useState('ИСК');
  const [importServiceNum, setImportServiceNum] = useState(computeNextBadgeNumber('ИСК', profiles));
  const [importRankId, setImportRankId] = useState<number>(1);
  const [importPosition, setImportPosition] = useState('Стрелок');

  const [awardTargetId, setAwardTargetId] = useState(defaultSelectedSoldierId);
  const [awardTitle, setAwardTitle] = useState(AWARDS_CATALOG[0]);
  const [awardReason, setAwardReason] = useState('');

  const handleImportSoldier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importDiscordId.trim() || !importCallsign.trim()) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const finalImportBadge =
      importServiceNum.trim() || computeNextBadgeNumber(importDept, profiles);

    const { error } = await supabase.from('profiles').upsert(
      {
        discord_id: importDiscordId.trim(),
        callsign: importCallsign.trim(),
        game_fio: importFio.trim() || null,
        service_number: finalImportBadge,
        badge_number: finalImportBadge,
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
        text: `Личное дело (${importCallsign} • жетон ${finalImportBadge}) импортировано и привязано к Discord ID ${importDiscordId}.`,
      });
      setImportDiscordId('');
      setImportCallsign('');
      setImportFio('');
      setImportServiceNum(computeNextBadgeNumber(importDept, profiles));
      await refreshAll();
    }
    setBusy(false);
  };

  const handleIssueAward = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = awardTargetId || activeRoster[0]?.id;
    if (!targetId) return;
    setBusy(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('soldier_awards').insert({
      profile_id: targetId,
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

  return (
    <div className="space-y-3">
      {feedback && (
        <div
          className={`rounded-[4px] border p-3 font-mono text-xs ${
            feedback.type === 'ok'
              ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
              : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {mode === 'import' && (
        <TacticalCard className="p-5 sm:p-6">
          <form onSubmit={handleImportSoldier} className="space-y-4">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              МАСТЕР ИМПОРТА ДЕЙСТВУЮЩЕГО СОСТАВА ПО DISCORD ID
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  DISCORD ID (17–19 ЦИФР) *
                </label>
                <input
                  type="text"
                  required
                  value={importDiscordId}
                  onChange={(e) => setImportDiscordId(e.target.value)}
                  placeholder="123456789012345678"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm font-mono text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ПОЗЫВНОЙ *
                </label>
                <input
                  type="text"
                  required
                  value={importCallsign}
                  onChange={(e) => setImportCallsign(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ИГРОВОЕ ФИО
                </label>
                <input
                  type="text"
                  value={importFio}
                  onChange={(e) => setImportFio(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ЛИЧНЫЙ № / ЖЕТОН (АВТОРАСЧЁТ)
                </label>
                <input
                  type="text"
                  readOnly
                  value={importServiceNum}
                  className="w-full rounded-[4px] border border-[#C5A059]/35 bg-[#181A1F] px-3 py-2 text-sm font-mono font-bold text-[#DFC07A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  СОЕДИНЕНИЕ
                </label>
                <select
                  value={importDept}
                  onChange={(e) => {
                    const nextD = e.target.value;
                    setImportDept(nextD);
                    setImportServiceNum(computeNextBadgeNumber(nextD, profiles));
                    const rList = DEPT_ROLES_CATALOG[nextD];
                    if (rList?.length) setImportPosition(rList[0]);
                  }}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                >
                  {['ИГШ', 'ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ЗВАНИЕ (1–10)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={importRankId}
                  onChange={(e) => setImportRankId(Number(e.target.value))}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs font-mono text-[#DFC07A]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  ДОЛЖНОСТЬ
                </label>
                <select
                  value={importPosition}
                  onChange={(e) => setImportPosition(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
                >
                  {(DEPT_ROLES_CATALOG[importDept] || ['Стрелок']).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Upload className="h-4 w-4" />
              <span>ИМПОРТИРОВАТЬ ЛИЧНОЕ ДЕЛО</span>
            </button>
          </form>
        </TacticalCard>
      )}

      {mode === 'awards' && (
        <TacticalCard className="p-5 sm:p-6">
          <form onSubmit={handleIssueAward} className="space-y-4">
            <div className="font-mono text-xs uppercase text-[#C5A059]">
              НАГРАЖДЕНИЕ ВОЕННОСЛУЖАЩЕГО (13 ГОСНАГРАД 8-ГО ОТО)
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                НАГРАЖДАЕМЫЙ БОЕЦ
              </label>
              <select
                value={awardTargetId}
                onChange={(e) => setAwardTargetId(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#F2F2F2]"
              >
                {activeRoster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.callsign || 'Боец'} ({p.department_code || 'Резерв'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                ГОСУДАРСТВЕННАЯ ИЛИ ВЕДОМСТВЕННАЯ НАГРАДА
              </label>
              <select
                value={awardTitle}
                onChange={(e) => setAwardTitle(e.target.value)}
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2.5 text-sm text-[#DFC07A]"
              >
                {AWARDS_CATALOG.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                ОСНОВАНИЕ / НОМЕР ПРИКАЗА ИГШ
              </label>
              <input
                type="text"
                value={awardReason}
                onChange={(e) => setAwardReason(e.target.value)}
                placeholder="Напр.: Приказ ИГШ №014 за проявленное мужество"
                className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Award className="h-4 w-4" />
              <span>ВРУЧИТЬ НАГРАДУ В ЛИЧНОЕ ДЕЛО</span>
            </button>
          </form>
        </TacticalCard>
      )}
    </div>
  );
}
