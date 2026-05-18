"use client";

import { useEffect, useState } from "react";
import { db } from "../login/firebase";
import { collection, addDoc, query, orderBy, onSnapshot, doc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { promptAdminAuth } from "../utils/admin";
import Link from "next/link";

interface Post {
  id: string;
  nickname: string;
  title: string;
  content: string;
  createdAt: any;
  pwHash: string;
}

export default function BoardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const q = query(collection(db, "board"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Post[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !password.trim() || !title.trim() || !content.trim()) {
      alert("모든 칸을 입력해 주세요!");
      return;
    }

    try {
      await addDoc(collection(db, "board"), {
        nickname: nickname.trim(),
        pwHash: password.trim(),
        title: title.trim(),
        content: content.trim(),
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setContent("");
      setPassword("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async (post: Post) => {
    const isAdmin = promptAdminAuth();
    
    if (isAdmin) {
      if (confirm("관리자 권한으로 이 게시글을 삭제하시겠습니까?")) {
        await deleteDoc(doc(db, "board", post.id));
      }
      return;
    }

    const userPw = prompt("🔑 이 글을 작성할 때 입력한 비밀번호를 입력하세요:");
    if (userPw === post.pwHash) {
      if (confirm("정말 이 글을 삭제하시겠습니까?")) {
        await deleteDoc(doc(db, "board", post.id));
        alert("삭제되었습니다.");
      }
    } else {
      alert("❌ 비밀번호가 틀렸거나 관리자 권한이 없습니다.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white min-h-screen bg-[#0b0f19] select-none">
      
      {/* 🔮 [급식 대시보드 맞춤형 헤더 바] */}
      <div className="w-full bg-[#161c2a]/80 border border-slate-800/60 p-6 rounded-2xl flex items-center justify-between shadow-md mb-8">
        <div className="space-y-1">
          <h1 className="text-xl font-black tracking-tight">
            솔뫼 <span className="text-[#5b7fff] uppercase font-mono italic">Anon Board</span>
          </h1>
          <p className="text-[11px] text-slate-500 font-medium">
            2026 2학년 5반 익명 자유게시판
          </p>
        </div>
        <Link href="/" className="px-4 py-2 bg-[#20293a] hover:bg-[#2b374e] border border-slate-800 text-xs font-bold rounded-xl transition-all shadow-sm">
          메인으로
        </Link>
      </div>

      {/* 컨텐츠 레이아웃 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* 글 작성 폼 */}
        <form onSubmit={handleCreatePost} className="bg-[#161c2a] p-5 rounded-2xl border border-slate-800 space-y-3.5 shadow-lg lg:sticky lg:top-6">
          <h2 className="text-xs font-black text-slate-200 tracking-wider">NEW POST</h2>
          <div className="h-px bg-slate-800/60" />
          <div className="grid grid-cols-2 gap-2.5">
            <input 
              type="text" placeholder="닉네임" value={nickname} maxLength={10}
              onChange={(e) => setNickname(e.target.value)}
              className="bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-[#5b7fff] text-slate-200"
            />
            <input 
              type="password" placeholder="비밀번호" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-[#5b7fff] text-slate-200"
            />
          </div>
          <input 
            type="text" placeholder="글 제목을 입력하세요" value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-[#5b7fff] text-slate-200"
          />
          <textarea 
            placeholder="내용을 입력하세요..." value={content} rows={5}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-[#0b0f19] border border-slate-800/80 text-xs p-3 rounded-xl focus:outline-none focus:border-[#5b7fff] text-slate-200 resize-none"
          />
          <button type="submit" className="w-full py-3 bg-[#5b7fff] hover:bg-[#476ae6] text-xs font-black rounded-xl transition-all shadow-md">
            게시하기
          </button>
        </form>

        {/* 글 피드 목록 */}
        <div className="lg:col-span-2 space-y-4">
          {posts.length === 0 ? (
            <div className="bg-[#161c2a]/20 border border-slate-800/60 p-12 rounded-2xl text-center text-xs text-slate-600 font-medium">
              첫 번째 이야기를 들려주세요!
            </div>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="bg-[#161c2a]/40 border border-slate-800/80 p-5 rounded-2xl flex justify-between items-start hover:border-slate-700/60 transition-all shadow-sm">
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-[#5b7fff]/10 text-[#5b7fff] px-2 py-0.5 rounded-md font-mono font-bold">
                      @{post.nickname}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">{post.title}</h3>
                  <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed font-medium">{post.content}</p>
                </div>
                <button 
                  onClick={() => handleDeletePost(post)}
                  className="text-[10px] text-rose-500/80 hover:text-rose-400 font-bold bg-rose-500/10 px-2.5 py-1.5 rounded-lg transition-all ml-4"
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