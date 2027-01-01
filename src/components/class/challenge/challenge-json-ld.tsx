import { JsonLd } from '@/components/common/seo/json-ld';
import { SEO_CONFIG } from '@/utils/seo';
import { CHALLENGE_NAME, FAQS } from './challenge-content';

// 가격(offers)은 넣지 않는다. 가격 결정(OD-zeroone-20261226-cohort2-price)이 열려 있다.
// FAQ 는 같은 화면의 "자주 묻는 질문" 목록을 그대로 쓴다.
export function ChallengeJsonLd({ url }: { url: string }) {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: CHALLENGE_NAME,
          // 메타 설명에는 수강료가 있어 쓰지 않는다.
          description:
            '6주 동안 매주 결과물을 하나씩 남기고, 매주 1:1로 설명을 확인받는 클로드 코드 과정입니다.',
          url,
          inLanguage: 'ko',
          provider: {
            '@type': 'Organization',
            name: SEO_CONFIG.siteName,
            sameAs: SEO_CONFIG.baseUrl,
          },
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'Online',
            courseWorkload: 'P6W',
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        }}
      />
    </>
  );
}
