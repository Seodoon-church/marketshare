'use client';

import { IconHome, IconMenu, IconLiveDot, IconHeart, IconUser } from './icons';

const TABS = [
  { key: 'home', label: '홈', href: '/', Icon: IconHome },
  { key: 'category', label: '카테고리', href: '/shop', Icon: IconMenu },
  { key: 'live', label: '라이브', href: '/live', Icon: IconLiveDot },
  { key: 'wish', label: '찜', href: '/mypage/wishlist', Icon: IconHeart },
  { key: 'my', label: '마이', href: '/mypage', Icon: IconUser },
];

/** 모바일 하단 탭바 (60px). 활성 탭 accent-4. */
export function BottomTabBar({ active }: { active?: 'home' | 'category' | 'live' | 'wish' | 'my' }) {
  return (
    <nav className="sticky bottom-0 z-40 grid h-[60px] grid-cols-5 border-t border-paper-4 bg-white md:hidden">
      {TABS.map(({ key, label, href, Icon }) => {
        const on = active === key;
        return (
          <a
            key={key}
            href={href}
            className={`flex flex-col items-center justify-center gap-1 ${on ? 'text-accent-4' : 'text-ink-3'}`}
          >
            <Icon size={22} />
            <span className="text-[10px] font-semibold">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
