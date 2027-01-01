'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  Shield,
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  FileText,
  Lock,
  Eye,
  EyeOff,
  Globe,
  Ban,
  Package,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';

interface DocumentsLibraryProps {
  profile: Record<string, any>;
  initialDocs: Record<string, any>[];
  initialKbo: Record<string, any>[];
  initialAllies: Record<string, any>[];
  initialBanned: Record<string, any>[];
  initialAgreements: Record<string, any>[];
  initialBlacklist: Record<string, any>[];
  defaultCmsOpen?: boolean;
}

const FALLBACK_CHARTERS = [
  {
    id: 'builtin-ou-001',
    code: 'ИГШ-ОУ №001',
    title: 'Общевойсковой устав 8-го ОТО «Имперский блок» (ред. 2.3)',
    category: 'УСТАВЫ ИГШ',
    is_secret: false,
    content: `1. ОБЩИЕ ПОЛОЖЕНИЯ И ПРИНЦИПЫ СЛУЖБЫ
1.1. 8-е оперативно-тактическое объединение «Имперский блок» является закрытым военно-тактическим формированием.
1.2. Управление осуществляется Имперским Генеральным Штабом (ИГШ) через единый цифровой контур АСС «СКИПЕТР».
1.3. Все кадровые, дисциплинарные и учебные решения вступают в силу после фиксации в системе в течение 24 часов.

2. СТРУКТУРА ОБЪЕДИНЕНИЯ
• Высший орган управления: Имперский Генеральный Штаб (ИГШ).
• Строевые соединения: Имперский сухопутный корпус (ИСК), Имперский воздушный корпус (ИВК), Имперский специальный корпус (ИСпК — закрытый контур).
• Специальные службы: Имперская служба безопасности (ИСБ: ОВК, ОВП, ОПС), Имперская служба инструктирования (ИСИ: ООКС, ООЛС), Имперская служба обеспечения (ИСО: ОКО, ОИО).

3. ВОИНСКАЯ ИЕРАРХИЯ (П. 4.2)
• Учебная категория (не звание): Курсант (период обучения КМБ / КПС / КУС).
• Солдаты: 1. Рядовой ➔ 2. Ефрейтор.
• Сержанты: 3. Сержант ➔ 4. Старшина (требуется КПС и 2 ВУС).
• Прапорщики: 5. Прапорщик.
• Младшие офицеры: 6. Лейтенант (требуется КУС) ➔ 7. Капитан.
• Старшие офицеры (должностные): 8. Майор (Командиры полков/отделов) ➔ 9. Полковник (Начальник ИГШ, Командующие корпусами, Начальники служб).
• Высшие офицеры: 10. Генерал-майор (Главнокомандующий 8-го ОТО).`,
  },
  {
    id: 'builtin-du-001',
    code: 'ИГШ-ДУ №001',
    title: 'Дисциплинарный устав 8-го ОТО «Имперский блок» (Ст. 1–25)',
    category: 'УСТАВЫ ИГШ',
    is_secret: false,
    content: `МЕРЫ ДИСЦИПЛИНАРНОГО ВОЗДЕЙСТВИЯ:
• Предупреждение (сгорает через 14 суток при отсутствии новых нарушений).
• Официальный выговор (сгорает через 30 суток без отработки либо снимается после выполнения отработки за 7 суток).
• Понижение в звании (на 1 ступень).
• Освобождение от занимаемой должности.
• Исключение из объединения (срочный или пожизненный ЧС).

СТАТЬИ ДИСЦИПЛИНАРНОГО УСТАВА (СТ. 1–25):
Ст. 1 — Нарушение субординации, неуставное обращение и игнор маркеров
Ст. 2 — Неисполнение, халатное выполнение или оспаривание приказов
Ст. 3 — Оскорбление, хамство, непунктуальность и нарушение этикета
Ст. 4 — Превышение должностных, властных или командных полномочий
Ст. 5 — Попустительство, непринятие мер и сокрытие проступков состава
Ст. 6 — Нарушение регламента формы одежды, КБО, оружия и внешнего вида
Ст. 7 — Ношение на форме неуставных знаков отличия, шевронов и эмблем
Ст. 8 — Использование служебной или тяжёлой техники в личных целях
Ст. 9 — Шпионаж, подрывная деятельность и слив закрытой информации
Ст. 10 — Нарушение режима секретности и публикация закрытых данных
Ст. 11 — Несанкционированное приглашение посторонних на платформы Блока
Ст. 12 — Скрытое двойное кланство в аналогичных MilSim-проектах
Ст. 13 — Флуд, засорение радиоэфира и нарушение дисциплины связи в бою
Ст. 14 — Самовольный выход из игры, канала или операции без доклада
Ст. 15 — Огонь по союзникам (Friendly Fire), повлекший потери сил Блока
Ст. 16 — Систематическое уклонение от плановых учений без рапорта
Ст. 17 — Применение читов, запрещённого ПО, скриптов и уязвимостей
Ст. 18 — Публичные действия во внешних медиа, наносящие урон репутации Блока
Ст. 19 — Умышленное разжигание конфликтов, интриг и раскола в Блоке
Ст. 20 — Халатность Кадрового центра: приём в обход критериев отбора
Ст. 21 — Игнорирование боевой тревоги или опоздание на экстренный сбор
Ст. 22 — Предоставление ложных сведений в личном деле или проверке СБ
Ст. 23 — Злостное уклонение от выполнения назначенной отработки в срок
Ст. 24 — Фальсификация и подделка доказательств в рапортах и апелляциях
Ст. 25 — Нарушение 24-часового срока фиксации решений и несдача отчётов ИГШ`,
  },
];

