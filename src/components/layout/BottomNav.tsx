'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, IdCard, Sliders, FileText, Building2 } from 'lucide-react';

interface BottomNavProps {
  hasCommandAccess?: boolean;
}

export function BottomNav({ hasCommandAccess = false }: BottomNavProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/hq', label: 'Штаб', icon: Shield, show: true },
    { href: '/unit', label: 'Соединение', icon: Building2, show: true },
    { href: '/profile', label: 'Дело', icon: IdCard, show: true },
    { href: '/command', label: 'Пульт', icon: Sliders, show: hasCommandAccess },
    { href: '/docs', label: 'Документы', icon: FileText, show: true },
  ].filter((item) => item.show);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#C5A059]/25 bg-[#121316]/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around py-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-1.5 py-1 text-[9px] font-mono uppercase tracking-wider transition-colors ${
                isActive ? 'text-[#C5A059] font-bold' : 'text-[#8E929B] hover:text-[#F2F2F2]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={isActive ? 2.2 : 1.6} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
