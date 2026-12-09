'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { BannerCarousel, type BannerSlide } from '@/components/storefront/BannerCarousel';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { SectionTitle, Chip, StarRating } from '@/components/storefront/primitives';
import { IconArrowRight } from '@/components/storefront/icons';
import { useWishlistStore } from '@/store/wishlist-store';
import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import {
  DEMO_PRODUCTS,
  DEMO_MALLS,
  DEMO_LIVES,
  CATEGORY_LABEL,
  type DemoCategory,
} from '@/lib/data/storefront-demo';

const BANNERS: BannerSlide[] = [
  {
    eyebrow: '데이지 뷰티 기획전',
    title: ['겨울 보습 루틴,', '세럼·크림 최대 38%'],
    desc: '12월 15일까지 · 입점몰 단독 특가',
    ctaLabel: '기획전 보기',
    ctaHref: '/malls/daisy-beauty',
    bg: '#E6EAF2',
  },
  {
    eyebrow: '더헬스랩 신규 입점',
    title: ['하루 한 알 영양제,', '첫 구매 25% 할인'],
    desc: '멀티비타민 · 프로바이오틱스',
    ctaLabel: '상품 보기',
    ctaHref: '/products/dp1',
    bg: '#F6F0E6',
  },
  {
    eyebrow: 'LIVE · 지금 방송 중',
    title: ['라이브에서만', '만나는 가격'],
    desc: '방송 중 구매 시 추가 할인 쿠폰 적용',
    ctaLabel: '라이브 입장',
    ctaHref: '/live',
    bg: '#111111',
    light: true,
  },
];

const TABS: (DemoCategory | 'all')[] = ['all', 'beauty', 'health', 'living', 'food'];

export default function HomePage() {
  const [tab, setTab] = useState<DemoCategory | 'all'>('all');
  const wishIds = useWishlistStore((s) => s.ids);
  const toggleWish = useWishlistStore((s) => s.toggle);

  const ranked = [...DEMO_PRODUCTS]
    .filter((p) => tab === 'all' || p.category === tab)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 8);

  const newArrivals = DEMO_PRODUCTS.slice(0, 4);

  return (
    <PageShell currentPath="/" showMobileCategories bottomTab="home">
      <Container className="pt-6">
        <BannerCarousel slides={BANNERS} />
      </Container>

      {/* 지금 많이 찾는 상품 */}
      <Container className="pt-14">
        <SectionTitle title="지금 많이 찾는 상품" moreHref="/shop" />
        <div className="ms-no-scrollbar mt-4 flex gap-2 overflow-x-auto border-b border-paper-4 pb-4">
          {TABS.map((t) => (
            <Chip key={t} active={tab === t} onClick={() => setTab(t)}>
              {CATEGORY_LABEL[t]}
            </Chip>
          ))}
        </div>
        <ProductGrid
          className="mt-6"
          products={ranked}
          rankStart={1}
          wishedIds={new Set(wishIds)}
          onToggleWish={toggleWish}
        />
      </Container>

      {/* 라이브 쇼핑 (풀블리드 ink-1 밴드) */}
      <section className="mt-16 bg-ink-1 py-11">
        <Container>
          <div className="flex items-end justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-[13px] text-white/70">
                <span className="inline-block h-[7px] w-[7px] rounded-full bg-clay-2" />
                지금 방송 중 1개 · 예정 3개
              </p>
              <h2 className="mt-2 text-[24px] font-bold tracking-[-0.02em] text-white">라이브 쇼핑</h2>
            </div>
            <a href="/live" className="flex items-center gap-0.5 text-[13px] font-semibold text-white/80 hover:text-white">
              편성표 전체보기
              <IconArrowRight size={14} />
            </a>
          </div>

          <div
            className="mt-6 grid gap-5"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))' }}
          >
            {DEMO_LIVES.map((live) => (
              <a key={live.id} href="/live" className="group flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-paper-3">
                  <img src={live.image} alt={live.title} className="h-full w-full object-cover" />
                  <span
                    className={`absolute left-2 top-2 flex h-[22px] items-center rounded px-1.5 text-[11px] font-bold text-white ${
                      live.status === 'live' ? 'bg-clay-2' : 'bg-ink-1/90'
                    }`}
                  >
                    {live.status === 'live' ? 'LIVE' : '예정'}
                  </span>
                  {live.status === 'live' && live.viewers && (
                    <span className="absolute right-2 top-2 rounded bg-black/50 px-1.5 py-0.5 text-[11px] text-white">
                      👁 {live.viewers}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 line-clamp-1 text-[15px] font-semibold text-white">{live.title}</p>
                <p className="text-[12px] text-white/50">{live.mall}</p>
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-white/10 p-2">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-paper-3">
                    <img src={live.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] text-white/90">{live.product.name}</p>
                    <p className="text-[13px] font-bold">
                      <span style={{ color: '#FF8A80' }}>
                        {calcDiscountRate(live.product.originalPrice, live.product.price)}%
                      </span>{' '}
                      <span className="text-white">{formatKRW(live.product.price)}</span>
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* 추천 입점몰 */}
      <Container className="pt-14">
        <SectionTitle title="추천 입점몰" moreHref="/malls" />
        <div
          className="mt-6 grid gap-4"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}
        >
          {DEMO_MALLS.map((mall) => {
            const thumbs = DEMO_PRODUCTS.filter((p) => p.mallSlug === mall.slug).slice(0, 3);
            return (
              <a
                key={mall.slug}
                href={`/malls/${mall.slug}`}
                className="rounded-[10px] border border-paper-4 p-[18px] transition-colors hover:border-ink-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-1 text-[17px] font-bold text-accent-4">
                    {mall.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-bold text-ink-1">{mall.name}</p>
                    <p className="text-[12px] text-ink-3">
                      {mall.category} · 관심 {mall.followers}
                    </p>
                  </div>
                  <StarRating rating={mall.rating} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {thumbs.map((t) => (
                    <div key={t.id} className="aspect-square overflow-hidden rounded-md bg-paper-3">
                      <img src={t.image} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              </a>
            );
          })}
        </div>
      </Container>

      {/* 새로 들어온 상품 */}
      <Container className="pt-14">
        <SectionTitle title="새로 들어온 상품" moreHref="/shop" />
        <ProductGrid
          className="mt-6"
          products={newArrivals}
          wishedIds={new Set(wishIds)}
          onToggleWish={toggleWish}
        />
      </Container>

      {/* 판매자 모집 배너 */}
      <Container className="pt-14">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[14px] bg-accent-4 px-9 py-8">
          <div>
            <p className="text-[13px] font-semibold text-accent-2">판매자 모집</p>
            <h3 className="mt-1 text-[24px] font-bold text-white">
              마켓셰어에서 내 쇼핑몰을 열어보세요
            </h3>
            <p className="mt-2 text-[14px] text-accent-1">
              개설비 0원 · 평균 이틀 승인 · 본사 상품 자동 입고
            </p>
          </div>
          <a
            href="/franchise"
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-white px-5 text-[14px] font-semibold text-accent-4"
          >
            분양 안내 보기
            <IconArrowRight size={16} />
          </a>
        </div>
      </Container>
    </PageShell>
  );
}
