import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const STORE_COUPON_AMOUNT = 3000;

interface StorefrontState {
  followedMalls: string[];
  couponMalls: string[]; // 3,000원 쿠폰 발급된 몰
  isFollowed: (slug: string) => boolean;
  hasCoupon: (slug: string) => boolean;
  /** 관심 등록 토글. 신규 등록 시 쿠폰 자동 발급 → 발급 여부 반환 */
  toggleFollow: (slug: string) => { followed: boolean; couponIssued: boolean };
}

/**
 * Storefront v2 몰별 상태 (관심스토어 ↔ 쿠폰). localStorage 영속.
 * 관심 등록 시 3,000원 쿠폰이 자동 발급되어 장바구니 할인에 반영.
 */
export const useStorefrontStore = create<StorefrontState>()(
  persist(
    (set, get) => ({
      followedMalls: [],
      couponMalls: [],
      isFollowed: (slug) => get().followedMalls.includes(slug),
      hasCoupon: (slug) => get().couponMalls.includes(slug),
      toggleFollow: (slug) => {
        const nowFollowed = !get().followedMalls.includes(slug);
        let couponIssued = false;
        set((s) => {
          const followedMalls = nowFollowed
            ? [...s.followedMalls, slug]
            : s.followedMalls.filter((x) => x !== slug);
          let couponMalls = s.couponMalls;
          if (nowFollowed && !s.couponMalls.includes(slug)) {
            couponMalls = [...s.couponMalls, slug];
            couponIssued = true;
          }
          return { followedMalls, couponMalls };
        });
        return { followed: nowFollowed, couponIssued };
      },
    }),
    { name: 'marketshare-storefront' }
  )
);
