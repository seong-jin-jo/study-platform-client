import type { Meta, StoryObj } from '@storybook/react';
import AdSlot from '@/components/common/ad-slot';

const meta = {
  title: 'Common/Layout/AdSlot',
  component: AdSlot,
  parameters: { layout: 'padded' },
  args: { placement: 'home' },
} satisfies Meta<typeof AdSlot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};

export const Community: Story = {
  args: { placement: 'community' },
};

export const Insights: Story = {
  args: { placement: 'insights' },
};

export const InsightArticle: Story = {
  args: { placement: 'insight-article' },
  decorators: [
    (StoryComponent) => (
      <div className="w-4250">
        <StoryComponent />
      </div>
    ),
  ],
};
