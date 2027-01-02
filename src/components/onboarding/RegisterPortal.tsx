'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, FileText } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface LibraryDoc {
  id: string;
  code: string | null;
  category: string | null;
  title: string;
  doc_url: string | null;
  content: string | null;
}

interface RegisterPortalProps {
  profileId: string;
  discordUsername: string;
  existingApplication: {
    id: string;
    status: string;
    answers: Record<string, any>;
    created_at: string;
  } | null;
  libraryDocs?: LibraryDoc[];
}

const BASIC_VUS_BY_CORPS: Record<string, string[]> = {
  ИСК: [
    'Пехотное подразделение (15-й ОМСП «Петроград»)',
    'Танковое подразделение (10-й ОТП «Славянка»)',
    'Артиллерийское подразделение (20-й ОАП «Орнамент»)',
  ],
  ИВК: [
    'Истребительное подразделение (7-й ОИП «Архангел»)',
    'Вертолётное подразделение (4-й ОВП «Фантом»)',
    'Транспортное подразделение (10-й ОВТАП «Витязь»)',
  ],
};

const ROOKIE_HANDBOOK_ITEMS = [
  {
    roman: 'I',
    fallbackCode: 'ОУ №001',
    defaultTitle: 'Общевойсковой устав 8-го ОТО',
    keywords: ['общевойсков', 'оу'],
  },
  {
    roman: 'II',
    fallbackCode: 'ДУ №001',
    defaultTitle: 'Дисциплинарный устав 8-го ОТО',
    keywords: ['дисциплинар', 'ду'],
  },
  {
    roman: 'III',
    fallbackCode: 'СУ №001',
    defaultTitle: 'Строевой устав 8-го ОТО',
    keywords: ['строев', 'су'],
  },
  {
    roman: 'IV',
    fallbackCode: 'ПН-001',
    defaultTitle: 'Памятка новобранца 8-го ОТО',
    keywords: ['памятк', 'новобранц'],
  },
];

