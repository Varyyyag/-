'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Clock, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

export default function ScreeningPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [existingApp, setExistingApp] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [age, setAge] = useState('');
  const [nationality, setNationality] = useState('');
  const [ideology, setIdeology] = useState('Центрист');
  const [russiaAttitude, setRussiaAttitude] = useState('');
  const [pastClans, setPastClans] = useState('');

  useEffect(() => {
    async function init() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (!prof) return;
      setProfile(prof);

      if (prof.onboarding_status === 'active_duty') {
        router.replace('/hq');
        return;
      }
      if (prof.onboarding_status === 'approved_rookie' || prof.onboarding_status === 'in_training_kmb') {
        router.replace('/onboarding/register');
        return;
      }

      const { data: app } = await supabase
        .from('rookie_applications')
        .select('*')
        .eq('profile_id', prof.id)
        .eq('step', 1)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (app) setExistingApp(app);
      setLoading(false);
    }
    init();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setErrorMsg(null);
    const supabase = createClient();

    const { data, error } = await supabase
      .from('rookie_applications')
      .insert({
        profile_id: profile.id,
        step: 1,
        age: age.trim(),
        answers: {
          age: age.trim(),
          nationality: nationality.trim(),
          ideology,
          russia_attitude: russiaAttitude.trim(),
          past_clans: pastClans.trim(),
        },
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else {
      setExistingApp(data);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121316] flex items-center justify-center font-mono text-xs text-[#C5A059]">
        ПРОВЕРКА ДОПУСКА...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121316] text-[#F2F2F2] flex items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-4">
        <TacticalCard className="p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-[#C5A059]/20 pb-4">
            <ShieldCheck className="h-7 w-7 text-[#C5A059]" />
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#C5A059]">
                СТУПЕНЬ 1 // ФИЛЬТРАЦИЯ ОКО ИСО
              </div>
              <h1 className="text-lg font-bold uppercase">Первичная анкета кандидата</h1>
            </div>
          </div>

          {existingApp && existingApp.status === 'pending' ? (
            <div className="py-6 text-center space-y-3">
              <Clock className="h-10 w-10 text-[#F39C12] mx-auto animate-pulse" />
              <div className="font-mono text-xs uppercase text-[#DFC07A]">
                АНКЕТА НА РАССМОТРЕНИИ В ОКО ИСО
              </div>
              <p className="text-xs text-[#8E929B]">
                Сотрудник Отдела кадрового обеспечения рассмотрит вашу заявку в течение 24 часов. Доступ в закрытые разделы портала откроется после одобрения.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {existingApp?.status === 'rejected' && (
                <div className="rounded-[4px] border border-[#E74C3C]/40 bg-[#E74C3C]/10 p-3 text-[#E74C3C]">
                  Предыдущая анкета отклонена: {existingApp.review_comment || 'Не указано'}. Вы можете подать повторную анкету.
                </div>
              )}

              {errorMsg && (
                <div className="rounded-[4px] border border-[#E74C3C]/40 bg-[#E74C3C]/10 p-3 text-[#E74C3C]">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  1. ВАШ РЕАЛЬНЫЙ ВОЗРАСТ *
                </label>
                <input
                  type="text"
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Напр. 18 лет (ценз от 16 лет)"
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  2. НАЦИОНАЛЬНОСТЬ КАНДИДАТА *
                </label>
                <input
                  type="text"
                  required
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="Укажите национальность..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  3. ИДЕОЛОГИЧЕСКАЯ ПОЗИЦИЯ *
                </label>
                <select
                  value={ideology}
                  onChange={(e) => setIdeology(e.target.value)}
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                >
                  <option value="Левый">Левый</option>
                  <option value="Центрист">Центрист</option>
                  <option value="Правый">Правый</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  4. ОТНОШЕНИЕ К ВНЕШНЕЙ И ВНУТРЕННЕЙ ПОЛИТИКЕ РОССИИ *
                </label>
                <textarea
                  rows={2}
                  required
                  value={russiaAttitude}
                  onChange={(e) => setRussiaAttitude(e.target.value)}
                  placeholder="Кратко опишите вашу позицию..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                  5. СОСТОЯЛИ ЛИ В КАКИХ-ЛИБО КЛАНАХ РАНЕЕ (ПЕРЕЧИСЛИТЬ) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={pastClans}
                  onChange={(e) => setPastClans(e.target.value)}
                  placeholder="Перечислите кланы по Harekat 2 и другим играм (или напишите «Нет»)..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
              >
                <Send className="h-4 w-4" />
                <span>ОТПРАВИТЬ АНКЕТУ В ОКО ИСО</span>
              </button>
            </form>
          )}
        </TacticalCard>
      </div>
    </div>
  );
}
