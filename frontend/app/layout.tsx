import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/app/components/layout/Header";
import { Footer } from "@/app/components/layout/Footer";

export const metadata: Metadata = {
  title: "環境研究者向け共創SNS",
  description: "論文を起点とした研究者同士の交流プラットフォーム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased min-h-screen flex flex-col bg-background text-foreground font-sans">
        <Header />
        <main className="flex-1 w-full max-w-screen-xl mx-auto px-4 md:px-8 py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
