"use client";

import { useEffect, useState, useRef } from "react";
import { auth, db } from "../login/firebase"; 
import { onAuthStateChanged } from "firebase/auth";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  serverTimestamp, 
  updateDoc,
  getDocs
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ChatRoom {
  id: string;
  participants: string[];
  lastMessage: string;
  updatedAt: any;
  isGroup: boolean;
  roomName?: string;
  lastRead?: { [key: string]: any }; // 💡 학번별 마지막 확인 시간 기록 공간
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: any;
}

export default function MessagesPage() {
  const router = useRouter();
  const [currentStudentId, setCurrentStudentId] = useState("");
  
  const [rooms, setRooms] = useState<ChatRoom[]>([]); 
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null); 
  const [messages, setMessages] = useState<Message[]>([]); 
  const [inputMessage, setInputMessage] = useState(""); 
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [targetStudentIds, setTargetStudentIds] = useState(""); 
  const [groupName, setGroupName] = useState(""); 

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. 유저 인증 체크
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        const studentId = user.email.split("@")[0];
        setCurrentStudentId(studentId);
      } else {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  // 2. 내가 참여 중인 채팅방 목록 실시간 스트리밍
  useEffect(() => {
    if (!currentStudentId) return;

    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", currentStudentId),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomData: ChatRoom[] = [];
      snapshot.forEach((doc) => {
        roomData.push({ id: doc.id, ...doc.data() } as ChatRoom);
      });
      setRooms(roomData);
    }, (error) => {
      console.error("채팅방 목록 스캔 실패:", error);
    });

    return () => unsubscribe();
  }, [currentStudentId]);

  // 3. 선택된 채팅방의 메시지 실시간 수신 및 읽음 처리 타임스탬프 찍기
  useEffect(() => {
    if (!activeRoomId || !currentStudentId) return;

    const q = query(
      collection(db, "chats", activeRoomId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgData: Message[] = [];
      snapshot.forEach((doc) => {
        msgData.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(msgData);

      // 💡 방에 들어왔으니 '내가 이 방을 지금 읽었다'고 Firebase에 도장 찍기
      updateDoc(doc(db, "chats", activeRoomId), {
        [`lastRead.${currentStudentId}`]: serverTimestamp()
      }).catch(err => console.error("읽음 처리 에러:", err));
    });

    return () => unsubscribe();
  }, [activeRoomId, currentStudentId]);

  // 💡 메시지가 추가될 때마다 화면 최하단으로 부드럽게 스크롤 고정
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 4. 메시지 전송 로직
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeRoomId || !currentStudentId) return;

    const textToSend = inputMessage.trim();
    setInputMessage("");

    try {
      await addDoc(collection(db, "chats", activeRoomId, "messages"), {
        senderId: currentStudentId,
        text: textToSend,
        createdAt: serverTimestamp(),
      });

      // 상대방 리스트 상단 스왑 및 읽음 갱신을 위해 업데이트
      await updateDoc(doc(db, "chats", activeRoomId), {
        lastMessage: textToSend,
        updatedAt: serverTimestamp(),
        [`lastRead.${currentStudentId}`]: serverTimestamp() // 내가 보낸 시점에도 읽음 처리
      });
    } catch (error) {
      console.error("전송 에러:", error);
    }
  };

  // 5. 대화방 생성
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudentIds.trim() || !currentStudentId) return;

    const targets = targetStudentIds
      .split(/[,\s]+/)
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (targets.length === 0) return;

    const allParticipants = Array.from(new Set([currentStudentId, ...targets])).sort();
    const isGroup = allParticipants.length > 2;

    try {
      if (!isGroup) {
        const existingQuery = query(
          collection(db, "chats"),
          where("participants", "==", allParticipants)
        );
        const existingSnapshot = await getDocs(existingQuery);
        if (!existingSnapshot.empty) {
          setActiveRoomId(existingSnapshot.docs[0].id);
          setIsCreateOpen(false);
          setTargetStudentIds("");
          return;
        }
      }

      const docRef = await addDoc(collection(db, "chats"), {
        participants: allParticipants,
        lastMessage: "채팅방이 개설되었습니다. 👋",
        isGroup: isGroup,
        roomName: isGroup ? (groupName.trim() || "그룹 채팅방") : "",
        updatedAt: serverTimestamp(),
        lastRead: { [currentStudentId]: serverTimestamp() }
      });

      setActiveRoomId(docRef.id);
      setIsCreateOpen(false);
      setTargetStudentIds("");
      setGroupName("");
    } catch (error) {
      console.error("채팅방 개설 오류:", error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 text-white min-h-screen bg-[#0b0f19] flex flex-col select-none">
      
      {/* 상단 네비 바 */}
      <div className="w-full bg-[#161c2a] border border-slate-800/60 p-4 rounded-2xl flex items-center justify-between mb-4 shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-slate-400 hover:text-[#5b7fff] text-xs font-bold transition-colors">
            ⬅ 메인으로
          </Link>
          <span className="text-slate-600">|</span>
          <h1 className="text-lg font-black tracking-tight flex items-center gap-2">
            💬 솔뫼 <span className="text-[#5b7fff] uppercase font-mono text-sm">Direct</span>
          </h1>
        </div>
        <button 
          onClick={() => setIsCreateOpen(true)}
          className="px-3.5 py-2 bg-[#5b7fff] hover:bg-[#476ae6] text-xs font-black rounded-xl transition-all shadow-md"
        >
          + 새 메시지 개설
        </button>
      </div>

      {/* 메인 레이아웃 */}
      <div className="flex-1 bg-[#161c2a]/40 border border-slate-800/80 rounded-3xl overflow-hidden flex h-[calc(100vh-140px)] shadow-xl relative">
        
        {/* [좌측] 채팅 리스트 사이드바 */}
        <div className={`w-full md:w-80 border-r border-slate-800/80 flex flex-col bg-[#111724]/40 shrink-0 ${
          activeRoomId ? "hidden md:flex" : "flex"
        }`}>
          <div className="p-4 border-b border-slate-800/60 text-xs font-black text-slate-400 tracking-wider font-mono">
            CHATS ({rooms.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
            {rooms.length === 0 ? (
              <p className="text-center text-xs text-slate-600 py-12">개설된 대화방이 없습니다.</p>
            ) : (
              rooms.map((room) => {
                const isSelected = activeRoomId === room.id;
                const opponents = room.participants.filter(id => id !== currentStudentId);
                const roomTitle = room.isGroup 
                  ? (room.roomName || "그룹 채팅방")
                  : opponents.length > 0 ? `@${opponents[0]}` : "@상대방 없음";

                // 💡 [새 알람 알고리즘]: 방의 최근 업데이트 시각이 내가 마지막으로 읽은 시각보다 크면 빨간 점 ON
                const myLastRead = room.lastRead?.[currentStudentId]?.toMillis() || 0;
                const roomUpdatedAt = room.updatedAt?.toMillis() || 0;
                const hasUnread = !isSelected && roomUpdatedAt > myLastRead;

                return (
                  <div
                    key={room.id}
                    onClick={() => setActiveRoomId(room.id)}
                    className={`p-4 cursor-pointer transition-all flex flex-col gap-1 relative ${
                      isSelected ? "bg-[#5b7fff]/10 border-l-4 border-[#5b7fff]" : "hover:bg-[#161c2a]/40"
                    }`}
                  >
                    {/* 💡 새 알람 감지용 실시간 빨간 점 */}
                    {hasUnread && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_10px_#ef4444] animate-pulse" />
                    )}

                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-black font-mono tracking-tight truncate ${hasUnread ? "text-white" : "text-slate-300"}`}>
                        {roomTitle}
                      </span>
                      {room.isGroup && (
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                          Group
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate font-medium max-w-[180px] ${hasUnread ? "text-slate-200 font-bold" : "text-slate-500"}`}>
                      {room.lastMessage}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* [우측] 활성화된 실시간 채팅창 공간 */}
        <div className={`flex-1 flex flex-col bg-[#0b0f19]/30 relative ${
          activeRoomId ? "flex" : "hidden md:flex"
        }`}>
          {activeRoomId ? (
            <>
              {/* 채팅창 위쪽 타이틀 */}
              <div className="p-4 border-b border-slate-800/60 bg-[#161c2a]/40 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <button onClick={() => setActiveRoomId(null)} className="md:hidden text-xs text-slate-400 hover:text-white font-bold mr-1">
                    ◀ 목록
                  </button>
                  <span className="text-xs font-black font-mono text-slate-300">
                    Room: {
                      rooms.find(r => r.id === activeRoomId)?.isGroup 
                      ? rooms.find(r => r.id === activeRoomId)?.roomName 
                      : `@${rooms.find(r => r.id === activeRoomId)?.participants.filter(p => p !== currentStudentId)[0] || ""}`
                    }
                  </span>
                </div>
              </div>

              {/* 메시지 내용 출력창 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {/* 💡 [기믹 반영] 메시지 내역 배열이 비어있거나 생성 직후 안내문구만 있을 때 템플릿 처리 */}
                {messages.length <= 1 && (messages[0]?.text?.includes("개설되었습니다") || messages.length === 0) ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-1.5 py-20">
                    <span className="text-2xl">👋</span>
                    <p className="text-xs font-bold text-slate-500">이 친구와 주고받은 대화가 아직 없습니다.</p>
                    <p className="text-[10px] text-slate-600">첫 메시지를 아래에 작성해서 보내보세요!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === currentStudentId;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        {!isMe && (
                          <span className="text-[10px] text-slate-500 font-mono font-bold mb-0.5 pl-1">
                            @{msg.senderId}
                          </span>
                        )}
                        <div className={`max-w-[75%] sm:max-w-md text-xs p-3 rounded-2xl font-medium break-all shadow-sm ${
                          isMe 
                            ? "bg-[#5b7fff] text-white rounded-tr-none" 
                            : "bg-[#161c2a] text-slate-200 border border-slate-800/80 rounded-tl-none"
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })
                )}
                {/* 💡 [수정 완료]: 정상 작동하는 자동 하단 포커싱 참조 태그 */}
                <div ref={messagesEndRef} />
              </div>

              {/* 하단 타이핑 전송바 */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-800/60 bg-[#111724]/40 flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="메시지를 입력하세요..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 bg-[#0b0f19] border border-slate-800 text-xs px-4 py-3 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-[#5b7fff]"
                  required
                />
                <button type="submit" className="px-5 py-3 bg-[#5b7fff] text-white text-xs font-black rounded-xl">보내기</button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <p className="text-xs font-bold">대화 상대를 선택해 실시간 DM을 시작하세요.</p>
            </div>
          )}
        </div>

      </div>

      {/* 새 대화방 개설 모달 */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => setIsCreateOpen(false)}>
          <form onSubmit={handleCreateRoom} className="bg-[#161c2a] border border-slate-800 p-5 rounded-[2rem] w-full max-w-md shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-200">✉️ 새 대화 시작하기</h3>
              <button type="button" onClick={() => setIsCreateOpen(false)} className="text-slate-500 hover:text-slate-300 text-xs font-bold">닫기</button>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-400">상대방 학번 입력</label>
              <input 
                type="text"
                placeholder="예: 2509"
                value={targetStudentIds}
                onChange={(e) => setTargetStudentIds(e.target.value)}
                className="w-full bg-[#0b0f19] text-xs px-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:border-[#5b7fff] text-white font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-400">그룹방 이름 (3인 이상일 때만 활성화)</label>
              <input 
                type="text"
                placeholder="단체 톡방 이름을 지정하세요"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full bg-[#0b0f19] text-xs px-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:border-[#5b7fff] text-white"
              />
            </div>
            
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl">취소</button>
              <button type="submit" className="px-5 py-2.5 bg-[#5b7fff] font-bold text-xs rounded-xl">개설하기</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}