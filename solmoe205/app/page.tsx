"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 text-white min-h-screen bg-[#0b0f19] flex flex-col justify-between select-none">
      
      {/* [상단 바] 로그인 흔적 없이 깔끔한 네비바 */}
      <div className="w-full bg-[#161c2a] border border-slate-800/60 p-4 rounded-2xl flex items-center justify-between shadow-md shrink-0">
        <h1 className="text-base font-black tracking-tight flex items-center gap-2">
          🏫 솔뫼중 <span className="text-[#5b7fff] font-mono">2-5</span> 홈포탈
        </h1>
        <div className="text-[11px] text-slate-500 font-medium">
          2026학년도 2학년 5반 전용 포탈
        </div>
      </div>

      {/* [중앙] 5메뉴 대시보드 그리드 */}
      <div className="flex-1 flex flex-col justify-center my-10 w-full max-w-4xl mx-auto">
        <div className="text-center space-y-1.5 mb-10">
          <p className="text-[11px] text-[#5b7fff] font-mono tracking-widest uppercase font-bold">Welcome to Dashboard</p>
          <h2 className="text-2xl font-black tracking-tight">우리 반 메뉴판</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
          
          {/* 1. 학급 공지사항 */}
          <Link href="/notice" className="bg-[#161c2a] border border-slate-800/80 p-5 rounded-2xl hover:border-amber-500/50 transition-all group shadow-md flex flex-col justify-between h-36">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-xl">📢</span>
                <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold font-mono">ADMIN</span>
              </div>
              <h3 className="text-xs font-black text-slate-200 mt-2 group-hover:text-amber-400 transition-colors">학급 공지사항</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">반의 중요 공지 및 전달사항을 확인합니다.</p>
            </div>
            <span className="text-[10px] text-amber-500 font-bold font-mono tracking-wider">OPEN ➡</span>
          </Link>

          {/* 2. 익명 자유게시판 */}
          <Link href="/board" className="bg-[#161c2a] border border-slate-800/80 p-5 rounded-2xl hover:border-[#5b7fff]/50 transition-all group shadow-md flex flex-col justify-between h-36">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-xl">📜</span>
                <span className="text-[9px] bg-[#5b7fff]/10 text-[#5b7fff] px-1.5 py-0.5 rounded font-bold font-mono">ANON</span>
              </div>
              <h3 className="text-xs font-black text-slate-200 mt-2 group-hover:text-[#5b7fff] transition-colors">자유게시판</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">로그인 없이 별명으로 자유롭게 소통합니다.</p>
            </div>
            <span className="text-[10px] text-[#5b7fff] font-bold font-mono tracking-wider">OPEN ➡</span>
          </Link>

          {/* 3. 시간표 */}
          <Link href="/timetable" className="bg-[#161c2a] border border-slate-800/80 p-5 rounded-2xl hover:border-emerald-500/50 transition-all group shadow-md flex flex-col justify-between h-36">
            <div>
              <span className="text-xl">📅</span>
              <h3 className="text-xs font-black text-slate-200 mt-2 group-hover:text-emerald-400 transition-colors">오늘의 시간표</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">매일 바뀌는 시간표와 과목 정보를 확인합니다.</p>
            </div>
            <span className="text-[10px] text-emerald-400 font-bold font-mono tracking-wider">OPEN ➡</span>
          </Link>

          {/* 4. 급식표 (원래 주소인 /meal로 롤백 완료 ✨) */}
          <Link href="/meal" className="bg-[#161c2a] border border-slate-800/80 p-5 rounded-2xl hover:border-rose-500/50 transition-all group shadow-md flex flex-col justify-between h-36">
            <div>
              <span className="text-xl">🍱</span>
              <h3 className="text-xs font-black text-slate-200 mt-2 group-hover:text-rose-400 transition-colors">급식 메뉴판</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">이번 주 맛있는 점심 급식 정보를 확인합니다.</p>
            </div>
            <span className="text-[10px] text-rose-400 font-bold font-mono tracking-wider">OPEN ➡</span>
          </Link>

          {/* 5. 우리 반 추억 갤러리 */}
          <Link href="/gallery" className="bg-[#161c2a] border border-slate-800/80 p-5 rounded-2xl hover:border-purple-500/50 transition-all group shadow-md flex flex-col justify-between h-36 sm:col-span-2 lg:col-span-1">
            <div>
              <span className="text-xl">📸</span>
              <h3 className="text-xs font-black text-slate-200 mt-2 group-hover:text-purple-400 transition-colors">우리 반 추억 갤러리</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">우리 반 친구들의 활동 사진과 추억을 공유합니다.</p>
            </div>
            <span className="text-[10px] text-purple-400 font-bold font-mono tracking-wider">OPEN ➡</span>
          </Link>

        </div>
      </div>

      {/* [하단 푸터] */}
      <div className="w-full text-center text-[10px] text-slate-600 font-mono tracking-tight shrink-0 border-t border-slate-800/40 pt-4">
        © 2026 Visions PMJ. Powered by Next.js & Firebase.
      </div>

    </div>
  );
}