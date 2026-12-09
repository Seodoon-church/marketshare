'use client';

import { useEffect } from 'react';
import { useCartToast } from '@/store/cart-toast';

/**
 * 하단 중앙 다크 토스트 (Commerce v2). 2.4초 후 자동 숨김.
 * 루트 레이아웃에 한 번 마운트. `useCartToast().show(...)` 로 트리거.
 */
export function CartToast() {
  const { open, message, actionLabel, actionHref, token, hide } = useCartToast();

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(hide, 2400);
    return () => clearTimeout(t);
  }, [open, token, hide]);

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[120] flex justify-center px-4 md:bottom-10">
      <div className="animate-ms-toast ms-shadow-float pointer-events-auto flex items-center gap-4 rounded-lg bg-ink-1 px-4 py-3 text-[14px] text-white">
        <span>{message}</span>
        {actionLabel && actionHref && (
          <a href={actionHref} className="shrink-0 font-semibold text-accent-2 underline-offset-2 hover:underline">
            {actionLabel}
          </a>
        )}
      </div>
    </div>
  );
}
