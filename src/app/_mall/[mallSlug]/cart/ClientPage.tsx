'use client';

import { StorefrontShell } from '@/components/storefront/StorefrontShell';
import { Button, QtyStepper } from '@/components/storefront/primitives';
import { IconX } from '@/components/storefront/icons';
import { useCartStore } from '@/store/cart-store';
import { useStorefrontStore, STORE_COUPON_AMOUNT } from '@/store/storefront-store';
import { formatKRW } from '@/lib/utils/format';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/lib/cart/mall-groups';
import { DEMO_MALLS, getProduct } from '@/lib/data/storefront-demo';

interface Props {
  mallSlug: string;
}

export default function ClientPage({ mallSlug }: Props) {
  const mall = DEMO_MALLS.find((m) => m.slug === mallSlug) ?? DEMO_MALLS[0];
  const allItems = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const hasCoupon = useStorefrontStore((s) => s.couponMalls.includes(mall.slug));
  const base = `/_mall/${mall.slug}`;

  // 이 스토어 상품만 (단일 몰 그룹)
  const items = allItems.filter((i) => i.mallId === mall.slug);

  const productAmount = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const saleAmount = items.reduce((s, i) => s + (i.salePrice ?? i.price) * i.quantity, 0);
  const itemDiscount = productAmount - saleAmount;
  const hasFreeItem = items.some((i) => getProduct(i.productId)?.freeShipping);
  const shipping = items.length === 0 || hasFreeItem || saleAmount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const coupon = hasCoupon && items.length > 0 ? Math.min(STORE_COUPON_AMOUNT, saleAmount) : 0;
  const total = saleAmount + shipping - coupon;

  if (items.length === 0) {
    return (
      <StorefrontShell mall={mall}>
        <div className="mx-auto max-w-[1180px] px-5 pt-8">
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">장바구니</h1>
          <div className="flex flex-col items-center py-24 text-center">
            <p className="text-[15px] text-ink-2">장바구니에 담긴 상품이 없습니다.</p>
            <Button variant="primary" size="md" className="mt-5" onClick={() => (window.location.href = `${base}/products`)}>
              상품 보러 가기
            </Button>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell mall={mall}>
      <div className="mx-auto max-w-[1180px] px-5 pt-6">
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">장바구니</h1>

        <div className="mt-6 flex flex-wrap gap-8 pb-10">
          <div className="min-w-[300px] flex-1 basis-[560px]">
            <div className="overflow-hidden rounded-[10px] border border-paper-4">
              <div className="bg-paper-2 px-4 py-2.5 text-[13px] font-semibold text-ink-2">{mall.name}</div>
              <div className="divide-y divide-paper-4">
                {items.map((item, i) => {
                  const sale = item.salePrice ?? item.price;
                  return (
                    <div key={i} className="flex gap-3 p-4">
                      <a href={`${base}/products/${item.productId}`} className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-md bg-paper-3">
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                      </a>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[14px] text-ink-2">{item.name}</p>
                        {item.options?.구성 && (
                          <p className="mt-0.5 text-[12px] text-ink-3">구성: {item.options.구성}</p>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <QtyStepper
                            value={item.quantity}
                            onChange={(q) => updateQuantity(item.productId, q, item.options)}
                            size={32}
                          />
                          <span className="text-[17px] font-bold text-ink-1">{formatKRW(sale * item.quantity)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId, item.options)}
                        aria-label="삭제"
                        className="shrink-0 text-ink-4 hover:text-ink-1"
                      >
                        <IconX size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="w-full md:sticky md:top-6 md:max-w-[380px] md:flex-1 md:self-start">
            <div className="rounded-[10px] border border-paper-4 p-5">
              <h2 className="text-[16px] font-bold text-ink-1">결제 예정</h2>
              <dl className="mt-4 space-y-2.5 text-[14px]">
                <div className="flex justify-between">
                  <dt className="text-ink-3">상품 금액</dt>
                  <dd className="text-ink-2">{formatKRW(productAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">상품 할인</dt>
                  <dd className="text-clay-2">- {formatKRW(itemDiscount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">쿠폰 할인</dt>
                  <dd className={coupon > 0 ? 'text-clay-2' : 'text-ink-4'}>
                    {coupon > 0 ? `- ${formatKRW(coupon)}` : '관심스토어 등록 시 3,000원'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">배송비</dt>
                  <dd className="text-ink-2">{shipping === 0 ? '무료' : formatKRW(shipping)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-paper-4 pt-4">
                <span className="text-[14px] text-ink-2">결제 예정 금액</span>
                <span className="text-[24px] font-bold text-accent-4">{formatKRW(total)}</span>
              </div>
              <Button variant="primary" size="lg" fullWidth className="mt-4" onClick={() => (window.location.href = '/checkout')}>
                {formatKRW(total)} 주문하기
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </StorefrontShell>
  );
}
