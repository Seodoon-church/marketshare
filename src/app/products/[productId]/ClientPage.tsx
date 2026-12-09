'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Button, QtyStepper, StarRating } from '@/components/storefront/primitives';
import { IconHeart, IconChevronRight } from '@/components/storefront/icons';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { useCartToast } from '@/store/cart-toast';
import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import { DEMO_PRODUCTS, getProduct, demoToCartItem } from '@/lib/data/storefront-demo';

interface Props {
  productId: string;
}

type Tab = 'info' | 'review' | 'qna' | 'delivery';

const REVIEWS = [
  { user: 'kim***', date: '2026.12.02', rating: 5, body: '흡수가 빠르고 끈적임이 없어요. 재구매 의사 있습니다.' },
  { user: 'lee***', date: '2026.11.28', rating: 5, body: '겨울철 건조함이 확실히 줄었어요. 가격도 특가라 만족.' },
  { user: 'park**', date: '2026.11.21', rating: 4, body: '향이 조금 강한 편이지만 보습력은 좋습니다.' },
];

const DIST = [5, 4, 3, 2, 1].map((star) => ({
  star,
  pct: star === 5 ? 72 : star === 4 ? 20 : star === 3 ? 5 : star === 2 ? 2 : 1,
}));

export default function ClientPage({ productId }: Props) {
  const product = getProduct(productId) ?? DEMO_PRODUCTS[0];
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>('info');
  const wished = useWishlistStore((s) => s.ids.includes(product.id));
  const toggleWish = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartToast((s) => s.show);

  const total = product.price * qty;
  const related = DEMO_PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const addToCart = () => {
    addItem(demoToCartItem(product, qty));
    showToast('장바구니에 담았습니다', { label: '장바구니 보기', href: '/cart' });
  };
  const buyNow = () => {
    addItem(demoToCartItem(product, qty));
    window.location.href = '/cart';
  };

  const TABS: { key: Tab; label: string }[] = [
    { key: 'info', label: '상품정보' },
    { key: 'review', label: `리뷰 ${product.reviewCount}` },
    { key: 'qna', label: '문의' },
    { key: 'delivery', label: '배송·교환·반품' },
  ];

  return (
    <PageShell currentPath="" mobileBack hideBottomTab>
      <Container className="pt-6">
        {/* 2열 */}
        <div className="flex flex-wrap gap-10 lg:gap-14">
          <div className="min-w-[300px] flex-1 basis-[340px] lg:max-w-[560px]">
            <div className="aspect-square overflow-hidden rounded-[10px] bg-paper-3">
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="min-w-[300px] flex-1 basis-[340px]">
            <a href={`/malls/${product.mallSlug}`} className="inline-flex items-center gap-0.5 text-[14px] font-semibold text-accent-4">
              {product.store}
              <IconChevronRight size={14} />
            </a>
            <h1 className="mt-2 text-[26px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink-1">
              {product.name}
            </h1>
            <button
              onClick={() => setTab('review')}
              className="mt-2 flex items-center gap-2"
            >
              <StarRating rating={product.rating} />
              <span className="text-[13px] text-ink-3 underline underline-offset-2">리뷰 {product.reviewCount}개</span>
            </button>

            <div className="my-5 border-t border-paper-4" />

            <div className="text-[14px] text-ink-4 line-through">{formatKRW(product.originalPrice)}</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[30px] font-bold text-clay-2">
                {calcDiscountRate(product.originalPrice, product.price)}%
              </span>
              <span className="text-[30px] font-bold text-ink-1">{formatKRW(product.price)}</span>
            </div>

            {/* 정의목록 */}
            <dl className="mt-6 space-y-3 text-[14px]">
              <div className="flex">
                <dt className="w-[72px] shrink-0 text-ink-3">배송</dt>
                <dd className="text-ink-2">
                  {product.freeShipping ? '무료배송' : '3,000원 (입점몰 기준 30,000원 이상 무료)'}
                  <span className="mt-0.5 block text-[13px] text-ink-3">
                    결제 후 1–2일 내 출고 · {product.store} 직접 발송
                  </span>
                </dd>
              </div>
              <div className="flex">
                <dt className="w-[72px] shrink-0 text-ink-3">결제</dt>
                <dd className="text-ink-2">신용카드 · 카카오페이 · 네이버페이 · 토스페이</dd>
              </div>
            </dl>

            {/* 수량 */}
            <div className="mt-6 rounded-[10px] bg-paper-2 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-ink-2">수량</span>
                <QtyStepper value={qty} onChange={setQty} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-[15px] text-ink-3">총 상품금액</span>
              <span className="text-[26px] font-bold text-accent-4">{formatKRW(total)}</span>
            </div>

            {/* 버튼행 (데스크톱) */}
            <div className="mt-5 hidden gap-2 md:flex">
              <button
                onClick={() => toggleWish(product.id)}
                aria-label="찜"
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg border border-paper-4"
                style={{ color: wished ? '#E0302B' : '#666666' }}
              >
                <IconHeart size={22} filled={wished} />
              </button>
              <Button variant="outline" size="lg" fullWidth onClick={addToCart}>장바구니</Button>
              <Button variant="primary" size="lg" fullWidth onClick={buyNow}>바로 구매</Button>
            </div>
          </div>
        </div>

        {/* sticky 탭 */}
        <div className="sticky top-[53px] z-30 mt-14 border-b border-paper-4 bg-white md:top-[171px]">
          <div className="ms-no-scrollbar flex gap-6 overflow-x-auto text-[15px] font-semibold">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-3 ${
                  tab === t.key ? 'border-accent-4 text-accent-4' : 'border-transparent text-ink-3 hover:text-ink-1'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-8">
          {tab === 'info' && (
            <div>
              <div className="overflow-hidden rounded-[10px] bg-paper-3">
                <img src={product.image} alt="" className="w-full object-cover" />
              </div>
              <h3 className="mt-10 border-t border-ink-1 pt-4 text-[18px] font-bold text-ink-1">상품정보 제공고시</h3>
              <table className="mt-3 w-full border-collapse text-[13px]">
                <tbody>
                  {[
                    ['품명/모델명', product.name],
                    ['제조국', '대한민국'],
                    ['판매자', product.store],
                    ['A/S 책임자', `${product.store} 고객센터`],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-b border-paper-4">
                      <th className="w-[34%] bg-paper-2 px-4 py-3 text-left font-semibold text-ink-2">{k}</th>
                      <td className="px-4 py-3 text-ink-2">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'review' && (
            <div>
              <div className="flex flex-wrap items-center gap-10 rounded-[10px] bg-paper-2 p-6">
                <div className="text-center">
                  <div className="text-[42px] font-bold text-ink-1">{product.rating.toFixed(1)}</div>
                  <StarRating rating={product.rating} />
                </div>
                <div className="min-w-[220px] flex-1 space-y-1.5">
                  {DIST.map((d) => (
                    <div key={d.star} className="flex items-center gap-2 text-[12px] text-ink-3">
                      <span className="w-6">{d.star}점</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-4">
                        <div className="h-full bg-accent-4" style={{ width: `${d.pct}%` }} />
                      </div>
                      <span className="w-8 text-right">{d.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <ul className="mt-6 divide-y divide-paper-4">
                {REVIEWS.map((r, i) => (
                  <li key={i} className="py-5">
                    <StarRating rating={r.rating} />
                    <p className="mt-1 text-[12px] text-ink-3">{r.user} · {r.date}</p>
                    <p className="mt-2 text-[15px] leading-[1.6] text-ink-2">{r.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'qna' && (
            <div className="flex flex-col items-center py-16 text-center">
              <p className="text-[15px] text-ink-2">등록된 문의가 없습니다.</p>
              <p className="mt-1 text-[13px] text-ink-3">상품에 대해 궁금한 점을 문의해 보세요.</p>
              <Button variant="outline" size="md" className="mt-5">상품 문의하기</Button>
            </div>
          )}

          {tab === 'delivery' && (
            <table className="w-full border-collapse text-[13px]">
              <tbody>
                {[
                  ['배송 방법', '택배'],
                  ['배송비', product.freeShipping ? '무료' : '3,000원 (30,000원 이상 무료)'],
                  ['출고일', '결제 후 1–2일 내 출고'],
                  ['교환·반품', '수령 후 7일 이내 신청 가능 (단순 변심 시 왕복 배송비 구매자 부담)'],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-paper-4">
                    <th className="w-[34%] bg-paper-2 px-4 py-3 text-left font-semibold text-ink-2">{k}</th>
                    <td className="px-4 py-3 text-ink-2">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 함께 보면 좋은 상품 */}
        {related.length > 0 && (
          <div className="pt-14">
            <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink-1">함께 보면 좋은 상품</h2>
            <ProductGrid className="mt-6" products={related} density="dense" />
          </div>
        )}
      </Container>

      {/* 모바일 하단 구매바 */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-paper-4 bg-white px-4 py-2.5 md:hidden">
        <button
          onClick={() => toggleWish(product.id)}
          aria-label="찜"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-paper-4"
          style={{ color: wished ? '#E0302B' : '#666666' }}
        >
          <IconHeart size={22} filled={wished} />
        </button>
        <Button variant="outline" size="lg" fullWidth onClick={addToCart}>장바구니</Button>
        <Button variant="primary" size="lg" fullWidth onClick={buyNow}>바로 구매</Button>
      </div>
    </PageShell>
  );
}
