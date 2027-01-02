'use client';

import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, UserCheck, CheckCircle2, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface IsiTicketsPanelProps {
  profile: Record<string, any>;
}

export function IsiTicketsPanel({ profile }: IsiTicketsPanelProps) {
  const [tickets, setTickets] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [courseType, setCourseType] = useState<'КМБ' | 'КПС' | 'КУС'>('КМБ');
  const [desiredUnit, setDesiredUnit] = useState('ИСК');
  const [desiredVus, setDesiredVus] = useState('Пехотное подразделение');
  const [notes, setNotes] = useState('');

  const isInstructor =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    profile.department_code === 'ИСИ' ||
    profile.attached_service === 'ИСИ' ||
    Number(profile.rank_id ?? 0) >= 8;

  useEffect(() => {
    let active = true;
    async function fetchTickets() {
      const supabase = createClient();
      const query = supabase
        .from('isi_tickets')
        .select('*')
        .order('created_at', { ascending: false });

      const { data } = isInstructor
        ? await query
        : await query.eq('cadet_id', profile.id);

      if (active) {
        setTickets(data || []);
        setLoading(false);
      }
    }
    fetchTickets();
    return () => {
      active = false;
    };
  }, [isInstructor, profile.id]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const supabase = createClient();

    const { data, error } = await supabase
      .from('isi_tickets')
      .insert({
        cadet_id: profile.id,
        cadet_callsign: profile.callsign || 'Курсант',
        cadet_discord: profile.discord_username || profile.discord_id || '—',
        course_type: courseType,
        desired_unit: desiredUnit,
        desired_vus: desiredVus.trim(),
        status: 'open',
        notes: notes.trim() || null,
      })
      .select()
      .single();

    if (!error && data) {
      setTickets((prev) => [data, ...prev]);
      setNotes('');
      setMsg('Учебный тикет создан. Инструктор ИСИ примет его в течение 48 часов.');
    }
    setBusy(false);
  };

  const handleClaimTicket = async (ticketId: string) => {
    setBusy(true);
    const supabase = createClient();
    const instructorName = profile.callsign || 'Инструктор ИСИ';

    await supabase
      .from('isi_tickets')
      .update({
        instructor_id: profile.id,
        instructor_callsign: instructorName,
        status: 'assigned',
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticketId);

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, instructor_id: profile.id, instructor_callsign: instructorName, status: 'assigned' }
          : t
      )
    );
    setMsg('Тикет принят: курсант закреплён за вами.');
    setBusy(false);
  };

  const handleCompleteTicket = async (ticket: Record<string, any>) => {
    setBusy(true);
    const supabase = createClient();

    await supabase
      .from('isi_tickets')
      .update({ status: 'passed', updated_at: new Date().toISOString() })
      .eq('id', ticket.id);

    await supabase.from('soldier_certificates').insert({
      profile_id: ticket.cadet_id,
      title: `Сертификат ${ticket.course_type} — ${ticket.desired_vus || 'Базовая ВУС'}`,
      issued_by: profile.id,
    });

    if (ticket.course_type === 'КМБ') {
      await supabase
        .from('profiles')
        .update({
          rank_id: 1,
          onboarding_status: 'active_duty',
          vus_list: ticket.desired_vus ? [ticket.desired_vus] : [],
        })
        .eq('id', ticket.cadet_id);
    }

    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, status: 'passed' } : t))
    );
    setMsg(`Курс ${ticket.course_type} закрыт: сертификат выдан, статус курсанта обновлён.`);
    setBusy(false);
  };

  return (
    <TacticalCard className="p-4 sm:p-5 space-y-4 border-[#C5A059]/40">
      <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C5A059]">
          <GraduationCap className="h-4 w-4" />
          <span>УЧЕБНЫЕ ТИКЕТЫ СЕРВЕРА ИСИ (ООКС / ООЛС)</span>
        </div>
        <span className="font-mono text-[10px] text-[#8E929B]">
          АКТИВНЫХ: {tickets.filter((t) => t.status !== 'passed').length}
        </span>
      </div>

      {msg && (
        <div className="rounded-[4px] border border-[#2ECC71]/40 bg-[#2ECC71]/10 p-2.5 font-mono text-xs text-[#2ECC71]">
          {msg}
        </div>
      )}

      <form onSubmit={handleCreateTicket} className="space-y-2.5 border-b border-white/10 pb-4">
        <div className="font-mono text-[10px] uppercase text-[#DFC07A]">
          СОЗДАТЬ ТИКЕТ НА ПРОХОЖДЕНИЕ КУРСА С ИНСТРУКТОРОМ
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            value={courseType}
            onChange={(e) => setCourseType(e.target.value as 'КМБ' | 'КПС' | 'КУС')}
            className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#DFC07A]"
          >
            <option value="КМБ">Курс КМБ (Новобранец)</option>
            <option value="КПС">Курс КПС (Переподготовка ВУС)</option>
            <option value="КУС">Курс КУС (Офицерский состав)</option>
          </select>

          <select
            value={desiredUnit}
            onChange={(e) => setDesiredUnit(e.target.value)}
            className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
          >
            <option value="ИСК">Корпус: ИСК</option>
            <option value="ИВК">Корпус: ИВК</option>
            <option value="ИСБ">Служба: ИСБ</option>
          </select>

          <input
            type="text"
            required
            value={desiredVus}
            onChange={(e) => setDesiredVus(e.target.value)}
            placeholder="Желаемая ВУС *"
            className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
          />
        </div>

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Удобное время по МСК и комментарий для инструктора..."
          className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-xs text-[#F2F2F2]"
        />

        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-1.5 rounded-[4px] bg-imperial-gold-grad py-2 font-mono text-xs font-bold uppercase text-[#121316]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>ОТКРЫТЬ УЧЕБНЫЙ ТИКЕТ В ИСИ</span>
        </button>
      </form>

      {loading ? (
        <div className="text-xs font-mono text-[#8E929B]">Загрузка тикетов ИСИ...</div>
      ) : tickets.length === 0 ? (
        <div className="text-xs text-[#8E929B]">Открытых учебных тикетов пока нет.</div>
      ) : (
        <div className="space-y-2.5">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-[4px] border border-white/10 bg-[#121316] p-3.5 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-[#F2F2F2]">
                  [{t.course_type}] Курсант: <span className="text-[#DFC07A]">{t.cadet_callsign}</span> ({t.cadet_discord})
                </div>
                <span
                  className={`font-mono text-[10px] uppercase flex items-center gap-1 ${
                    t.status === 'passed'
                      ? 'text-[#2ECC71]'
                      : t.status === 'assigned'
                      ? 'text-[#DFC07A]'
                      : 'text-[#F39C12]'
                  }`}
                >
                  {t.status === 'passed' ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> ЗАЧТЕНО
                    </>
                  ) : t.status === 'assigned' ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5" /> ИНСТРУКТОР: {t.instructor_callsign}
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" /> ОЖИДАЕТ ИНСТРУКТОРА
                    </>
                  )}
                </span>
              </div>

              <div className="text-[11px] text-[#8E929B]">
                Соединение: <span className="text-[#F2F2F2]">{t.desired_unit}</span> • ВУС:{' '}
                <span className="text-[#F2F2F2]">{t.desired_vus}</span>
                {t.notes && <span> • Примечание: {t.notes}</span>}
              </div>

              {isInstructor && t.status === 'open' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleClaimTicket(t.id)}
                  className="w-full rounded-[4px] border border-[#C5A059] bg-[#C5A059]/15 py-1.5 font-mono text-[10px] font-bold uppercase text-[#DFC07A] hover:bg-[#C5A059] hover:text-[#121316]"
                >
                  ВЗЯТЬ ТИКЕТ И ЗАКРЕПИТЬ КУРСАНТА ЗА СОБОЙ
                </button>
              )}

              {isInstructor && t.status === 'assigned' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleCompleteTicket(t)}
                  className="w-full rounded-[4px] bg-[#2ECC71] py-1.5 font-mono text-[10px] font-bold uppercase text-[#121316]"
                >
                  ЗАВЕРШИТЬ КУРС ({t.course_type}) И ВЫДАТЬ СЕРТИФИКАТ + ВУС
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </TacticalCard>
  );
}
