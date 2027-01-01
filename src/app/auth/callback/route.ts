import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`);
  }

  const supabase = await createClient();
  const { data: sessionData, error: sessionError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (sessionError || !sessionData.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const user = sessionData.user;
  const discordId =
    user.user_metadata?.provider_id ||
    user.user_metadata?.sub ||
    user.identities?.[0]?.id ||
    '';

  const discordUsername =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.custom_claims?.global_name ||
    'Боец';

  const discordAvatar = user.user_metadata?.avatar_url || null;

  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  // 1. Проверка реестра ЧС Блока
  let isBlacklisted = false;
  if (discordId) {
    const { data: banRows } = await adminSupabase
      .from('blacklist_registry')
      .select('id, is_permanent, expires_at')
      .eq('discord_id', discordId);

    if (banRows && banRows.length > 0) {
      const now = new Date();
      isBlacklisted = banRows.some(
        (b) => b.is_permanent || (b.expires_at && new Date(b.expires_at) > now)
      );
    }
  }

  // 2. Поиск существующего профиля по auth_user_id
  const { data: existingByAuth } = await adminSupabase
    .from('profiles')
    .select('id, onboarding_status')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (existingByAuth) {
    const nextStatus = isBlacklisted
      ? 'blacklisted'
      : existingByAuth.onboarding_status;

    await adminSupabase
      .from('profiles')
      .update({
        discord_username: discordUsername,
        discord_avatar: discordAvatar,
        onboarding_status: nextStatus,
      })
      .eq('id', existingByAuth.id);

    return NextResponse.redirect(
      `${origin}${resolveRedirectPath(nextStatus)}`
    );
  }

  // 3. Поиск предзагруженного профиля по discord_id (Sync by Discord ID)
  if (discordId) {
    const { data: preImportedProfile } = await adminSupabase
      .from('profiles')
      .select('id, onboarding_status')
      .eq('discord_id', discordId)
      .maybeSingle();

    if (preImportedProfile) {
      const nextStatus = isBlacklisted
        ? 'blacklisted'
        : preImportedProfile.onboarding_status;

      await adminSupabase
        .from('profiles')
        .update({
          auth_user_id: user.id,
          discord_username: discordUsername,
          discord_avatar: discordAvatar,
          onboarding_status: nextStatus,
        })
        .eq('id', preImportedProfile.id);

      return NextResponse.redirect(
        `${origin}${resolveRedirectPath(nextStatus)}`
      );
    }
  }

  // 4. Новый кандидат: создаём запись на Ступень 1 с rank_id = 1
  const initialStatus = isBlacklisted ? 'blacklisted' : 'pending_screening';

  const { error: insertError } = await adminSupabase.from('profiles').insert({
    auth_user_id: user.id,
    discord_id: discordId || `unverified_${user.id}`,
    discord_username: discordUsername,
    discord_avatar: discordAvatar,
    onboarding_status: initialStatus,
    rank_id: 1,
  });

  if (insertError) {
    return NextResponse.redirect(
      `${origin}/login?error=db_${encodeURIComponent(insertError.code || 'insert')}`
    );
  }

  return NextResponse.redirect(
    `${origin}${resolveRedirectPath(initialStatus)}`
  );
}

function resolveRedirectPath(status: string): string {
  switch (status) {
    case 'blacklisted':
      return '/onboarding/blacklisted';
    case 'pending_screening':
    case 'rejected_screening':
      return '/onboarding/screening';
    case 'approved_rookie':
    case 'in_training_kmb':
      return '/onboarding/register';
    case 'active_duty':
      return '/profile';
    default:
      return '/onboarding/screening';
  }
}
