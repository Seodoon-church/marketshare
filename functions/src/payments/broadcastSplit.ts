// ============================================
// MCN 방송 수수료 — 순수 계산 로직 (I/O 없음, 단위 테스트 대상)
// ============================================

/** 방송 특가 적용 여부 판정 + 적용 단가 */
export function broadcastUnitPrice(
  baseUnitPrice: number,
  hasLiveSession: boolean,
  p: { broadcastEnabled: boolean; broadcastSpecialPrice?: number | null }
): { unitPrice: number; isBroadcastPrice: boolean } {
  if (
    hasLiveSession &&
    p.broadcastEnabled &&
    p.broadcastSpecialPrice != null &&
    p.broadcastSpecialPrice > 0
  ) {
    return { unitPrice: p.broadcastSpecialPrice, isBroadcastPrice: true };
  }
  return { unitPrice: baseUnitPrice, isBroadcastPrice: false };
}

/** 본사 상품(headquarters) 품목의 셀럽 지급 방송 수수료 (그 외 0) */
export function lineBroadcastCommission(
  sourceType: string,
  lineTotal: number,
  broadcastRate: number
): number {
  return sourceType === "headquarters"
    ? Math.round(lineTotal * (broadcastRate / 100))
    : 0;
}

/**
 * 몰 정산 금액 계산.
 * - 셀럽몰: 본사 수수료는 자기상품에만(셀럽→본사). 본사상품은 방송 수수료만 셀럽 몫.
 *   settlement = ownProductRevenue - commission + broadcastCommission
 * - 일반몰: 기존 공식 (subtotal - commission - referralCommission)
 */
export function computeSettlementFinancials(p: {
  isCelebMall: boolean;
  subtotal: number;
  ownProductRevenue: number;
  broadcastCommission: number;
  commissionRate: number;
  referralCommissionRate: number;
}): { commission: number; referralCommission: number; settlementAmount: number } {
  if (p.isCelebMall) {
    const commission = Math.round(p.ownProductRevenue * (p.commissionRate / 100));
    return {
      commission,
      referralCommission: 0,
      settlementAmount: p.ownProductRevenue - commission + p.broadcastCommission,
    };
  }
  const commission = Math.round(p.subtotal * (p.commissionRate / 100));
  const referralCommission = Math.round(p.subtotal * (p.referralCommissionRate / 100));
  return {
    commission,
    referralCommission,
    settlementAmount: p.subtotal - commission - referralCommission,
  };
}