export function RegisterPortal({
  profileId,
  discordUsername,
  existingApplication,
  libraryDocs = [],
}: RegisterPortalProps) {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<'handbook' | 'report'>('handbook');
  const [confirmed, setConfirmed] = useState(false);

  const [gameFio, setGameFio] = useState('');
  const [callsign, setCallsign] = useState('');
  const [gameNick, setGameNick] = useState('');
  const [desiredUnit, setDesiredUnit] = useState<'ИСК' | 'ИВК'>('ИСК');
  const [desiredVus, setDesiredVus] = useState(BASIC_VUS_BY_CORPS['ИСК'][0]);
  const [levelTier, setLevelTier] = useState<'under_30' | 'over_30'>('under_30');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnitSelect = (unit: 'ИСК' | 'ИВК') => {
    setDesiredUnit(unit);
    setDesiredVus(BASIC_VUS_BY_CORPS[unit][0]);
  };

  // Автоматический поиск актуальных документов и ссылок из общей библиотеки уставов
  const resolvedHandbookDocs = ROOKIE_HANDBOOK_ITEMS.map((item) => {
    const matched = libraryDocs.find((doc) => {
      const hay = `${doc.title || ''} ${doc.code || ''}`.toLowerCase();
      return item.keywords.some((kw) => hay.includes(kw));
    });

    const rawUrl =
      matched?.doc_url ||
      (String(matched?.content || '').match(/https?:\/\/[^\s]+/)?.[0] ?? null);

    return {
      ...item,
      code: matched?.code || item.fallbackCode,
      title: matched?.title || item.defaultTitle,
      docUrl: rawUrl,
      description: matched?.content || null,
    };
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!confirmed) {
      setError('Подтвердите ознакомление со Справочником новобранца 8-го ОТО «Имперский блок».');
      return;
    }
    if (!gameFio.trim() || !callsign.trim() || !gameNick.trim()) {
      setError('Заполните все обязательные поля рапорта.');
      return;
    }

    const isExemptFromKmb = levelTier === 'over_30';
    const queueTarget = isExemptFromKmb
      ? 'Очередь ОКО ИСО (зачисление Рядовым)'
      : 'Очередь ООКС ИСИ (курс КМБ)';

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('rookie_applications').insert({
        profile_id: profileId,
        step: 2,
        status: 'pending',
        callsign: callsign.trim(),
        game_fio: gameFio.trim(),
        desired_unit: desiredUnit,
        answers: {
          Discord: discordUsername,
          'Игровое ФИО': gameFio.trim(),
          'Игровой позывной': callsign.trim(),
          'Игровой никнейм': gameNick.trim(),
          'Желаемое соединение':
            desiredUnit === 'ИСК'
              ? 'Имперский сухопутный корпус (ИСК)'
              : 'Имперский воздушный корпус (ИВК)',
          'Желаемая ВУС': desiredVus,
          'Уровень в Harekat 2':
            levelTier === 'over_30'
              ? '≥ 30 уровень [Освобождение от КМБ — п. 1 Системы званий]'
              : '< 30 уровень (категория Курсант)',
          'Маршрут зачисления': queueTarget,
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
    const isExempt = String(existingApplication.answers?.['Уровень в Harekat 2'] || '').includes('≥ 30');
    return (
      <div className="border border-[#C5A059]/40 bg-[#181A1F] p-6 rounded-[4px] space-y-3">
        <div className="inline-block bg-[#C5A059]/15 border border-[#C5A059]/40 px-3 py-1 text-xs font-mono uppercase text-[#C5A059]">
          РАПОРТ ЗАРЕГИСТРИРОВАН // ОЖИДАНИЕ РЕШЕНИЯ ШТАБА
        </div>
        <h2 className="text-lg font-bold uppercase text-[#F2F2F2]">
          {isExempt
            ? 'Заявка передана в очередь ОКО ИСО на прямое зачисление Рядовым'
            : 'Заявка передана в очередь ООКС ИСИ на прохождение КМБ'}
        </h2>
        <p className="text-xs text-[#8E929B] leading-relaxed">
          Позывной: <span className="text-[#F2F2F2] font-mono">{existingApplication.answers?.['Игровой позывной'] || '—'}</span> •{' '}
          Соединение: <span className="text-[#DFC07A] font-mono">{existingApplication.answers?.['Желаемое соединение'] || '—'}</span>.
          Срок принятия тикета инструктором — до 48 часов.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 bg-[#181A1F] p-1.5 border border-[#C5A059]/20 rounded-[4px]">
        <button
          type="button"
          onClick={() => setTab('handbook')}
          className={`py-2.5 px-3 text-xs font-mono uppercase rounded-[4px] transition-colors ${
            tab === 'handbook'
              ? 'bg-[#C5A059] text-[#121316] font-bold'
              : 'text-[#8E929B] hover:text-[#F2F2F2]'
          }`}
        >
          1. СПРАВОЧНИК НОВОБРАНЦА
        </button>
        <button
          type="button"
          onClick={() => setTab('report')}
          className={`py-2.5 px-3 text-xs font-mono uppercase rounded-[4px] transition-colors ${
            tab === 'report'
              ? 'bg-[#C5A059] text-[#121316] font-bold'
              : 'text-[#8E929B] hover:text-[#F2F2F2]'
          }`}
        >
          2. РАПОРТ НА ОБУЧЕНИЕ
        </button>
      </div>

      {tab === 'handbook' ? (
        <div className="border border-[#C5A059]/20 bg-[#181A1F] p-5 sm:p-6 rounded-[4px] space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#C5A059]/20 pb-3">
            <div className="font-mono text-xs uppercase tracking-wider text-[#C5A059]">
              СПРАВОЧНИК НОВОБРАНЦА 8-ГО ОТО «ИМПЕРСКИЙ БЛОК»
            </div>
            <span className="font-mono text-[10px] text-[#8E929B]">4 ДОКУМЕНТА</span>
          </div>

          <div className="space-y-2.5">
            {resolvedHandbookDocs.map((item) => (
              <div
                key={item.roman}
                className="border border-[#C5A059]/20 bg-[#121316] p-3.5 sm:p-4 rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-[#C5A059]">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{item.roman}. {item.code}</span>
                  </div>
                  <div className="text-sm font-bold text-[#F2F2F2]">{item.title}</div>
                  {item.description && !item.description.startsWith('http') && (
                    <p className="text-xs text-[#8E929B] line-clamp-2">{item.description}</p>
                  )}
                </div>

                {item.docUrl ? (
                  <a
                    href={item.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[#C5A059] bg-[#C5A059]/15 px-3 py-2 font-mono text-[10px] font-bold uppercase text-[#DFC07A] hover:bg-[#C5A059] hover:text-[#121316] transition-colors shrink-0"
                  >
                    <span>ОТКРЫТЬ ФАЙЛ</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[10px] uppercase text-[#8E929B] border border-white/10 px-2.5 py-1.5 rounded-[4px] shrink-0">
                    ССЫЛКА ОЖИДАЕТСЯ В CMS
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-start gap-2 text-xs text-[#F2F2F2] cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 accent-[#C5A059]"
              />
              <span>Я изучил Справочник новобранца и обязуюсь соблюдать Уставы 8-го ОТО.</span>
            </label>
            <button
              type="button"
              onClick={() => setTab('report')}
              className="bg-[#C5A059] text-[#121316] font-bold text-xs font-mono uppercase py-2.5 px-4 rounded-[4px] shrink-0"
            >
              ПЕРЕЙТИ К РАПОРТУ →
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="border border-[#C5A059]/30 bg-[#181A1F] p-5 sm:p-6 rounded-[4px] space-y-4">
          <div className="font-mono text-xs uppercase tracking-wider text-[#C5A059]">
            РАПОРТ НА ОБУЧЕНИЕ И ЗАЧИСЛЕНИЕ В СОЕДИНЕНИЕ
          </div>

          {error && (
            <div className="border border-[#E74C3C]/50 bg-[#E74C3C]/15 px-3 py-2 text-xs text-[#E74C3C] rounded-[4px]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1">
              1. Игровое ФИО *
            </label>
            <input
              type="text"
              value={gameFio}
              onChange={(e) => setGameFio(e.target.value)}
              placeholder="Например: Морозов Алексей Викторович"
              className="w-full bg-[#121316] border border-[#C5A059]/25 px-3 py-2 text-sm text-[#F2F2F2] rounded-[4px]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1">
                2. Игровой позывной *
              </label>
              <input
                type="text"
                value={callsign}
                onChange={(e) => setCallsign(e.target.value)}
                placeholder="Например: Гранит"
                className="w-full bg-[#121316] border border-[#C5A059]/25 px-3 py-2 text-sm text-[#F2F2F2] rounded-[4px]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1">
                3. Игровой никнейм (Harekat 2) *
              </label>
              <input
                type="text"
                value={gameNick}
                onChange={(e) => setGameNick(e.target.value)}
                placeholder="Ваш ник в игре"
                className="w-full bg-[#121316] border border-[#C5A059]/25 px-3 py-2 text-sm text-[#F2F2F2] rounded-[4px]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1">
              4. Желаемое соединение *
            </label>
            <select
              value={desiredUnit}
              onChange={(e) => handleUnitSelect(e.target.value as 'ИСК' | 'ИВК')}
              className="w-full bg-[#121316] border border-[#C5A059]/25 px-3 py-2.5 text-sm text-[#DFC07A] rounded-[4px]"
            >
              <option value="ИСК">Имперский сухопутный корпус (ИСК)</option>
              <option value="ИВК">Имперский воздушный корпус (ИВК)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1">
              5. Желаемая ВУС (базовая специальность) *
            </label>
            <select
              value={desiredVus}
              onChange={(e) => setDesiredVus(e.target.value)}
              className="w-full bg-[#121316] border border-[#C5A059]/25 px-3 py-2.5 text-sm text-[#F2F2F2] rounded-[4px]"
            >
              {BASIC_VUS_BY_CORPS[desiredUnit].map((vus) => (
                <option key={vus} value={vus}>
                  {vus}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#F2F2F2] mb-1.5">
              6. Ваш игровой уровень в Harekat 2 *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLevelTier('under_30')}
                className={`p-3 rounded-[4px] border text-left transition-colors ${
                  levelTier === 'under_30'
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#F2F2F2]'
                    : 'border-white/10 bg-[#121316] text-[#8E929B]'
                }`}
              >
                <div className="font-mono text-xs font-bold text-[#DFC07A]">Уровень &lt; 30</div>
                <div className="text-[11px] mt-0.5">Категория Курсант (очередь ООКС ИСИ на КМБ)</div>
              </button>

              <button
                type="button"
                onClick={() => setLevelTier('over_30')}
                className={`p-3 rounded-[4px] border text-left transition-colors ${
                  levelTier === 'over_30'
                    ? 'border-[#2ECC71] bg-[#2ECC71]/15 text-[#F2F2F2]'
                    : 'border-white/10 bg-[#121316] text-[#8E929B]'
                }`}
              >
                <div className="font-mono text-xs font-bold text-[#2ECC71]">Уровень ≥ 30</div>
                <div className="text-[11px] mt-0.5">[Освобождение от КМБ — п. 1 Системы званий] → ОКО ИСО</div>
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-[#F2F2F2] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 accent-[#C5A059]"
            />
            <span>Подтверждаю ознакомление со Справочником новобранца 8-го ОТО «Имперский блок».</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-imperial-gold-grad disabled:opacity-50 text-[#121316] font-bold text-xs font-mono uppercase tracking-widest py-3 px-4 rounded-[4px]"
          >
            {submitting ? 'ОТПРАВКА РАПОРТА...' : 'ПОДАТЬ РАПОРТ НА ОБУЧЕНИЕ'}
          </button>
        </form>
      )}
    </div>
  );
}
