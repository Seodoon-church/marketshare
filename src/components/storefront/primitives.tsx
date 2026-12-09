'use client';

import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import { IconStar, IconMinus, IconPlus, IconChevronRight } from './icons';

/* ──────────────────────────── Button ──────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

const BTN_SIZE: Record<ButtonSize, string> = {
  xs: 'h-7 px-3 text-[12px]', // 28
  sm: 'h-9 px-4 text-[13px]', // 36
  md: 'h-11 px-5 text-[14px]', // 44
  lg: 'h-[52px] px-6 text-[15px]', // 52 (구매 CTA)
};

const BTN_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-accent-4 text-white hover:bg-accent-5 border border-transparent',
  secondary: 'bg-white text-accent-4 border border-paper-4 hover:border-accent-4',
  outline: 'bg-white text-accent-4 border border-accent-4 hover:bg-accent-1',
  ghost: 'bg-transparent text-ink-2 border border-transparent hover:bg-paper-2',
  danger: 'bg-white text-clay-2 border border-paper-4 hover:border-clay-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors duration-[120ms] ease-ms disabled:opacity-45 disabled:cursor-not-allowed ${BTN_SIZE[size]} ${BTN_VARIANT[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* ──────────────────────────── Input ──────────────────────────── */

export function Input({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-11 w-full rounded-lg border border-paper-4 bg-white px-3.5 text-[14px] text-ink-1 placeholder:text-ink-4 outline-none transition-colors focus:border-accent-4 ${className}`}
      {...props}
    />
  );
}

/* ──────────────────────────── Badge ──────────────────────────── */

type BadgeVariant = 'discount' | 'rank' | 'live' | 'scheduled' | 'free' | 'notice' | 'hq';

const BADGE_VARIANT: Record<BadgeVariant, string> = {
  discount: 'bg-clay-2 text-white',
  rank: 'bg-ink-1 text-white',
  live: 'bg-clay-2 text-white',
  scheduled: 'bg-ink-1 text-white',
  free: 'bg-accent-1 text-accent-4',
  notice: 'bg-accent-4 text-white',
  hq: 'bg-accent-1 text-accent-4',
};

export function Badge({
  variant = 'discount',
  className = '',
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[11px] font-bold leading-none ${BADGE_VARIANT[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ──────────────────────────── Chip (카테고리 pill) ──────────────────────────── */

export function Chip({
  active,
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      className={`inline-flex h-8 items-center rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
        active
          ? 'border-accent-4 bg-accent-1 text-accent-4'
          : 'border-paper-4 bg-white text-ink-3 hover:border-ink-5'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* ──────────────────────────── Price ──────────────────────────── */

const PRICE_SIZE = {
  sm: { price: 'text-[17px]', rate: 'text-[17px]', orig: 'text-[12px]' },
  md: { price: 'text-[22px]', rate: 'text-[22px]', orig: 'text-[13px]' },
  lg: { price: 'text-[30px]', rate: 'text-[30px]', orig: 'text-[14px]' },
};

export function Price({
  price,
  originalPrice,
  size = 'sm',
  className = '',
}: {
  price: number;
  originalPrice?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const s = PRICE_SIZE[size];
  const hasDiscount = !!originalPrice && originalPrice > price;
  return (
    <div className={className}>
      {hasDiscount && (
        <span className={`${s.orig} text-ink-4 line-through`}>{formatKRW(originalPrice!)}</span>
      )}
      <div className="flex items-baseline gap-1.5">
        {hasDiscount && (
          <span className={`${s.rate} font-bold text-clay-2`}>
            {calcDiscountRate(originalPrice!, price)}%
          </span>
        )}
        <span className={`${s.price} font-bold tracking-tight text-ink-1`}>{formatKRW(price)}</span>
      </div>
    </div>
  );
}

/* ──────────────────────────── StarRating ──────────────────────────── */

export function StarRating({
  rating,
  reviewCount,
  size = 12,
  className = '',
}: {
  rating: number;
  reviewCount?: number;
  size?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-1 text-[12px] text-ink-3 ${className}`}>
      <IconStar size={size} className="text-sand-2" />
      <span className="font-semibold text-ink-2">{rating.toFixed(1)}</span>
      {reviewCount !== undefined && <span>({reviewCount.toLocaleString()})</span>}
    </div>
  );
}

/* ──────────────────────────── QtyStepper ──────────────────────────── */

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  size = 36,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: number;
}) {
  const btn =
    'flex items-center justify-center text-ink-2 disabled:text-ink-5 transition-colors hover:bg-paper-2';
  return (
    <div className="inline-flex items-center rounded-lg border border-ink-5">
      <button
        type="button"
        aria-label="수량 감소"
        className={`${btn} rounded-l-lg`}
        style={{ width: size, height: size }}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <IconMinus size={16} />
      </button>
      <span
        className="flex items-center justify-center text-[14px] font-semibold text-ink-1"
        style={{ minWidth: size + 8, height: size }}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="수량 증가"
        className={`${btn} rounded-r-lg`}
        style={{ width: size, height: size }}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <IconPlus size={16} />
      </button>
    </div>
  );
}

/* ──────────────────────────── SectionTitle ──────────────────────────── */

export function SectionTitle({
  title,
  moreHref,
  moreLabel = '전체보기',
  className = '',
}: {
  title: string;
  moreHref?: string;
  moreLabel?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-end justify-between ${className}`}>
      <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">{title}</h2>
      {moreHref && (
        <a
          href={moreHref}
          className="flex items-center gap-0.5 text-[13px] font-semibold text-ink-3 hover:text-accent-4"
        >
          {moreLabel}
          <IconChevronRight size={14} />
        </a>
      )}
    </div>
  );
}

/* ──────────────────────────── Breadcrumb ──────────────────────────── */

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex items-center gap-1.5 text-[12px] text-ink-3">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {it.href ? (
            <a href={it.href} className="hover:text-accent-4">
              {it.label}
            </a>
          ) : (
            <span className="text-ink-2">{it.label}</span>
          )}
          {i < items.length - 1 && <span className="text-ink-5">›</span>}
        </span>
      ))}
    </nav>
  );
}
