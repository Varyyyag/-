'use client';

import React, { useEffect, useState } from 'react';
import { MessageSquare, Send, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface TicketChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  text: string;
  created_at: string;
}

interface TicketChatBoxProps {
  table: 'reports' | 'unit_reports' | 'isb_complaints';
  recordId: string;
  initialMessages?: TicketChatMessage[];
  isClosed?: boolean;
  profile: Record<string, any>;
  roleLabel?: string;
  title?: string;
}

export function TicketChatBox({
  table,
  recordId,
  initialMessages = [],
  isClosed = false,
  profile,
  roleLabel,
  title = 'СЛУЖЕБНЫЙ ЧАТ ТИКЕТА',
}: TicketChatBoxProps) {
  const [messages, setMessages] = useState<TicketChatMessage[]>(
    Array.isArray(initialMessages) ? initialMessages : []
  );
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const computedRole =
    roleLabel ||
    (profile.department_code === 'ИГШ' || Number(profile.rank_id ?? 0) >= 9
      ? 'ИГШ'
      : profile.department_code === 'ИСБ'
      ? 'ИСБ'
      : profile.department_code
      ? `КОМАНДОВАНИЕ ${profile.department_code}`
      : 'ЗАЯВИТЕЛЬ');

  useEffect(() => {
    let active = true;

    async function syncMessages() {
      const supabase = createClient();
      const { data } = await supabase
        .from(table)
        .select('messages')
        .eq('id', recordId)
        .maybeSingle();

      if (active && Array.isArray(data?.messages)) {
        setMessages(data.messages);
      }
    }

    const interval = setInterval(syncMessages, 8000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [table, recordId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || isClosed) return;

    setSending(true);
    const supabase = createClient();

    const { data: fresh } = await supabase
      .from(table)
      .select('messages')
      .eq('id', recordId)
      .maybeSingle();

    const current: TicketChatMessage[] = Array.isArray(fresh?.messages)
      ? fresh.messages
      : messages;

    const entry: TicketChatMessage = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender_id: profile.id,
      sender_name: profile.callsign || profile.discord_username || 'Боец',
      sender_role: computedRole,
      text: clean,
      created_at: new Date().toISOString(),
    };

    const updated = [...current, entry];

    const { error } = await supabase
      .from(table)
      .update({ messages: updated })
      .eq('id', recordId);

    if (!error) {
      setMessages(updated);
      setText('');
    }
    setSending(false);
  };

  return (
    <div className="rounded-[4px] border border-white/10 bg-[#0D0F12] p-2.5 space-y-2 mt-2">
      <div className="flex items-center justify-between font-mono text-[10px] text-[#8E929B]">
        <span className="inline-flex items-center gap-1 text-[#C5A059]">
          <MessageSquare className="h-3 w-3" />
          {title} ({messages.length})
        </span>
        {isClosed ? (
          <span className="inline-flex items-center gap-1 text-[#8E929B]">
            <Lock className="h-3 w-3" /> АРХИВ (ЗАКРЫТ)
          </span>
        ) : (
          <span>АКТИВЕН</span>
        )}
      </div>

      <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
        {messages.length === 0 ? (
          <div className="text-[11px] text-[#8E929B] py-1.5 text-center">
            Переписка пуста. Используйте чат для уточнения деталей по рапорту или жалобе.
          </div>
        ) : (
          messages.map((m) => {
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
                <div className="text-[#F2F2F2] whitespace-pre-wrap break-words">{m.text}</div>
              </div>
            );
          })
        )}
      </div>

      {!isClosed && (
        <form onSubmit={handleSend} className="flex items-center gap-1.5 pt-1">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Написать в служебный тикет..."
            className="flex-1 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-2.5 py-1.5 text-xs text-[#F2F2F2]"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="shrink-0 rounded-[4px] bg-[#C5A059] px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#121316] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}
