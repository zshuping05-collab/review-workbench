import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meta 分析与系统综述工作台",
  description: "面向研究生的系统综述 / Meta 分析工作流产品",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
