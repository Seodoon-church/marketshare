'use client';

import { StorefrontShell } from '@/components/storefront/StorefrontShell';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { SectionTitle, StarRating } from '@/components/storefront/primitives';
import { IconChevronRight } from '@/components/storefront/icons';
import { useWishlistStore } from '@/store/wishlist-store';
import { DEMO_MALLS, DEMO_PRODUCTS } from '@/lib/data/storefront-demo';

const REVIEWS = [
  { user: 'choi***', rating: 5, body: '포장도 꼼꼼하고 배송도 빨라요. 재구매합니다.', product: 'DP5 비타민 세럼' },
  { user: 'yoon**', rating: 5, body: '피부가 촉촉해졌어요. 겨울 필수템!', product: '수분 집중 크림' },
];

interface Props {
  mallSlug: string;
}

export default function ClientPage({ mallSlug }: Props) {
  const mall = DEMO_MALLS.find((m) => m.slug === mallSlug) ?? DEMO_MALLS[0];
  const wishIds = useWishlistStore((s) => s.ids);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const base = `/_mall/${mall.slug}`;

  const own = DEMO_PRODUCTS.filter((p) => p.mallSlug === mall.slug);
  const products = own.length > 0 ? own : DEMO_PRODUCTS.slice(0, 6);
  const best = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  const hq = DEMO_PRODUCTS.filter((p) => p.mallSlug !== mall.slug).slice(0, 4);

  return (
    <StorefrontShell mall={mall}>
      <div className="mx-auto max-w-[1180px] px-5">
        {/* 단독 기획 배너 */}
        <div className="mt-6 flex min-h-[300px] flex-col justify-center rounded-[14px] bg-accent-1 px-10 py-12">
          <p className="text-[14px] font-semibold text-accent-4">{mall.name} 단독 기획전</p>
          <h2 className="mt-3 text-[34px] font-bold leading-[1.2] tracking-[-0.03em] text-ink-1">
            겨울 베스트,
            <br />
            지금 가장 사랑받는 상품
          </h2>
          <p className="mt-3 text-[15px] text-ink-2">관심스토어 등록하고 3,000원 쿠폰 받아가세요.</p>
        </div>

        {/* 공지 한 줄 */}
        <a href={`${base}/products`} className="mt-5 flex items-center gap-3 rounded-lg border border-paper-4 px-4 py-3">
          <span className="rounded bg-accent-4 px-1.5 py-0.5 text-[11px] font-bold text-white">공지</span>
          <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">
            12월 배송 안내 — 설 연휴 전 주문은 12/26까지 결제 완료 시 순차 출고됩니다.
          </span>
          <IconChevronRight size={16} className="text-ink-4" />
        </a>

        {/* 베스트 */}
        <div className="pt-12">
          <SectionTitle title="베스트" moreHref={`${base}/products`} />
          <ProductGrid
            className="mt-6"
            products={best}
            density="dense"
            hrefBase={`${base}/products`}
            wishedIds={new Set(wishIds)}
            onToggleWish={toggleWish}
            rankStart={1}
          />
        </div>

        {/* 전체 상품 */}
        <div className="pt-12">
          <SectionTitle title="전체 상품" moreHref={`${base}/products`} />
          <ProductGrid
            className="mt-6"
            products={products}
            density="dense"
            hrefBase={`${base}/products`}
            wishedIds={new Set(wishIds)}
            onToggleWish={toggleWish}
          />
        </div>

        {/* 구매 고객 리뷰 */}
        <div className="pt-12">
          <SectionTitle title="구매 고객 리뷰" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {REVIEWS.map((r, i) => (
              <div key={i} className="flex gap-3 rounded-[10px] bg-paper-2 p-4">
                <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-md bg-paper-3">
                  <img src={DEMO_PRODUCTS[i]?.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <StarRating rating={r.rating} />
                  <p className="mt-1.5 text-[14px] leading-[1.5] text-ink-2">{r.body}</p>
                  <p className="mt-1 text-[12px] text-ink-4">{r.user} · {r.product}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 본사 추천 상품 */}
        {hq.length > 0 && (
          <div className="pt-12">
            <SectionTitle title="본사 추천 상품" />
            <ProductGrid
              className="mt-6"
              products={hq}
              density="dense"
              hrefBase={`${base}/products`}
              wishedIds={new Set(wishIds)}
              onToggleWish={toggleWish}
            />
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
