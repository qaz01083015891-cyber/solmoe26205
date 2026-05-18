"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface MealData {
  [key: string]: {
    dish: string[];
    calorie: string;
  };
}

export default function MealPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date()); // 달력용 기준 날짜
  const [mobileDate, setMobileDate] = useState(new Date());   // 모바일용 기준 날짜
  const [meals, setMeals] = useState<MealData>({});
  const [loading, setLoading] = useState(true);
  const [selectedMeal, setSelectedMeal] = useState<{ date: string; dish: string[]; calorie: string } | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const lastDateOfMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

  // 모바일용 날짜 키값 생성 (YYYYMMDD)
  const getMobileDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  };

  const getMobileDayName = (date: Date) => {
    const week = ["일", "월", "화", "수", "목", "금", "토"];
    return week[date.getDay()];
  };

  useEffect(() => {
    const fetchMonthlyMeals = async () => {
      setLoading(true);
      const apiKey = "518dbf598022426ab14326a3a049fa59";
      
      // 모바일과 PC가 서로 다른 달을 조회할 수도 있으므로, 안전하게 현재 상태 기준으로 날짜 계산
      const targetYear = currentDate.getFullYear();
      const targetMonth = currentDate.getMonth();
      const lastDate = new Date(targetYear, targetMonth + 1, 0).getDate();

      const start = `${targetYear}${String(targetMonth + 1).padStart(2, "0")}01`;
      const end = `${targetYear}${String(targetMonth + 1).padStart(2, "0")}${lastDate}`;

      const url = `https://open.neis.go.kr/hub/mealServiceDietInfo?KEY=${apiKey}&Type=json&pIndex=1&pSize=100&ATPT_OFCDC_SC_CODE=J10&SD_SCHUL_CODE=7561082&MLSV_FROM_YMD=${start}&MLSV_TO_YMD=${end}`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.mealServiceDietInfo) {
          const mealMap: MealData = {};
          data.mealServiceDietInfo[1].row.forEach((row: any) => {
            mealMap[row.MLSV_YMD] = {
              dish: row.DDISH_NM.replace(/<br\/>/g, "\n").replace(/\([0-9.]+\)/g, "").split("\n").filter((s: string) => s.trim() !== ""),
              calorie: row.CAL_INFO,
            };
          });
          setMeals((prev) => ({ ...prev, ...mealMap }));
        }
      } catch (error) {
        console.error("급식 데이터 로드 실패:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMonthlyMeals();
  }, [currentDate]);

  // 모바일에서 날짜 넘길 때 해당 달 데이터가 없으면 추가 로드하기 위한 감시 로직
  useEffect(() => {
    const mYear = mobileDate.getFullYear();
    const mMonth = mobileDate.getMonth();
    // 만약 현재 캐싱된 달력 기준 월과 모바일 월이 다르면, 기준 날짜를 싱크해줘서 API 호출 트리거
    if (mYear !== year || mMonth !== month) {
      setCurrentDate(new Date(mYear, mMonth, 1));
    }
  }, [mobileDate]);

  // 모바일 날짜 변경 함수
  const changeMobileDate = (days: number) => {
    const newDate = new Date(mobileDate);
    newDate.setDate(mobileDate.getDate() + days);
    setMobileDate(newDate);
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="bg-[#0b0f19]/50 border border-slate-900/50 min-h-[160px]"></div>);
  }

  for (let d = 1; d <= lastDateOfMonth; d++) {
    const dateKey = `${year}${String(month + 1).padStart(2, "0")}${String(d).padStart(2, "0")}`;
    const meal = meals[dateKey];
    const isToday = dateKey === todayStr;

    days.push(
      <div
        key={d}
        onClick={() => meal && setSelectedMeal({ date: `${month + 1}월 ${d}일`, dish: meal.dish, calorie: meal.calorie })}
        className={`relative p-2 border transition-all cursor-pointer overflow-hidden min-h-[160px] flex flex-col group
          ${isToday ? "border-[#8b5cf6] bg-[#1a142e] ring-1 ring-[#8b5cf6] z-10" : "border-slate-800/60 bg-[#161c2a] hover:bg-[#1f2937]"}
        `}
      >
        <span className={`text-sm font-bold ${isToday ? "text-[#a78bfa]" : "text-slate-500"}`}>{d}</span>
        <div className="flex-1 mt-1">
          {meal ? (
            <ul className="space-y-0.5">
              {meal.dish.slice(0, 4).map((f, i) => (
                <li key={i} className="text-xs text-slate-300 truncate font-medium">• {f}</li>
              ))}
              {meal.dish.length > 4 && <li className="text-[9px] text-[#5b7fff] font-bold">...외 {meal.dish.length - 4}개</li>}
            </ul>
          ) : (
            <p className="text-[10px] text-slate-600 mt-2 leading-tight">공휴일 또는<br/>주말입니다</p>
          )}
        </div>
        {isToday && <div className="absolute top-0 right-0 p-1"><span className="flex h-1.5 w-1.5 rounded-full bg-[#8b5cf6] animate-ping"></span></div>}
      </div>
    );
  }

  // 모바일 전용 현재 선택된 날짜 식단 정보 추출
  const mobileKey = getMobileDateKey(mobileDate);
  const mobileMeal = meals[mobileKey];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 text-white min-h-screen bg-[#0b0f19] flex flex-col justify-center">
      
      {/* 1. PC 및 태블릿 전용 화면 (md 이상에서 활성화) */}
      <div className="hidden md:block space-y-6 w-full">
        <div className="flex items-center justify-between bg-[#161c2a] p-6 rounded-3xl border border-slate-800 shadow-2xl">
          <div>
            <h1 className="text-3xl font-black tracking-tighter italic">솔뫼 <span className="text-[#8b5cf6]">MEAL CALENDAR</span></h1>
            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">{year} {month + 1}학기 급식 식단표</p>
          </div>
          <div className="flex items-center gap-3 bg-[#0b0f19] p-1.5 rounded-2xl border border-slate-800">
            <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="p-2 hover:bg-[#161c2a] rounded-xl transition-all">◀</button>
            <span className="text-lg font-bold px-4 min-w-[100px] text-center">{year}. {String(month + 1).padStart(2, "0")}</span>
            <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="p-2 hover:bg-[#161c2a] rounded-xl transition-all">▶</button>
          </div>
          <button onClick={() => router.push("/")} className="px-6 py-2.5 bg-[#2e3b6e] hover:bg-[#3b4b8c] rounded-xl text-sm font-bold shadow-lg transition-all">메인으로</button>
        </div>

        <div className="grid grid-cols-7 bg-slate-900/50 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d, i) => (
            <div key={d} className={`p-4 text-center text-xs font-black tracking-widest border-b border-slate-800 ${i === 0 ? "text-red-500" : i === 6 ? "text-[#5b7fff]" : "text-slate-500"}`}>{d}</div>
          ))}
          {loading ? (
            <div className="col-span-7 h-[600px] flex items-center justify-center bg-[#161c2a]/50">
              <div className="w-10 h-10 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : days}
        </div>
      </div>

      {/* 2. 모바일 전용 화면 (md 미만 모바일 크기에서 활성화) */}
      <div className="block md:hidden space-y-5 w-full max-w-sm mx-auto">
        {/* 모바일 타이틀바 */}
        <div className="flex items-center justify-between bg-[#161c2a] border border-slate-800 p-5 rounded-3xl shadow-xl">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">🍱 오늘의 <span className="text-[#8b5cf6]">급식</span></h1>
            <p className="text-slate-400 text-[10px] mt-0.5">하루씩 넘겨보는 실시간 식단표</p>
          </div>
          <button 
            onClick={() => router.push("/")} 
            className="bg-[#2e3b6e] text-xs font-semibold px-3 py-2 rounded-xl"
          >
            돌아가기
          </button>
        </div>

        {/* 모바일 일별 슬라이드 셀렉터 */}
        <div className="flex items-center justify-between bg-[#111622] p-2 rounded-2xl border border-slate-800/80">
          <button onClick={() => changeMobileDate(-1)} className="p-3 text-slate-400 hover:text-white font-bold bg-[#161c2a] rounded-xl">◀</button>
          <div className="text-center">
            <span className="text-sm font-black text-[#a78bfa] block">
              {mobileDate.getMonth() + 1}월 {mobileDate.getDate()}일 ({getMobileDayName(mobileDate)})
            </span>
            {mobileKey === todayStr && (
              <span className="text-[9px] bg-[#8b5cf6]/20 text-[#a78bfa] px-2 py-0.5 rounded-full font-bold mt-0.5 inline-block animate-pulse">TODAY</span>
            )}
          </div>
          <button onClick={() => changeMobileDate(1)} className="p-3 text-slate-400 hover:text-white font-bold bg-[#161c2a] rounded-xl">▶</button>
        </div>

        {/* 모바일 식단 디테일 카드 */}
        <div className={`bg-[#161c2a] border p-6 rounded-[2.2rem] shadow-xl min-h-[320px] flex flex-col justify-between transition-all duration-200
          ${mobileKey === todayStr ? "border-[#8b5cf6] bg-[#1a142e]/60" : "border-slate-800/80"}
        `}>
          {loading ? (
            <div className="my-auto flex flex-col items-center gap-3 w-full">
              <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400 font-medium">급식 정보 가져오는 중...</p>
            </div>
          ) : mobileMeal ? (
            <div className="flex flex-col h-full justify-between flex-1">
              <div className="space-y-2.5 my-auto">
                {mobileMeal.dish.map((food, i) => (
                  <div key={i} className="bg-[#0b0f19]/60 p-3.5 rounded-xl border border-slate-800/40 font-bold text-sm text-slate-200 flex items-center gap-3 hover:border-slate-700 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]"></span> {food}
                  </div>
                ))}
              </div>
              <div className="bg-[#0b0f19] p-3.5 rounded-xl border border-slate-800/60 flex justify-between items-center mt-5">
                <span className="text-slate-500 text-[10px] font-bold tracking-wider">CALORIES</span>
                <span className="text-[#8b5cf6] text-xs font-black">{mobileMeal.calorie}</span>
              </div>
            </div>
          ) : (
            <div className="my-auto text-center space-y-2 py-8">
              <span className="text-3xl block">😴</span>
              <p className="text-slate-400 font-bold text-sm">공휴일 또는 주말입니다</p>
              <p className="text-slate-600 text-xs font-medium">급식실 이모님들도 쉬시는 날!</p>
            </div>
          )}
        </div>
      </div>

      {/* PC 전용 상세 모달창 */}
      {selectedMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#161c2a] border border-[#8b5cf6]/50 w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-black text-white italic">{selectedMeal.date}</h2>
                  <p className="text-[#8b5cf6] text-xs font-bold mt-1 uppercase tracking-widest">Daily Menu Details</p>
                </div>
                <button onClick={() => setSelectedMeal(null)} className="text-slate-500 hover:text-white text-2xl">&times;</button>
              </div>
              <div className="space-y-3 mb-8">
                {selectedMeal.dish.map((food, i) => (
                  <div key={i} className="bg-[#0b0f19] p-4 rounded-2xl border border-slate-800/50 font-bold text-slate-200 flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]"></span> {food}
                  </div>
                ))}
              </div>
              <div className="bg-[#1a142e] p-4 rounded-2xl border border-[#8b5cf6]/20 flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold">TOTAL CALORIES</span>
                <span className="text-[#8b5cf6] font-black">{selectedMeal.calorie}</span>
              </div>
            </div>
            <button onClick={() => setSelectedMeal(null)} className="w-full py-5 bg-[#2e3b6e] hover:bg-[#3b4b8c] font-black text-sm tracking-widest transition-all">CLOSE DETAILS</button>
          </div>
        </div>
      )}
    </div>
  );
}