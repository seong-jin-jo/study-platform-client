import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { HomeNewsFeedItem } from '@/components/news/home-news-feed-item';

const meta: Meta<typeof HomeNewsFeedItem> = {
  title: 'News/HomeNewsFeedItem',
  component: HomeNewsFeedItem,
  args: {
    item: {
      newsId: 1,
      title: '비개발자가 AI로 만든 예약 앱, 3주 운영하고 남긴 회고',
      summary: '결제를 붙이고 처음 터진 곳이 코드가 아니라 환불 규칙이었어요.',
      domain: 'velog.io',
      originalUrl: 'https://velog.io/@example/post',
      sourceLabel: '서버지니',
      sourceType: 'MEMBER_SHARE',
      publishedAt: '2026-11-26T06:00:00+09:00',
      helpfulCount: 7,
      commentCount: 2,
      myHelpful: false,
    },
  },
};

export default meta;

export const Article: StoryObj<typeof HomeNewsFeedItem> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: '원문 보기' })).toBeVisible();
  },
};

/** 운영자 픽: 생각을 카드 위에 인용으로 싣는다. */
export const FounderPick: StoryObj<typeof HomeNewsFeedItem> = {
  args: {
    item: {
      ...meta.args!.item!,
      newsId: 2,
      originalUrl: 'https://youtu.be/KWX0G8HI3_k',
      sourceLabel: 'YouTube',
      sourceType: 'OPS_PICK',
      hasDetail: true,
      pick: true,
      pickComment:
        '석·박사의 핵심은 새 지식을 만드는 사고의 틀이라고 봐요. 에이전트를 쓰는 사람도 연구자처럼 실험하면서 자기만의 조종 체계를 세워야 해요.',
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('제로원 픽')).toBeVisible();
    await expect(canvas.getByTestId('news-pick-comment')).toBeVisible();
  },
};
