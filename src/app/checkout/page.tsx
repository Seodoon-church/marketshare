'use client';

import { useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { CheckoutSteps } from '@/components/storefront/CheckoutSteps';
import { Button, Input } from '@/components/storefront/primitives';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { useCartToast } from '@/store/cart-toast';
import { formatKRW } from '@/lib/utils/format';
import { groupByMall, sumTotals } from '@/lib/cart/mall-groups';
import { requestServerCheckout, processPaymentWithServerData } from '@/lib/payment/payment-service';
import type { PaymentMethod, PGProvider } from '@/types';

const PAY_METHODS = [
  { id: 'card', label: '신용·체크카드' },
  { id: 'kakao', label: '카카오페이' },
  { id: 'naver', label: '네이버페이' },
  { id: 'toss', label: '토스페이' },
  { id: 'bank', label: '무통장입금' },
];

// 화면 결제수단 → (PortOne PaymentMethod, PGProvider)
const PAY_MAP: Record<string, { method: PaymentMethod; pg: PGProvider }> = {
  card: { method: 'card', pg: 'inicis' },
  kakao: { method: 'kakaopay', pg: 'kakaopay' },
  naver: { method: 'naverpay', pg: 'naverpay' },
  toss: { method: 'card', pg: 'lg' }, // lg → tosspayments
  bank: { method: 'virtual_account', pg: 'inicis' },
};

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const clearMallItems = useCartStore((s) => s.clearMallItems);
  const user = useAuthStore((s) => s.user);
  const showToast = useCartToast((s) => s.show);

  const [pay, setPay] = useState('card');
  const [agree, setAgree] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [addr, setAddr] = useState({ name: '', phone: '', zipcode: '', address: '', addressDetail: '' });

  const groups = groupByMall(items);
  const totals = sumTotals(groups);
  // processCheckout는 몰 단위 → 다중 몰이면 첫 입점몰부터 순차 결제
  const primary = groups[0];

  // PortOne 실키가 설정된 경우에만 실결제. 플레이스홀더/미설정이면 데모(쇼케이스) 유지.
  const impCode = process.env.NEXT_PUBLIC_PORTONE_IMP_CODE;
  const portoneConfigured = !!impCode && impCode !== 'imp00000000';

  const placeOrder = async () => {
    if (!agree || !primary) return;

    // PortOne 미설정 → 데모 흐름(주문완료로 이동). 키 설정 시 자동으로 실결제 활성화.
    if (!portoneConfigured) {
      window.location.href = '/checkout/done';
      return;
    }

    // 실 결제는 로그인 필요 (비로그인 쇼케이스는 로그인 유도)
    if (!user) {
      showToast('결제하려면 로그인이 필요합니다', { label: '로그인', href: '/auth/login' });
      return;
    }
    if (!addr.name.trim() || !addr.phone.trim() || !addr.address.trim()) {
      showToast('받는 분·연락처·주소를 입력하세요');
      return;
    }

    const { method, pg } = PAY_MAP[pay];
    const liveSessionId = primary.items.find((i) => i.liveSessionId)?.liveSessionId ?? undefined;
    const orderName =
      primary.items.length > 1
        ? `${primary.items[0].name} 외 ${primary.items.length - 1}건`
        : primary.items[0].name;

    setPlacing(true);
    try {
      if (groups.length > 1) {
        showToast(`입점몰별로 결제됩니다. '${primary.mallName}'부터 진행합니다`);
      }

      // 1) 서버 체크아웃(재고·쿠폰·수수료·방송 특가 검증 + 주문 생성)
      const checkout = await requestServerCheckout({
        items: primary.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          options: i.options,
        })),
        shippingAddress: {
          name: addr.name.trim(),
          phone: addr.phone.trim(),
          zipcode: addr.zipcode.trim(),
          address: addr.address.trim(),
          addressDetail: addr.addressDetail.trim(),
        },
        paymentMethod: method,
        mallId: primary.mallId,
        liveSessionId,
      });

      // 2) PortOne 결제창 → 서버 검증
      const { payment, verified } = await processPaymentWithServerData({
        merchantUid: checkout.merchantUid,
        totalAmount: checkout.totalAmount,
        orderName,
        buyerEmail: user.email ?? '',
        buyerName: addr.name.trim() || (user.name ?? ''),
        buyerTel: addr.phone.trim(),
        buyerAddr: `${addr.address.trim()} ${addr.addressDetail.trim()}`.trim(),
        buyerPostcode: addr.zipcode.trim(),
        paymentMethod: method,
        pgProvider: pg,
      });

      if (payment.success && verified) {
        clearMallItems(primary.mallId);
        window.location.href = '/checkout/done';
      } else if (!payment.success) {
        showToast(payment.error_msg || '결제가 취소되었습니다');
      } else {
        showToast('결제 검증에 실패했습니다. 고객센터에 문의해 주세요');
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : '결제 처리 중 오류가 발생했습니다');
    } finally {
      setPlacing(false);
    }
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

  const ctaLabel = placing ? '결제 처리 중…' : `${formatKRW(totals.total)} 결제하기`;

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
                  <Input
                    placeholder="이름"
                    value={addr.name}
                    onChange={(e) => setAddr((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] text-ink-3">연락처</label>
                  <Input
                    placeholder="010-0000-0000"
                    inputMode="tel"
                    value={addr.phone}
                    onChange={(e) => setAddr((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  placeholder="우편번호"
                  className="max-w-[160px]"
                  value={addr.zipcode}
                  onChange={(e) => setAddr((p) => ({ ...p, zipcode: e.target.value }))}
                />
                <Button variant="secondary" size="md">주소 검색</Button>
              </div>
              <div className="mt-3 space-y-3">
                <Input
                  placeholder="기본 주소"
                  value={addr.address}
                  onChange={(e) => setAddr((p) => ({ ...p, address: e.target.value }))}
                />
                <Input
                  placeholder="상세 주소"
                  value={addr.addressDetail}
                  onChange={(e) => setAddr((p) => ({ ...p, addressDetail: e.target.value }))}
                />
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

              <Button variant="primary" size="lg" fullWidth className="mt-4 hidden md:flex" disabled={!agree || placing} onClick={placeOrder}>
                {ctaLabel}
              </Button>
            </div>
          </aside>
        </div>
      </Container>

      {/* 모바일 하단 결제바 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-paper-4 bg-white px-4 py-2.5 md:hidden">
        <Button variant="primary" size="lg" fullWidth disabled={!agree || placing} onClick={placeOrder}>
          {ctaLabel}
        </Button>
      </div>
    </PageShell>
  );
}
