'use client';

import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import { IconStar, IconHeart } from './icons';

export interface ProductCardData {
  id: string;
  name: string;
  store?: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  rating?: number;
  reviewCount?: number;
  rank?: number;
  freeShipping?: boolean;
}

interface ProductCardProps extends ProductCardData {
  /** 카드 클릭 시 이동 경로 base. 기본 `/products` → `/products/{id}` */
  hrefBase?: string;
  wished?: boolean;
  onToggleWish?: (id: string) => void;
  className?: string;
}

/**
 * 모든 그리드 공용 상품 카드 (Commerce v2 / Storefront v2 공통).
 * 카드 전체 클릭 → 상세. 찜 버튼은 stopPropagation.
 */
export function ProductCard({
  id,
  name,
  store,
  price,
  originalPrice,
  image,
  rating,
  reviewCount,
  rank,
  freeShipping,
  hrefBase = '/products',
  wished,
  onToggleWish,
  className = '',
}: ProductCardProps) {
  const hasDiscount = !!originalPrice && originalPrice > price;

  return (
    <a href={`${hrefBase}/${id}`} className={`group flex min-w-0 flex-col ${className}`}>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-paper-3">
        <img src={image} alt={name} className="h-full w-full object-cover" />
        {rank !== undefined && (
          <span className="absolute left-0 top-0 flex h-[30px] min-w-[30px] items-center justify-center rounded-br-lg bg-ink-1 px-1.5 text-[14px] font-semibold text-white">
            {rank}
          </span>
        )}
        {onToggleWish && (
          <button
            type="button"
            aria-label="찜하기"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleWish(id);
            }}
            className="absolute bottom-2 right-2 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white/95 transition-colors"
            style={{ color: wished ? '#E0302B' : '#666666' }}
          >
            <IconHeart size={16} filled={wished} />
          </button>
        )}
      </div>

      {store && <div className="mt-2.5 truncate text-[12px] font-semibold text-ink-3">{store}</div>}
      <div className="ms-line-2 mt-[3px] min-h-[39px] text-[14px] leading-[1.4] text-ink-2">{name}</div>

      {hasDiscount && (
        <div className="mt-1.5 text-[12px] text-ink-4 line-through">{formatKRW(originalPrice!)}</div>
      )}
      <div className="mt-px flex items-baseline gap-1.5">
        {hasDiscount && (
          <span className="text-[17px] font-bold text-clay-2">
            {calcDiscountRate(originalPrice!, price)}%
          </span>
        )}
        <span className="text-[17px] font-bold tracking-tight text-ink-1">{formatKRW(price)}</span>
      </div>

      {rating !== undefined && (
        <div className="mt-1.5 flex items-center gap-1 text-[12px] text-ink-3">
          <IconStar size={12} className="text-sand-2" />
          <span className="font-semibold text-ink-2">{rating.toFixed(1)}</span>
          {reviewCount !== undefined && <span>({reviewCount.toLocaleString()})</span>}
        </div>
      )}

      {freeShipping && (
        <div className="mt-2 flex">
          <span className="rounded bg-accent-1 px-1.5 py-[3px] text-[11px] font-semibold text-accent-4">
            무료배송
          </span>
        </div>
      )}
    </a>
  );
}
