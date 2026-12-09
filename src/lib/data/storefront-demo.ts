/**
 * Commerce v2 리디자인 데모 데이터.
 * ⚠️ Static Export 마케팅/소비자 화면용 임시 데이터 — 실제 상품 연동 시 교체.
 * 상품 이미지는 public/images/redesign/dp*.png (임시 일러스트).
 */

import type { CartItem } from '@/types';

export type DemoCategory = 'beauty' | 'health' | 'living' | 'food';

export interface DemoProduct {
  id: string;
  name: string;
  store: string;
  mallSlug: string;
  category: DemoCategory;
  price: number;
  originalPrice: number;
  image: string;
  rating: number;
  reviewCount: number;
  freeShipping?: boolean;
}

export const CATEGORY_LABEL: Record<DemoCategory | 'all', string> = {
  all: '전체',
  beauty: '뷰티',
  health: '헬스',
  living: '생활',
  food: '식품',
};

const img = (f: string) => `/images/redesign/${f}`;

export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: 'dp5', name: 'DP5 비타민 세럼 50ml', store: '데이지 뷰티', mallSlug: 'daisy-beauty', category: 'beauty', price: 18900, originalPrice: 30500, image: img('dp5.png'), rating: 4.9, reviewCount: 247, freeShipping: true },
  { id: 'dp6', name: '수분 집중 크림 80ml', store: '데이지 뷰티', mallSlug: 'daisy-beauty', category: 'beauty', price: 32000, originalPrice: 37600, image: img('dp6.png'), rating: 4.9, reviewCount: 421, freeShipping: true },
  { id: 'dp3', name: '브라이트닝 앰플 30ml', store: '데이지 뷰티', mallSlug: 'daisy-beauty', category: 'beauty', price: 21000, originalPrice: 28000, image: img('dp3.png'), rating: 4.7, reviewCount: 134 },
  { id: 'dp1', name: '멀티비타민 60정', store: '더헬스랩', mallSlug: 'thehealthlab', category: 'health', price: 24500, originalPrice: 32600, image: img('dp1.png'), rating: 4.8, reviewCount: 189, freeShipping: true },
  { id: 'dp9', name: '약산성 데일리 샴푸 500ml', store: '모던리빙', mallSlug: 'modern-living', category: 'living', price: 16900, originalPrice: 24100, image: img('dp9.png'), rating: 4.7, reviewCount: 312 },
  { id: 'dp12', name: '고농축 섬유유연제 1L', store: '모던리빙', mallSlug: 'modern-living', category: 'living', price: 12900, originalPrice: 16500, image: img('dp12.png'), rating: 4.6, reviewCount: 156 },
  { id: 'dp15', name: '수제 허브티 10종 세트', store: '그래놀라하우스', mallSlug: 'granola-house', category: 'food', price: 22000, originalPrice: 27500, image: img('dp15.png'), rating: 4.8, reviewCount: 98, freeShipping: true },
  { id: 'dp16', name: '콜드브루 원두 200g', store: '그래놀라하우스', mallSlug: 'granola-house', category: 'food', price: 15800, originalPrice: 19300, image: img('dp16.png'), rating: 4.8, reviewCount: 142 },
];

export function getProduct(id: string): DemoProduct | undefined {
  return DEMO_PRODUCTS.find((p) => p.id === id);
}

/** 데모 상품 → 장바구니 아이템 매핑 */
export function demoToCartItem(
  p: DemoProduct,
  quantity = 1,
  options: Record<string, string> = {}
): CartItem {
  return {
    productId: p.id,
    mallId: p.mallSlug,
    mallName: p.store,
    name: p.name,
    price: p.originalPrice,
    salePrice: p.price,
    quantity,
    options,
    imageUrl: p.image,
    stock: 999,
  };
}

export interface DemoMall {
  slug: string;
  name: string;
  category: string;
  rating: number;
  followers: string;
  productCount: number;
}

export const DEMO_MALLS: DemoMall[] = [
  { slug: 'daisy-beauty', name: '데이지 뷰티', category: '뷰티·화장품', rating: 4.9, followers: '3.2천', productCount: 48 },
  { slug: 'thehealthlab', name: '더헬스랩', category: '건강·영양', rating: 4.8, followers: '1.8천', productCount: 32 },
  { slug: 'modern-living', name: '모던리빙', category: '생활·리빙', rating: 4.7, followers: '2.1천', productCount: 56 },
  { slug: 'granola-house', name: '그래놀라하우스', category: '식품·음료', rating: 4.8, followers: '1.1천', productCount: 24 },
];

export interface DemoLive {
  id: string;
  title: string;
  mall: string;
  status: 'live' | 'scheduled';
  viewers?: string;
  scheduledAt?: string;
  image: string;
  product: { id: string; name: string; price: number; originalPrice: number };
}

export const DEMO_LIVES: DemoLive[] = [
  {
    id: 'live-1', title: '겨울 보습 루틴 라이브 특가', mall: '데이지 뷰티', status: 'live', viewers: '1,284',
    image: img('live-stage.png'),
    product: { id: 'dp5', name: 'DP5 비타민 세럼 50ml', price: 16900, originalPrice: 30500 },
  },
  {
    id: 'live-2', title: '하루 한 알 영양 루틴', mall: '더헬스랩', status: 'scheduled', scheduledAt: '오늘 20:00',
    image: img('ms-r2.png'),
    product: { id: 'dp1', name: '멀티비타민 60정', price: 22500, originalPrice: 32600 },
  },
  {
    id: 'live-3', title: '홈케어 살림템 모음', mall: '모던리빙', status: 'scheduled', scheduledAt: '내일 11:00',
    image: img('ms-r3.png'),
    product: { id: 'dp9', name: '약산성 데일리 샴푸', price: 15900, originalPrice: 24100 },
  },
  {
    id: 'live-4', title: '겨울 티타임 기획전', mall: '그래놀라하우스', status: 'scheduled', scheduledAt: '내일 15:00',
    image: img('ms-r4.png'),
    product: { id: 'dp15', name: '수제 허브티 세트', price: 19900, originalPrice: 27500 },
  },
];
