import Anthropic from '@anthropic-ai/sdk';
import type { ZerowoniConfig } from './config';
import type { ChatTurn } from '../model/constants';
import { ERROR_MESSAGE } from '../model/constants';

const MAX_OUTPUT_TOKENS = 600;
const REQUEST_TIMEOUT_MS = 30_000;

/** 앤트로픽 메시지 API 를 스트리밍으로 부르고 글 조각을 흘려보낸다. */
export const createAnthropicStreamReply = (config: ZerowoniConfig) =>
  async function* streamReply({
    system,
    messages,
    signal,
  }: {
    system: string;
    messages: ChatTurn[];
    signal: AbortSignal;
  }): AsyncGenerator<string, void, void> {
    const client = new Anthropic({
      apiKey: config.apiKey,
      timeout: REQUEST_TIMEOUT_MS,
      maxRetries: 1,
    });
    const stream = client.messages.stream(
      {
        model: config.model,
        max_tokens: MAX_OUTPUT_TOKENS,
        // 상담 답은 짧고 빨라야 한다. 깊이 생각하는 일이 아니라 낮춘다.
        output_config: { effort: 'low' },
        system,
        messages,
      },
      { signal },
    );

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield event.delta.text;
      }
    }

    const final = await stream.finalMessage();
    // 안전 분류기가 답을 막은 경우: 빈 답 대신 안내를 준다.
    if (final.stop_reason === 'refusal') yield ERROR_MESSAGE;
  };
