import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "Xem bói online", description: "Cân xương, Tarot, Cung hoàng đạo" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
