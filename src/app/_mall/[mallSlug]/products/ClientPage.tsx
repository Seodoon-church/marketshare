'use client';

import { useMemo, useState } from 'react';
import { StorefrontShell } from '@/components/storefront/StorefrontShell';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Button, StarRating } from '@/components/storefront/primitives';
import { IconHeart } from '@/components/storefront/icons';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { useCartToast } from '@/store/cart-toast';
import { formatKRW, calcDiscountRate } from '@/lib/utils/format';
import { DEMO_MALLS, DEMO_PRODUCTS, demoToCartItem, type DemoProduct } from '@/lib/data/storefront-demo';

type Sort = 'recommend' | 'priceAsc' | 'priceDesc' | 'reviews';
const SORTS: { key: Sort; label: string }[] = [
  { key: 'recommend', label: '추천순' },
  { key: 'priceAsc', label: '낮은가격순' },
  { key: 'priceDesc', label: '높은가격순' },
  { key: 'reviews', label: '리뷰많은순' },
];

interface Props {
  mallSlug: string;
}

export default function ClientPage({ mallSlug }: Props) {
  const mall = DEMO_MALLS.find((m) => m.slug === mallSlug) ?? DEMO_MALLS[0];
  const [view, setView] = useState<'grid' | 'row'>('grid');
  const [sort, setSort] = useState<Sort>('recommend');
  const wishIds = useWishlistStore((s) => s.ids);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartToast((s) => s.show);
  const base = `/_mall/${mall.slug}`;

  const own = DEMO_PRODUCTS.filter((p) => p.mallSlug === mall.slug);
  const source = own.length > 0 ? own : DEMO_PRODUCTS;

  const products = useMemo(() => {
    return [...source].sort((a, b) => {
      switch (sort) {
        case 'priceAsc': return a.price - b.price;
        case 'priceDesc': return b.price - a.price;
        case 'reviews': return b.reviewCount - a.reviewCount;
        default: return b.rating - a.rating;
      }
    });
  }, [source, sort]);

  const addToCart = (p: DemoProduct) => {
    addItem(demoToCartItem(p));
    showToast('장바구니에 담았습니다', { label: '장바구니 보기', href: `${base}/cart` });
  };

  return (
    <StorefrontShell mall={mall} activeMenu="all">
      <div className="mx-auto max-w-[1180px] px-5 pt-6">
        <div className="flex items-center justify-between border-b border-paper-4 pb-3">
          <span className="text-[14px] text-ink-3">
            총 <strong className="text-ink-1">{products.length}</strong>개
          </span>
          <div className="flex items-center gap-4">
            <div className="ms-no-scrollbar flex items-center gap-3 overflow-x-auto text-[13px]">
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSort(s.key)}
                  className={`shrink-0 whitespace-nowrap ${sort === s.key ? 'font-bold text-ink-1' : 'text-ink-3 hover:text-ink-1'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="hidden overflow-hidden rounded-md border border-paper-4 sm:flex">
              <button
                onClick={() => setView('grid')}
                className={`px-2.5 py-1.5 text-[12px] ${view === 'grid' ? 'bg-accent-4 text-white' : 'text-ink-3'}`}
              >
                바둑판
              </button>
              <button
                onClick={() => setView('row')}
                className={`px-2.5 py-1.5 text-[12px] ${view === 'row' ? 'bg-accent-4 text-white' : 'text-ink-3'}`}
              >
                리스트
              </button>
            </div>
          </div>
        </div>

        {view === 'grid' ? (
          <ProductGrid
            className="mt-6"
            products={products}
            density="dense"
            hrefBase={`${base}/products`}
            wishedIds={new Set(wishIds)}
            onToggleWish={toggleWish}
          />
        ) : (
          <ul className="mt-4 divide-y divide-paper-4">
            {products.map((p) => {
              const wished = wishIds.includes(p.id);
              return (
                <li key={p.id} className="flex gap-4 py-4">
                  <a href={`${base}/products/${p.id}`} className="h-[128px] w-[128px] shrink-0 overflow-hidden rounded-lg bg-paper-3">
                    <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                  </a>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[12px] font-semibold text-ink-3">{p.store}</p>
                    <a href={`${base}/products/${p.id}`} className="mt-0.5 line-clamp-2 text-[16px] text-ink-2">{p.name}</a>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-[18px] font-bold text-clay-2">{calcDiscountRate(p.originalPrice, p.price)}%</span>
                      <span className="text-[18px] font-bold text-ink-1">{formatKRW(p.price)}</span>
                      <span className="text-[12px] text-ink-4 line-through">{formatKRW(p.originalPrice)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[12px] text-ink-3">
                      <StarRating rating={p.rating} reviewCount={p.reviewCount} />
                      {p.freeShipping && <span className="text-accent-4">무료배송</span>}
                    </div>
                    <div className="mt-auto hidden gap-2 pt-3 sm:flex">
                      <Button variant="outline" size="sm" onClick={() => addToCart(p)}>장바구니</Button>
                      <button
                        onClick={() => toggleWish(p.id)}
                        aria-label="찜"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-paper-4"
                        style={{ color: wished ? '#E0302B' : '#666666' }}
                      >
                        <IconHeart size={18} filled={wished} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </StorefrontShell>
  );
}
