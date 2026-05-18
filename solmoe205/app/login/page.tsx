"use client";

import { useState } from "react";
import { auth } from "./firebase"; // Firebase 설정 경로 확인
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !password) return;

    setLoading(true);
    try {
      // 💡 [도메인 매칭] 유저가 친 학번 앞뒤 공백을 자르고 @sol.kr을 자동으로 결합합니다.
      // 예: "20501" 입력 시 -> "20501@sol.kr"로 파이어베이스에 전송됨
      const fullEmail = `${studentId.trim()}@sol.kr`; 

      const userCredential = await signInWithEmailAndPassword(auth, fullEmail, password);
      
      if (userCredential.user) {
        // proxy.ts(미들웨어) 가 게이트를 열어줄 수 있도록 쿠키 장착 (유효기간 7일)
        document.cookie = "isLoggedIn=true; path=/; max-age=604800; SameSite=Lax";
        
        // 브라우저에 쿠키가 확실하게 안착할 수 있도록 0.1초 미세 딜레이 후 메인 이동
        setTimeout(() => {
          router.push("/");
        }, 100);
      }
    } catch (error: any) {
      console.error("로그인 에러:", error.code);
      // 유저에게 상황을 정확하게 알리는 알림창
      if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        alert("학번 또는 비밀번호가 올바르지 않습니다.\n(콘솔에 계정이 등록되어 있는지 확인해 주세요!)");
      } else {
        alert("로그인 중 오류가 발생했습니다. 다시 시도해 주세요.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4 text-white">
      <div className="bg-[#161c2a] border border-slate-800 p-8 rounded-[2.5rem] w-full max-w-sm shadow-2xl space-y-6">
        
        {/* 상단 타이틀 구역 */}
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-tight">
            솔뫼 <span className="text-[#5b7fff]">2-5 아지트</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">학번과 비밀번호를 입력해 주세요.</p>
        </div>

        {/* 폼 구역 */}
        <form onSubmit={handleLogin} className="space-y-3">
          {/* @를 치지 않아도 브라우저가 막지 않도록 일반 text 타입으로 밸리데이션 우회 */}
          <input
            type="text"
            placeholder="학번 5자리 입력 (예: 20501)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full bg-[#0b0f19] text-sm px-4 py-3.5 rounded-xl border border-slate-800 focus:outline-none focus:border-[#5b7fff] placeholder:text-slate-600 transition-all"
            required
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#0b0f19] text-sm px-4 py-3.5 rounded-xl border border-slate-800 focus:outline-none focus:border-[#5b7fff] placeholder:text-slate-600 transition-all"
            required
          />
          
          {/* 로그인 버튼 트리거 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#5b7fff] hover:bg-[#476ae6] disabled:bg-slate-700 font-bold text-xs rounded-xl transition-all shadow-lg mt-2"
          >
            {loading ? "보안 세션 연결 중..." : "아지트 입장하기"}
          </button>
        </form>

      </div>
    </div>
  );
}