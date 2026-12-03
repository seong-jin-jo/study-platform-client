import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosInstance } from '@/api/client/axios';
import {
  editKoan,
  getKoanQueues,
  getPublishedKoanPage,
  markKoanViewed,
  publishKoan,
  rejectKoan,
  type PendingKoan,
} from './api';

vi.mock('@/api/client/axios', () => ({
  axiosInstance: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

const koan: PendingKoan = {
  koanId: 42,
  categorySlug: 'database',
  question: '트랜잭션은 왜 필요한가요?',
  conceptSummary: '한 단위로 묶습니다.',
  modelAnswerMd: '답안',
  sourceRef: null,
  status: 'REVIEW_PENDING',
  renders: ['SITE', 'MAIL', 'SOCIAL'].map((channel) => ({
    renderId: 1,
    channel: channel as 'SITE' | 'MAIL' | 'SOCIAL',
    subject: null,
    body: `${channel} 본문`,
    publishState: 'HELD',
    verdicts: [],
  })),
};

describe('통합 화두 승인 API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('CONSOLE-004 상세 열람 후 세 채널을 단일 publish command로 전달한다', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });

    await markKoanViewed(42);
    await publishKoan(koan);

    expect(axiosInstance.post).toHaveBeenNthCalledWith(
      1,
      'admin/koans/42/viewed',
      {},
    );
    expect(axiosInstance.post).toHaveBeenNthCalledWith(
      2,
      'admin/koans/42/publish',
      expect.objectContaining({
        qnaQuestionId: null,
        channels: expect.arrayContaining(['SITE', 'MAIL', 'SOCIAL']),
      }),
    );
  });

  it('CONSOLE-006 반려는 publish 우회 없이 사유를 전용 endpoint에 전달한다', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });

    await rejectKoan(42, '출처 불일치');

    expect(axiosInstance.post).toHaveBeenCalledOnce();
    expect(axiosInstance.post).toHaveBeenCalledWith('admin/koans/42/reject', {
      reason: '출처 불일치',
    });
  });

  it('CONSOLE-007 게시된 화두 정정은 사유를 함께 보낸다', async () => {
    vi.mocked(axiosInstance.patch).mockResolvedValue({ data: {} });

    await editKoan({ ...koan, status: 'PUBLISHED' }, '  사실관계 정정  ');

    expect(axiosInstance.patch).toHaveBeenCalledWith(
      'admin/koans/42',
      expect.objectContaining({ correctionReason: '사실관계 정정' }),
    );
  });

  it('CONSOLE-008 검토 대기 수정은 정정 사유를 보내지 않는다', async () => {
    vi.mocked(axiosInstance.patch).mockResolvedValue({ data: {} });

    await editKoan(koan);

    expect(axiosInstance.patch).toHaveBeenCalledWith(
      'admin/koans/42',
      expect.objectContaining({ correctionReason: null }),
    );
  });

  it('CONSOLE-009 큐 조회는 검토 대기와 예약만 부르고 게시 화두는 부르지 않는다', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: {
        data: { items: [], page: 0, size: 20, totalElements: 0, totalPages: 0 },
      },
    });

    await getKoanQueues();

    const requested = vi
      .mocked(axiosInstance.get)
      .mock.calls.map((call) => String(call[0]));
    expect(requested).toEqual([
      'admin/koans?status=REVIEW_PENDING&page=0&size=20',
      'admin/koans?status=QUEUED&page=0&size=20',
    ]);
  });

  it('CONSOLE-010 게시 화두 조회는 요청한 한 페이지만 부르고 전체 페이지 수를 함께 준다', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: {
        data: {
          items: [{ ...koan, status: 'PUBLISHED' }],
          page: 2,
          size: 20,
          totalElements: 45,
          totalPages: 3,
        },
      },
    });

    const page = await getPublishedKoanPage(2);

    // 예전에는 "더 보기"를 N번 누른 상태의 새로고침이 0..N 페이지를 전부 다시 불렀다.
    // 페이지당 요청이 정확히 하나여야 요청량이 클릭 수에 비례해 늘지 않는다.
    expect(axiosInstance.get).toHaveBeenCalledOnce();
    expect(axiosInstance.get).toHaveBeenCalledWith(
      'admin/koans?status=PUBLISHED&page=2&size=20',
    );
    expect(page.totalPages).toBe(3);
    expect(page.items).toHaveLength(1);
  });

  it('CONSOLE-011 어느 페이지를 부르든 요청 수는 늘 하나다', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: {
        data: { items: [], page: 0, size: 20, totalElements: 0, totalPages: 5 },
      },
    });

    for (const page of [0, 1, 2, 3]) {
      await getPublishedKoanPage(page);
    }

    const published = vi
      .mocked(axiosInstance.get)
      .mock.calls.map((call) => String(call[0]));
    expect(published).toEqual([
      'admin/koans?status=PUBLISHED&page=0&size=20',
      'admin/koans?status=PUBLISHED&page=1&size=20',
      'admin/koans?status=PUBLISHED&page=2&size=20',
      'admin/koans?status=PUBLISHED&page=3&size=20',
    ]);
  });
});
