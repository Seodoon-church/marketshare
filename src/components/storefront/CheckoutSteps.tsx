'use client';

const STEPS = ['장바구니', '주문·결제', '주문 완료'];

/** 주문 단계 표시 (1 장바구니 → 2 주문·결제 → 3 주문 완료) */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-2">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <div key={label} className="flex items-center gap-2">
            <span
              className={`flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-bold ${
                active ? 'bg-accent-4 text-white' : done ? 'bg-accent-1 text-accent-4' : 'bg-paper-3 text-ink-4'
              }`}
            >
              {n}
            </span>
            <span className={`text-[13px] ${active ? 'font-semibold text-ink-1' : 'text-ink-4'}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="mx-1 text-ink-5">›</span>}
          </div>
        );
      })}
    </div>
  );
}
