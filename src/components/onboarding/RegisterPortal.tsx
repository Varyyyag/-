'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface RegisterPortalProps {
  profileId: string;
  discordUsername: string;
  existingApplication: {
    id: string;
    status: string;
    answers: Record<string, string>;
    created_at: string;
  } | null;
}

export function RegisterPortal({
  profileId,
  discordUsername,
  existingApplication,
}: RegisterPortalProps) {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<'handbook' | 'report'>('handbook');
  const [confirmed, setConfirmed] = useState(false);
  const [callsign, setCallsign] = useState('');
  const [steamId, setSteamId] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [schedule, setSchedule] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!confirmed) {
      setError('Подтвердите ознакомление со Справочником и Уставом.');
      return;
    }
    if (!callsign.trim() || !steamId.trim() || !specialty.trim() || !schedule.trim()) {
      setError('Заполните все поля рапорта.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('rookie_applications').insert({
        profile_id: profileId,
        step: 2,
        status: 'pending',
        answers: {
          discord_username: discordUsername,
          callsign: callsign.trim(),
          steam_id: steamId.trim(),
          preferred_specialty: specialty.trim(),
          training_schedule: schedule.trim(),
        },
      });

      if (insertError) throw insertError;
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка отправки рапорта.');
    } finally {
      setSubmitting(false);
    }
  };

  if (existingApplication && existingApplication.status === 'pending') {
    return (
      <div className="border border-[#C9A84C]/40 bg-[#14171D] p-6 rounded-sm space-y-3">
        <div className="inline-block bg-[#C9A84C]/15 border border-[#C9A84C]/40 px-3 py-1 text-xs font-mono uppercase text-[#C9A84C]">
          РАПОРТ ЗАРЕГИСТРИРОВАН // НА РАССМОТРЕНИИ
        </div>
        <h2 className="text-lg font-bold uppercase text-[#E8E6E1]">
          Ожидайте назначения инструктора на курс КМБ
        </h2>
        <p className="text-sm text-[#9A9890]">
          Позывной: <span className="text-[#E8E6E1] font-mono">{existingApplication.answers?.callsign || '—'}</span>. После аттестации инструктор переведёт ваш профиль в основной состав.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 bg-[#14171D] p-1.5 border border-white/10 rounded-sm">
        <button
          type="button"
          onClick={() => setTab('handbook')}
          className={`py-2.5 px-3 text-xs font-mono uppercase rounded-sm ${
            tab === 'handbook' ? 'bg-[#C9A84C] text-[#0D0F12] font-bold' : 'text-[#9A9890]'
          }`}
        >
          1. СПРАВОЧНИК БОЙЦА
        </button>
        <button
          type="button"
          onClick={() => setTab('report')}
          className={`py-2.5 px-3 text-xs font-mono uppercase rounded-sm ${
            tab === 'report' ? 'bg-[#C9A84C] text-[#0D0F12] font-bold' : 'text-[#9A9890]'
          }`}
        >
          2. РАПОРТ НА ОБУЧЕНИЕ
        </button>
      </div>

      {tab === 'handbook' ? (
        <div className="border border-white/10 bg-[#14171D] p-5 rounded-sm space-y-4 text-sm text-[#D0CEC8]">
          <div className="font-mono text-xs uppercase text-[#C9A84C]">
            ОБЯЗАТЕЛЬНЫЙ МИНИМУМ ЗНАНИЙ КАНДИДАТА 8-ГО ОТО
          </div>
          <div className="border-l-2 border-[#C9A84C] pl-3">
            <strong className="text-[#C9A84C] block text-xs font-mono uppercase">I. Субординация и радиообмен</strong>
            Обращение к старшим по званию осуществляется строго по званию или позывному. Соблюдается режим радиотишины по команде.
          </div>
          <div className="border-l-2 border-[#C9A84C] pl-3">
            <strong className="text-[#C9A84C] block text-xs font-mono uppercase">II. Дисциплина строя</strong>
            Прибытие на сбор — за 15 минут до начала выезда. О неявке необходимо заранее предупредить командира.
          </div>
          <div className="border-l-2 border-[#C9A84C] pl-3">
            <strong className="text-[#C9A84C] block text-xs font-mono uppercase">III. Порядок КМБ</strong>
            Допуск к операциям открывается после сдачи зачёта инструкторам ИСО (связь, медицина, огневая подготовка).
          </div>
          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-start gap-2 text-xs text-[#E8E6E1] cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-[#C9A84C]" />
              <span>Я изучил Справочник и обязуюсь соблюдать Устав 8-го ОТО.</span>
            </label>
            <button
              type="button"
              onClick={() => setTab('report')}
              className="bg-[#C9A84C] text-[#0D0F12] font-bold text-xs font-mono uppercase py-2.5 px-4 rounded-sm shrink-0"
            >
              ПЕРЕЙТИ К РАПОРТУ →
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="border border-[#C9A84C]/30 bg-[#14171D] p-5 rounded-sm space-y-4">
          <div className="font-mono text-xs uppercase text-[#C9A84C]">РАПОРТ НА ЗАЧИСЛЕНИЕ В КМБ</div>

          {error && (
            <div className="border border-[#A63A3A] bg-[#A63A3A]/15 px-3 py-2 text-xs text-[#E06C6C] rounded-sm">{error}</div>
          )}

          <div>
            <label className="block text-xs font-mono uppercase text-[#E8E6E1] mb-1">1. Желаемый позывной</label>
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              placeholder="Например: Гранит"
              className="w-full bg-[#0D0F12] border border-white/15 px-3 py-2 text-sm text-[#E8E6E1] rounded-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#E8E6E1] mb-1">2. SteamID64 (17 цифр)</label>
            <input
              type="text"
              value={steamId}
              onChange={(e) => setSteamId(e.target.value)}
              placeholder="76561198000000000"
              className="w-full bg-[#0D0F12] border border-white/15 px-3 py-2 text-sm font-mono text-[#E8E6E1] rounded-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#E8E6E1] mb-1">3. Желаемая специальность (ВУС)</label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Стрелок / Санинструктор / Связист"
              className="w-full bg-[#0D0F12] border border-white/15 px-3 py-2 text-sm text-[#E8E6E1] rounded-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#E8E6E1] mb-1">4. Удобное время по МСК для КМБ</label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="Будни после 19:00 МСК / выходные"
              className="w-full bg-[#0D0F12] border border-white/15 px-3 py-2 text-sm text-[#E8E6E1] rounded-sm"
              required
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-[#E8E6E1] cursor-pointer">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-[#C9A84C]" />
            <span>Подтверждаю ознакомление со Справочником бойца.</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#C9A84C] hover:bg-[#D8B85C] disabled:opacity-50 text-[#0D0F12] font-bold text-xs font-mono uppercase tracking-widest py-3 px-4 rounded-sm"
          >
            {submitting ? 'ОТПРАВКА РАПОРТА...' : 'ПОДАТЬ РАПОРТ НА ОБУЧЕНИЕ'}
          </button>
        </form>
      )}
    </div>
  );
}
