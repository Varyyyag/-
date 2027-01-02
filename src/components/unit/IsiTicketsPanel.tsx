'use client';

import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Plus,
  UserCheck,
  CheckCircle2,
  Clock,
  Send,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface IsiTicketsPanelProps {
  profile: Record<string, any>;
}

interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  text: string;
  created_at: string;
}

export function IsiTicketsPanel({ profile }: IsiTicketsPanelProps) {
  const [tickets, setTickets] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [courseType, setCourseType] = useState<'КМБ' | 'КПС' | 'КУС'>('КМБ');
  const [desiredUnit, setDesiredUnit] = useState('ИСК');
  const [desiredVus, setDesiredVus] = useState('Пехотное подразделение');
  const [notes, setNotes] = useState('');

  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});

  const isInstructor =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    profile.department_code === 'ИСИ' ||
    profile.attached_service === 'ИСИ' ||
    Number(profile.rank_id ?? 0) >= 8;

  const isCadetOnly = profile.onboarding_status === 'in_training_kmb' && !isInstructor;

  const loadTickets = async () => {
    const supabase = createClient();
    const query = supabase
      .from('isi_tickets')
      .select('*')
      .order('created_at', { ascending: false });

    const { data } = isInstructor
      ? await query
      : await query.eq('cadet_id', profile.id);

    setTickets(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadTickets();
    const timer = setInterval(loadTickets, 8000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInstructor, profile.id]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const supabase = createClient();

    const firstMsg: ChatMessage[] = notes.trim()
      ? [
          {
            id: String(Date.now()),
            sender_id: profile.id,
            sender_name: profile.callsign || 'Курсант',
            sender_role: 'КУРСАНТ',
            text: `Заявка на курс ${courseType} (${desiredUnit} • ${desiredVus.trim()}). Комментарий: ${notes.trim()}`,
            created_at: new Date().toISOString(),
          },
        ]
      : [];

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
        messages: firstMsg,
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

  const handleClaimTicket = async (ticket: Record<string, any>) => {
    setBusy(true);
    const supabase = createClient();
    const instructorName = profile.callsign || 'Инструктор ИСИ';
    const instructorDiscord = profile.discord_username || profile.discord_id || '—';

    const existingMsgs: ChatMessage[] = Array.isArray(ticket.messages) ? ticket.messages : [];
    const sysMsg: ChatMessage = {
      id: String(Date.now()),
      sender_id: profile.id,
      sender_name: instructorName,
      sender_role: 'ИНСТРУКТОР ИСИ',
      text: `Тикет принят в работу. Курсант закреплён за инструктором ${instructorName} (Discord: ${instructorDiscord}).`,
      created_at: new Date().toISOString(),
    };

    const nextMsgs = [...existingMsgs, sysMsg];

    await supabase
      .from('isi_tickets')
      .update({
        instructor_id: profile.id,
        instructor_callsign: instructorName,
        instructor_discord: instructorDiscord,
        status: 'assigned',
        messages: nextMsgs,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticket.id
          ? {
              ...t,
              instructor_id: profile.id,
              instructor_callsign: instructorName,
              instructor_discord: instructorDiscord,
              status: 'assigned',
              messages: nextMsgs,
            }
          : t
      )
    );
    setMsg('Тикет принят: открыт учебный чат с курсантом.');
    setBusy(false);
  };

  const handleSendChatMessage = async (e: React.FormEvent, ticket: Record<string, any>) => {
    e.preventDefault();
    const text = (chatInputs[ticket.id] || '').trim();
    if (!text) return;

    setBusy(true);
    const supabase = createClient();

    const { data: fresh } = await supabase
      .from('isi_tickets')
      .select('messages')
      .eq('id', ticket.id)
      .maybeSingle();

    const currentMsgs: ChatMessage[] = Array.isArray(fresh?.messages)
      ? fresh.messages
      : Array.isArray(ticket.messages)
      ? ticket.messages
      : [];

    const newMsg: ChatMessage = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender_id: profile.id,
      sender_name: profile.callsign || profile.discord_username || 'Боец',
      sender_role: isInstructor ? 'ИНСТРУКТОР ИСИ' : 'КУРСАНТ',
      text,
      created_at: new Date().toISOString(),
    };

    const nextMsgs = [...currentMsgs, newMsg];

    await supabase
      .from('isi_tickets')
      .update({
        messages: nextMsgs,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);

    setChatInputs((prev) => ({ ...prev, [ticket.id]: '' }));
    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, messages: nextMsgs } : t))
    );
    setBusy(false);
  };

  const handleCompleteTicket = async (ticket: Record<string, any>) => {
    setBusy(true);
    const supabase = createClient();

    const existingMsgs: ChatMessage[] = Array.isArray(ticket.messages) ? ticket.messages : [];
    const closeMsg: ChatMessage = {
      id: String(Date.now()),
      sender_id: profile.id,
      sender_name: profile.callsign || 'Инструктор ИСИ',
      sender_role: 'ИНСТРУКТОР ИСИ',
      text: `Курс ${ticket.course_type} успешно завершён. Выдан сертификат и ВУС «${ticket.desired_vus}». Чат закрыт.`,
      created_at: new Date().toISOString(),
    };
    const nextMsgs = [...existingMsgs, closeMsg];

    await supabase
      .from('isi_tickets')
      .update({
        status: 'passed',
        messages: nextMsgs,
        updated_at: new Date().toISOString(),
      })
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
      prev.map((t) =>
        t.id === ticket.id ? { ...t, status: 'passed', messages: nextMsgs } : t
      )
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

      {/* Форма создания нового тикета */}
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
            {!isCadetOnly && <option value="КПС">Курс КПС (Переподготовка ВУС)</option>}
            {!isCadetOnly && <option value="КУС">Курс КУС (Офицерский состав)</option>}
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

      {/* Список тикетов с встроенным чатом */}
      {loading ? (
        <div className="text-xs font-mono text-[#8E929B]">Загрузка тикетов ИСИ...</div>
      ) : tickets.length === 0 ? (
        <div className="text-xs text-[#8E929B]">Открытых учебных тикетов пока нет.</div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => {
            const chatMessages: ChatMessage[] = Array.isArray(t.messages) ? t.messages : [];
            const isClosed = t.status === 'passed';

            return (
              <div
                key={t.id}
                className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3.5 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="font-bold text-[#F2F2F2]">
                    [{t.course_type}] Курсант:{' '}
                    <span className="text-[#DFC07A]">{t.cadet_callsign}</span>
                  </div>
                  <span
                    className={`font-mono text-[10px] uppercase flex items-center gap-1 ${
                      isClosed
                        ? 'text-[#2ECC71]'
                        : t.status === 'assigned'
                        ? 'text-[#DFC07A]'
                        : 'text-[#F39C12]'
                    }`}
                  >
                    {isClosed ? (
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

                {/* Карточка параметров и Discord-контактов для голоса */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E929B]">
                  <div>
                    Соединение: <span className="text-[#F2F2F2]">{t.desired_unit}</span> • ВУС:{' '}
                    <span className="text-[#F2F2F2]">{t.desired_vus}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {t.cadet_discord && t.cadet_discord !== '—' && (
                      <button
                        type="button"
                        onClick={() => copyText(t.cadet_discord, `c_${t.id}`)}
                        className="inline-flex items-center gap-1 rounded-[4px] border border-white/15 bg-[#181A1F] px-2 py-0.5 font-mono text-[10px] text-[#DFC07A]"
                        title="Скопировать Discord курсанта"
                      >
                        <span>DS курсанта: {t.cadet_discord}</span>
                        {copiedKey === `c_${t.id}` ? (
                          <Check className="h-3 w-3 text-[#2ECC71]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}

                    {t.instructor_discord && t.instructor_discord !== '—' && (
                      <button
                        type="button"
                        onClick={() => copyText(t.instructor_discord, `i_${t.id}`)}
                        className="inline-flex items-center gap-1 rounded-[4px] border border-[#C5A059]/30 bg-[#181A1F] px-2 py-0.5 font-mono text-[10px] text-[#C5A059]"
                        title="Скопировать Discord инструктора"
                      >
                        <span>DS инструктора: {t.instructor_discord}</span>
                        {copiedKey === `i_${t.id}` ? (
                          <Check className="h-3 w-3 text-[#2ECC71]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Встроенный временный чат тикета */}
                <div className="rounded-[4px] border border-white/10 bg-[#0D0F12] p-2.5 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#8E929B]">
                    <span className="inline-flex items-center gap-1 text-[#C5A059]">
                      <MessageSquare className="h-3 w-3" />
                      УЧЕБНЫЙ ЧАТ ТИКЕТА ({chatMessages.length})
                    </span>
                    <span>{isClosed ? 'АРХИВ (ЗАКРЫТ)' : 'ОБНОВЛЯЕТСЯ АВТОМАТИЧЕСКИ'}</span>
                  </div>

                  <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                    {chatMessages.length === 0 ? (
                      <div className="text-[11px] text-[#8E929B] py-2 text-center">
                        Сообщений пока нет. Напишите сюда для согласования времени занятия.
                      </div>
                    ) : (
                      chatMessages.map((m) => {
                        const isMine = m.sender_id === profile.id;
                        return (
                          <div
                            key={m.id}
                            className={`rounded-[4px] p-2 text-[11px] ${
                              isMine
                                ? 'bg-[#1E2128] border border-[#C5A059]/25 ml-4'
                                : 'bg-[#181A1F] border border-white/10 mr-4'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 font-mono text-[9px] text-[#8E929B] mb-0.5">
                              <span className="text-[#DFC07A] font-bold">
                                {m.sender_name} [{m.sender_role}]
                              </span>
                              <span>
                                {new Date(m.created_at).toLocaleTimeString('ru-RU', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-[#F2F2F2] whitespace-pre-wrap break-words">
                              {m.text}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {!isClosed && (
                    <form
                      onSubmit={(e) => handleSendChatMessage(e, t)}
                      className="flex items-center gap-1.5 pt-1"
                    >
                      <input
                        type="text"
                        value={chatInputs[t.id] || ''}
                        onChange={(e) =>
                          setChatInputs((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        placeholder="Сообщение в тикет..."
                        className="flex-1 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-2.5 py-1.5 text-xs text-[#F2F2F2]"
                      />
                      <button
                        type="submit"
                        disabled={busy || !(chatInputs[t.id] || '').trim()}
                        className="shrink-0 rounded-[4px] bg-[#C5A059] px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#121316] disabled:opacity-40"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  )}
                </div>

                {/* Кнопки управления тикетом для инструктора */}
                {isInstructor && t.status === 'open' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleClaimTicket(t)}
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
            );
          })}
        </div>
      )}
    </TacticalCard>
  );
}
