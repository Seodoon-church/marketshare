'use client';

import { LiveBadge } from './LiveBadge';
import type { LiveStreamPlatform } from '@/types/live';

interface LiveVideoPlayerProps {
  platform: LiveStreamPlatform;
  url: string;
  isLive?: boolean;
  className?: string;
}

const PLATFORM_LABELS: Record<LiveStreamPlatform, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  naver: '네이버',
  other: '기타',
};

/**
 * YouTube 영상 ID 추출. watch?v= / youtu.be / /live/ / /embed/ / /shorts/ 모두 지원.
 * (방송은 외부 YouTube에서, 판매는 플랫폼에서 이뤄지므로 어떤 형식을 붙여넣어도 동작해야 함)
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /[?&]v=([^&]+)/, // youtube.com/watch?v=ID
    /youtu\.be\/([^?/]+)/, // youtu.be/ID
    /\/live\/([^?/]+)/, // youtube.com/live/ID
    /\/embed\/([^?/]+)/, // youtube.com/embed/ID
    /\/shorts\/([^?/]+)/, // youtube.com/shorts/ID
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m && m[1]) return m[1];
  }
  return null;
}

/** http/https 스킴만 허용 (javascript: 등 주입 차단) */
function isSafeHttpUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function Frame({
  children,
  className,
  dark,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl ${dark ? 'bg-black' : 'bg-gray-900'} ${className ?? ''}`}
      style={{ aspectRatio: '16/9' }}
    >
      {children}
    </div>
  );
}

export function LiveVideoPlayer({
  platform,
  url,
  isLive = false,
  className = '',
}: LiveVideoPlayerProps) {
  if (!url) {
    return (
      <Frame className={className}>
        <div className="absolute inset-0 flex items-center justify-center text-lg text-white">
          방송 준비 중...
        </div>
      </Frame>
    );
  }

  if (platform === 'youtube') {
    const videoId = extractYouTubeVideoId(url);

    if (!videoId) {
      return (
        <Frame className={className}>
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-white">
            유효하지 않은 YouTube URL입니다.
            <br />
            (watch · youtu.be · live · embed 링크를 붙여넣으세요)
          </div>
        </Frame>
      );
    }

    // autoplay는 mute와 함께여야 브라우저가 허용. playsinline으로 iOS 전체화면 방지.
    const embedSrc =
      `https://www.youtube.com/embed/${videoId}` +
      `?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`;

    return (
      <Frame className={className} dark>
        {isLive && (
          <div className="absolute left-4 top-4 z-10">
            <LiveBadge size="md" />
          </div>
        )}
        <iframe
          src={embedSrc}
          title="라이브 방송"
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </Frame>
    );
  }

  // YouTube 외 플랫폼: 페이지 내 임베드 미지원 → 외부 시청 링크 (스킴 검증)
  const safe = isSafeHttpUrl(url);
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 ${className}`}
      style={{ aspectRatio: '16/9' }}
    >
      {isLive && (
        <div className="absolute left-4 top-4 z-10">
          <LiveBadge size="md" />
        </div>
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
        <div className="text-2xl font-bold text-gray-700">{PLATFORM_LABELS[platform]} 라이브</div>
        {safe ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition hover:bg-gray-800"
          >
            새 탭에서 시청하기
          </a>
        ) : (
          <p className="text-sm text-red-500">유효하지 않은 방송 링크입니다.</p>
        )}
      </div>
    </div>
  );
}
