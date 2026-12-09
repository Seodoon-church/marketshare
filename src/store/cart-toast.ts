import { create } from 'zustand';

interface CartToastState {
  open: boolean;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  /** 내부: 연속 호출 시 자동 숨김 타이머 식별 */
  token: number;
  show: (message: string, action?: { label: string; href: string }) => void;
  hide: () => void;
}

/**
 * Commerce v2 전용 하단 중앙 토스트 상태.
 * 장바구니 담기 등 액션 피드백에 사용. <CartToast /> 가 구독해 렌더링.
 */
export const useCartToast = create<CartToastState>((set) => ({
  open: false,
  message: '',
  actionLabel: undefined,
  actionHref: undefined,
  token: 0,
  show: (message, action) =>
    set((s) => ({
      open: true,
      message,
      actionLabel: action?.label,
      actionHref: action?.href,
      token: s.token + 1,
    })),
  hide: () => set({ open: false }),
}));
