'use client';

import { useState } from 'react';
import { StorefrontShell } from '@/components/storefront/StorefrontShell';
import { Button, QtyStepper, StarRating, Badge } from '@/components/storefront/primitives';
import { IconHeart, IconChevronDown } from '@/components/storefront/icons';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { useCartToast } from '@/store/cart-toast';
import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import { DEMO_MALLS, DEMO_PRODUCTS, getProduct, demoToCartItem } from '@/lib/data/storefront-demo';

interface Props {
  mallSlug: string;
  productId: string;
}

type Tab = 'info' | 'review' | 'qna' | 'return';

// 구성 옵션: 세트 수량 + 추가 할인율
const OPTIONS = [
  { key: '1', label: '1개', mult: 1, extra: 0 },
  { key: '2', label: '2개 세트 (5% 추가 할인)', mult: 2, extra: 0.05 },
  { key: '3', label: '3개 세트 (10% 추가 할인)', mult: 3, extra: 0.1 },
];

const round10 = (n: number) => Math.round(n / 10) * 10;

const QNA = [
  { q: '세트 구성 시에도 무료배송인가요?', a: '네, 2개 세트부터 무료배송입니다.', answered: true },
  { q: '유통기한이 어떻게 되나요?', a: '', answered: false },
];

const REVIEW_FILTERS = ['전체', '포토 리뷰', '재구매', '별점 낮은순'];

