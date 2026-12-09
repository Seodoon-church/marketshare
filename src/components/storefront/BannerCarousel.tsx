'use client';

import { useEffect, useState } from 'react';
import { IconArrowRight, IconChevronLeft, IconChevronRight } from './icons';

export interface BannerSlide {
  eyebrow: string;
  title: string[];
  desc: string;
  ctaLabel: string;
  ctaHref: string;
  /** 배경색 (CSS color) */
  bg: string;
  /** 어두운 배경이면 흰 글자 */
  light?: boolean;
  image?: string;
}

/**
 * 홈 배너 캐러셀. 5.5초 자동 넘김(홈), 카운터 필 + 이전/다음.
 * radius 14, overflow hidden. 언마운트 시 interval 해제.
 */
export function BannerCarousel({ slides, auto = true }: { slides: BannerSlide[]; auto?: boolean }) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (!auto || count <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [auto, count]);

  const go = (next: number) => setIndex((next + count) % count);
  const s = slides[index];
  const textColor = s.light ? 'text-white' : 'text-ink-1';
  const descColor = s.light ? 'text-white/80' : 'text-ink-3';

  return (
    <div className="relative overflow-hidden rounded-[14px]">
      <div
        className="flex min-h-[380px] flex-wrap transition-colors duration-500 ease-ms"
        style={{ background: s.bg }}
      >
        <div className="flex basis-[320px] grow flex-col justify-center px-12 py-12 pb-10">
          <p className={`text-[14px] font-semibold ${s.light ? 'text-white/70' : 'text-accent-4'}`}>
            {s.eyebrow}
          </p>
          <h2 className={`mt-3 text-[40px] font-bold leading-[1.2] tracking-[-0.03em] ${textColor}`}>
            {s.title.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className={`mt-4 text-[16px] ${descColor}`}>{s.desc}</p>
          <a
            href={s.ctaHref}
            className={`mt-6 inline-flex h-10 w-fit items-center gap-1.5 rounded-lg px-5 text-[14px] font-semibold ${
              s.light ? 'bg-white text-ink-1' : 'bg-accent-4 text-white'
            }`}
          >
            {s.ctaLabel}
            <IconArrowRight size={16} />
          </a>
        </div>
        {s.image && (
          <div className="flex basis-[280px] grow items-center justify-center">
            <img src={s.image} alt="" className="h-full max-h-[380px] w-full object-cover" />
          </div>
        )}
      </div>

      {/* 카운터 + 이전/다음 */}
      {count > 1 && (
        <div
          className="absolute bottom-5 left-12 flex items-center gap-2 rounded-full px-1 py-1 text-[12px] text-white"
          style={{ background: 'rgba(23,26,24,.56)' }}
        >
          <span className="px-2 tabular-nums">
            {index + 1} / {count}
          </span>
          <button
            type="button"
            aria-label="이전"
            onClick={() => go(index - 1)}
            className="flex h-[26px] w-[26px] items-center justify-center rounded-full hover:bg-white/15"
          >
            <IconChevronLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="다음"
            onClick={() => go(index + 1)}
            className="flex h-[26px] w-[26px] items-center justify-center rounded-full hover:bg-white/15"
          >
            <IconChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
