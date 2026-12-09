'use client';

import { useEffect, useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { Button } from '@/components/storefront/primitives';
import { IconCheck } from '@/components/storefront/icons';
import { useCartStore } from '@/store/cart-store';
import { formatKRW, generateOrderNumber } from '@/lib/utils/format';
import { groupByMall, sumTotals } from '@/lib/cart/mall-groups';

export default function OrderDonePage() {
  const clearCart = useCartStore((s) => s.clearCart);
  // 첫 렌더에서 주문 스냅샷 확정 (장바구니 비우기 전 금액 캡처)
  const [snapshot] = useState(() => {
    const items = useCartStore.getState().items;
    return { orderNo: generateOrderNumber(), total: sumTotals(groupByMall(items)).total };
  });

  // 마운트 후 장바구니 비우기
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <PageShell hideBottomTab>
      <Container className="flex flex-col items-center pt-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-1">
          <IconCheck size={28} className="text-accent-4" />
        </div>
        <h1 className="mt-6 text-[26px] font-bold tracking-[-0.02em] text-ink-1">주문이 완료되었습니다</h1>
        <p className="mt-3 text-[14px] text-ink-3">
          입점몰별로 순차 출고되며, 출고 시 알림톡으로 안내합니다.
        </p>

        <div className="mt-8 w-full max-w-[420px] rounded-[10px] border border-paper-4 text-left">
          <Row label="주문번호" value={snapshot.orderNo} mono />
          <Row label="결제 수단" value="신용·체크카드" />
          <Row label="결제 금액" value={formatKRW(snapshot.total)} last />
        </div>

        <div className="mt-8 flex w-full max-w-[420px] gap-3">
          <Button variant="outline" size="lg" fullWidth onClick={() => (window.location.href = '/mypage/orders')}>
            주문 상세 보기
          </Button>
          <Button variant="primary" size="lg" fullWidth onClick={() => (window.location.href = '/shop')}>
            쇼핑 계속하기
          </Button>
        </div>
      </Container>
    </PageShell>
  );
}

function Row({ label, value, mono, last }: { label: string; value: string; mono?: boolean; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-5 py-3.5 ${last ? '' : 'border-b border-paper-4'}`}>
      <span className="text-[13px] text-ink-3">{label}</span>
      <span className={`text-[14px] font-semibold text-ink-1 ${mono ? 'tabular-nums tracking-wide' : ''}`}>{value}</span>
    </div>
  );
}
