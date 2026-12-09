'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { StoreHeader } from '@/components/storefront/StoreHeader';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { SectionTitle } from '@/components/storefront/primitives';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartToast } from '@/store/cart-toast';
import { DEMO_MALLS, DEMO_PRODUCTS } from '@/lib/data/storefront-demo';

interface Props {
  mallSlug: string;
}

export default function ClientPage({ mallSlug }: Props) {
  const mall = DEMO_MALLS.find((m) => m.slug === mallSlug) ?? DEMO_MALLS[0];
  const [followed, setFollowed] = useState(false);
  const wishIds = useWishlistStore((s) => s.ids);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const showToast = useCartToast((s) => s.show);

  const own = DEMO_PRODUCTS.filter((p) => p.mallSlug === mall.slug);
  const storeProducts = own.length > 0 ? own : DEMO_PRODUCTS.slice(0, 4);
  const hqProducts = DEMO_PRODUCTS.filter((p) => p.mallSlug !== mall.slug).slice(0, 4);

  const tabs = [
    { key: 'home', label: '홈', href: `/malls/${mall.slug}` },
    { key: 'all', label: '전체상품', href: `/malls/${mall.slug}/products` },
    { key: 'best', label: '베스트', href: `/malls/${mall.slug}/products` },
    { key: 'live', label: '라이브', href: `/malls/${mall.slug}/live` },
    { key: 'review', label: '리뷰', href: `/malls/${mall.slug}/products` },
  ];

  const follow = () => {
    setFollowed((v) => !v);
    if (!followed) showToast(`${mall.name} 관심 등록 완료`);
  };

  return (
    <PageShell currentPath="/malls" mobileBack bottomTab="home">
      <StoreHeader
        name={mall.name}
        badge="입점몰"
        meta={`${mall.category} · 평점 ${mall.rating} · 관심 ${mall.followers} · 상품 ${mall.productCount}개`}
        tabs={tabs}
        activeTab="home"
        followed={followed}
        onFollow={follow}
        couponLabel="3,000원 쿠폰"
        onCoupon={() => showToast('3,000원 쿠폰이 발급되었습니다')}
      />

      <Container className="pt-6">
        {/* 몰 배너 (sand tint) */}
        <div className="flex min-h-[160px] flex-col justify-center rounded-[14px] bg-sand-tint px-8 py-8">
          <p className="text-[13px] font-semibold text-sand-text">{mall.name} 기획전</p>
          <h2 className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-ink-1">
            겨울 베스트 모음 · 최대 38% 할인
          </h2>
        </div>

        {/* 데이지 뷰티 베스트 */}
        <div className="pt-12">
          <SectionTitle title={`${mall.name} 베스트`} moreHref={`/malls/${mall.slug}/products`} />
          <ProductGrid
            className="mt-6"
            products={storeProducts}
            density="dense"
            hrefBase="/products"
            wishedIds={new Set(wishIds)}
            onToggleWish={toggleWish}
            rankStart={1}
          />
        </div>

        {/* 마켓셰어 본사 추천 상품 */}
        {hqProducts.length > 0 && (
          <div className="pt-12">
            <SectionTitle title="마켓셰어 본사 추천 상품" />
            <p className="mt-1 text-[13px] text-ink-3">본사 카탈로그에서 이 스토어가 가져온 상품입니다.</p>
            <ProductGrid
              className="mt-6"
              products={hqProducts}
              density="dense"
              wishedIds={new Set(wishIds)}
              onToggleWish={toggleWish}
            />
          </div>
        )}
      </Container>
    </PageShell>
  );
}
