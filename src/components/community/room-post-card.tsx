import { HomeFeedCommunityPostCard } from '@/components/common/cards/home-feed-card';
import CommunityAuthorNameTrigger from '@/features/community/ui/community-author-name-trigger';
import { getCommunityBoardMeta } from '@/features/community/ui/community-meta-badge';
import {
  COMMUNITY_UNSUPPORTED_BOARD,
  isCommunityBoard,
} from '@/types/community/domain';
import type { CommunityPostSummary } from '@/types/community/post';

/** 방 글 목록 한 건. 홈 피드의 회원 글 카드를 그대로 쓰고 방 이름 줄만 뺀다. */
export default function RoomPostCard({
  post,
  helpful,
  isPreview = false,
  pending,
  onToggleHelpful,
}: {
  post: CommunityPostSummary;
  helpful: boolean;
  isPreview?: boolean;
  pending: boolean;
  onToggleHelpful: (postId: number, currentHelpful: boolean) => void;
}) {
  const board = isCommunityBoard(post.board)
    ? post.board
    : COMMUNITY_UNSUPPORTED_BOARD;

  return (
    <HomeFeedCommunityPostCard
      variant="room"
      testId="community-room-post"
      authorNameSlot={
        post.author.publicProfileUuid ? undefined : (
          <CommunityAuthorNameTrigger
            name={post.author.name}
            className="font-designer-14b text-text-strong"
          />
        )
      }
      helpfulToggle={
        isPreview || post.board === 'qna'
          ? undefined
          : {
              testId: `community-post-helpful-${post.postId}`,
              pressed: helpful,
              pending,
              onToggle: () => onToggleHelpful(post.postId, helpful),
            }
      }
      data={{
        resourceKey: String(post.postId),
        href: `/community/${post.postId}`,
        createdAt: post.createdAt,
        authorName: post.author.name,
        authorAvatarUrl: post.author.profileImageUrl?.trim() || null,
        authorPublicProfileUuid: post.author.publicProfileUuid,
        title: post.title,
        preview: post.excerpt || '본문 미리보기를 준비하고 있어요.',
        thumbnailUrl: post.previewImageUrl?.trim() || null,
        thumbnailAlt: post.previewImageAlt || `${post.title} 미리보기`,
        helpfulCount: post.stats.likeCount,
        commentCount: post.stats.commentCount,
        viewCount: post.stats.viewCount,
        boardLabel: getCommunityBoardMeta(board).label,
      }}
    />
  );
}
