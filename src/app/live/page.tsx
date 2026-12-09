'use client';

import { useEffect, useState } from 'react';
import { PageShell, Container } from '@/components/storefront/PageShell';
import { SectionTitle, Badge } from '@/components/storefront/primitives';
import { IconEye } from '@/components/storefront/icons';
import { getAllLiveSessions } from '@/lib/services/live-service';
import type { LiveSession } from '@/types/live';

function formatSchedule(d: Date): string {
  return new Date(d).toLocaleString('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function LiveCard({ session }: { session: LiveSession }) {
  const href = `/malls/${session.mallSlug}/live/${session.id}`;
  const isLive = session.status === 'live';
  const isScheduled = session.status === 'scheduled';
  const initial = session.mallName?.charAt(0) ?? '·';

  return (
    <a href={href} className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-paper-3">
        {session.thumbnailUrl ? (
          <img src={session.thumbnailUrl} alt={session.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-accent-1 text-[40px] font-bold text-accent-4">
            {initial}
          </div>
        )}
        <span className="absolute left-2 top-2">
          {isLive ? (
            <Badge variant="live">LIVE</Badge>
          ) : isScheduled ? (
            <Badge variant="scheduled">예정</Badge>
          ) : (
            <Badge variant="scheduled">다시보기</Badge>
          )}
        </span>
        {isLive && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[11px] text-white">
            <IconEye size={12} />
            {session.viewerCount.toLocaleString()}
          </span>
        )}
      </div>
      <p className="mt-2.5 line-clamp-2 text-[15px] font-semibold text-ink-1">{session.title}</p>
      <p className="mt-0.5 text-[12px] text-ink-3">{session.mallName}</p>
      {isScheduled && (
        <p className="mt-0.5 text-[12px] text-accent-4">{formatSchedule(session.scheduledAt)}</p>
      )}
    </a>
  );
}

function LiveGrid({ sessions }: { sessions: LiveSession[] }) {
  return (
    <div
      className="mt-6 grid gap-x-4 gap-y-8"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))' }}
    >
      {sessions.map((s) => (
        <LiveCard key={s.id} session={s} />
      ))}
    </div>
  );
}

export default function LivePage() {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllLiveSessions()
      .then((list) => { if (active) setSessions(list); })
      .catch((e) => { console.error('라이브 세션 로딩 실패:', e); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const live = sessions.filter((s) => s.status === 'live');
  const scheduled = sessions
    .filter((s) => s.status === 'scheduled')
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const replays = sessions.filter((s) => s.status === 'ended' && s.vodUrl);

  const empty = !loading && live.length === 0 && scheduled.length === 0 && replays.length === 0;

  return (
    <PageShell currentPath="/live" bottomTab="live">
      {/* 헤더 밴드 */}
      <section className="bg-ink-1 py-10">
        <Container>
          <p className="flex items-center gap-1.5 text-[13px] text-white/70">
            <span className="inline-block h-[7px] w-[7px] rounded-full bg-clay-2" />
            지금 방송 중 {live.length}개 · 예정 {scheduled.length}개
          </p>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.02em] text-white">라이브 쇼핑</h1>
          <p className="mt-1 text-[14px] text-white/60">
            방송은 유튜브 등 외부 라이브로, 구매는 마켓셰어에서.
          </p>
        </Container>
      </section>

      <Container className="pt-10">
        {loading ? (
          <div className="py-24 text-center text-[14px] text-ink-3">라이브를 불러오는 중…</div>
        ) : empty ? (
          <div className="flex flex-col items-center py-24 text-center">
            <p className="text-[15px] text-ink-2">진행 중이거나 예정된 라이브가 없습니다.</p>
            <p className="mt-1 text-[13px] text-ink-3">곧 새로운 방송이 편성됩니다.</p>
            <a
              href="/shop"
              className="mt-5 inline-flex h-11 items-center rounded-lg bg-accent-4 px-5 text-[14px] font-semibold text-white"
            >
              쇼핑하러 가기
            </a>
          </div>
        ) : (
          <>
            {live.length > 0 && (
              <div>
                <SectionTitle title="지금 방송 중" />
                <LiveGrid sessions={live} />
              </div>
            )}
            {scheduled.length > 0 && (
              <div className="pt-14">
                <SectionTitle title="방송 예정" />
                <LiveGrid sessions={scheduled} />
              </div>
            )}
            {replays.length > 0 && (
              <div className="pt-14">
                <SectionTitle title="다시보기" />
                <LiveGrid sessions={replays} />
              </div>
            )}
          </>
        )}
      </Container>
    </PageShell>
  );
}
