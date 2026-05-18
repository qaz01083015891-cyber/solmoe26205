import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // 💡 로그인 체크 차단선 완전히 제거 (모든 페이지 프리패스)
  return NextResponse.next();
}

export const config = {
  // 미들웨어가 작동할 경로 매칭도 비활성화
  matcher: [],
};