export function DocumentsLibrary({
  profile,
  initialDocs,
  initialKbo,
  initialAllies,
  initialBanned,
  initialAgreements,
  initialBlacklist,
  defaultCmsOpen = false,
}: DocumentsLibraryProps) {
  const [mainTab, setMainTab] = useState<'charters' | 'kbo' | 'diplomacy' | 'blacklist' | 'cms'>(
    defaultCmsOpen ? 'cms' : 'charters'
  );
  const [diploSubTab, setDiploSubTab] = useState<'allies' | 'banned' | 'agreements'>('allies');
  const [privateViewMode, setPrivateViewMode] = useState(false);

  const [docs, setDocs] = useState<Record<string, any>[]>(
    initialDocs.length > 0 ? initialDocs : FALLBACK_CHARTERS
  );
  const [kboList, setKboList] = useState<Record<string, any>[]>(initialKbo);
  const [allies, setAllies] = useState<Record<string, any>[]>(initialAllies);
  const [banned, setBanned] = useState<Record<string, any>[]>(initialBanned);
  const [agreements, setAgreements] = useState<Record<string, any>[]>(initialAgreements);
  const [blacklist, setBlacklist] = useState<Record<string, any>[]>(initialBlacklist);

  const [selectedDoc, setSelectedDoc] = useState<Record<string, any> | null>(
    (initialDocs.length > 0 ? initialDocs : FALLBACK_CHARTERS)[0] || null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [cmsFeedback, setCmsFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Поля CMS: Документы
  const [cmsEntity, setCmsEntity] = useState<'doc' | 'kbo' | 'ally' | 'banned' | 'agreement' | 'blacklist'>('doc');
  const [docCode, setDocCode] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('УСТАВЫ ИГШ');
  const [docContent, setDocContent] = useState('');
  const [docSecret, setDocSecret] = useState(false);
  const [docPublicRookie, setDocPublicRookie] = useState(false);

  // Поля CMS: КБО
  const [kboDept, setKboDept] = useState('ИСК');
  const [kboVus, setKboVus] = useState('Пехотное подразделение');
  const [kboTitle, setKboTitle] = useState('');
  const [kboItems, setKboItems] = useState('');

  // Поля CMS: Дипломатия
  const [diploRegNum, setDiploRegNum] = useState('');
  const [diploOrgName, setDiploOrgName] = useState('');
  const [diploOrgan, setDiploOrgan] = useState('ИГШ');
  const [diploDateTerm, setDiploDateTerm] = useState('');
  const [diploCodeTag, setDiploCodeTag] = useState('ОГФ');

  // Поля CMS: ЧС Блока
  const [blDiscordId, setBlDiscordId] = useState('');
  const [blCallsign, setBlCallsign] = useState('');
  const [blReason, setBlReason] = useState('');
  const [blExpiresAt, setBlExpiresAt] = useState('');

  const rawCanCms =
    Boolean(profile.is_cms_admin) ||
    profile.department_code === 'ИГШ' ||
    Number(profile.rank_id ?? 0) >= 9;

  const canManageCms = rawCanCms && !privateViewMode;
  const hasSecretAccess =
    !privateViewMode &&
    (rawCanCms || profile.department_code === 'ИСпК' || profile.department_code === 'ИСБ');

  const logCmsAudit = async (supabase: any, action: string, details: string) => {
    try {
      await supabase.from('audit_logs').insert({
        actor_id: profile.id,
        action_type: action,
        details: details,
      });
    } catch (_) {}
  };

  const handleCmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setCmsFeedback(null);
    const supabase = createClient();

    if (cmsEntity === 'doc') {
      const { data, error } = await supabase
        .from('documents_library')
        .insert({
          code: docCode.trim() || 'ИГШ-ДОК',
          title: docTitle.trim(),
          category: docCategory.trim() || 'УСТАВЫ ИГШ',
          content: docContent.trim(),
          is_secret: docSecret,
          is_public_rookie: docPublicRookie,
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setDocs((prev) => [data, ...prev.filter((d) => !String(d.id).startsWith('builtin-'))]);
        setSelectedDoc(data);
        setDocCode('');
        setDocTitle('');
        setDocContent('');
        await logCmsAudit(supabase, 'CMS_ADD_DOC', `Добавлен документ: ${data.code} — ${data.title}`);
        setCmsFeedback({ type: 'ok', text: 'Документ опубликован в реестре ИГШ.' });
      }
    } else if (cmsEntity === 'kbo') {
      const { data, error } = await supabase
        .from('kbo_kits')
        .insert({
          department_code: kboDept,
          vus_name: kboVus.trim(),
          title: kboTitle.trim(),
          description: kboItems.trim(),
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setKboList((prev) => [data, ...prev]);
        setKboTitle('');
        setKboItems('');
        await logCmsAudit(supabase, 'CMS_ADD_KBO', `Добавлен комплект КБО: ${data.title}`);
        setCmsFeedback({ type: 'ok', text: 'Карточка КБО добавлена в витрину.' });
      }
    } else if (cmsEntity === 'ally') {
      const { data, error } = await supabase
        .from('diplomacy_allies')
        .insert({
          pact_number: diploRegNum.trim(),
          organization_name: diploOrgName.trim(),
          issuing_organ: diploOrgan.trim(),
          date_and_term: diploDateTerm.trim(),
          code_tag: diploCodeTag.trim(),
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setAllies((prev) => [...prev, data]);
        setDiploRegNum('');
        setDiploOrgName('');
        await logCmsAudit(supabase, 'CMS_ADD_ALLY', `Союзный пакт: ${data.organization_name}`);
        setCmsFeedback({ type: 'ok', text: 'Запись внесена в Реестр союзных организаций.' });
      }
    } else if (cmsEntity === 'banned') {
      const { data, error } = await supabase
        .from('diplomacy_banned')
        .insert({
          case_number: diploRegNum.trim(),
          organization_name: diploOrgName.trim(),
          issuing_organ: diploOrgan.trim(),
          decision_date: diploDateTerm.trim(),
          code_tag: diploCodeTag.trim(),
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setBanned((prev) => [...prev, data]);
        setDiploRegNum('');
        setDiploOrgName('');
        await logCmsAudit(supabase, 'CMS_ADD_BANNED', `Запрещённая организация: ${data.organization_name}`);
        setCmsFeedback({ type: 'ok', text: 'Запись внесена в Реестр запрещённых организаций.' });
      }
    } else if (cmsEntity === 'agreement') {
      const { data, error } = await supabase
        .from('diplomacy_agreements')
        .insert({
          agreement_number: diploRegNum.trim(),
          organization_name: diploOrgName.trim(),
          issuing_organ: diploOrgan.trim(),
          date_and_term: diploDateTerm.trim(),
          code_tag: diploCodeTag.trim(),
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setAgreements((prev) => [...prev, data]);
        setDiploRegNum('');
        setDiploOrgName('');
        await logCmsAudit(supabase, 'CMS_ADD_AGREEMENT', `Соглашение: ${data.organization_name}`);
        setCmsFeedback({ type: 'ok', text: 'Запись внесена в Реестр соглашений организаций.' });
      }
    } else if (cmsEntity === 'blacklist') {
      const { data, error } = await supabase
        .from('blacklist_registry')
        .insert({
          discord_id: blDiscordId.trim(),
          callsign: blCallsign.trim() || null,
          reason: blReason.trim(),
          expires_at: blExpiresAt ? new Date(blExpiresAt).toISOString() : null,
          added_by: profile.id,
        })
        .select()
        .single();

      if (error) {
        setCmsFeedback({ type: 'err', text: error.message });
      } else if (data) {
        setBlacklist((prev) => [data, ...prev]);
        setBlDiscordId('');
        setBlCallsign('');
        setBlReason('');
        setBlExpiresAt('');
        await logCmsAudit(supabase, 'CMS_ADD_BLACKLIST', `Внесён в ЧС Блока: ${data.discord_id}`);
        setCmsFeedback({ type: 'ok', text: 'Нарушитель внесён в Реестр ЧС Блока.' });
      }
    }

    setBusy(false);
  };

  const handleDeleteRecord = async (table: string, id: string, setter: Function) => {
    if (String(id).startsWith('builtin-')) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (!error) {
      setter((prev: any[]) => prev.filter((item) => item.id !== id));
      await logCmsAudit(supabase, 'CMS_DELETE', `Удалена запись ${id} из ${table}`);
    }
    setBusy(false);
  };

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter((d) => {
      if (d.is_secret && !hasSecretAccess) return false;
      if (!q) return true;
      return (
        String(d.code || '').toLowerCase().includes(q) ||
        String(d.title || '').toLowerCase().includes(q) ||
        String(d.content || '').toLowerCase().includes(q)
      );
    });
  }, [docs, searchQuery, hasSecretAccess]);

  return (
    <div className="space-y-5">
      {/* ШАПКА РАЗДЕЛА 4 */}
      <TacticalCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <BookOpen className="h-6 w-6 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5A059]">
                РАЗДЕЛ 4 // НОРМАТИВНЫЙ И ДИПЛОМАТИЧЕСКИЙ КОНТУР
              </div>
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#F2F2F2]">
                Документы, КБО и Дипломатия
              </h1>
            </div>
          </div>

          {rawCanCms && (
            <button
              type="button"
              onClick={() => {
                const next = !privateViewMode;
                setPrivateViewMode(next);
                if (next && mainTab === 'cms') setMainTab('charters');
              }}
              className={`flex items-center gap-1.5 rounded-[4px] border px-3 py-2 font-mono text-[11px] uppercase ${
                privateViewMode
                  ? 'border-[#F39C12] bg-[#F39C12]/15 text-[#F39C12] font-bold'
                  : 'border-[#C5A059]/30 bg-[#121316] text-[#8E929B] hover:text-[#F2F2F2]'
              }`}
            >
              {privateViewMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{privateViewMode ? 'РЕЖИМ РЯДОВОГО (ВКЛ)' : 'ГЛАЗАМИ РЯДОВОГО'}</span>
            </button>
          )}
        </div>

        {/* ВКЛАДКИ РАЗДЕЛА 4 */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setMainTab('charters')}
            className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
              mainTab === 'charters'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            УСТАВЫ И ТАБЕЛИ
          </button>

          <button
            type="button"
            onClick={() => setMainTab('kbo')}
            className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
              mainTab === 'kbo'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            ВИТРИНА КБО
          </button>

          <button
            type="button"
            onClick={() => setMainTab('diplomacy')}
            className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
              mainTab === 'diplomacy'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            ДИПЛОМАТИЯ ИГШ
          </button>

          <button
            type="button"
            onClick={() => setMainTab('blacklist')}
            className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
              mainTab === 'blacklist'
                ? 'border-[#C5A059] bg-[#1E2128] text-[#DFC07A] font-bold'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            }`}
          >
            РЕЕСТР ЧС ({blacklist.length})
          </button>

          {canManageCms && (
            <button
              type="button"
              onClick={() => setMainTab('cms')}
              className={`shrink-0 rounded-[4px] border px-3 py-2 uppercase ${
                mainTab === 'cms'
                  ? 'border-[#C5A059] bg-[#C5A059] text-[#121316] font-bold'
                  : 'border-[#C5A059]/40 bg-[#121316] text-[#DFC07A]'
              }`}
            >
              CMS РЕДАКТОР ИГШ
            </button>
          )}
        </div>
      </TacticalCard>

      {/* ВКЛАДКА 1: УСТАВЫ И ТАБЕЛИ */}
      {mainTab === 'charters' && (
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E929B]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Полнотекстовый поиск по уставам, статьям и табелям..."
              className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#181A1F] pl-10 pr-4 py-2.5 text-sm text-[#F2F2F2]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-2.5">
              {filteredDocs.map((doc) => {
                const isSel = selectedDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDoc(doc)}
                    className="w-full text-left"
                  >
                    <TacticalCard
                      className={`p-4 ${
                        isSel ? 'border-[#C5A059] bg-[#1E2128]' : 'hover:border-[#C5A059]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#C5A059] font-bold">{doc.code}</span>
                        <span className="text-[#8E929B] flex items-center gap-1">
                          {doc.is_secret && <Lock className="h-3 w-3 text-[#E74C3C]" />}
                          {doc.category}
                        </span>
                      </div>
                      <div className="mt-1.5 text-xs font-bold text-[#F2F2F2]">{doc.title}</div>
                    </TacticalCard>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2">
              {selectedDoc ? (
                <TacticalCard className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs text-[#C5A059]">
                        <FileText className="h-4 w-4" />
                        <span>{selectedDoc.code}</span>
                        <span>•</span>
                        <span>{selectedDoc.category}</span>
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-[#F2F2F2]">{selectedDoc.title}</h2>
                    </div>

                    {canManageCms && !String(selectedDoc.id).startsWith('builtin-') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord('documents_library', selectedDoc.id, setDocs)}
                        className="rounded-[4px] border border-[#E74C3C]/35 bg-[#121316] p-2 text-[#E74C3C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#E8E6E1]">
                    {selectedDoc.content}
                  </div>
                </TacticalCard>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* ВКЛАДКА 2: ВИТРИНА КБО */}
      {mainTab === 'kbo' && (
        <div className="space-y-3">
          {kboList.length === 0 ? (
            <TacticalCard className="p-8 text-center space-y-2">
              <Package className="h-8 w-8 text-[#C5A059] mx-auto" strokeWidth={1.5} />
              <div className="font-mono text-xs uppercase text-[#F2F2F2]">
                КАРТОЧКИ СНАРЯЖЕНИЯ КБО ПОКА НЕ ДОБАВЛЕНЫ
              </div>
              <p className="text-xs text-[#8E929B]">
                Командование ИГШ может добавить комплекты формы, вооружения и опознавательных знаков через вкладку «CMS Редактор ИГШ».
              </p>
            </TacticalCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {kboList.map((kit) => (
                <TacticalCard key={kit.id} className="p-5 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#C5A059] font-bold">
                      {kit.department_code} // {kit.vus_name || 'ОБЩЕВОЙСКОВОЙ'}
                    </span>
                    {canManageCms && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord('kbo_kits', kit.id, setKboList)}
                        className="text-[#E74C3C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#F2F2F2]">{kit.title}</h3>
                  <p className="whitespace-pre-wrap text-xs text-[#8E929B]">{kit.description}</p>
                </TacticalCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ВКЛАДКА 3: ДИПЛОМАТИЯ (3 ВНЕШНЕПОЛИТИЧЕСКИХ РЕЕСТРА ИГШ) */}
      {mainTab === 'diplomacy' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setDiploSubTab('allies')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                diploSubTab === 'allies'
                  ? 'border-[#2ECC71] bg-[#2ECC71]/15 text-[#2ECC71] font-bold'
                  : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
              }`}
            >
              СОЮЗНИКИ ({allies.length})
            </button>
            <button
              type="button"
              onClick={() => setDiploSubTab('banned')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                diploSubTab === 'banned'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/15 text-[#E74C3C] font-bold'
                  : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
              }`}
            >
              ЗАПРЕЩЁННЫЕ ({banned.length})
            </button>
            <button
              type="button"
              onClick={() => setDiploSubTab('agreements')}
              className={`py-2.5 px-2 rounded-[4px] border uppercase ${
                diploSubTab === 'agreements'
                  ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#DFC07A] font-bold'
                  : 'border-white/10 bg-[#181A1F] text-[#8E929B]'
              }`}
            >
              СОГЛАШЕНИЯ ({agreements.length})
            </button>
          </div>

          {diploSubTab === 'allies' && (
            <div className="space-y-2.5">
              {allies.length === 0 ? (
                <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
                  Реестр союзных организаций (коды: ОГФ, ИГФ, 303, 505) пуст.
                </TacticalCard>
              ) : (
                allies.map((item, idx) => (
                  <TacticalCard key={item.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-mono text-[10px] text-[#2ECC71]">
                        №{idx + 1} • ПАКТ: {item.pact_number} • КОД: [{item.code_tag}]
                      </div>
                      <div className="font-bold text-[#F2F2F2] text-sm">{item.organization_name}</div>
                      <div className="text-[#8E929B]">
                        Орган: {item.issuing_organ} • Дата и срок: {item.date_and_term}
                      </div>
                    </div>
                    {canManageCms && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord('diplomacy_allies', item.id, setAllies)}
                        className="text-[#E74C3C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </TacticalCard>
                ))
              )}
            </div>
          )}

          {diploSubTab === 'banned' && (
            <div className="space-y-2.5">
              {banned.length === 0 ? (
                <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
                  Реестр запрещённых организаций (коды: ИНО, ВНО, ИТО, ВТО, 303, 404, 505) пуст.
                </TacticalCard>
              ) : (
                banned.map((item, idx) => (
                  <TacticalCard key={item.id} className="p-4 flex items-center justify-between gap-3 border-[#E74C3C]/30">
                    <div className="space-y-1 text-xs">
                      <div className="font-mono text-[10px] text-[#E74C3C]">
                        №{idx + 1} • ДЕЛО: {item.case_number} • КОД: [{item.code_tag}]
                      </div>
                      <div className="font-bold text-[#F2F2F2] text-sm">{item.organization_name}</div>
                      <div className="text-[#8E929B]">
                        Орган: {item.issuing_organ} • Дата решения: {item.decision_date}
                      </div>
                    </div>
                    {canManageCms && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord('diplomacy_banned', item.id, setBanned)}
                        className="text-[#E74C3C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </TacticalCard>
                ))
              )}
            </div>
          )}

          {diploSubTab === 'agreements' && (
            <div className="space-y-2.5">
              {agreements.length === 0 ? (
                <TacticalCard className="p-6 text-center text-xs text-[#8E929B]">
                  Реестр соглашений организаций (коды: СС, СН, СУМ, СРО, СОВ, 303, 505) пуст.
                </TacticalCard>
              ) : (
                agreements.map((item, idx) => (
                  <TacticalCard key={item.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-mono text-[10px] text-[#C5A059]">
                        №{idx + 1} • СОГЛАШЕНИЕ: {item.agreement_number} • КОД: [{item.code_tag}]
                      </div>
                      <div className="font-bold text-[#F2F2F2] text-sm">{item.organization_name}</div>
                      <div className="text-[#8E929B]">
                        Орган: {item.issuing_organ} • Дата и срок: {item.date_and_term}
                      </div>
                    </div>
                    {canManageCms && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord('diplomacy_agreements', item.id, setAgreements)}
                        className="text-[#E74C3C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </TacticalCard>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* ВКЛАДКА 4: РЕЕСТР ЧС БЛОКА */}
      {mainTab === 'blacklist' && (
        <div className="space-y-3">
          {blacklist.length === 0 ? (
            <TacticalCard className="p-8 text-center space-y-2">
              <Ban className="h-8 w-8 text-[#2ECC71] mx-auto" strokeWidth={1.5} />
              <div className="font-mono text-xs uppercase text-[#F2F2F2]">
                РЕЕСТР ЧС БЛОКА ПУСТ
              </div>
            </TacticalCard>
          ) : (
            blacklist.map((entry) => {
              const expText = entry.expires_at
                ? `До ${new Date(entry.expires_at).toLocaleDateString('ru-RU')}`
                : 'ПОЖИЗНЕННЫЙ ЧС';
              return (
                <TacticalCard key={entry.id} className="p-4 border-[#E74C3C]/35 flex items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="font-mono text-[10px] text-[#E74C3C] font-bold">
                      DISCORD ID: {entry.discord_id} • {expText}
                    </div>
                    <div className="font-bold text-[#F2F2F2]">
                      {entry.callsign || 'Нарушитель'}
                    </div>
                    <div className="text-[#8E929B]">{entry.reason}</div>
                  </div>
                  {canManageCms && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord('blacklist_registry', entry.id, setBlacklist)}
                      className="text-[#E74C3C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </TacticalCard>
              );
            })
          )}
        </div>
      )}

      {/* ВКЛАДКА 5: ВСТРОЕННЫЙ CMS-РЕДАКТОР ИГШ */}
      {mainTab === 'cms' && canManageCms && (
        <TacticalCard className="p-5 sm:p-6 border-[#C5A059]/50">
          <form onSubmit={handleCmsSubmit} className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#C5A059] border-b border-[#C5A059]/20 pb-3">
              Встроенный CMS-редактор справочников и реестров ИГШ
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[10px]">
              {[
                { id: 'doc', label: '+ УСТАВ / ДОКУМЕНТ' },
                { id: 'kbo', label: '+ КАРТОЧКА КБО' },
                { id: 'ally', label: '+ СОЮЗНИК (ИГШ)' },
                { id: 'banned', label: '+ ЗАПРЕЩ. ОРГ.' },
                { id: 'agreement', label: '+ СОГЛАШЕНИЕ' },
                { id: 'blacklist', label: '+ ВНЕСТИ В ЧС' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setCmsEntity(t.id as any);
                    setCmsFeedback(null);
                    if (t.id === 'ally') setDiploCodeTag('ОГФ');
                    if (t.id === 'banned') setDiploCodeTag('ИНО');
                    if (t.id === 'agreement') setDiploCodeTag('СС');
                  }}
                  className={`py-2 px-2 rounded-[4px] border uppercase ${
                    cmsEntity === t.id
                      ? 'border-[#C5A059] bg-[#C5A059]/20 text-[#DFC07A] font-bold'
                      : 'border-white/10 bg-[#121316] text-[#8E929B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {cmsFeedback && (
              <div
                className={`rounded-[4px] border p-3 font-mono text-xs ${
                  cmsFeedback.type === 'ok'
                    ? 'border-[#2ECC71]/40 bg-[#2ECC71]/10 text-[#2ECC71]'
                    : 'border-[#E74C3C]/40 bg-[#E74C3C]/10 text-[#E74C3C]'
                }`}
              >
                {cmsFeedback.text}
              </div>
            )}

            {cmsEntity === 'doc' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={docCode}
                    onChange={(e) => setDocCode(e.target.value)}
                    placeholder="Индекс (напр. ИГШ-ПР №001)"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                  />
                  <input
                    type="text"
                    required
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    placeholder="Категория (УСТАВЫ / ТАБЕЛИ)"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Наименование документа..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <textarea
                  rows={6}
                  required
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  placeholder="Полный текст документа..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
                <div className="flex flex-wrap gap-4 text-xs text-[#8E929B]">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={docSecret}
                      onChange={(e) => setDocSecret(e.target.checked)}
                      className="accent-[#C5A059]"
                    />
                    <span>Секретно (только ИГШ / ИСБ / ИСпК)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={docPublicRookie}
                      onChange={(e) => setDocPublicRookie(e.target.checked)}
                      className="accent-[#C5A059]"
                    />
                    <span>Показывать в «Справочнике» новичков</span>
                  </label>
                </div>
              </div>
            )}

            {cmsEntity === 'kbo' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={kboDept}
                    onChange={(e) => setKboDept(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {['ИГШ', 'ИСК', 'ИВК', 'ИСпК', 'ИСБ', 'ИСИ', 'ИСО'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={kboVus}
                    onChange={(e) => setKboVus(e.target.value)}
                    placeholder="Профиль ВУС..."
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={kboTitle}
                  onChange={(e) => setKboTitle(e.target.value)}
                  placeholder="Название комплекта КБО..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <textarea
                  rows={4}
                  required
                  value={kboItems}
                  onChange={(e) => setKboItems(e.target.value)}
                  placeholder="Состав униформы, снаряжения, вооружения и знаков отличия..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-3 text-sm text-[#F2F2F2]"
                />
              </div>
            )}

            {(cmsEntity === 'ally' || cmsEntity === 'banned' || cmsEntity === 'agreement') && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={diploRegNum}
                    onChange={(e) => setDiploRegNum(e.target.value)}
                    placeholder={
                      cmsEntity === 'ally'
                        ? 'Номер пакта'
                        : cmsEntity === 'banned'
                        ? 'Номер дела'
                        : 'Номер соглашения'
                    }
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#DFC07A]"
                  />
                  <select
                    value={diploCodeTag}
                    onChange={(e) => setDiploCodeTag(e.target.value)}
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  >
                    {cmsEntity === 'ally' &&
                      ['ОГФ', 'ИГФ', '303', '505'].map((c) => <option key={c} value={c}>{c}</option>)}
                    {cmsEntity === 'banned' &&
                      ['ИНО', 'ВНО', 'ИТО', 'ВТО', '303', '404', '505'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    {cmsEntity === 'agreement' &&
                      ['СС', 'СН', 'СУМ', 'СРО', 'СОВ', '303', '505'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={diploOrgName}
                  onChange={(e) => setDiploOrgName(e.target.value)}
                  placeholder="Наименование организации / формирования..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={diploOrgan}
                    onChange={(e) => setDiploOrgan(e.target.value)}
                    placeholder="Орган (ИГШ / ИСБ)"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    required
                    value={diploDateTerm}
                    onChange={(e) => setDiploDateTerm(e.target.value)}
                    placeholder="Дата и срок действия"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
              </div>
            )}

            {cmsEntity === 'blacklist' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={blDiscordId}
                    onChange={(e) => setBlDiscordId(e.target.value)}
                    placeholder="Discord ID нарушителя"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                  <input
                    type="text"
                    value={blCallsign}
                    onChange={(e) => setBlCallsign(e.target.value)}
                    placeholder="Позывной / Ник"
                    className="rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={blReason}
                  onChange={(e) => setBlReason(e.target.value)}
                  placeholder="Причина и статья ДУ..."
                  className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                />
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#8E929B] mb-1">
                    СРОК ОКОНЧАНИЯ ЧС (ОСТАВЬТЕ ПУСТЫМ ДЛЯ ПОЖИЗНЕННОГО ЧС)
                  </label>
                  <input
                    type="date"
                    value={blExpiresAt}
                    onChange={(e) => setBlExpiresAt(e.target.value)}
                    className="w-full rounded-[4px] border border-[#C5A059]/25 bg-[#121316] px-3 py-2 text-sm text-[#F2F2F2]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-imperial-gold-grad px-5 py-3 font-mono text-xs font-bold uppercase text-[#121316]"
            >
              <Save className="h-4 w-4" />
              <span>СОХРАНИТЬ В РЕЕСТРЕ ИГШ</span>
            </button>
          </form>
        </TacticalCard>
      )}
    </div>
  );
}
