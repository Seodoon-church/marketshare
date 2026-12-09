import type { CartItem } from '@/types';
import { getProduct } from '@/lib/data/storefront-demo';

export const FREE_SHIPPING_THRESHOLD = 30000;
export const SHIPPING_FEE = 3000;

/** 장바구니 아이템 고유 키 (상품 + 옵션) */
export function cartItemKey(i: CartItem): string {
  return `${i.productId}|${JSON.stringify(i.options ?? {})}`;
}

export interface MallGroup {
  mallId: string;
  mallName: string;
  items: CartItem[];
  subtotal: number; // 판매가 합
  originalSubtotal: number; // 정가 합
  shippingFee: number;
  freeRemaining: number; // 무료배송까지 더 담아야 하는 금액 (0이면 이미 무료)
}

function itemSale(i: CartItem): number {
  return (i.salePrice ?? i.price) * i.quantity;
}
function itemOriginal(i: CartItem): number {
  return i.price * i.quantity;
}
function isFreeShippingItem(i: CartItem): boolean {
  return getProduct(i.productId)?.freeShipping ?? false;
}

/**
 * 몰 단위 그룹화 + 배송비 계산.
 * 규칙: 몰 내 무료배송 상품이 있거나 소계 ≥ 30,000원이면 배송비 0, 아니면 3,000원.
 * selectedKeys 가 주어지면 해당 아이템만 집계.
 */
export function groupByMall(items: CartItem[], selectedKeys?: Set<string>): MallGroup[] {
  const targeted = selectedKeys ? items.filter((i) => selectedKeys.has(cartItemKey(i))) : items;
  const map = new Map<string, MallGroup>();

  for (const i of targeted) {
    let g = map.get(i.mallId);
    if (!g) {
      g = {
        mallId: i.mallId,
        mallName: i.mallName,
        items: [],
        subtotal: 0,
        originalSubtotal: 0,
        shippingFee: 0,
        freeRemaining: 0,
      };
      map.set(i.mallId, g);
    }
    g.items.push(i);
    g.subtotal += itemSale(i);
    g.originalSubtotal += itemOriginal(i);
  }

  for (const g of map.values()) {
    const hasFreeItem = g.items.some(isFreeShippingItem);
    const free = hasFreeItem || g.subtotal >= FREE_SHIPPING_THRESHOLD;
    g.shippingFee = g.items.length === 0 || free ? 0 : SHIPPING_FEE;
    g.freeRemaining = free ? 0 : Math.max(0, FREE_SHIPPING_THRESHOLD - g.subtotal);
  }

  return [...map.values()];
}

export interface CartTotals {
  productAmount: number; // 정가 합
  discount: number; // 정가 - 판매가
  shipping: number;
  total: number;
}

export function sumTotals(groups: MallGroup[]): CartTotals {
  const productAmount = groups.reduce((s, g) => s + g.originalSubtotal, 0);
  const saleAmount = groups.reduce((s, g) => s + g.subtotal, 0);
  const shipping = groups.reduce((s, g) => s + g.shippingFee, 0);
  const discount = productAmount - saleAmount;
  return { productAmount, discount, shipping, total: saleAmount + shipping };
}