export default function ClientPage({ mallSlug, productId }: Props) {
  const mall = DEMO_MALLS.find((m) => m.slug === mallSlug) ?? DEMO_MALLS[0];
  const product = getProduct(productId) ?? DEMO_PRODUCTS[0];
  const isHQ = product.mallSlug !== mall.slug;

  const [opt, setOpt] = useState(OPTIONS[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>('info');
  const [reviewFilter, setReviewFilter] = useState('전체');

  const wished = useWishlistStore((s) => s.ids.includes(product.id));
  const toggleWish = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartToast((s) => s.show);
  const base = `/_mall/${mall.slug}`;

  const unitPrice = round10(product.price * opt.mult * (1 - opt.extra));
  const total = unitPrice * qty;

  const addToCart = () => {
    addItem(demoToCartItem(product, qty, { 구성: opt.label }));
    showToast('장바구니에 담았습니다', { label: '장바구니 보기', href: `${base}/cart` });
  };
  const buyNow = () => {
    addItem(demoToCartItem(product, qty, { 구성: opt.label }));
    window.location.href = `${base}/cart`;
  };

  const TABS: { key: Tab; label: string }[] = [
    { key: 'info', label: '상세정보' },
    { key: 'review', label: `리뷰 ${product.reviewCount}` },
    { key: 'qna', label: 'Q&A' },
    { key: 'return', label: '반품·교환정보' },
  ];

  return (
    <StorefrontShell mall={mall}>
      <div className="mx-auto max-w-[1180px] px-5 pt-6">
        <div className="flex flex-wrap gap-10 lg:gap-14">
          <div className="min-w-[300px] flex-1 basis-[340px] lg:max-w-[520px]">
            <div className="aspect-square overflow-hidden rounded-[10px] bg-paper-3">
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="min-w-[300px] flex-1 basis-[340px]">
            <div className="flex items-center gap-2">
              {isHQ && <Badge variant="hq">본사 상품</Badge>}
              <span className="text-[13px] text-ink-3">{product.store}</span>
            </div>
            <h1 className="mt-2 text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink-1">
              {product.name}
            </h1>
            <button onClick={() => setTab('review')} className="mt-2 flex items-center gap-2">
              <StarRating rating={product.rating} />
              <span className="text-[13px] text-ink-3 underline underline-offset-2">리뷰 {product.reviewCount}개</span>
            </button>

            <div className="my-5 border-t border-paper-4" />

            <div className="text-[14px] text-ink-4 line-through">{formatKRW(product.originalPrice)}</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[30px] font-bold text-clay-2">{calcDiscountRate(product.originalPrice, product.price)}%</span>
              <span className="text-[30px] font-bold text-ink-1">{formatKRW(product.price)}</span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => showToast('3,000원 쿠폰이 발급되었습니다')}>
                쿠폰 받기
              </Button>
              <span className="text-[13px] text-ink-3">
                배송: 평일 오후 2시 이전 결제 시 당일 출고
              </span>
            </div>

            {/* 구성 Select */}
            <label className="mt-6 block text-[13px] text-ink-3">구성</label>
            <div className="relative mt-1.5">
              <select
                value={opt.key}
                onChange={(e) => setOpt(OPTIONS.find((o) => o.key === e.target.value) ?? OPTIONS[0])}
                className="h-11 w-full appearance-none rounded-lg border border-paper-4 bg-white px-3.5 pr-10 text-[14px] text-ink-1 outline-none focus:border-accent-4"
              >
                {OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} · {formatKRW(round10(product.price * o.mult * (1 - o.extra)))}
                  </option>
                ))}
              </select>
              <IconChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-4" />
            </div>

            {/* 수량 */}
            <div className="mt-4 rounded-[10px] bg-paper-2 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-ink-2">수량</span>
                <QtyStepper value={qty} onChange={setQty} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-[15px] text-ink-3">총 상품금액</span>
              <span className="text-[26px] font-bold text-accent-4">{formatKRW(total)}</span>
            </div>

            <div className="mt-5 hidden gap-2 md:flex">
              <button
                onClick={() => toggleWish(product.id)}
                aria-label="찜"
                className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-lg border border-paper-4"
                style={{ color: wished ? '#E0302B' : '#666666' }}
              >
                <IconHeart size={22} filled={wished} />
              </button>
              <Button variant="outline" size="lg" fullWidth onClick={addToCart}>장바구니</Button>
              <Button variant="primary" size="lg" fullWidth onClick={buyNow}>구매하기</Button>
            </div>
          </div>
        </div>

        {/* 탭 */}
        <div className="sticky top-0 z-30 mt-12 border-b border-paper-4 bg-white">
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
            <div className="overflow-hidden rounded-[10px] bg-paper-3">
              <img src={product.image} alt="" className="w-full object-cover" />
            </div>
          )}

          {tab === 'review' && (
            <div>
              <div className="ms-no-scrollbar flex gap-2 overflow-x-auto">
                {REVIEW_FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] ${
                      reviewFilter === f ? 'border-accent-4 bg-accent-1 text-accent-4' : 'border-paper-4 text-ink-3'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <ul className="mt-5 divide-y divide-paper-4">
                {[
                  { user: 'han***', body: '2개 세트로 사니 가성비 좋아요. 구성: 2개 세트', rating: 5 },
                  { user: 'seo**', body: '당일 출고라 빠르게 받았습니다.', rating: 5 },
                ].map((r, i) => (
                  <li key={i} className="py-5">
                    <StarRating rating={r.rating} />
                    <p className="mt-1 text-[12px] text-ink-3">{r.user}</p>
                    <p className="mt-2 text-[15px] leading-[1.6] text-ink-2">{r.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'qna' && (
            <ul className="divide-y divide-paper-4">
              {QNA.map((item, i) => (
                <li key={i} className="py-5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                        item.answered ? 'bg-accent-1 text-accent-4' : 'bg-paper-3 text-ink-4'
                      }`}
                    >
                      {item.answered ? '답변완료' : '답변대기'}
                    </span>
                    <p className="text-[14px] text-ink-2">{item.q}</p>
                  </div>
                  {item.answered && (
                    <div className="mt-2 rounded-lg bg-paper-2 p-3 text-[13px] text-ink-2">
                      <span className="font-semibold text-accent-4">{product.store}</span> {item.a}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {tab === 'return' && (
            <table className="w-full border-collapse text-[13px]">
              <tbody>
                {[
                  ['교환·반품 기간', '수령 후 7일 이내'],
                  ['반품 배송비', '단순 변심 시 왕복 6,000원 (구매자 부담)'],
                  ['교환 불가', '개봉·사용한 상품, 세트 구성 일부 사용 시'],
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
      </div>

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
        <Button variant="primary" size="lg" fullWidth onClick={buyNow}>구매하기</Button>
      </div>
    </StorefrontShell>
  );
}
