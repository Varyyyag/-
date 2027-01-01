'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface ScreeningFormProps {
  profileId: string;
  discordUsername: string;
}

export function ScreeningForm({
  profileId,
  discordUsername,
}: ScreeningFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [age, setAge] = useState('');
  const [armaExperience, setArmaExperience] = useState('');
  const [previousUnits, setPreviousUnits] = useState('');
  const [timezoneAndSchedule, setTimezoneAndSchedule] = useState('');
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !age.trim() ||
      !armaExperience.trim() ||
      !previousUnits.trim() ||
      !timezoneAndSchedule.trim() ||
      !motivation.trim()
    ) {
      setError('Заполните все 5 обязательных пунктов первичной анкеты.');
      return;
    }

    setSubmitting(true);

    try {
      const { error: insertError } = await supabase
        .from('rookie_applications')
        .insert({
          profile_id: profileId,
          step: 1,
          status: 'pending',
          answers: {
            discord_username: discordUsername,
            age: age.trim(),
            arma_experience: armaExperience.trim(),
            previous_units: previousUnits.trim(),
            timezone_and_schedule: timezoneAndSchedule.trim(),
            motivation: motivation.trim(),
          },
        });

      if (insertError) {
        throw insertError;
      }

      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ошибка отправки анкеты в базу данных.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#C9A84C]/30 bg-[#14171D] p-5 sm:p-6 rounded-sm space-y-5"
    >
      <div className="border-b border-white/10 pb-3">
        <h2 className="text-sm font-mono uppercase tracking-wider text-[#C9A84C]">
          АНКЕТА ПЕРВИЧНОЙ ФИЛЬТРАЦИИ (5 ВОПРОСОВ)
        </h2>
        <p className="text-xs text-[#9A9890] mt-1">
          Данные передаются напрямую в Инструкторский состав (ИСО / ИСИ) для
          принятия решения о допуске к курсу.
        </p>
      </div>

      {error && (
        <div className="border border-[#A63A3A] bg-[#A63A3A]/15 px-3.5 py-2.5 text-xs text-[#E06C6C] rounded-sm">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#E8E6E1]">
          1. Полный возраст (лет)
        </label>
        <input
          type="text"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Например: 21 год"
          className="w-full bg-[#0D0F12] border border-white/15 focus:border-[#C9A84C] px-3.5 py-2.5 text-sm text-[#E8E6E1] outline-none rounded-sm"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#E8E6E1]">
          2. Опыт в Arma / тактических милсим-проектах (часы, роль)
        </label>
        <textarea
          rows={3}
          value={armaExperience}
          onChange={(e) => setArmaExperience(e.target.value)}
          placeholder="Укажите количество часов, знание ACE3 / TFAR / ACRE и предпочитаемые роли"
          className="w-full bg-[#0D0F12] border border-white/15 focus:border-[#C9A84C] px-3.5 py-2.5 text-sm text-[#E8E6E1] outline-none rounded-sm"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#E8E6E1]">
          3. Предыдущие отряды / подразделения (причина ухода)
        </label>
        <textarea
          rows={2}
          value={previousUnits}
          onChange={(e) => setPreviousUnits(e.target.value)}
          placeholder="Если опыта в отрядах не было — укажите «Отсутствует»"
          className="w-full bg-[#0D0F12] border border-white/15 focus:border-[#C9A84C] px-3.5 py-2.5 text-sm text-[#E8E6E1] outline-none rounded-sm"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#E8E6E1]">
          4. Часовой пояс (относительно МСК) и регулярность онлайна
        </label>
        <input
          type="text"
          value={timezoneAndSchedule}
          onChange={(e) => setTimezoneAndSchedule(e.target.value)}
          placeholder="Например: МСК+0, готов посещать игры в ПТ/СБ с 19:00"
          className="w-full bg-[#0D0F12] border border-white/15 focus:border-[#C9A84C] px-3.5 py-2.5 text-sm text-[#E8E6E1] outline-none rounded-sm"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#E8E6E1]">
          5. Цель вступления в 8-й ОТО «Имперский блок»
        </label>
        <textarea
          rows={3}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Кратко опишите вашу мотивацию и готовность соблюдать субординацию"
          className="w-full bg-[#0D0F12] border border-white/15 focus:border-[#C9A84C] px-3.5 py-2.5 text-sm text-[#E8E6E1] outline-none rounded-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#C9A84C] hover:bg-[#D8B85C] disabled:opacity-50 text-[#0D0F12] font-bold text-xs font-mono uppercase tracking-widest py-3.5 px-4 rounded-sm transition-colors"
      >
        {submitting
          ? 'ПЕРЕДАЧА ДАННЫХ В ШТАБ...'
          : 'ОТПРАВИТЬ АНКЕТУ НА ПРОВЕРКУ'}
      </button>
    </form>
  );
}
