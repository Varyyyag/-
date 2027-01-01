'use client';

import React, { useState } from 'react';
import { Shield, Lock, Radio, Terminal, AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleDiscordLogin = async () => {
    try {
      setLoading(true);
      setErrorText(null);
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'discord',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setErrorText('ОШИБКА ШЛЮЗА DISCORD OAUTH2. ПОВТОРИТЕ ПОПЫТКУ.');
        setLoading(false);
      }
    } catch {
      setErrorText('СБОЙ СОЕДИНЕНИЯ С ЦЕНТРАЛЬНЫМ УЗЛОМ АВТОРИЗАЦИИ.');
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[#C5A059]/20 bg-[#181A1F]/90 px-3 py-1.5 text-[11px] font-mono tracking-widest text-[#8E929B]">
        <Radio className="h-3.5 w-3.5 text-[#2ECC71] animate-pulse" strokeWidth={1.5} />
        <span>КОНТУР C4ISR // 8-Й ОТО «ИМПЕРСКИЙ БЛОК»</span>
      </div>

      <TacticalCard className="w-full max-w-md p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
            <Shield className="h-11 w-11 text-[#C5A059]" strokeWidth={1.5} />
            <span className="absolute -bottom-2 bg-[#181A1F] px-2 font-mono text-[10px] tracking-widest text-[#DFC07A] border border-[#C5A059]/30 rounded-[2px]">
              ИГШ-АСС
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.18em] text-[#F2F2F2]">
            АСС «СКИПЕТР»
          </h1>
          <p className="mt-1.5 text-xs uppercase tracking-widest text-[#C5A059]">
            Единый цифровой штаб Объединения
          </p>

          <div className="my-6 h-[1px] w-full bg-gradient-to-r from-transparent via-[#C5A059]/30 to-transparent" />

          <div className="w-full rounded-[4px] border border-[#C5A059]/15 bg-[#121316]/80 p-3.5 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F2F2F2]">
              <Lock className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={1.5} />
              <span>Закрытый режим доступа</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8E929B]">
              Вход выполняется исключительно по учётной записи Discord. Личные дела
              действующего состава привязываются автоматически по Discord ID.
            </p>
          </div>

          {errorText && (
            <div className="mt-4 flex w-full items-center gap-2 rounded-[4px] border border-[#E74C3C]/40 bg-[#E74C3C]/10 p-3 text-left text-xs font-mono text-[#E74C3C]">
              <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{errorText}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleDiscordLogin}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-[4px] bg-imperial-gold-grad px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#121316] shadow-[0_0_20px_rgba(197,160,89,0.2)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
          >
            <Terminal className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {loading ? 'СИНХРОНИЗАЦИЯ КОНТУРА...' : 'АВТОРИЗАЦИЯ ЧЕРЕЗ DISCORD'}
            </span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#C5A059]/15 pt-4 font-mono text-[10px] text-[#8E929B]">
          <span>УТВЕРЖДЕНО: ИГШ 8-ГО ОТО</span>
          <span>РЕД. 2027 // PWA</span>
        </div>
      </TacticalCard>
    </main>
  );
}
