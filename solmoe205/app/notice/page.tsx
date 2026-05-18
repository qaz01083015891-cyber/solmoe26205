"use client";

import { useEffect, useState } from "react";
import { db } from "../login/firebase";
import { collection, addDoc, query, orderBy, onSnapshot, doc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { promptAdminAuth } from "../utils/admin";
import Link from "next/link";

interface Notice {
  id: string;
  title: string;
  content: string;
  createdAt: any;
}

export default function NoticePage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const q = query(collection(db, "notice"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Notice[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Notice);
      });
      setNotices(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const isAdmin = promptAdminAuth();
    if (!isAdmin) return; 

    try {
      await addDoc(collection(db, "notice"), {
        title: title.trim(),
        content: content.trim(),
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setContent("");
      alert("공지사항이 등록되었습니다! 📢");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    const isAdmin = promptAdminAuth();
    if (!isAdmin) return;

    if (confirm("이 공지사항을 삭제하시겠습니까?")) {
      await deleteDoc(doc(db, "notice", id));
      alert("삭제 완료.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white min-h-screen bg-[#0b0f19] select-none">
      
      {/* 🔮 [급식 대시보드 맞춤형 헤더 바] */}
      <div className="w-full bg-[#161c2a]/80 border border-slate-800/60 p-6 rounded-2xl flex items-center justify-between shadow-md mb-8">
        <div className="space-y-1">
          <h1 className="text-xl font-black tracking-tight">
            솔뫼 <span className="text-[#ffb800] uppercase font-mono italic">Notice Board</span>
          </h1>
          <p className="text-[11px] text-slate-500 font-medium">
            2026 2학년 5반 중요 학급 공지사항
          </p>
        </div>
        <Link href="/" className="px-4 py-2 bg-[#20293a] hover:bg-[#2b374e] border border-slate-800 text-xs font-bold rounded-xl transition-all shadow-sm">
          메인으로
        </Link>
      </div>

      {/* 컨텐츠 레이아웃 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* 공지 작성 폼 (좌측 고정 스타일) */}
        <form onSubmit={handleCreateNotice} className="bg-[#161c2a] p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-200 tracking-wider">WRITE NOTICE</h2>
            <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold font-mono">ADMIN ONLY</span>
          </div>
          <div className="h-px bg-slate-800/60" />
          <input 
            type="text" placeholder="공지 제목" value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-amber-500 text-slate-200"
          />
          <textarea 
            placeholder="공지 내용을 상세히 입력하세요" value={content} rows={5}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-amber-500 text-slate-200 resize-none"
          />
          <button type="submit" className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-xs font-black rounded-xl text-black transition-all shadow-md">
            공지 등록하기 (Admin)
          </button>
        </form>

        {/* 공지 리스트 피드 (우측) */}
        <div className="lg:col-span-2 space-y-4">
          {notices.length === 0 ? (
            <div className="bg-[#161c2a]/20 border border-slate-800/60 p-12 rounded-2xl text-center text-xs text-slate-600 font-medium">
              등록된 공지사항이 아직 없습니다.
            </div>
          ) : (
            notices.map((notice) => (
              <div key={notice.id} className="bg-[#161c2a]/40 border border-slate-800/80 p-5 rounded-2xl flex justify-between items-start hover:border-slate-700/60 transition-all shadow-sm">
                <div className="space-y-2 flex-1">
                  <h3 className="text-sm font-black text-amber-400 flex items-center gap-2">📌 {notice.title}</h3>
                  <p className="text-xs text-slate-300规范 whitespace-pre-wrap leading-relaxed font-medium">{notice.content}</p>
                </div>
                <button 
                  onClick={() => handleDeleteNotice(notice.id)}
                  className="text-[10px] text-slate-600 hover:text-rose-400 font-bold ml-4 bg-slate-800/40 hover:bg-rose-500/10 px-2 py-1 rounded transition-all"
                >
                  삭제
                </button>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}