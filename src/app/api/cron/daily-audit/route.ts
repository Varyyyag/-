import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendImperialWebhook } from '@/lib/discord/webhooks';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Missing Supabase credentials' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  // 1. Автопогашение предупреждений старше 14 суток (ИГШ-ДУ №001)
  const warnCutoff = new Date(now - 14 * 86400000).toISOString();
  const { data: expiredWarns } = await supabase
    .from('disciplinary_records')
    .update({ is_active: false })
    .eq('record_type', 'warning')
    .eq('is_active', true)
    .lt('created_at', warnCutoff)
    .select('id, profile_id');

  // 2. Автопогашение выговоров старше 30 суток без отработки (ИГШ-ДУ №001)
  const rebukeCutoff = new Date(now - 30 * 86400000).toISOString();
  const { data: expiredRebukes } = await supabase
    .from('disciplinary_records')
    .update({ is_active: false })
    .eq('record_type', 'reprimand')
    .eq('is_active', true)
    .lt('created_at', rebukeCutoff)
    .select('id, profile_id');

  // 3. Проверка просроченных 7-суточных отработок
  const { data: overdueProfiles } = await supabase
    .from('profiles')
    .select('id, callsign, discord_id, workoff_deadline')
    .not('workoff_deadline', 'is', null)
    .lt('workoff_deadline', nowIso);

  // 4. Снятие истёкшего срочного ЧС из Реестра ЧС Блока
  const { data: clearedBlacklist } = await supabase
    .from('blacklist_registry')
    .delete()
    .not('expires_at', 'is', null)
    .lt('expires_at', nowIso)
    .select('id, discord_id');

  const summary = `Автопогашено предупреждений (14 сут.): ${expiredWarns?.length || 0}; выговоров (30 сут.): ${
    expiredRebukes?.length || 0
  }; просрочено отработок (7 сут.): ${overdueProfiles?.length || 0}; снято срочных ЧС: ${
    clearedBlacklist?.length || 0
  }.`;

  await supabase.from('audit_logs').insert({
    action_type: 'CRON_DAILY_AUDIT',
    details: summary,
  });

  await sendImperialWebhook({
    channel: 'isb',
    title: 'СУТОЧНЫЙ ДИСЦИПЛИНАРНЫЙ И РЕЕСТРОВЫЙ АУДИТ (03:00 МСК)',
    description: summary,
    color: (overdueProfiles?.length || 0) > 0 ? 'red' : 'gold',
  });

  return NextResponse.json({
    ok: true,
    timestamp: nowIso,
    summary,
  });
}
