"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface TimetableData {
  [key: string]: string[]; // "YYYYMMDD": ["1교시", "2교시", ...]
}

export default function TimetablePage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date()); // 주간 계산용
  const [mobileDate, setMobileDate] = useState(new Date());   // 모바일 하루치용
  const [timetable, setTimetable] = useState<TimetableData>({});
  const [loading, setLoading] = useState(true);

  // 이번 주 월요일 ~ 금요일 날짜 배열 구하기 (YYYYMMDD 형식)
  const getWeekDays = (baseDate: Date) => {
    const currentDay = baseDate.getDay();
    const mondayDiff = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() + mondayDiff);

    const days = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      days.push(`${year}${month}${date}`);
    }
    return days;
  };

  const weekDays = getWeekDays(currentDate);
  const today = new Date();
  const todayStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    const fetchTimetable = async () => {
      setLoading(true);
      const apiKey = "518dbf598022426ab14326a3a049fa59";
      
      // 이번 주 월(시작)~금(종료) 범위 세팅
      const startYmd = weekDays[0];
      const endYmd = weekDays[4];

      // 나이스 중학 시간표 API 주소
      // 솔뫼중(7561082), 2학년(2), 5반(5) 맞춤 타겟팅
      const url = `https://open.neis.go.kr/hub/misTimetable?KEY=${apiKey}&Type=json&pIndex=1&pSize=50&ATPT_OFCDC_SC_CODE=J10&SD_SCHUL_CODE=7561082&GRADE=2&CLASS_NM=5&TI_FROM_YMD=${startYmd}&TI_TO_YMD=${endYmd}`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        
        if (data.misTimetable) {
          const tempTable: TimetableData = {};
          
          // 기본 주간 날짜들 빈 배열로 초기화
          weekDays.forEach(day => { tempTable[day] = []; });

          // API 응답 데이터 파싱 및 교시별 정렬 입력
          data.misTimetable[1].row.forEach((row: any) => {
            const ymd = row.ALL_TI_YMD;
            const period = parseInt(row.PERIO) - 1; // 1교시 -> index 0
            const subject = row.ITRT_CNTNT; // 과목명

            if (!tempTable[ymd]) tempTable[ymd] = [];
            tempTable[ymd][period] = subject;
          });

          setTimetable(tempTable);
        } else {
          setTimetable({});
        }
      } catch (error) {
        console.error("시간표 로드 실패:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, [currentDate]);

  // 모바일 날짜 조작 기능
  const changeMobileDate = (days: number) => {
    const newDate = new Date(mobileDate);
    newDate.setDate(mobileDate.getDate() + days);
    
    // 만약 넘어간 날짜가 주말(토:6, 일:0)이면 평일로 스킵 처리
    if (newDate.getDay() === 6) newDate.setDate(newDate.getDate() + (days > 0 ? 2 : -1));
    if (newDate.getDay() === 0) newDate.setDate(newDate.getDate() + (days > 0 ? 1 : -2));

    setMobileDate(newDate);

    // 모바일 주가 바뀌면 주간 데이터도 같이 동기화
    const mWeek = getWeekDays(newDate);
    if (mWeek[0] !== weekDays[0]) {
      setCurrentDate(newDate);
    }
  };

  const getDayName = (ymd: string) => {
    const week = ["일", "월", "화", "수", "목", "금", "토"];
    const d = new Date(parseInt(ymd.substring(0,4)), parseInt(ymd.substring(4,6))-1, parseInt(ymd.substring(6,8)));
    return week[d.getDay()];
  };

  // 모바일 화면용 타겟 데이터
  const mobileKey = `${mobileDate.getFullYear()}${String(mobileDate.getMonth() + 1).padStart(2, "0")}${String(mobileDate.getDate()).padStart(2, "0")}`;
  const mobileDayName = ["일", "월", "화", "수", "목", "금", "토"][mobileDate.getDay()];
  const mobileLessons = timetable[mobileKey] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 text-white min-h-screen bg-[#0b0f19] flex flex-col justify-center">
      
      {/* 1. PC / 태블릿 화면 (컴시간 스타일 5열 격자 장표) */}
      <div className="hidden md:block space-y-6 w-full">
        <div className="flex items-center justify-between bg-[#161c2a] p-6 rounded-3xl border border-slate-800 shadow-2xl">
          <div>
            <h1 className="text-3xl font-black tracking-tighter italic">솔뫼 2-5 <span className="text-[#5b7fff]">TIMETABLE</span></h1>
            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">나이스 서버 연동 실시간 학급 시간표</p>
          </div>
          <div className="flex items-center gap-3 bg-[#0b0f19] p-1.5 rounded-2xl border border-slate-800">
            <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 7)))} className="p-2 hover:bg-[#161c2a] rounded-xl transition-all">◀ 지난주</button>
            <span className="text-sm font-mono text-slate-400 font-bold px-2">주간 이동</span>
            <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 7)))} className="p-2 hover:bg-[#161c2a] rounded-xl transition-all">다음주 ▶</button>
          </div>
          <button onClick={() => router.push("/")} className="px-6 py-2.5 bg-[#2e3b6e] hover:bg-[#3b4b8c] rounded-xl text-sm font-bold shadow-lg transition-all">메인으로</button>
        </div>

        {/* 컴시간 그리드 보드 */}
        <div className="grid grid-cols-5 bg-slate-900/50 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl divide-x divide-slate-800/80">
          {weekDays.map((dayYmd) => {
            const isDayToday = dayYmd === todayStr;
            const lessons = timetable[dayYmd] || [];

            return (
              <div key={dayYmd} className={`flex flex-col min-h-[500px] ${isDayToday ? "bg-[#141a2e]/50" : ""}`}>
                {/* 요일 헤더 */}
                <div className={`p-4 text-center border-b border-slate-800/80 ${isDayToday ? "bg-[#1e294b]" : "bg-[#111622]"}`}>
                  <span className={`text-lg font-black block ${isDayToday ? "text-[#5b7fff]" : "text-slate-200"}`}>{getDayName(dayYmd)}요일</span>
                  <span className="text-xs font-mono text-slate-500 mt-0.5 block">{dayYmd.substring(4,6)}-{dayYmd.substring(6,8)}</span>
                </div>

                {/* 교시 내용 목록 */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                  {loading ? (
                    <div className="my-auto text-center py-20">
                      <div className="w-6 h-6 border-2 border-[#5b7fff] border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                  ) : lessons.length > 0 ? (
                    <div className="space-y-2 w-full">
                      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-xl border text-center transition-all
                            ${lessons[idx] 
                              ? "bg-[#161c2a] border-slate-800 text-slate-200 font-bold hover:border-slate-600" 
                              : "bg-[#0b0f19]/40 border-transparent text-slate-600 text-xs font-medium"
                            }`}
                        >
                          {lessons[idx] ? (
                            <div className="flex justify-between items-center px-1">
                              <span className="text-[10px] text-slate-500 font-mono font-bold bg-[#111622] px-1.5 py-0.5 rounded">{idx + 1}</span>
                              <span className="text-sm tracking-tight">{lessons[idx]}</span>
                              <span className="w-4"></span>
                            </div>
                          ) : (
                            <span className="font-mono text-[11px]">- {idx + 1}교시 없음 -</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="my-auto text-center text-xs text-slate-600 font-medium">시간표가 없습니다 😴</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. 모바일 전용 화면 (하루치 카드 및 교시별 스택 배치) */}
      <div className="block md:hidden space-y-5 w-full max-w-sm mx-auto">
        <div className="flex items-center justify-between bg-[#161c2a] border border-slate-800 p-5 rounded-3xl shadow-xl">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">📅 반 <span className="text-[#5b7fff]">시간표</span></h1>
            <p className="text-slate-400 text-[10px] mt-0.5">2학년 5반 라이브 수업 알림</p>
          </div>
          <button onClick={() => router.push("/")} className="bg-[#2e3b6e] text-xs font-semibold px-3 py-2 rounded-xl">돌아가기</button>
        </div>

        {/* 날짜 가이드 토글 셀렉터 */}
        <div className="flex items-center justify-between bg-[#111622] p-2 rounded-2xl border border-slate-800/80">
          <button onClick={() => changeMobileDate(-1)} className="p-3 text-slate-400 font-bold bg-[#161c2a] rounded-xl">◀</button>
          <div className="text-center">
            <span className="text-sm font-black text-[#5b7fff] block">
              {mobileDate.getMonth() + 1}월 {mobileDate.getDate()}일 ({mobileDayName}요일)
            </span>
            {mobileKey === todayStr && (
              <span className="text-[9px] bg-[#5b7fff]/20 text-[#5b7fff] px-2 py-0.5 rounded-full font-bold mt-0.5 inline-block">TODAY</span>
            )}
          </div>
          <button onClick={() => changeMobileDate(1)} className="p-3 text-slate-400 font-bold bg-[#161c2a] rounded-xl">▶</button>
        </div>

        {/* 일별 상세 교시 리스트 박스 */}
        <div className={`bg-[#161c2a] border p-5 rounded-[2.2rem] shadow-xl min-h-[350px] flex flex-col justify-center transition-all duration-200
          ${mobileKey === todayStr ? "border-[#5b7fff] bg-[#141a2e]/40" : "border-slate-800/80"}
        `}>
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-[#5b7fff] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500 font-medium">수업 목록 대기 중...</p>
            </div>
          ) : mobileLessons.filter(Boolean).length > 0 ? (
            <div className="space-y-2 w-full">
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                if (!mobileLessons[idx]) return null; // 빈 교시는 모바일에서 압축 생략
                return (
                  <div key={idx} className="bg-[#0b0f19]/60 p-3.5 rounded-2xl border border-slate-800/40 font-bold text-sm text-slate-200 flex justify-between items-center transition-all">
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 flex items-center justify-center text-[10px] bg-[#5b7fff]/10 text-[#5b7fff] rounded-md font-mono font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-slate-200 text-sm font-semibold">{mobileLessons[idx]}</span>
                    </div>
                    <span className="text-[10px] text-slate-600 font-medium">수업</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center space-y-2 py-8">
              <span className="text-3xl block">🎉</span>
              <p className="text-slate-400 font-bold text-sm">시간표 정보가 없습니다</p>
              <p className="text-slate-600 text-xs font-medium">주말이거나 등록된 정규 수업이 없어요.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}