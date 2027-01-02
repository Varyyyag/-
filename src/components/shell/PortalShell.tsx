'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield,
  Users,
  UserCheck,
  Sliders,
  FileText,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  Radio,
  Database,
  Building2,
  RefreshCw,
} from 'lucide-react';
import { clsx } from 'clsx';
import { createClient } from '@/lib/supabase/client';
import { usePendingBadges } from '@/lib/usePendingBadges';
import type { SoldierProfile, PublicAlertStatus } from '@/types/database';

interface PortalShellProps {
  profile: SoldierProfile;
  alertStatus: PublicAlertStatus | null;
  hasCommandAccess: boolean;
  hasCmsAccess: boolean;
  children: React.ReactNode;
}

export function PortalShell({
  profile,
  alertStatus,
  hasCommandAccess,
  hasCmsAccess,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const badges = usePendingBadges(profile, hasCommandAccess, pathname);

  const isAlertActive =
    alertStatus?.alert_mode && alertStatus.alert_mode !== 'ПОВСЕДНЕВНЫЙ';

  const handleRefreshPortal = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => {
      window.location.reload();
    }, 350);
  };

  const navItems = [
    {
      href: '/hq',
      label: 'Штаб и Строй',
      shortLabel: 'Штаб',
      icon: Users,
      visible: true,
      badge: 0,
      badgeTone: 'gold' as const,
    },
    {
      href: '/unit',
      label: 'Контур соединения',
      shortLabel: 'Соединение',
      icon: Building2,
      visible: true,
      badge: badges.unit,
      badgeTone: 'gold' as const,
    },
    {
      href: '/profile',
      label: 'Личное дело',
      shortLabel: 'Личное дело',
      icon: UserCheck,
      visible: true,
      badge: 0,
      badgeTone: 'gold' as const,
    },
    {
      href: '/command',
      label: 'Пульт управления',
      shortLabel: 'Пульт',
      icon: Sliders,
      visible: hasCommandAccess,
      badge: badges.command,
      badgeTone: 'alert' as const,
    },
    {
      href: '/docs',
      label: 'Документы и Рапорты',
      shortLabel: 'Документы',
      icon: FileText,
      visible: true,
      badge: badges.docs,
      badgeTone: 'emerald' as const,
    },
  ].filter((item) => item.visible);

  const totalAlerts = badges.command + badges.unit + badges.docs;

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const rankName = profile.ranks?.name ?? 'Курсант';

  const renderBadgePill = (count: number, tone: 'alert' | 'gold' | 'emerald') => {
    if (!count || count <= 0) return null;
    const toneClass =
      tone === 'alert'
        ? 'bg-[#E74C3C] text-[#F2F2F2]'
        : tone === 'emerald'
        ? 'bg-[#2ECC71] text-[#121316]'
        : 'bg-[#C5A059] text-[#121316]';

    return (
      <span
        className={clsx(
          'ml-auto inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold leading-none animate-pulse',
          toneClass
        )}
      >
        {count > 99 ? '99+' : count}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* ДЕСКТОП И ПЛАНШЕТ (≥768px): МОНОЛИТНАЯ ЛЕВАЯ БОКОВАЯ ПАНЕЛЬ (260px) */}
      <aside className="hidden md:flex md:w-[260px] md:shrink-0 md:flex-col md:fixed md:inset-y-0 border-r border-[#C5A059]/20 bg-[#181A1F] z-30">
        <div className="flex items-center justify-between gap-2 border-b border-[#C5A059]/20 px-4 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#C5A059]/40 bg-[#121316]">
              <Shield className="h-5 w-5 text-[#C5A059]" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#F2F2F2] truncate">
                АСС СКИПЕТР
              </div>
              <div className="font-mono text-[10px] tracking-widest text-[#C5A059] truncate">
                8-ОТО // ИМПЕРСКИЙ БЛОК
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefreshPortal}
            title="Обновить данные портала"
            aria-label="Обновить данные портала"
            className="shrink-0 rounded-[4px] border border-[#C5A059]/25 bg-[#121316] p-2 text-[#C5A059] hover:border-[#C5A059] active:scale-[0.95] transition-colors"
          >
            <RefreshCw
              className={clsx('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
              strokeWidth={1.75}
            />
          </button>
        </div>

        <div className="border-b border-[#C5A059]/20 p-4">
          <div className="rounded-[4px] border border-[#C5A059]/20 bg-[#1E2128] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-[#C5A059]">
                {profile.badge_number || 'БЕЗ ЖЕТОНА'}
              </span>
              <span className="rounded-[2px] bg-[#2ECC71]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#2ECC71]">
                В СТРОЮ
              </span>
            </div>
            <div className="mt-1.5 text-sm font-bold uppercase tracking-wider text-[#F2F2F2] truncate">
              {profile.callsign || profile.discord_username || 'ВОЕННОСЛУЖАЩИЙ'}
            </div>
            <div className="mt-0.5 text-xs text-[#8E929B] truncate">
              {rankName} • {profile.department_code || 'РЕЗЕРВ'}
            </div>
          </div>

          <div
            className={clsx(
              'mt-3 flex items-center justify-between rounded-[4px] px-3 py-2 text-xs font-mono border',
              isAlertActive
                ? 'border-[#E74C3C]/60 bg-[#E74C3C]/15 text-[#E74C3C] animate-pulse'
                : 'border-[#C5A059]/15 bg-[#121316] text-[#8E929B]'
            )}
          >
            <span className="flex items-center gap-1.5">
              {isAlertActive ? (
                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Radio className="h-3.5 w-3.5 text-[#2ECC71]" strokeWidth={1.5} />
              )}
              <span>РЕЖИМ:</span>
            </span>
            <span className="font-bold text-[#F2F2F2]">
              {alertStatus?.alert_mode || 'ПОВСЕДНЕВНЫЙ'}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'relative flex items-center gap-3 px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors',
                  active
                    ? 'bg-[#1E2128] text-[#DFC07A]'
                    : 'text-[#8E929B] hover:bg-[#1E2128]/50 hover:text-[#F2F2F2]'
                )}
              >
                {active && (
                  <span className="absolute inset-y-0 left-0 w-[3px] bg-imperial-gold-grad" />
                )}
                <Icon
                  className={clsx(
                    'h-4 w-4 shrink-0',
                    active ? 'text-[#C5A059]' : 'text-[#8E929B]'
                  )}
                  strokeWidth={1.5}
                />
                <span className="truncate">{item.label}</span>
                {renderBadgePill(item.badge, item.badgeTone)}
              </Link>
            );
          })}

          {hasCmsAccess && (
            <Link
              href="/cms"
              className={clsx(
                'relative flex items-center gap-3 px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors',
                pathname.startsWith('/cms')
                  ? 'bg-[#1E2128] text-[#DFC07A]'
                  : 'text-[#8E929B] hover:bg-[#1E2128]/50 hover:text-[#F2F2F2]'
              )}
            >
              {pathname.startsWith('/cms') && (
                <span className="absolute inset-y-0 left-0 w-[3px] bg-imperial-gold-grad" />
              )}
              <Database className="h-4 w-4 text-[#C5A059]" strokeWidth={1.5} />
              <span>CMS // Реестры ИГШ</span>
            </Link>
          )}
        </nav>

        <div className="border-t border-[#C5A059]/20 p-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#E74C3C]/30 bg-[#121316] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#8E929B] transition-colors hover:border-[#E74C3C] hover:text-[#E74C3C] active:scale-[0.98]"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>ЗАВЕРШИТЬ СЕССИЮ</span>
          </button>
        </div>
      </aside>

      {/* СМАРТФОН (<768px): ВЕРХНЯЯ ШТАБНАЯ ШАПКА */}
      <header
        className={clsx(
          'sticky top-0 z-30 flex md:hidden items-center justify-between border-b px-4 py-3 backdrop-blur-md',
          isAlertActive
            ? 'border-[#E74C3C] bg-[#241416]/95'
            : 'border-[#C5A059]/20 bg-[#181A1F]/90'
        )}
      >
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-[#C5A059]" strokeWidth={1.5} />
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2F2F2]">
              АСС СКИПЕТР
            </div>
            <div className="font-mono text-[10px] text-[#C5A059]">
              {profile.badge_number || '8-ОТО'} •{' '}
              {alertStatus?.alert_mode || 'ПОВСЕДНЕВНЫЙ'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefreshPortal}
            aria-label="Обновить данные портала"
            className="rounded-[4px] border border-[#C5A059]/25 bg-[#1E2128] p-2 text-[#C5A059] active:scale-[0.95] transition-transform"
          >
            <RefreshCw
              className={clsx('h-4 w-4 text-[#C5A059]', isRefreshing && 'animate-spin')}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Открыть штабное меню"
            className="relative rounded-[4px] border border-[#C5A059]/25 bg-[#1E2128] p-2 text-[#F2F2F2] active:scale-[0.96]"
          >
            <Menu className="h-4 w-4 text-[#C5A059]" strokeWidth={1.5} />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#E74C3C] ring-2 ring-[#181A1F] animate-pulse" />
            )}
          </button>
        </div>
      </header>

      {/* МОБИЛЬНАЯ ВЫЕЗЖАЮЩАЯ БОКОВАЯ ШТОРКА (DRAWER) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative ml-auto flex w-72 max-w-[85vw] flex-col border-l border-[#C5A059]/30 bg-[#181A1F] p-5 z-10">
            <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
              <span className="font-mono text-xs uppercase tracking-widest text-[#C5A059]">
                ТЕРМИНАЛ СВЯЗИ
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-[4px] border border-[#C5A059]/20 p-1.5 text-[#8E929B]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 rounded-[4px] border border-[#C5A059]/20 bg-[#1E2128] p-3.5">
              <div className="font-mono text-xs text-[#C5A059]">
                {profile.badge_number || 'БЕЗ ЖЕТОНА'}
              </div>
              <div className="mt-1 text-base font-bold uppercase text-[#F2F2F2]">
                {profile.callsign || profile.discord_username}
              </div>
              <div className="mt-0.5 text-xs text-[#8E929B]">
                {rankName} • {profile.department_code || 'РЕЗЕРВ'}
              </div>
            </div>

            <div className="mt-4 space-y-1.5 flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={clsx(
                      'flex items-center gap-3 rounded-[4px] px-3.5 py-3 text-xs font-semibold uppercase tracking-wider border',
                      active
                        ? 'border-[#C5A059]/40 bg-[#1E2128] text-[#DFC07A]'
                        : 'border-transparent text-[#8E929B]'
                    )}
                  >
                    <Icon className="h-4 w-4 text-[#C5A059] shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{item.label}</span>
                    {renderBadgePill(item.badge, item.badgeTone)}
                  </Link>
                );
              })}

              {hasCmsAccess && (
                <Link
                  href="/cms"
                  onClick={() => setDrawerOpen(false)}
                  className={clsx(
                    'flex items-center gap-3 rounded-[4px] px-3.5 py-3 text-xs font-semibold uppercase tracking-wider border',
                    pathname.startsWith('/cms')
                      ? 'border-[#C5A059]/40 bg-[#1E2128] text-[#DFC07A]'
                      : 'border-transparent text-[#8E929B]'
                  )}
                >
                  <Database className="h-4 w-4 text-[#C5A059]" strokeWidth={1.5} />
                  <span>CMS // Реестры ИГШ</span>
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#E74C3C]/40 bg-[#121316] py-3 text-xs font-semibold uppercase tracking-wider text-[#E74C3C]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              <span>ВЫЙТИ ИЗ СИСТЕМЫ</span>
            </button>
          </div>
        </div>
      )}

      {/* ОСНОВНАЯ РАБОЧАЯ ОБЛАСТЬ КОНТЕНТА */}
      <main className="flex-1 md:pl-[260px] pb-24 md:pb-8">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
          {children}
        </div>
      </main>

      {/* СМАРТФОН (<768px): НИЖНЯЯ ПЛАВАЮЩАЯ ПАНЕЛЬ НАВИГАЦИИ */}
      <nav className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t border-[#C5A059]/25 bg-[#181A1F]/90 backdrop-blur-md pb-safe">
        <div
          className={clsx(
            'grid h-16',
            navItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
          )}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const badgeBg =
              item.badgeTone === 'alert'
                ? 'bg-[#E74C3C] text-[#F2F2F2]'
                : item.badgeTone === 'emerald'
                ? 'bg-[#2ECC71] text-[#121316]'
                : 'bg-[#C5A059] text-[#121316]';

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'relative flex flex-col items-center justify-center gap-1 text-[9px] font-semibold uppercase tracking-wider transition-colors active:scale-[0.95]',
                  active ? 'text-[#DFC07A]' : 'text-[#8E929B]'
                )}
              >
                {active && (
                  <span className="absolute top-0 inset-x-2 h-[2px] bg-imperial-gold-grad" />
                )}
                <div className="relative">
                  <Icon
                    className={clsx(
                      'h-4 w-4',
                      active ? 'text-[#C5A059]' : 'text-[#8E929B]'
                    )}
                    strokeWidth={1.5}
                  />
                  {item.badge > 0 && (
                    <span
                      className={clsx(
                        'absolute -top-1.5 -right-2.5 inline-flex min-w-[14px] h-[14px] items-center justify-center rounded-full px-1 font-mono text-[8px] font-bold leading-none animate-pulse ring-1 ring-[#181A1F]',
                        badgeBg
                      )}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-[70px]">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
