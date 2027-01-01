import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
    const reason = encodeURIComponent(sessionError?.message || 'no_user');
    return NextResponse.redirect(
      `${origin}/login?error=auth_failed&reason=${reason}`
    );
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

  const { data: status, error: rpcError } = await supabase.rpc(
    'sync_discord_profile',
    {
      p_discord_id: discordId,
      p_discord_username: discordUsername,
      p_discord_avatar: discordAvatar,
    }
  );

  if (rpcError) {
    return NextResponse.redirect(
      `${origin}/login?error=db_${encodeURIComponent(rpcError.code || 'rpc')}`
    );
  }

  return NextResponse.redirect(
    `${origin}${resolveRedirectPath(String(status || 'pending_screening'))}`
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
