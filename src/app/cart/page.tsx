'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { CheckoutSteps } from '@/components/storefront/CheckoutSteps';
import { Button, QtyStepper } from '@/components/storefront/primitives';
import { IconX } from '@/components/storefront/icons';
import { useCartStore } from '@/store/cart-store';
import { formatKRW } from '@/lib/utils/format';
import { cartItemKey, groupByMall, sumTotals } from '@/lib/cart/mall-groups';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  // 기본은 전체 선택. 해제한 항목만 추적 → 신규 담은 항목은 자동 선택, 마운트 effect 불필요.
  const [deselected, setDeselected] = useState<Set<string>>(new Set());

  const allKeys = items.map(cartItemKey);
  const isSelected = (key: string) => !deselected.has(key);
  const selectedKeys = new Set(allKeys.filter(isSelected));
  const allSelected = allKeys.length > 0 && selectedKeys.size === allKeys.length;
  const groups = groupByMall(items, selectedKeys);
  const totals = sumTotals(groups);
  const selectedCount = selectedKeys.size;

  const toggle = (key: string) =>
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const toggleAll = () => setDeselected(allSelected ? new Set(allKeys) : new Set());

  const removeSelected = () => {
    items.filter((i) => isSelected(cartItemKey(i))).forEach((i) => removeItem(i.productId, i.options));
  };

  if (items.length === 0) {
    return (
      <PageShell mobileBack bottomTab="home">
        <Container className="pt-8">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink-1">장바구니</h1>
          <div className="flex flex-col items-center py-24 text-center">
            <p className="text-[15px] text-ink-2">장바구니가 비어 있습니다.</p>
            <Button variant="primary" size="md" className="mt-5" onClick={() => (window.location.href = '/shop')}>
              쇼핑하러 가기
            </Button>
          </div>
        </Container>
      </PageShell>
    );
  }

  return (
    <PageShell mobileBack hideBottomTab>
      <Container className="pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink-1">장바구니</h1>
          <CheckoutSteps current={1} />
        </div>

        <div className="mt-6 flex flex-wrap gap-8">
          {/* 좌: 아이템 */}
          <div className="min-w-[300px] flex-1 basis-[560px]">
            <div className="flex items-center justify-between border-b border-paper-4 pb-3">
              <label className="flex cursor-pointer items-center gap-2 text-[14px] text-ink-2">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4 accent-[#1C2F55]" />
                전체 선택 ({selectedCount}/{items.length})
              </label>
              <button onClick={removeSelected} className="text-[13px] text-ink-3 hover:text-clay-2">선택 삭제</button>
            </div>

            <div className="mt-4 space-y-4">
              {groupByMall(items).map((g) => (
                <div key={g.mallId} className="overflow-hidden rounded-[10px] border border-paper-4">
                  <div className="bg-paper-2 px-4 py-2.5 text-[13px] font-semibold text-ink-2">
                    {g.mallName} · 입점몰 배송
                  </div>
                  <div className="divide-y divide-paper-4">
                    {g.items.map((item) => {
                      const key = cartItemKey(item);
                      const sale = item.salePrice ?? item.price;
                      return (
                        <div key={key} className="flex gap-3 p-4">
                          <input
                            type="checkbox"
                            checked={isSelected(key)}
                            onChange={() => toggle(key)}
                            className="mt-1 h-4 w-4 shrink-0 accent-[#1C2F55]"
                          />
                          <a href={`/products/${item.productId}`} className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-md bg-paper-3">
                            <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                          </a>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-[14px] text-ink-2">{item.name}</p>
                            <div className="mt-1 flex items-baseline gap-1.5">
                              {sale < item.price && (
                                <span className="text-[12px] text-ink-4 line-through">{formatKRW(item.price)}</span>
                              )}
                              <span className="text-[14px] font-bold text-ink-1">{formatKRW(sale)}</span>
                            </div>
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
                  <div className="flex items-center justify-between bg-paper-2 px-4 py-2.5 text-[13px] text-ink-3">
                    <span>
                      상품 {formatKRW(g.subtotal)} + 배송비 {g.shippingFee === 0 ? '무료' : formatKRW(g.shippingFee)}
                    </span>
                    {g.freeRemaining > 0 && (
                      <span className="text-accent-4">{formatKRW(g.freeRemaining)} 더 담으면 무료배송</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 우: 결제 예정 */}
          <aside className="w-full md:sticky md:top-[180px] md:max-w-[380px] md:flex-1">
            <div className="rounded-[10px] border border-paper-4 p-5">
              <h2 className="text-[16px] font-bold text-ink-1">결제 예정 금액</h2>
              <dl className="mt-4 space-y-2.5 text-[14px]">
                <div className="flex justify-between">
                  <dt className="text-ink-3">상품 금액</dt>
                  <dd className="text-ink-2">{formatKRW(totals.productAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">할인 금액</dt>
                  <dd className="text-clay-2">- {formatKRW(totals.discount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">배송비</dt>
                  <dd className="text-ink-2">{totals.shipping === 0 ? '무료' : formatKRW(totals.shipping)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-paper-4 pt-4">
                <span className="text-[14px] text-ink-2">합계</span>
                <span className="text-[24px] font-bold text-accent-4">{formatKRW(totals.total)}</span>
              </div>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                className="mt-4"
                disabled={selectedCount === 0}
                onClick={() => (window.location.href = '/checkout')}
              >
                {selectedCount === 0 ? '주문할 상품을 선택하세요' : `${formatKRW(totals.total)} 주문하기`}
              </Button>
            </div>
          </aside>
        </div>
      </Container>
    </PageShell>
  );
}
