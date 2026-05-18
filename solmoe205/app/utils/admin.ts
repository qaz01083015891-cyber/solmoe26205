// 💡 관리자 마스터 비밀번호 설정 (원하는 걸로 변경 가능)
export const MASTER_ADMIN_PW = "solmoe205";

// 쿠키 굽기 (브라우저 종료 시 만료되는 세션 쿠키)
export const setAdminCookie = () => {
  document.cookie = "is_sol_admin=true; path=/; SameSite=Strict";
};

// 쿠키 확인 (현재 관리자 인증 상태인지 체크)
export const checkAdminCookie = (): boolean => {
  if (typeof document === "undefined") return false;
  return document.cookie.includes("is_sol_admin=true");
};

// 관리자 인증 진행 팝업
export const promptAdminAuth = (): boolean => {
  if (checkAdminCookie()) return true; // 이미 인증 유효하면 패스
  
  const input = prompt("🔒 관리자 비밀번호를 입력하세요:");
  if (input === MASTER_ADMIN_PW) {
    setAdminCookie();
    alert("관리자 인증 성공! 🍪 (브라우저를 끄기 전까지 유지됩니다)");
    return true;
  } else {
    alert("❌ 비밀번호가 올바르지 않습니다.");
    return false;
  }
};