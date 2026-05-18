import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "솔뫼중학교 2-5", 
  description: "솔뫼중2-5 학급사이트", 
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}