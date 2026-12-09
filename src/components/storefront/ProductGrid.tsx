'use client';

import { ProductCard, type ProductCardData } from './ProductCard';

type GridDensity = 'default' | 'dense';

/**
 * 상품 그리드. auto-fill minmax 기반 반응형.
 * default: minmax(200px,1fr) / dense: minmax(170px,1fr). 모바일은 최소폭 자동 축소.
 */
export function ProductGrid({
  products,
  density = 'default',
  hrefBase,
  wishedIds,
  onToggleWish,
  rankStart,
  className = '',
}: {
  products: ProductCardData[];
  density?: GridDensity;
  hrefBase?: string;
  wishedIds?: Set<string>;
  onToggleWish?: (id: string) => void;
  /** 지정 시 카드에 순위 배지(rankStart, rankStart+1, ...)를 부여 */
  rankStart?: number;
  className?: string;
}) {
  const minCol = density === 'dense' ? '170px' : '200px';
  return (
    <div
      className={`grid gap-x-4 gap-y-8 ${className}`}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${minCol}, 100%), 1fr))` }}
    >
      {products.map((p, i) => (
        <ProductCard
          key={p.id + '-' + i}
          {...p}
          rank={rankStart !== undefined ? rankStart + i : p.rank}
          hrefBase={hrefBase}
          wished={wishedIds?.has(p.id)}
          onToggleWish={onToggleWish}
        />
      ))}
    </div>
  );
}
