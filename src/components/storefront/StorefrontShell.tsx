'use client';

import { Button } from './primitives';
import { IconSearch, IconBag } from './icons';
import { useCartStore } from '@/store/cart-store';
import { useStorefrontStore } from '@/store/storefront-store';
import { useCartToast } from '@/store/cart-toast';
import type { DemoMall } from '@/lib/data/storefront-demo';

export const STOREFRONT_MENU = [
  { key: 'all', label: '전체상품' },
  { key: 'best', label: '베스트' },
  { key: 'skincare', label: '스킨케어' },
  { key: 'hairbody', label: '헤어·바디' },
  { key: 'health', label: '건강식품' },
  { key: 'living', label: '리빙' },
  { key: 'food', label: '푸드' },
  { key: 'notice', label: '공지사항' },
];

/**
 * Storefront v2 스토어 중심 셸: 플랫폼 띠 + 스토어 헤더(검색·메뉴) + 본문 + 판매자 푸터.
 * 관심스토어 등록 시 3,000원 쿠폰 자동 발급(토스트).
 */
export function StorefrontShell({
  mall,
  activeMenu,
  children,
}: {
  mall: DemoMall;
  activeMenu?: string;
  children: React.ReactNode;
}) {
  const base = `/_mall/${mall.slug}`;
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const followed = useStorefrontStore((s) => s.followedMalls.includes(mall.slug));
  const toggleFollow = useStorefrontStore((s) => s.toggleFollow);
  const showToast = useCartToast((s) => s.show);

  const onFollow = () => {
    const { followed: nowFollowed, couponIssued } = toggleFollow(mall.slug);
    if (nowFollowed) {
      showToast(
        couponIssued
          ? '관심스토어 등록 · 3,000원 쿠폰이 발급되었습니다'
          : '관심스토어로 등록되었습니다',
        { label: '장바구니 보기', href: `${base}/cart` }
      );
    }
  };

  const initial = mall.name.charAt(0);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* 플랫폼 띠 */}
      <div className="border-b border-paper-4 bg-paper-2">
        <div className="mx-auto flex h-11 max-w-[1180px] items-center gap-4 px-5 text-[12px] text-ink-3">
          <a href="/" className="font-semibold text-ink-2">마켓셰어 입점몰</a>
          <div className="hidden flex-1 sm:block">
            <form action="/search" className="flex h-7 max-w-[300px] items-center rounded-md border border-paper-4 bg-white px-2.5">
              <input name="q" placeholder="마켓셰어 전체 검색" className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-ink-4" />
              <IconSearch size={14} className="text-ink-4" />
            </form>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <a href="/auth/login" className="hover:text-ink-1">로그인</a>
            <a href="/mypage/orders" className="hidden hover:text-ink-1 sm:inline">주문배송조회</a>
            <a href={`${base}/cart`} className="relative flex items-center gap-1 hover:text-ink-1">
              <IconBag size={16} />
              {cartCount > 0 && <span className="font-semibold text-accent-4">{cartCount}</span>}
            </a>
          </div>
        </div>
      </div>

      {/* 스토어 헤더 */}
      <div className="border-b border-ink-1 bg-white">
        <div className="mx-auto max-w-[1180px] px-5">
          <div className="flex flex-wrap items-center gap-4 py-5">
            <div
              className="flex items-center justify-center rounded-full bg-accent-4 text-[22px] font-bold text-white"
              style={{ width: 56, height: 56 }}
            >
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-[26px] font-bold tracking-[-0.02em] text-ink-1">{mall.name}</h1>
              <p className="mt-0.5 text-[13px] text-ink-3">
                {mall.category} · 관심고객 {mall.followers} · 평점 {mall.rating}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant={followed ? 'secondary' : 'primary'} size="sm" onClick={onFollow}>
                {followed ? '관심스토어 ✓' : '관심스토어 등록'}
              </Button>
              <Button variant="secondary" size="sm">판매자 문의</Button>
            </div>
          </div>

          <nav className="ms-no-scrollbar flex gap-6 overflow-x-auto text-[15px] font-semibold">
            {STOREFRONT_MENU.map((m) => {
              const on = activeMenu === m.key;
              return (
                <a
                  key={m.key}
                  href={m.key === 'all' ? `${base}/products` : `${base}/products`}
                  className={`shrink-0 whitespace-nowrap border-b-[3px] pb-3 pt-1 ${
                    on ? 'border-accent-4 text-accent-4' : 'border-transparent text-ink-3 hover:text-ink-1'
                  }`}
                >
                  {m.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="flex-1 pb-[72px]">{children}</main>

      {/* 판매자 푸터 */}
      <footer className="mt-16 border-t border-paper-4 bg-paper-2">
        <div className="mx-auto max-w-[1180px] px-5 py-10 text-[12px] leading-[1.8] text-ink-3">
          <p className="text-[13px] font-bold text-ink-2">{mall.name}</p>
          <p>
            상호: {mall.name} · 대표: (입점몰 대표자) · 사업자등록번호: (몰별 정보) · 통신판매업신고: (몰별 정보)
          </p>
          <p>고객센터: (몰별 정보) · 평일 10:00–17:00</p>
          <p className="mt-3 border-t border-paper-4 pt-3 text-ink-4">
            본 스토어는 마켓셰어 입점몰입니다. 마켓셰어는 통신판매중개자로서 거래 당사자가 아니며, 상품·거래
            책임은 {mall.name}에 있습니다. · © 2026 MarketShare
          </p>
        </div>
      </footer>
    </div>
  );
}
