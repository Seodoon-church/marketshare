'use client';

import { PageShell, Container } from '@/components/storefront/PageShell';
import { IconArrowRight, IconCheck } from '@/components/storefront/icons';

const STEPS = [
  { no: 'STEP 01', title: '업종·플랜 선택', desc: '뷰티·헬스·식품 등 업종과 요금제를 고르세요.' },
  { no: 'STEP 02', title: '몰 주소 개설', desc: '원하는 주소로 내 쇼핑몰을 즉시 개설합니다.' },
  { no: 'STEP 03', title: '본사 상품 자동 입고', desc: '마켓셰어 본사 카탈로그 상품을 바로 가져옵니다.' },
  { no: 'STEP 04', title: '판매 시작', desc: '결제·배송·정산까지 갖춰진 상태로 판매를 시작하세요.' },
];

const REVENUE = [
  { title: '판매 수익', desc: '내 몰에서 판매한 상품의 매출. 플랜별 수수료만 차감하고 정산합니다.' },
  { title: '추천 수수료', desc: '다른 몰이 내 추천으로 상품을 판매하면 추천 수수료를 받습니다.' },
  { title: '접속 수수료', desc: '본사 상품이 내 몰을 통해 판매되면 접속 수수료가 적립됩니다.' },
];

const PLANS = [
  {
    id: 'free',
    name: '무료',
    price: '0원',
    unit: '',
    features: ['판매 수수료 5%', '상품 30개', '테마 1종'],
    popular: false,
  },
  {
    id: 'biz',
    name: '비즈니스',
    price: '39,900원',
    unit: '/월',
    features: ['판매 수수료 1.5%', '상품 무제한', '라이브 커머스', '테마 5종'],
    popular: true,
  },
  {
    id: 'ent',
    name: '엔터프라이즈',
    price: '별도 문의',
    unit: '',
    features: ['판매 수수료 0.5%', '전용 서버', '전담 매니저', '커스텀 개발'],
    popular: false,
  },
];

export default function FranchisePage() {
  return (
    <PageShell currentPath="/franchise" mobileBack>
      {/* 히어로 (풀블리드 accent-4) */}
      <section className="bg-accent-4">
        <Container className="py-16">
          <div className="flex flex-wrap items-center justify-between gap-10">
            <div className="max-w-[560px]">
              <p className="text-[14px] font-semibold text-accent-2">마켓셰어 분양몰</p>
              <h1 className="mt-3 text-[40px] font-bold leading-[1.2] tracking-[-0.03em] text-white md:text-[44px]">
                상품·결제·정산이 갖춰진
                <br />
                내 쇼핑몰을 오늘 여세요
              </h1>
              <p className="mt-4 text-[17px] text-accent-1">
                개설비 0원, 평균 이틀 승인. 본사 상품이 자동으로 입고됩니다.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="/create-mall" className="inline-flex h-12 items-center gap-1.5 rounded-lg bg-white px-6 text-[15px] font-semibold text-accent-4">
                  분양 신청하기
                  <IconArrowRight size={16} />
                </a>
                <a href="/support" className="inline-flex h-12 items-center rounded-lg border border-accent-2 px-6 text-[15px] font-semibold text-white">
                  상담 신청
                </a>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 text-white">
              {[
                { v: '0원', l: '개설 비용' },
                { v: '2일', l: '평균 승인 기간' },
                { v: '자동', l: '본사 상품 입고' },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-[32px] font-bold">{s.v}</div>
                  <div className="mt-1 text-[13px] text-accent-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* STEP */}
      <Container className="pt-16">
        <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">이렇게 시작합니다</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.no} className="rounded-[10px] border border-paper-4 p-5">
              <p className="text-[12px] font-semibold text-accent-4">{s.no}</p>
              <h3 className="mt-2 text-[16px] font-bold text-ink-1">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-ink-3">{s.desc}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* 수익 3갈래 */}
      <Container className="pt-16">
        <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">세 갈래의 수익</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {REVENUE.map((r) => (
            <div key={r.title} className="rounded-[10px] bg-paper-2 p-6">
              <h3 className="text-[18px] font-bold text-accent-4">{r.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-ink-2">{r.desc}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* 요금제 3열 */}
      <Container className="pt-16">
        <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink-1">요금제</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.id}
              className={`relative rounded-[10px] border p-6 ${
                p.popular ? 'border-accent-4' : 'border-paper-4'
              }`}
            >
              {p.popular && (
                <span className="absolute -top-2.5 left-6 rounded bg-accent-4 px-2 py-0.5 text-[11px] font-bold text-white">
                  인기
                </span>
              )}
              <h3 className="text-[18px] font-bold text-ink-1">{p.name}</h3>
              <p className="mt-2">
                <span className="text-[28px] font-bold text-ink-1">{p.price}</span>
                <span className="text-[14px] text-ink-3">{p.unit}</span>
              </p>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[14px] text-ink-2">
                    <IconCheck size={16} className="text-accent-4" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="/create-mall"
                className={`mt-6 flex h-11 items-center justify-center rounded-lg text-[14px] font-semibold ${
                  p.popular ? 'bg-accent-4 text-white' : 'border border-accent-4 text-accent-4'
                }`}
              >
                {p.id === 'ent' ? '문의하기' : '이 플랜으로 시작'}
              </a>
            </div>
          ))}
        </div>
      </Container>
    </PageShell>
  );
}
