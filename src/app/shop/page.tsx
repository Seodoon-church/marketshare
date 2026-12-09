'use client';

import { useEffect, useMemo, useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Breadcrumb, Chip } from '@/components/storefront/primitives';
import { useWishlistStore } from '@/store/wishlist-store';
import {
  DEMO_PRODUCTS,
  DEMO_MALLS,
  CATEGORY_LABEL,
  type DemoCategory,
} from '@/lib/data/storefront-demo';

type Cat = DemoCategory | 'all';
type PriceBand = 'all' | 'u10' | '10-20' | '20-30' | 'o30';
type Sort = 'recommend' | 'sales' | 'priceAsc' | 'priceDesc' | 'reviews';

const SORTS: { key: Sort; label: string }[] = [
  { key: 'recommend', label: '추천순' },
  { key: 'sales', label: '판매많은순' },
  { key: 'priceAsc', label: '낮은가격순' },
  { key: 'priceDesc', label: '높은가격순' },
  { key: 'reviews', label: '리뷰많은순' },
];

const PRICE_BANDS: { key: PriceBand; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'u10', label: '1만원 미만' },
  { key: '10-20', label: '1만~2만원' },
  { key: '20-30', label: '2만~3만원' },
  { key: 'o30', label: '3만원 이상' },
];

function inBand(price: number, band: PriceBand) {
  switch (band) {
    case 'u10': return price < 10000;
    case '10-20': return price >= 10000 && price < 20000;
    case '20-30': return price >= 20000 && price < 30000;
    case 'o30': return price >= 30000;
    default: return true;
  }
}

export default function ShopPage() {
  const [cat, setCat] = useState<Cat>('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [highRating, setHighRating] = useState(false);
  const [band, setBand] = useState<PriceBand>('all');
  const [mall, setMall] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('recommend');
  const wishIds = useWishlistStore((s) => s.ids);
  const toggleWish = useWishlistStore((s) => s.toggle);

  // ?category= 파라미터 반영 (Static Export — 마운트 후 window에서 읽기)
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('category') as Cat | null;
    if (c && (c === 'all' || ['beauty', 'health', 'living', 'food'].includes(c))) setCat(c);
  }, []);

  const results = useMemo(() => {
    const list = DEMO_PRODUCTS.filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (freeOnly && !p.freeShipping) return false;
      if (highRating && p.rating < 4.8) return false;
      if (!inBand(p.price, band)) return false;
      if (mall && p.mallSlug !== mall) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'priceAsc': return a.price - b.price;
        case 'priceDesc': return b.price - a.price;
        case 'reviews': return b.reviewCount - a.reviewCount;
        case 'sales': return b.reviewCount - a.reviewCount;
        default: return b.rating - a.rating;
      }
    });
  }, [cat, freeOnly, highRating, band, mall, sort]);

  const title = cat === 'all' ? '베스트' : CATEGORY_LABEL[cat];

  const FilterGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="pb-5">
      <h3 className="border-b border-ink-1 pb-2 text-[14px] font-bold text-ink-1">{label}</h3>
      <div className="mt-3 space-y-2.5">{children}</div>
    </div>
  );

  return (
    <PageShell currentPath="/shop" showMobileCategories bottomTab="category">
      <Container className="pt-6">
        <Breadcrumb items={[{ label: '홈', href: '/' }, { label: title }]} />
        <h1 className="mt-2 text-[30px] font-bold tracking-[-0.03em] text-ink-1">{title}</h1>

        <div className="mt-4 flex flex-wrap gap-2">
          {(['all', 'beauty', 'health', 'living', 'food'] as Cat[]).map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>

        <div className="mt-8 flex gap-10">
          {/* 좌측 필터 (데스크톱) */}
          <aside className="hidden w-[200px] shrink-0 md:block">
            <FilterGroup label="혜택·배송">
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                <input type="checkbox" checked={freeOnly} onChange={() => setFreeOnly((v) => !v)} className="h-4 w-4 accent-[#1C2F55]" />
                무료배송
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                <input type="checkbox" checked={highRating} onChange={() => setHighRating((v) => !v)} className="h-4 w-4 accent-[#1C2F55]" />
                평점 4.8 이상
              </label>
            </FilterGroup>
            <FilterGroup label="가격">
              {PRICE_BANDS.map((b) => (
                <label key={b.key} className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                  <input type="radio" name="priceBand" checked={band === b.key} onChange={() => setBand(b.key)} className="h-4 w-4 accent-[#1C2F55]" />
                  {b.label}
                </label>
              ))}
            </FilterGroup>
            <FilterGroup label="입점몰">
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                <input type="radio" name="mall" checked={mall === null} onChange={() => setMall(null)} className="h-4 w-4 accent-[#1C2F55]" />
                전체
              </label>
              {DEMO_MALLS.map((m) => (
                <label key={m.slug} className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                  <input type="radio" name="mall" checked={mall === m.slug} onChange={() => setMall(m.slug)} className="h-4 w-4 accent-[#1C2F55]" />
                  {m.name}
                </label>
              ))}
            </FilterGroup>
          </aside>

          {/* 결과 */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between border-b border-paper-4 pb-3">
              <span className="text-[14px] text-ink-3">
                상품 <strong className="text-ink-1">{results.length}</strong>개
              </span>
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
            </div>

            {results.length > 0 ? (
              <ProductGrid
                className="mt-6"
                products={results}
                density="dense"
                wishedIds={new Set(wishIds)}
                onToggleWish={toggleWish}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-[15px] text-ink-2">조건에 맞는 상품이 없습니다.</p>
                <p className="mt-1 text-[13px] text-ink-3">필터를 해제하거나 다른 카테고리를 선택하세요.</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </PageShell>
  );
}
