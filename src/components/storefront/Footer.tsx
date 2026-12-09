'use client';

const LINKS = [
  { label: '회사소개', href: '/about' },
  { label: '이용약관', href: '/terms' },
  { label: '개인정보처리방침', href: '/privacy', bold: true },
  { label: '청소년보호정책', href: '/youth' },
  { label: '입점·분양 안내', href: '/franchise' },
  { label: '고객센터', href: '/support' },
];

const PAY_PARTNERS = ['이니시스', '카카오페이', '네이버페이', 'KCP', 'LG U+', '토스페이'];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-paper-4 bg-paper-2">
      <div className="mx-auto max-w-[1180px] px-5 py-12">
        {/* 링크행 */}
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-2">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className={l.bold ? 'font-bold' : 'hover:text-ink-1'}>
              {l.label}
            </a>
          ))}
        </nav>

        {/* 사업자 정보 */}
        <div className="mt-6 space-y-1 text-[12px] leading-[1.8] text-ink-3">
          <p className="text-[13px] font-bold text-ink-2">마켓셰어</p>
          <p>
            상호: 하우인터내셔널 · 대표: 한광희 · 사업자등록번호: 286-02-01290 · 통신판매업신고:
            제2019-화성동탄-0149호
          </p>
          <p>주소: 경기도 화성시 동탄광역환승로 73, 206동 604호 (오산동, 동탄역 반도유보라 아이비파크 8.0)</p>
          <p>고객문의: support@howglobal.co.kr</p>
          <p className="pt-2 text-ink-4">
            마켓셰어는 통신판매중개자로서 입점몰이 판매하는 상품의 거래 당사자가 아니며, 상품 정보와
            거래에 대한 책임은 각 입점몰에 있습니다.
          </p>
        </div>

        {/* 결제 파트너 */}
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-paper-4 pt-6 text-[12px] text-ink-4">
          <span>결제 파트너</span>
          {PAY_PARTNERS.map((p) => (
            <span key={p} className="text-ink-3">
              {p}
            </span>
          ))}
          <span className="ml-auto">© 2026 MarketShare (하우인터내셔널)</span>
        </div>
      </div>
    </footer>
  );
}
