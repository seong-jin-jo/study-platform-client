import ZerowoniChatWidget from './zerowoni-chat-widget';
import { isZerowoniEnabled } from '../server/config';

/**
 * 서버 컴포넌트 입구. 키·쿠키 비밀 환경변수가 없으면 위젯을 아예 그리지 않는다.
 * (환경변수 없는 빌드·운영이 깨지지 않게 하는 스위치)
 */
export default function ZerowoniChat() {
  if (!isZerowoniEnabled()) return null;
  return <ZerowoniChatWidget />;
}
