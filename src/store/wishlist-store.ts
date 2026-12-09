import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
}

/**
 * Commerce v2 로컬 위시리스트 (localStorage 영속).
 * 정적 데모 상품 대상 즉시 토글 UX. 로그인한 사용자의 Firestore 위시리스트(`useWishlist`)와는 별개.
 */
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) =>
        set((s) => ({
          ids: s.ids.includes(productId)
            ? s.ids.filter((id) => id !== productId)
            : [...s.ids, productId],
        })),
      has: (productId) => get().ids.includes(productId),
    }),
    { name: 'marketshare-wishlist' }
  )
);
