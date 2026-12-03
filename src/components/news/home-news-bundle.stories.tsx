import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { HomeNewsBundleCard } from '@/components/news/home-news-bundle';
import type { HomeNewsItem } from '@/types/news/home-news';

const items: HomeNewsItem[] = [
  {
    newsId: 1,
    title: 'Claude Code 업데이트: 프로젝트마다 다른 훅 설정을 쓸 수 있어요',
    summary:
      '팀 저장소와 개인 실험 폴더의 자동 검사를 따로 두는 방법이 정리됐어요.',
    domain: 'docs.anthropic.com',
    originalUrl: 'https://docs.anthropic.com/claude-code',
    sourceLabel: 'Anthropic Docs',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-11-26T10:00:00+09:00',
    helpfulCount: 9,
    commentCount: 3,
    myHelpful: false,
  },
  {
    newsId: 2,
    title: 'Vercel 배포 뒤 환경변수가 안 먹을 때 확인하는 순서',
    summary:
      '빌드 때 쓰는 값과 실행 때 쓰는 값을 헷갈려서 생기는 문제를 짚어요.',
    domain: 'velog.io',
    originalUrl: 'https://velog.io/@example/vercel-env',
    sourceLabel: '서버지니',
    sourceType: 'MEMBER_SHARE',
    publishedAt: '2026-11-26T09:00:00+09:00',
    helpfulCount: 4,
    commentCount: 1,
    myHelpful: false,
  },
  {
    newsId: 3,
    title: '비개발자가 AI로 만든 예약 앱, 3주 운영하고 남긴 회고',
    summary: '결제를 붙이고 처음 터진 곳이 코드가 아니라 환불 규칙이었어요.',
    domain: 'threads.net',
    originalUrl: 'https://threads.net/@example/post/1',
    sourceLabel: 'Threads',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-11-26T06:00:00+09:00',
    helpfulCount: 7,
    commentCount: 2,
    myHelpful: false,
  },
];

const meta: Meta<typeof HomeNewsBundleCard> = {
  title: 'News/HomeNewsBundleCard',
  component: HomeNewsBundleCard,
  args: {
    bundle: {
      bundleIndex: 0,
      featuredNewsId: null,
      featuredHeading: null,
      items,
    },
    more: { items: [], remaining: 0 },
    showMore: false,
  },
  decorators: [
    (Story) => (
      <div className="w-[390px] max-w-full bg-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof HomeNewsBundleCard>;

export const ApprovedAlignment: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { name: '오늘 들어온 IT 소식' }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '도움됨 9' })).toBeVisible();
    await expect(canvas.getAllByText('제로원이 고른 소식')).toHaveLength(2);
    await expect(canvas.getByText('의견 3')).toBeVisible();
  },
};
