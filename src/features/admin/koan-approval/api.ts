import { axiosInstance } from '@/api/client/axios';

/** 필드 이름은 승인 계약 api-contract-sprint8-seo-v1.0.12 §3.2 를 그대로 따른다. */
export type KoanRender = {
  renderId: number;
  channel: 'SITE' | 'MAIL' | 'SOCIAL';
  subject: string | null;
  body: string;
  publishState: string;
  verdicts: Array<{ axis: string; verdict: string; reason: string }>;
};

export type KoanStatus = 'REVIEW_PENDING' | 'QUEUED' | 'PUBLISHED';

export type PendingKoan = {
  koanId: number;
  categorySlug: string;
  question: string;
  conceptSummary: string;
  modelAnswerMd: string;
  sourceRef: string | null;
  status: KoanStatus;
  scheduledPublishAt?: string | null;
  updatedAt?: string | null;
  renders: KoanRender[];
};

type Envelope<T> = { data: T };

type KoanPage = {
  items: PendingKoan[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/**
 * 게시된 화두도 함께 부른다. 정정(correction)은 PUBLISHED 화두에만 있는 경로라
 * 목록에 나오지 않으면 콘솔에서 도달할 방법이 없다.
 */
const QUEUE_STATUSES: KoanStatus[] = ['REVIEW_PENDING', 'QUEUED'];

export const KOAN_PAGE_SIZE = 20;

export type KoanPublishedPage = {
  items: PendingKoan[];
  totalPages: number;
};

/**
 * 검토 대기와 예약은 처리해야 할 큐라 전체를 부른다. 게시 화두는 부르지 않는다.
 * 콘솔이 이미 불러 둔 게시 화두를 상태에 들고 있다가 여기에 이어 붙인다.
 */
export async function getKoanQueues(): Promise<PendingKoan[]> {
  const queues = await Promise.all(
    QUEUE_STATUSES.map((status) =>
      axiosInstance.get<Envelope<KoanPage>>(
        `admin/koans?status=${status}&page=0&size=${KOAN_PAGE_SIZE}`,
      ),
    ),
  );
  return queues.flatMap((response) => response.data.data.items);
}

/**
 * 게시 화두는 최신순 한 페이지만 부른다. 백엔드가 PUBLISHED 를 published_at DESC 로 주기 때문에
 * 방금 게시한 건은 항상 0페이지에 있고, 그보다 오래된 정정 대상은 페이지를 올려 이어 부른다.
 *
 * <p>예전에는 "더 보기"를 N번 누른 상태에서 승인이나 반려를 하면 목록 새로고침이 0페이지부터
 * N페이지까지 N+1번을 다시 불렀다. 요청이 클릭 수만큼 늘어나는 구조라, 이제는 콘솔이 이미 받은
 * 페이지를 상태에 유지하고 증분만 부른다.
 */
export async function getPublishedKoanPage(
  page: number,
): Promise<KoanPublishedPage> {
  const response = await axiosInstance.get<Envelope<KoanPage>>(
    `admin/koans?status=PUBLISHED&page=${page}&size=${KOAN_PAGE_SIZE}`,
  );
  return {
    items: response.data.data.items,
    totalPages: response.data.data.totalPages,
  };
}

export async function markKoanViewed(koanId: number) {
  await axiosInstance.post(`admin/koans/${koanId}/viewed`, {});
}

/**
 * PUBLISHED 화두는 정정 사유가 필수다(계약 §3.3). 사유 없이 보내면 서버가 400 을 준다.
 * 그 밖의 상태에서는 사유 자체가 계약 밖이라 null 로 보낸다.
 */
export async function editKoan(koan: PendingKoan, correctionReason?: string) {
  await axiosInstance.patch(`admin/koans/${koan.koanId}`, {
    question: koan.question,
    conceptSummary: koan.conceptSummary,
    modelAnswerMd: koan.modelAnswerMd,
    sourceRef: koan.sourceRef,
    scheduledPublishAt: koan.scheduledPublishAt ?? null,
    correctionReason:
      koan.status === 'PUBLISHED' ? (correctionReason?.trim() ?? '') : null,
    renders: koan.renders.map((render) => ({
      channel: render.channel,
      subject: render.subject,
      body: render.body,
    })),
  });
}

export async function publishKoan(
  koan: PendingKoan,
  scheduledPublishAt: string | null = null,
) {
  await axiosInstance.post(`admin/koans/${koan.koanId}/publish`, {
    channels: koan.renders.map((render) => render.channel),
    qnaQuestionId: null,
    scheduledPublishAt,
  });
}

/** 필드 이름은 승인 계약 api-contract-sprint8-seo-v1.0.12 §3.2 재고 응답을 그대로 따른다. */
export type KoanInventory = {
  reviewPendingCount: number;
  approvedInventoryCount: number;
  publishedCount: number;
  oldestPendingDays: number;
  fallbackLevel: number;
  generationPaused: boolean;
  mailPaused: boolean;
  recommendedBatchSize: number;
  maxBatchSize: number;
};

export async function getKoanInventory(): Promise<KoanInventory> {
  const response = await axiosInstance.get<Envelope<KoanInventory>>(
    'admin/koans/inventory',
  );
  return response.data.data;
}

export async function cancelKoanSchedule(koanId: number) {
  await axiosInstance.post(`admin/koans/${koanId}/cancel-schedule`, {});
}

export async function rejectKoan(koanId: number, reason: string) {
  await axiosInstance.post(`admin/koans/${koanId}/reject`, { reason });
}
