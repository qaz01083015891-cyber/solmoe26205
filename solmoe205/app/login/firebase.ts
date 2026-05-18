import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// 🔑 콘솔에서 가져오신 찐 마스터 설정 정보 반영 완료!
const firebaseConfig = {
  apiKey: "AIzaSyB78O65Y-V4sORqb4o79Qhm3Zx0mFxXAI8",
  authDomain: "sol205.firebaseapp.com",
  projectId: "sol205",
  storageBucket: "sol205.firebasestorage.app",
  messagingSenderId: "14407941069",
  appId: "1:14407941069:web:ad6a357f8da3a2e162e284",
  measurementId: "G-1WW0M3GWYD"
};

// Next.js 개발 서버 리로드 시 중복 초기화로 터지는 현상 방지
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 🛡️ Next.js 16 (proxy.ts) 환경에서 네트워크 차단 에러를 완벽하게 예방하는 Auth 초기화
export const auth = initializeAuth(app, {
  persistence: browserLocalPersistence
});

// 다른 메뉴 컴포넌트(게시판, 갤러리 등)에서 불러다 쓸 수 있도록 내보내기
export const db = getFirestore(app);
export const storage = getStorage(app);