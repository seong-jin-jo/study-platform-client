import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { NewsThumbnail } from '@/components/news/news-thumbnail';

const meta: Meta<typeof NewsThumbnail> = {
  title: 'News/NewsThumbnail',
  component: NewsThumbnail,
  args: {
    item: {
      domain: 'toss.tech',
      sourceLabel: '토스 테크',
      originalUrl: 'https://toss.tech/article/1',
      imageUrl: null,
    },
  },
};

export default meta;
type Story = StoryObj<typeof NewsThumbnail>;

export const SourceLogo: Story = {};

export const BrokenImageFallsBackToLogo: Story = {
  args: {
    item: {
      domain: 'toss.tech',
      sourceLabel: '토스 테크',
      originalUrl: 'https://toss.tech/article/1',
      imageUrl: `${globalThis.location?.origin ?? 'http://localhost'}/missing-news-image.png`,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole('img', { name: '토스 로고' }),
    ).toBeVisible();
    await expect(canvas.queryByTestId('news-image')).not.toBeInTheDocument();
  },
};
