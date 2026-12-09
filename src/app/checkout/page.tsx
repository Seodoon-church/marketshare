'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { CheckoutSteps } from '@/components/storefront/CheckoutSteps';
import { Button, Input } from '@/components/storefront/primitives';
import { useCartStore } from '@/store/cart-store';
import { formatKRW } from '@/lib/utils/format';
import { groupByMall, sumTotals } from '@/lib/cart/mall-groups';

const PAY_METHODS = [
  { id: 'card', label: '신용·체크카드' },
  { id: 'kakao', label: '카카오페이' },
  { id: 'naver', label: '네이버페이' },
  { id: 'toss', label: '토스페이' },
  { id: 'bank', label: '무통장입금' },
];

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const [pay, setPay] = useState('card');
  const [agree, setAgree] = useState(true);

  const groups = groupByMall(items);
  const totals = sumTotals(groups);

  // 결제: 실결제 연결 단계에서 lib/payment/payment-service.ts의 requestServerCheckout
  //   (processCheckout) → PortOne SDK → verifyPayment → paymentWebhook 로 교체.
  //   방송 중 담은 상품은 cart item의 liveSessionId가 실려 있으므로, 그때 그 값을
  //   requestServerCheckout({ ..., liveSessionId })로 넘기면 #2 방송 수수료·세션 매출 귀속이 작동.
  //   현재는 데모로 주문완료로 이동(데모 상품은 Firestore 미존재 → 서버 체크아웃 대상 아님).
  const placeOrder = () => {
    if (!agree) return;
    window.location.href = '/checkout/done';
  };

  if (items.length === 0) {
    return (
      <PageShell mobileBack hideBottomTab>
        <Container className="pt-8">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink-1">주문·결제</h1>
          <div className="flex flex-col items-center py-24 text-center">
            <p className="text-[15px] text-ink-2">주문할 상품이 없습니다.</p>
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
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink-1">주문·결제</h1>
          <CheckoutSteps current={2} />
        </div>

        <div className="mt-6 flex flex-wrap gap-8 pb-24 md:pb-0">
          <div className="min-w-[300px] flex-1 basis-[560px] space-y-8">
            {/* 배송지 */}
            <section>
              <h2 className="text-[16px] font-bold text-ink-1">배송지</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
                <div>
                  <label className="mb-1 block text-[13px] text-ink-3">받는 분</label>
                  <Input placeholder="이름" />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] text-ink-3">연락처</label>
                  <Input placeholder="010-0000-0000" inputMode="tel" />
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Input placeholder="우편번호" className="max-w-[160px]" />
                <Button variant="secondary" size="md">주소 검색</Button>
              </div>
              <div className="mt-3 space-y-3">
                <Input placeholder="기본 주소" />
                <Input placeholder="상세 주소" />
              </div>
            </section>

            {/* 주문 상품 */}
            <section className="border-t border-paper-4 pt-6">
              <h2 className="text-[16px] font-bold text-ink-1">주문 상품 {items.length}개</h2>
              <ul className="mt-3 space-y-3">
                {items.map((item, i) => {
                  const sale = item.salePrice ?? item.price;
                  return (
                    <li key={i} className="flex items-center gap-3">
                      <div className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-md bg-paper-3">
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[14px] text-ink-2">{item.name}</p>
                        <p className="text-[12px] text-ink-3">수량 {item.quantity}</p>
                      </div>
                      <span className="text-[14px] font-semibold text-ink-1">{formatKRW(sale * item.quantity)}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* 결제 수단 */}
            <section className="border-t border-paper-4 pt-6">
              <h2 className="text-[16px] font-bold text-ink-1">결제 수단</h2>
              <div
                className="mt-3 grid gap-2"
                style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
              >
                {PAY_METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPay(m.id)}
                    className={`h-[52px] rounded-lg border text-[14px] font-semibold transition-colors ${
                      pay === m.id ? 'border-accent-4 bg-accent-1 text-accent-4' : 'border-paper-4 text-ink-2 hover:border-ink-5'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* 요약 */}
          <aside className="w-full md:sticky md:top-[180px] md:max-w-[380px] md:flex-1 md:self-start">
            <div className="rounded-[10px] border border-paper-4 p-5">
              <h2 className="text-[16px] font-bold text-ink-1">결제 금액</h2>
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
                <span className="text-[14px] text-ink-2">최종 결제 금액</span>
                <span className="text-[24px] font-bold text-accent-4">{formatKRW(totals.total)}</span>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-2 text-[13px] text-ink-3">
                <input type="checkbox" checked={agree} onChange={() => setAgree((v) => !v)} className="mt-0.5 h-4 w-4 accent-[#1C2F55]" />
                주문 내용을 확인했으며, 결제에 동의합니다. (필수)
              </label>

              <Button variant="primary" size="lg" fullWidth className="mt-4 hidden md:flex" disabled={!agree} onClick={placeOrder}>
                {formatKRW(totals.total)} 결제하기
              </Button>
            </div>
          </aside>
        </div>
      </Container>

      {/* 모바일 하단 결제바 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-paper-4 bg-white px-4 py-2.5 md:hidden">
        <Button variant="primary" size="lg" fullWidth disabled={!agree} onClick={placeOrder}>
          {formatKRW(totals.total)} 결제하기
        </Button>
      </div>
    </PageShell>
  );
}
