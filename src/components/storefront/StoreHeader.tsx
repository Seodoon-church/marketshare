'use client';

import { Button } from './primitives';

export interface StoreTab {
  key: string;
  label: string;
  href: string;
}

/**
 * 분양몰 스토어 헤더 (플랫폼 내 스토어 홈 / Storefront 공용).
 * 원형 이니셜 + 몰명 + 메타 + 관심등록 토글 + 탭.
 */
export function StoreHeader({
  name,
  meta,
  tabs,
  activeTab,
  followed,
  onFollow,
  couponLabel,
  onCoupon,
  badge,
  circleSize = 72,
}: {
  name: string;
  meta: string;
  tabs: StoreTab[];
  activeTab?: string;
  followed?: boolean;
  onFollow?: () => void;
  couponLabel?: string;
  onCoupon?: () => void;
  badge?: string;
  circleSize?: number;
}) {
  const initial = name.trim().charAt(0) || '·';

  return (
    <div className="border-b border-paper-4 bg-paper-2">
      <div className="mx-auto max-w-[1180px] px-5">
        <div className="flex flex-wrap items-center gap-5 py-7">
          <div
            className="flex shrink-0 items-center justify-center rounded-full bg-accent-4 font-bold text-white"
            style={{ width: circleSize, height: circleSize, fontSize: circleSize * 0.4 }}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink-1">{name}</h1>
              {badge && (
                <span className="rounded bg-accent-1 px-1.5 py-0.5 text-[11px] font-bold text-accent-4">
                  {badge}
                </span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-ink-3">{meta}</p>
          </div>
          <div className="flex items-center gap-2">
            {onFollow && (
              <Button variant={followed ? 'secondary' : 'primary'} size="sm" onClick={onFollow}>
                {followed ? '관심스토어 ✓' : '관심 등록 +'}
              </Button>
            )}
            {couponLabel && onCoupon && (
              <Button variant="outline" size="sm" onClick={onCoupon}>
                {couponLabel}
              </Button>
            )}
          </div>
        </div>

        {tabs.length > 0 && (
          <nav className="ms-no-scrollbar flex gap-6 overflow-x-auto text-[15px] font-semibold">
            {tabs.map((t) => {
              const on = activeTab === t.key;
              return (
                <a
                  key={t.key}
                  href={t.href}
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1 transition-colors ${
                    on ? 'border-accent-4 text-accent-4' : 'border-transparent text-ink-3 hover:text-ink-1'
                  }`}
                >
                  {t.label}
                </a>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
