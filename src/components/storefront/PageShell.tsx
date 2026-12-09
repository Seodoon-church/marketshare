'use client';

import { Header } from './Header';
import { Footer } from './Footer';
import { BottomTabBar } from './BottomTabBar';

/** 1180px 컨테이너 (좌우 20px 패딩) */
export function Container({
  className = '',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={`mx-auto max-w-[1180px] px-5 ${className}`}>{children}</div>;
}

/**
 * Commerce v2 페이지 공통 셸: 헤더 + 본문 + 푸터 + (모바일)하단 탭바.
 * 본문은 자체적으로 Container 를 사용해 폭을 제어 (풀블리드 섹션 허용).
 */
export function PageShell({
  currentPath,
  mobileBack,
  showMobileCategories,
  bottomTab,
  hideBottomTab,
  children,
}: {
  currentPath?: string;
  mobileBack?: boolean;
  showMobileCategories?: boolean;
  bottomTab?: 'home' | 'category' | 'live' | 'wish' | 'my';
  /** 모바일 하단 탭바 숨김 (상세/결제의 하단 구매바와 중복 방지) */
  hideBottomTab?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header
        currentPath={currentPath}
        mobileBack={mobileBack}
        showMobileCategories={showMobileCategories}
      />
      <main className="flex-1 pb-[72px]">{children}</main>
      <Footer />
      {!hideBottomTab && <BottomTabBar active={bottomTab} />}
    </div>
  );
}
