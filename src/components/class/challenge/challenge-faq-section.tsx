'use client';

import { useState } from 'react';
import { Disclosure } from '@/components/common/ui/disclosure';
import { FAQS } from './challenge-content';

export function ChallengeFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full bg-gray-50 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <div className="flex flex-col items-center gap-150 text-center">
          <span className="font-designer-13m font-semibold text-rose-500 md:text-[15px]">
            지원 전에 많이 묻는 것
          </span>
          <h2 className="text-[24px] font-bold leading-[1.35] tracking-[-0.4px] text-gray-900 md:text-[34px]">
            자주 묻는 질문
          </h2>
        </div>

        <Disclosure.Group
          className="w-full gap-200 lg:w-10/12"
          type="single"
          value={openIndex === null ? [] : [String(openIndex)]}
          onValueChange={(value) =>
            setOpenIndex(value.length === 0 ? null : Number(value[0]))
          }
        >
          {FAQS.map((faq, index) => (
            <Disclosure.Item
              key={faq.q}
              value={String(index)}
              className="rounded-300 border-gray-200 bg-white"
            >
              <Disclosure.Header className="gap-200 px-400 py-300">
                <span className="text-[15px] font-semibold text-gray-900 md:text-[17px]">
                  {faq.q}
                </span>
              </Disclosure.Header>
              <Disclosure.Panel className="border-gray-100 px-400 py-300 text-[14px] leading-[1.7] text-gray-600 md:text-[15px]">
                {faq.a}
              </Disclosure.Panel>
            </Disclosure.Item>
          ))}
        </Disclosure.Group>
      </div>
    </section>
  );
}
