import Checkbox from '@/components/common/ui/checkbox';

export default function CommunityQuestionToggle({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="rounded-200 border border-border-default bg-background-default px-225 py-100 text-left">
      <Checkbox
        id="community-write-as-question"
        checked={checked}
        onToggle={onToggle}
        className="min-h-550 w-full font-designer-15b text-text-strong"
        label="질문으로 올리기"
      />
      {checked ? (
        <p className="pb-75 font-designer-13r text-text-subtle">
          질문은 방 글 목록에는 나오지 않아요. 올리면 질문 화면이 바로 열려요.
        </p>
      ) : null}
    </section>
  );
}
