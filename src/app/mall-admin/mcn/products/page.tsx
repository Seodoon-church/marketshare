'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FullPageLoader } from '@/components/ui/LoadingSpinner';
import { MiniStat } from '@/components/ui/Charts';
import { useToast } from '@/components/ui/Toast';
import {
  VideoCameraIcon,
  TvIcon,
  CurrencyDollarIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import { formatKRW } from '@/lib/utils/format';
import { useAuth } from '@/lib/hooks/useAuth';
import { getMallById } from '@/lib/services/mall-service';
import { getMallProducts, updateProduct } from '@/lib/services/product-service';
import type { Product, Mall } from '@/types';

interface RowState {
  enabled: boolean;
  rate: string; // broadcastCommissionRate (%) — 문자열 입력 상태
  special: string; // broadcastSpecialPrice — 빈 문자열이면 특가 없음
  saving: boolean;
}

function initRow(p: Product): RowState {
  return {
    enabled: p.broadcastEnabled ?? false,
    rate: p.broadcastCommissionRate != null ? String(p.broadcastCommissionRate) : '',
    special: p.broadcastSpecialPrice != null ? String(p.broadcastSpecialPrice) : '',
    saving: false,
  };
}

export default function MCNBroadcastProductsPage() {
  const { user, isLoading: authLoading, isMallOwner } = useAuth();
  const { toast } = useToast();

  const [mall, setMall] = useState<Mall | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [dataLoading, setDataLoading] = useState(true);

  const mallId = user?.ownedMallIds?.[0];

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isMallOwner) {
      window.location.href = '/';
    }
  }, [authLoading, isMallOwner]);

  // Fetch mall + products
  useEffect(() => {
    if (!mallId) return;
    async function fetchData() {
      setDataLoading(true);
      try {
        const mallData = await getMallById(mallId!);
        setMall(mallData);
        if (mallData?.isMCN) {
          const result = await getMallProducts(mallId!, { limit: 100 });
          setProducts(result.products);
          setRows(Object.fromEntries(result.products.map((p) => [p.id, initRow(p)])));
        }
      } catch (error) {
        console.error('방송상품 로딩 실패:', error);
        toast({ type: 'error', message: '상품을 불러오지 못했습니다.' });
      } finally {
        setDataLoading(false);
      }
    }
    fetchData();
  }, [mallId, toast]);

  const defaultRate = mall?.salesCommissionRate ?? mall?.referralCommissionRate ?? 10;
  const enabledCount = useMemo(
    () => Object.values(rows).filter((r) => r.enabled).length,
    [rows]
  );

  const patchRow = (id: string, patch: Partial<RowState>) =>
    setRows((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const save = async (p: Product) => {
    if (!mallId) return;
    const row = rows[p.id];
    const rate = row.rate.trim() === '' ? defaultRate : Number(row.rate);
    if (row.enabled && (isNaN(rate) || rate < 0 || rate > 100)) {
      toast({ type: 'warning', message: '수수료율은 0~100 사이로 입력하세요.' });
      return;
    }
    const special = row.special.trim() === '' ? null : Number(row.special);
    if (special != null && (isNaN(special) || special < 0)) {
      toast({ type: 'warning', message: '방송 특가가 올바르지 않습니다.' });
      return;
    }

    patchRow(p.id, { saving: true });
    try {
      await updateProduct(mallId, p.id, {
        broadcastEnabled: row.enabled,
        broadcastCommissionRate: row.enabled ? rate : 0,
        broadcastSpecialPrice: row.enabled ? special : null,
      });
      // 저장값으로 입력 상태 정규화
      patchRow(p.id, {
        rate: row.enabled ? String(rate) : '',
        special: row.enabled && special != null ? String(special) : '',
      });
      toast({ type: 'success', message: `${p.name} 방송 설정을 저장했습니다.` });
    } catch (error) {
      console.error('방송 설정 저장 실패:', error);
      toast({ type: 'error', message: '저장에 실패했습니다.' });
    } finally {
      patchRow(p.id, { saving: false });
    }
  };

  if (authLoading || (!isMallOwner && !authLoading)) {
    return <FullPageLoader message="로딩 중..." />;
  }
  if (dataLoading) {
    return <FullPageLoader message="방송상품을 불러오는 중..." />;
  }

  if (!mall?.isMCN) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <VideoCameraIcon className="h-16 w-16 text-gray-300" />
        <h2 className="mt-4 text-xl font-semibold text-gray-700">MCN 모드가 아닙니다</h2>
        <p className="mt-2 text-sm text-gray-500">이 몰은 MCN 본사 모드가 활성화되어 있지 않습니다.</p>
        <Button href="/mall-admin" variant="outline" className="mt-6">대시보드로 돌아가기</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">방송상품 관리</h1>
          <p className="mt-1 text-sm text-gray-500">
            셀럽이 라이브에서 판매할 수 있는 본사 상품과 수수료·특가를 설정합니다.
          </p>
        </div>
        <Button href="/mall-admin/mcn" variant="outline" size="md">MCN 대시보드</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <MiniStat label="전체 상품" value={`${products.length}개`} icon={<TagIcon className="h-4 w-4" />} />
        <MiniStat label="방송 허용" value={`${enabledCount}개`} icon={<TvIcon className="h-4 w-4 text-red-500" />} />
        <MiniStat label="기본 수수료율" value={`${defaultRate}%`} icon={<CurrencyDollarIcon className="h-4 w-4" />} />
      </div>

      {/* Products */}
      <Card padding="none">
        <div className="flex items-center gap-2 p-5 pb-0">
          <TvIcon className="h-5 w-5 text-gray-500" />
          <CardTitle>상품별 방송 설정</CardTitle>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <TagIcon className="h-12 w-12 text-gray-300" />
            <p className="mt-3 text-sm text-gray-400">등록된 상품이 없습니다.</p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-gray-50">
            {products.map((p) => {
              const row = rows[p.id];
              if (!row) return null;
              return (
                <div key={p.id} className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center">
                  {/* 상품 정보 */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {p.thumbnailUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.thumbnailUrl} alt={p.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-500">
                        정가 {formatKRW(p.price)}
                        {p.salePrice != null && <> · 판매가 {formatKRW(p.salePrice)}</>}
                      </p>
                    </div>
                  </div>

                  {/* 방송 허용 토글 */}
                  <label className="flex items-center gap-2 text-sm text-gray-700 lg:w-28">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) => patchRow(p.id, { enabled: e.target.checked })}
                      className="h-4 w-4 accent-red-500"
                    />
                    방송 허용
                  </label>

                  {/* 수수료율 */}
                  <div className="lg:w-32">
                    <Input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      step={0.5}
                      disabled={!row.enabled}
                      value={row.rate}
                      onChange={(e) => patchRow(p.id, { rate: e.target.value })}
                      placeholder={`${defaultRate}`}
                      aria-label="방송 수수료율 %"
                    />
                    <p className="mt-1 text-[11px] text-gray-400">셀럽 수수료 %</p>
                  </div>

                  {/* 방송 특가 */}
                  <div className="lg:w-40">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={100}
                      disabled={!row.enabled}
                      value={row.special}
                      onChange={(e) => patchRow(p.id, { special: e.target.value })}
                      placeholder="특가 없음"
                      aria-label="방송 특가"
                    />
                    <p className="mt-1 text-[11px] text-gray-400">방송 전용 특가(원)</p>
                  </div>

                  {/* 상태 + 저장 */}
                  <div className="flex items-center gap-3 lg:w-40 lg:justify-end">
                    {row.enabled ? (
                      <Badge variant="danger">방송중 허용</Badge>
                    ) : (
                      <Badge variant="secondary">미허용</Badge>
                    )}
                    <Button size="sm" variant="default" isLoading={row.saving} onClick={() => save(p)}>
                      저장
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
