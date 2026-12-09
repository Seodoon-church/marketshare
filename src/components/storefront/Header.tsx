'use client';

import { useCartStore } from '@/store/cart-store';
import { IconSearch, IconUser, IconBag, IconHeart, IconChevronLeft } from './icons';

const GNB = [
  { label: '베스트', href: '/shop' },
  { label: '라이브', href: '/live' },
  { label: '뷰티', href: '/shop?category=beauty' },
  { label: '헬스', href: '/shop?category=health' },
  { label: '생활', href: '/shop?category=living' },
  { label: '식품', href: '/shop?category=food' },
  { label: '입점몰', href: '/malls' },
];

const MOBILE_CATS = ['베스트', '뷰티', '헬스', '생활', '식품', '입점몰'];

interface HeaderProps {
  /** 현재 경로 — GNB 활성 표시 */
  currentPath?: string;
  /** 모바일에서 뒤로가기 버튼 표시 (홈/목록이 아닌 상세 화면 등) */
  mobileBack?: boolean;
  /** 모바일 카테고리 가로 스크롤 행 표시 (홈/목록) */
  showMobileCategories?: boolean;
}

export function Header({ currentPath, mobileBack, showMobileCategories }: HeaderProps) {
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <header className="sticky top-0 z-40 border-b border-paper-4 bg-white">
      {/* ───────── Desktop ───────── */}
      <div className="hidden md:block">
        {/* 유틸바 */}
        <div className="border-b border-paper-3">
          <div className="mx-auto flex h-[34px] max-w-[1180px] items-center px-5 text-[12px] text-ink-3">
            <a href="/create-mall" className="font-semibold text-accent-4">
              내 쇼핑몰 개설하기
            </a>
            <span className="mx-3 text-paper-4">|</span>
            <span>입점·분양 문의 support@howglobal.co.kr</span>
            <div className="flex-1" />
            <nav className="flex items-center gap-4">
              <a href="/auth/login" className="hover:text-ink-1">로그인</a>
              <a href="/auth/register" className="hover:text-ink-1">회원가입</a>
              <a href="/mypage/orders" className="hover:text-ink-1">주문배송조회</a>
              <a href="/support" className="hover:text-ink-1">고객센터</a>
            </nav>
          </div>
        </div>

        {/* 메인 행 */}
        <div className="mx-auto flex h-[88px] max-w-[1180px] items-center gap-10 px-5">
          <a href="/" className="shrink-0 text-[28px] font-bold tracking-[-0.03em] text-accent-4">
            마켓셰어
          </a>
          <form action="/search" className="flex max-w-[520px] flex-1">
            <div className="flex h-[46px] w-full items-center rounded-lg border-2 border-accent-4 bg-white px-4">
              <input
                name="q"
                placeholder="상품명, 브랜드, 입점몰을 검색하세요"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-ink-1 placeholder:text-ink-4 outline-none"
              />
              <button type="submit" aria-label="검색" className="ml-2 flex text-accent-4">
                <IconSearch size={20} />
              </button>
            </div>
          </form>
          <div className="flex shrink-0 items-center gap-[22px]">
            <a href="/mypage" className="flex flex-col items-center gap-1 text-ink-2 hover:text-accent-4">
              <IconUser size={22} />
              <span className="text-[11px]">마이</span>
            </a>
            <a href="/mypage/wishlist" className="flex flex-col items-center gap-1 text-ink-2 hover:text-accent-4">
              <IconHeart size={22} />
              <span className="text-[11px]">찜</span>
            </a>
            <a href="/cart" className="relative flex flex-col items-center gap-1 text-ink-2 hover:text-accent-4">
              <IconBag size={22} />
              <span className="text-[11px]">장바구니</span>
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-4 px-1 text-[11px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </a>
          </div>
        </div>

        {/* GNB */}
        <div className="border-t border-paper-3">
          <div className="mx-auto flex h-[48px] max-w-[1180px] items-center px-5 text-[15px] font-semibold">
            <a href="/shop" className="flex items-center gap-1.5 text-ink-1">
              <span className="flex flex-col gap-[3px]">
                <span className="block h-[1.5px] w-4 bg-ink-1" />
                <span className="block h-[1.5px] w-4 bg-ink-1" />
                <span className="block h-[1.5px] w-4 bg-ink-1" />
              </span>
              전체 카테고리
            </a>
            <span className="mx-5 h-4 w-px bg-paper-4" />
            <nav className="flex items-center gap-7">
              {GNB.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={
                    currentPath === item.href ? 'text-accent-4' : 'text-ink-2 hover:text-accent-4'
                  }
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="flex-1" />
            <a href="/franchise" className="text-[14px] font-semibold text-accent-4">
              분양몰 안내
            </a>
          </div>
        </div>
      </div>

      {/* ───────── Mobile ───────── */}
      <div className="md:hidden">
        <div className="flex h-[52px] items-center gap-3 px-4">
          {mobileBack ? (
            <button
              type="button"
              aria-label="뒤로"
              onClick={() => window.history.back()}
              className="flex text-ink-1"
            >
              <IconChevronLeft size={22} />
            </button>
          ) : null}
          <a href="/" className="text-[22px] font-bold tracking-[-0.03em] text-accent-4">
            마켓셰어
          </a>
          <div className="flex-1" />
          <a href="/search" aria-label="검색" className="flex text-ink-1">
            <IconSearch size={21} />
          </a>
          <a href="/cart" aria-label="장바구니" className="relative flex text-ink-1">
            <IconBag size={21} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-4 px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </a>
        </div>
        {showMobileCategories && (
          <div className="ms-no-scrollbar flex h-[42px] items-center gap-5 overflow-x-auto border-t border-paper-3 px-4 text-[15px] font-semibold">
            {MOBILE_CATS.map((c) => (
              <a key={c} href="/shop" className="shrink-0 whitespace-nowrap text-ink-2">
                {c}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
